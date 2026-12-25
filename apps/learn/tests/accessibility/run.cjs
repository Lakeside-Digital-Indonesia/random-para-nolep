#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { execSync } = require("node:child_process");
const { safeUrl, loadPlaywright, chromiumPath } = require("../browser.cjs");
const { runAxeAndBuiltin } = require("./axe-runner.cjs");
const { checkColorContrast } = require("./contrast.cjs");
const { checkPixelContrast } = require("./contrast-pixels.cjs");
const {
  checkTabOrderAndFocus,
  checkMenuKeyboard,
  checkSettingsDialogTrapAndRestore,
} = require("./keyboard.cjs");
const {
  checkAccessibleNames,
  checkReducedMotion,
  checkScreenReaderSemantics,
} = require("./checks.cjs");

function parseArgs(argv) {
  const opts = {
    url: process.env.RPN_A11Y_URL || "http://127.0.0.1:4620",
    out: process.env.RPN_A11Y_OUT || "/tmp/rpn-f04b-out",
    reportOnly: false,
    screens: ["#/", "#/penjawab", "#/skill", "#/catatan", "#/masuk"],
    viewports: [
      { width: 1395, height: 700 },
      { width: 360, height: 740 },
    ],
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--report-only") {
      opts.reportOnly = true;
    } else if (arg === "--url" && argv[i + 1]) {
      opts.url = argv[++i].replace(/\/+$/, "");
    } else if (arg === "--out" && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (arg === "--screen") {
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        opts.screens = next === "none" ? [] : next.split(",").map((s) => s.trim()).filter(Boolean);
        i += 1;
      } else {
        throw new Error("--screen needs routes, or none");
      }
    } else if (arg === "--viewports" && argv[i + 1]) {
      opts.viewports = argv[++i].split(",").map((pair) => {
        const [w, h] = pair.trim().split("x").map(Number);
        if (!w || !h) throw new Error(`Invalid viewport "${pair}", expected WxH`);
        return { width: w, height: h };
      });
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        [
          "Usage: node run.cjs [options]",
          "  --url <url>         Target dev/preview URL (default: http://127.0.0.1:4620)",
          "  --out <dir>         Output directory for JSON/MD report (default: /tmp/rpn-f04b-out)",
          "  --report-only       Always exit 0 while still writing JSON & Markdown reports",
          "  --screen <routes>   Pages of the app to audit besides the gallery, or none",
          "  --viewports <list>  Comma-separated WxH list (default: 1395x700,360x740)",
        ].join("\n")
      );
      process.exit(0);
    }
  }
  safeUrl(opts.url);
  return opts;
}

function getGitSha() {
  try {
    return execSync("git rev-parse --short HEAD", {
      cwd: __dirname,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
  } catch {
    return "unknown";
  }
}

async function setupIsolatedPage(context, allowedOrigin) {
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const isolationErrors = [];
  const pageErrors = [];
  const blockedExternal = [];
  const blockedApi = [];

  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.route("**/*", (route) => {
    const reqUrl = route.request().url();
    if (reqUrl.startsWith("data:") || reqUrl.startsWith("blob:")) {
      return route.continue();
    }
    const parsed = new URL(reqUrl);
    if (parsed.origin !== allowedOrigin) {
      blockedExternal.push(reqUrl);
      return route.abort();
    }
    const inGallery = page.url().includes("#/gaya");
    if (parsed.pathname.startsWith("/api")) {
      if (inGallery) {
        isolationErrors.push(`Unexpected API request in #/gaya: ${parsed.pathname}`);
      } else {
        blockedApi.push(parsed.pathname);
      }
      return route.abort();
    }
    if (inGallery && /\/lib\/(journal|sync|place)\.ts/.test(parsed.pathname)) {
      isolationErrors.push(`Unexpected journal/sync/place load in #/gaya: ${parsed.pathname}`);
    }
    return route.continue();
  });

  return { page, isolationErrors, pageErrors, blockedExternal, blockedApi };
}

function tagFindings(findings, meta) {
  return findings.map((f) => ({ ...meta, ...f }));
}

async function auditCurrentView(page, meta, options = {}) {
  const axeAndBuiltin = await runAxeAndBuiltin(page, meta);
  const accessibleNames = await checkAccessibleNames(page);
  const contrast = await checkColorContrast(page);
  const painted = await checkPixelContrast(page);
  const sr = await checkScreenReaderSemantics(page, meta);
  const keyboard = options.checkTab ? await checkTabOrderAndFocus(page) : null;

  const axeViolations = (axeAndBuiltin.axe.violations || []).map((v) => ({
    ruleId: v.id,
    impact: v.impact || "moderate",
    category: "axe-core",
    scope: "app",
    target: (v.nodes || []).map((n) => n.target.join(" ")).join(" | "),
    message: `${v.help} (${(v.nodes || []).length} nodes)`,
    helpUrl: v.helpUrl,
    nodes: v.nodes,
  }));

  const findings = tagFindings(
    [
      ...axeViolations,
      ...axeAndBuiltin.builtinFindings,
      ...accessibleNames.findings,
      ...contrast.findings,
      ...painted.findings,
      ...sr.findings,
      ...(keyboard ? keyboard.findings : []),
    ],
    meta
  );

  // Only what never came on screen is left for a person.
  const manualReview = tagFindings(painted.unseen.map((target) => ({ ruleId: "color-contrast-manual", target, reasons: ["not on screen"] })), meta);

  return {
    axe: {
      passesCount: axeAndBuiltin.axe.passesCount,
      violationCount: axeViolations.length,
    },
    counts: {
      accessibleNamesChecked: accessibleNames.checkedCount,
      contrastChecked: contrast.checkedCount,
      contrastPainted: painted.checkedCount,
      tabbableCount: keyboard ? keyboard.tabbableCount : null,
      liveRegionsCount: sr.liveRegions.length,
    },
    findings,
    manualReview,
  };
}

function summarizeReport(report) {
  const byImpact = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  const byRule = new Map();

  for (const f of report.findings) {
    const imp = byImpact[f.impact] !== undefined ? f.impact : "moderate";
    byImpact[imp] += 1;
    const key = `${f.impact}|${f.ruleId}|${f.scope || "app"}`;
    if (!byRule.has(key)) {
      byRule.set(key, {
        impact: f.impact,
        ruleId: f.ruleId,
        category: f.category,
        scope: f.scope || "app",
        count: 0,
        examples: [],
      });
    }
    const bucket = byRule.get(key);
    bucket.count += 1;
    if (bucket.examples.length < 3) {
      bucket.examples.push({
        view: f.view,
        viewport: f.viewport,
        target: f.target,
        message: f.message,
      });
    }
  }

  return {
    totalFindings: report.findings.length,
    byImpact,
    blockingCount: byImpact.critical + byImpact.serious,
    manualReviewCount: report.manualReview.length,
    groupedByRule: Array.from(byRule.values()).sort((a, b) => {
      const rank = { critical: 0, serious: 1, moderate: 2, minor: 3 };
      return (rank[a.impact] ?? 9) - (rank[b.impact] ?? 9) || b.count - a.count;
    }),
  };
}

function renderMarkdown(report) {
  const s = report.summary;
  const lines = [
    `# Accessibility Audit Report (${report.meta.commit})`,
    "",
    `- **Target**: \`${report.meta.url}\``,
    `- **Timestamp**: ${report.meta.timestamp}`,
    `- **Blocking findings (critical + serious)**: **${s.blockingCount}** (critical: ${s.byImpact.critical}, serious: ${s.byImpact.serious})`,
    `- **Non-blocking findings**: moderate: ${s.byImpact.moderate}, minor: ${s.byImpact.minor}`,
    `- **Contrast items needing manual review**: ${s.manualReviewCount}`,
    `- **Isolation**: localStorage=${JSON.stringify(report.isolation.localStorageKeys)}, isolationErrors=${report.isolation.isolationErrors.length}, pageErrors=${report.isolation.pageErrors.length}`,
    "",
    "## Findings by Rule",
    "",
  ];

  if (s.groupedByRule.length === 0) {
    lines.push("No automated accessibility findings detected.");
  } else {
    lines.push("| Impact | Rule | Scope | Count | Sample |");
    lines.push("|---|---|---|---|---|");
    for (const g of s.groupedByRule) {
      const ex = g.examples[0];
      const sample = ex ? `\`${ex.view}\` (${ex.viewport}): ${ex.message}` : "";
      lines.push(`| ${g.impact} | \`${g.ruleId}\` | ${g.scope} | ${g.count} | ${sample.replace(/\|/g, "\\|")} |`);
    }
  }

  lines.push("", "## Contrast Needs Manual Review", "");
  if (report.manualReview.length === 0) {
    lines.push("None.");
  } else {
    const seen = new Set();
    for (const m of report.manualReview) {
      const key = `${m.target}|${m.reasons.join(",")}`;
      if (seen.has(key)) continue;
      seen.add(key);
      lines.push(`- \`${m.target}\` (${m.view}, ${m.scope}): ${m.reasons.join("; ")}`);
    }
  }

  return lines.join("\n") + "\n";
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const { chromium } = loadPlaywright();
  const executablePath = chromiumPath();
  const allowedOrigin = new URL(opts.url).origin;

  const report = {
    meta: {
      url: opts.url,
      commit: getGitSha(),
      timestamp: new Date().toISOString(),
      chromiumPath: executablePath,
      viewports: opts.viewports,
      screens: opts.screens,
    },
    isolation: {
      localStorageKeys: [],
      isolationErrors: [],
      pageErrors: [],
      blockedExternalCount: 0,
      blockedApiCount: 0,
    },
    runs: [],
    findings: [],
    manualReview: [],
    summary: null,
  };

  const launchEnv = { ...process.env };
  const homeDir = launchEnv.HOME || "/tmp";
  const isWritableDir = (dir) => {
    try {
      fs.accessSync(dir, fs.constants.W_OK);
      return true;
    } catch {
      return false;
    }
  };
  const currentConfig = launchEnv.XDG_CONFIG_HOME || path.join(homeDir, ".config");
  const currentCache = launchEnv.XDG_CACHE_HOME || path.join(homeDir, ".cache");
  if (!isWritableDir(currentConfig) || !isWritableDir(currentCache)) {
    const xdgBase = path.join(opts.out, "xdg");
    fs.mkdirSync(path.join(xdgBase, "config"), { recursive: true });
    fs.mkdirSync(path.join(xdgBase, "cache"), { recursive: true });
    if (!isWritableDir(currentConfig)) launchEnv.XDG_CONFIG_HOME = path.join(xdgBase, "config");
    if (!isWritableDir(currentCache)) launchEnv.XDG_CACHE_HOME = path.join(xdgBase, "cache");
  }

  const browser = await chromium.launch({ executablePath, env: launchEnv });
  try {
    // 1. Standard viewport pass across all #/gaya groups and states
    for (const vp of opts.viewports) {
      const vpLabel = `${vp.width}x${vp.height}`;
      const context = await browser.newContext({
        viewport: vp,
        serviceWorkers: "block",
      });
      const { page, isolationErrors, pageErrors, blockedExternal, blockedApi } = await setupIsolatedPage(
        context,
        allowedOrigin
      );

      await page.goto(`${opts.url}/#/gaya`);
      const groupSelect = page.locator("select").first();
      const stateSelect = page.locator("select").nth(1);
      await groupSelect.waitFor();
      await page.evaluate(() => document.fonts.ready);

      const groups = await groupSelect.locator("option").allTextContents();
      for (const group of groups) {
        await groupSelect.selectOption(group);
        const states = await stateSelect.locator("option").allTextContents();

        for (let idx = 0; idx < states.length; idx += 1) {
          const stateLabel = states[idx];
          await stateSelect.selectOption(String(idx));
          await page.evaluate(() => document.fonts.ready);
          const viewName = `#/gaya:${group}:${stateLabel}`;

          const res = await auditCurrentView(
            page,
            { view: viewName, viewport: vpLabel, group, state: stateLabel },
            { checkTab: true }
          );

          report.findings.push(...res.findings);
          report.manualReview.push(...res.manualReview);

          let menuKbd = null;
          let dialogTrap = null;
          if (group === "Menu" && idx === 0) {
            menuKbd = await checkMenuKeyboard(page);
            report.findings.push(
              ...tagFindings(menuKbd.findings, { view: viewName, viewport: vpLabel })
            );

            dialogTrap = await checkSettingsDialogTrapAndRestore(page);
            report.findings.push(
              ...tagFindings(dialogTrap.findings, { view: viewName, viewport: vpLabel })
            );

            // Audit inside open settings dialog
            await page.locator(".gear").focus();
            await page.keyboard.press("Enter");
            const insideDialog = await auditCurrentView(
              page,
              { view: `${viewName}[settings-dialog]`, viewport: vpLabel, group, state: stateLabel },
              { checkTab: false }
            );
            report.findings.push(...insideDialog.findings);
            report.manualReview.push(...insideDialog.manualReview);
            await page.keyboard.press("Escape");
          }

          report.runs.push({
            view: viewName,
            viewport: vpLabel,
            counts: res.counts,
            menuKbd: menuKbd ? { itemCount: menuKbd.itemCount, skipped: menuKbd.skipped } : undefined,
            dialogTrap: dialogTrap ? { opened: dialogTrap.opened, nativeChromeCycle: dialogTrap.nativeChromeCycle, dialogMeta: dialogTrap.dialogMeta } : undefined,
          });
        }
      }

      // Optional production screen check (--screen)
      for (const route of opts.screens) {
        const hash = route.startsWith("#") ? route : `#${route.startsWith("/") ? "" : "/"}${route}`;
        // The whole tree has to be on screen for its names to be measured.
        await page.setViewportSize(hash === "#/skill" ? { width: Math.max(vp.width, 2800), height: 3200 } : vp);
        // A new hash alone would keep the old page alive.
        await page.goto("about:blank");
        await page.goto(`${opts.url}/${hash}`);
        await page.waitForSelector("main, header, h1", { timeout: 6000 });
        await page.evaluate(() => document.fonts.ready);
        const res = await auditCurrentView(
          page,
          { view: `screen:${hash}`, viewport: vpLabel },
          { checkTab: true }
        );
        report.findings.push(...res.findings);
        report.manualReview.push(...res.manualReview);
        report.runs.push({ view: `screen:${hash}`, viewport: vpLabel, counts: res.counts });
      }

      const lsKeys = await page.evaluate(() => Object.keys(localStorage));
      for (const k of lsKeys) {
        if (!report.isolation.localStorageKeys.includes(k)) {
          report.isolation.localStorageKeys.push(k);
        }
        if (k !== "rpn.learn.settings.v1") {
          isolationErrors.push(`Unexpected localStorage key: ${k}`);
        }
      }

      report.isolation.isolationErrors.push(...isolationErrors);
      report.isolation.pageErrors.push(...pageErrors);
      report.isolation.blockedExternalCount += blockedExternal.length;
      report.isolation.blockedApiCount += blockedApi.length;
      await context.close();
    }

    // 2. Reduced motion checks: (a) OS prefers-reduced-motion: reduce, (b) data-motion="off"
    const motionVp = opts.viewports[0] || { width: 1395, height: 700 };
    const motionVpLabel = `${motionVp.width}x${motionVp.height}`;

    {
      const rmContext = await browser.newContext({
        viewport: motionVp,
        reducedMotion: "reduce",
        serviceWorkers: "block",
      });
      const { page, isolationErrors, pageErrors } = await setupIsolatedPage(
        rmContext,
        allowedOrigin
      );
      await page.goto(`${opts.url}/#/gaya`);
      const groupSelect = page.locator("select").first();
      await groupSelect.waitFor();
      for (const group of await groupSelect.locator("option").allTextContents()) {
        await groupSelect.selectOption(group);
        await page.evaluate(() => document.fonts.ready);
        const rm = await checkReducedMotion(page, "prefers-reduced-motion: reduce");
        report.runs.push({
          view: `#/gaya:${group}:reducedMotion`,
          viewport: motionVpLabel,
          motionTelemetry: {
            mode: rm.mode,
            dataMotion: rm.dataMotion,
            prefersReducedMotionMatch: rm.prefersReducedMotionMatch,
            subMsClampedCount: rm.subMsClampedCount,
          },
        });
        report.findings.push(
          ...tagFindings(rm.findings, {
            view: `#/gaya:${group}:reducedMotion`,
            viewport: motionVpLabel,
          })
        );
      }
      for (const route of opts.screens) {
        await page.goto("about:blank");
        await page.goto(`${opts.url}/${route}`);
        await page.waitForSelector("h1", { state: "attached" });
        const rm = await checkReducedMotion(page, "prefers-reduced-motion: reduce");
        report.findings.push(...tagFindings(rm.findings, { view: `screen:${route}:reducedMotion`, viewport: motionVpLabel }));
      }
      report.isolation.isolationErrors.push(...isolationErrors);
      report.isolation.pageErrors.push(...pageErrors);
      await rmContext.close();
    }

    {
      const dmContext = await browser.newContext({
        viewport: motionVp,
        reducedMotion: "no-preference",
        serviceWorkers: "block",
      });
      const { page, isolationErrors, pageErrors } = await setupIsolatedPage(
        dmContext,
        allowedOrigin
      );
      await page.goto(`${opts.url}/#/gaya`);
      await page.locator(".gear").waitFor();
      // Turn off motion via actual settings dialog UI ("Gerak: Mati")
      await page.locator(".gear").click();
      const gerakGroup = page.locator("dialog.settings fieldset", { hasText: "Gerak" });
      await gerakGroup.getByRole("button", { name: "Mati", exact: true }).click();
      await page.getByRole("button", { name: "Selesai", exact: true }).click();

      const groupSelect = page.locator("select").first();
      for (const group of await groupSelect.locator("option").allTextContents()) {
        await groupSelect.selectOption(group);
        await page.evaluate(() => document.fonts.ready);
        const dm = await checkReducedMotion(page, 'data-motion="off"');
        report.runs.push({
          view: `#/gaya:${group}:data-motion-off`,
          viewport: motionVpLabel,
          motionTelemetry: {
            mode: dm.mode,
            dataMotion: dm.dataMotion,
            prefersReducedMotionMatch: dm.prefersReducedMotionMatch,
            subMsClampedCount: dm.subMsClampedCount,
          },
        });
        report.findings.push(
          ...tagFindings(dm.findings, {
            view: `#/gaya:${group}:data-motion-off`,
            viewport: motionVpLabel,
          })
        );
      }
      for (const route of opts.screens) {
        await page.goto("about:blank");
        await page.goto(`${opts.url}/${route}`);
        await page.waitForSelector("h1", { state: "attached" });
        const dm = await checkReducedMotion(page, 'data-motion="off"');
        report.findings.push(...tagFindings(dm.findings, { view: `screen:${route}:data-motion-off`, viewport: motionVpLabel }));
      }
      const dmLsKeys = await page.evaluate(() => Object.keys(localStorage));
      for (const k of dmLsKeys) {
        if (!report.isolation.localStorageKeys.includes(k)) {
          report.isolation.localStorageKeys.push(k);
        }
        if (k !== "rpn.learn.settings.v1") {
          isolationErrors.push(`Unexpected localStorage key: ${k}`);
        }
      }
      report.isolation.isolationErrors.push(...isolationErrors);
      report.isolation.pageErrors.push(...pageErrors);
      await dmContext.close();
    }
  } finally {
    await browser.close();
  }

  report.summary = summarizeReport(report);

  fs.mkdirSync(opts.out, { recursive: true });
  const jsonPath = path.join(opts.out, "accessibility-report.json");
  const mdPath = path.join(opts.out, "accessibility-summary.md");
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));
  fs.writeFileSync(mdPath, renderMarkdown(report));

  console.log(
    `[a11y] commit=${report.meta.commit} ` +
      `blocking=${report.summary.blockingCount} (critical=${report.summary.byImpact.critical}, serious=${report.summary.byImpact.serious}) ` +
      `moderate=${report.summary.byImpact.moderate} minor=${report.summary.byImpact.minor} ` +
      `manualReview=${report.summary.manualReviewCount} isolationErrors=${report.isolation.isolationErrors.length}`
  );
  console.log(`[a11y] JSON report: ${jsonPath}`);
  console.log(`[a11y] MD summary : ${mdPath}`);

  const hasIsolationFailure =
    report.isolation.isolationErrors.length > 0 || report.isolation.pageErrors.length > 0;
  if (!opts.reportOnly && (report.summary.blockingCount > 0 || hasIsolationFailure)) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("[a11y] Fatal error:", err);
  process.exitCode = 1;
});
