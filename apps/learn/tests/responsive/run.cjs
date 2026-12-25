#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("./config.cjs");
const { launchBrowser, createIsolatedContext } = require("./playwright.cjs");
const { settle } = require("../browser.cjs");
const {
  waitForScreenReady,
  checkHorizontalOverflow,
  checkClippedElements,
  checkUnreachableControls,
  checkTouchTargets,
  snapshotTextMetrics,
  evaluateFontScaling,
  checkTextures,
  checkFontLoadShift,
} = require("./checks.cjs");
const { compareDirectories } = require("./compare.cjs");

function printHelp() {
  console.log(`RPN Responsive Regression Harness (F04-A)

Usage:
  node apps/learn/tests/responsive/run.cjs [options]

Options:
  --dev-url <url>        Dev server URL (default: http://127.0.0.1:4610)
  --prod-url <url>       Prod preview URL (default: http://127.0.0.1:4611)
  --url <url>            Override both dev and prod URLs
  --dev-port <port>      Shorthand for http://127.0.0.1:<port>
  --prod-port <port>     Shorthand for http://127.0.0.1:<port>
  --screens <list>       Comma-separated presets: gallery,menu,notes,lesson,tree
  --routes <list>        Comma-separated custom routes (e.g. /#/isi,/#/jarak)
  --route-source <src>   Server for --routes: dev | prod (default: prod)
  --viewports <list>     Comma-separated presets or WxH[:touch|desktop]
  --out <dir>            Output directory for screenshots & report (default: /tmp/rpn-f04a-out)
  --compare <dir>        Compare captured screenshots against baseline dir
  --no-screenshots       Skip saving PNG screenshots
  --skip-cls             Skip font-load layout shift checks
  --skip-textures        Skip full/light/off texture checks
  --skip-font-scale      Skip data-size=big scaling checks
  --report-only          Exit 0 even when findings are detected
  --strict               Exit 1 when any check fails (default)
  -h, --help             Show this help
`);
}

function recordCheck(stats, category, id, result) {
  if (!stats[category]) stats[category] = { passed: 0, failed: 0, findings: [] };
  if (result.pass) {
    stats[category].passed++;
  } else {
    stats[category].failed++;
    stats[category].findings.push({ id, ...result });
  }
}

async function runLayoutChecks(page, viewport) {
  const overflow = await checkHorizontalOverflow(page);
  const clipped = await checkClippedElements(page);
  const unreachable = await checkUnreachableControls(page);
  const touch = await checkTouchTargets(page, viewport);
  return { overflow, clipped, unreachable, touch };
}

async function runGalleryViewport(browser, opts, screen, viewport, stats, screenshotDir) {
  const origin = opts.devUrl;
  const allowedOrigins = [opts.devUrl, opts.prodUrl];

  const { context, page, assertCleanIsolation } = await createIsolatedContext(browser, {
    viewport,
    allowedOrigins,
    texture: "full",
    size: "normal",
    motion: "off",
    failOnApiRequest: true,
  });

  try {
    await waitForScreenReady(page, screen, origin);
    const groupSelect = page.locator("select").first();
    const stateSelect = page.locator("select").nth(1);
    const groupNames = await groupSelect.locator("option").allTextContents();

    let normalSnapshot = null;

    for (const groupName of groupNames) {
      await groupSelect.selectOption(groupName);
      const stateLabels = await stateSelect.locator("option").allTextContents();

      for (let i = 0; i < stateLabels.length; i++) {
        await stateSelect.selectOption(String(i));
        await page.evaluate(() => document.fonts.ready);

        const caseId = `gallery-${groupName.toLowerCase()}-${i}@${viewport.id}-normal`;
        const res = await runLayoutChecks(page, viewport);
        recordCheck(stats, "overflow", caseId, res.overflow);
        recordCheck(stats, "clipped", caseId, res.clipped);
        recordCheck(stats, "unreachable", caseId, res.unreachable);
        recordCheck(stats, "touch", caseId, res.touch);

        if (groupName === "Menu" && i === 0 && !opts.skipFontScale) {
          normalSnapshot = await snapshotTextMetrics(page);
        }

        if (opts.screenshots && i === 0) {
          await page.evaluate(
            () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
          );
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({
            path: path.join(screenshotDir, `${screen.id}-${groupName.toLowerCase()}-${viewport.id}-normal.png`),
            fullPage: true,
            animations: "disabled",
          });
        }
      }
    }

    if (!opts.skipFontScale) {
      await groupSelect.selectOption("Menu");
      await stateSelect.selectOption("0");
      await page.locator(".gear").click();
      await page.getByRole("button", { name: "Besar", exact: true }).click();
      await page.getByRole("button", { name: "Selesai" }).click();
      await page.evaluate(() => document.fonts.ready);
      await settle(page);

      const bigSnapshot = await snapshotTextMetrics(page, { probeStaticPx: true });
      if (normalSnapshot) {
        const scaleRes = evaluateFontScaling(normalSnapshot, bigSnapshot);
        recordCheck(stats, "fontScale", `gallery-menu-0@${viewport.id}-big`, scaleRes);
      }

      for (const groupName of groupNames) {
        await groupSelect.selectOption(groupName);
        await stateSelect.selectOption("0");
        await page.evaluate(() => document.fonts.ready);

        const bigId = `gallery-${groupName.toLowerCase()}-0@${viewport.id}-big`;
        const res = await runLayoutChecks(page, viewport);
        recordCheck(stats, "overflow", bigId, res.overflow);
        recordCheck(stats, "clipped", bigId, res.clipped);
        recordCheck(stats, "unreachable", bigId, res.unreachable);
        recordCheck(stats, "touch", bigId, res.touch);
      }
    }

    if (!opts.skipTextures && viewport.id === opts.viewports[0].id) {
      await groupSelect.selectOption("Menu");
      await stateSelect.selectOption("0");
      const texRes = await checkTextures(page, screen);
      recordCheck(stats, "textures", `${screen.id}@${viewport.id}`, texRes);
    }

    const isoErrors = await assertCleanIsolation();
    recordCheck(stats, "isolation", `${screen.id}@${viewport.id}`, {
      pass: isoErrors.length === 0,
      errors: isoErrors,
    });
  } finally {
    await context.close();
  }
}

async function runStandardScreenViewport(browser, opts, screen, viewport, stats, screenshotDir) {
  const origin = screen.source === "dev" ? opts.devUrl : opts.prodUrl;
  const allowedOrigins = [opts.devUrl, opts.prodUrl];

  // 1. Normal size (full texture)
  let normalSnapshot = null;
  {
    const { context, page, assertCleanIsolation } = await createIsolatedContext(browser, {
      viewport,
      allowedOrigins,
      texture: "full",
      size: "normal",
      motion: "off",
    });

    try {
      await waitForScreenReady(page, screen, origin);
      const caseId = `${screen.id}@${viewport.id}-normal`;
      const res = await runLayoutChecks(page, viewport);
      recordCheck(stats, "overflow", caseId, res.overflow);
      recordCheck(stats, "clipped", caseId, res.clipped);
      recordCheck(stats, "unreachable", caseId, res.unreachable);
      recordCheck(stats, "touch", caseId, res.touch);

      if (!opts.skipFontScale) {
        normalSnapshot = await snapshotTextMetrics(page);
      }

      if (opts.screenshots) {
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        );
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: path.join(screenshotDir, `${screen.id}-${viewport.id}-full-normal.png`),
          animations: "disabled",
        });
      }

      if (!opts.skipTextures && viewport.id === opts.viewports[0].id) {
        const texRes = await checkTextures(page, screen);
        recordCheck(stats, "textures", `${screen.id}@${viewport.id}`, texRes);
      }

      const isoErrors = await assertCleanIsolation();
      recordCheck(stats, "isolation", `${caseId}`, {
        pass: isoErrors.length === 0,
        errors: isoErrors,
      });
    } finally {
      await context.close();
    }
  }

  // 2. Big text size (118%)
  if (!opts.skipFontScale) {
    const { context, page, assertCleanIsolation } = await createIsolatedContext(browser, {
      viewport,
      allowedOrigins,
      texture: "full",
      size: "big",
      motion: "off",
    });

    try {
      await waitForScreenReady(page, screen, origin);
      const bigId = `${screen.id}@${viewport.id}-big`;

      if (normalSnapshot) {
        const bigSnapshot = await snapshotTextMetrics(page, { probeStaticPx: true });
        const scaleRes = evaluateFontScaling(normalSnapshot, bigSnapshot);
        recordCheck(stats, "fontScale", bigId, scaleRes);
      }

      const res = await runLayoutChecks(page, viewport);
      recordCheck(stats, "overflow", bigId, res.overflow);
      recordCheck(stats, "clipped", bigId, res.clipped);
      recordCheck(stats, "unreachable", bigId, res.unreachable);
      recordCheck(stats, "touch", bigId, res.touch);

      if (opts.screenshots) {
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        );
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: path.join(screenshotDir, `${screen.id}-${viewport.id}-full-big.png`),
          animations: "disabled",
        });
      }

      const isoErrors = await assertCleanIsolation();
      recordCheck(stats, "isolation", `${bigId}`, {
        pass: isoErrors.length === 0,
        errors: isoErrors,
      });
    } finally {
      await context.close();
    }
  }

  // 3. Delayed font-load layout shift check
  if (!opts.skipCls) {
    const clsRes = await checkFontLoadShift(browser, {
      screen,
      origin,
      viewport,
      allowedOrigins,
    });
    recordCheck(stats, "cls", `${screen.id}@${viewport.id}`, clsRes);
  }
}

function summarizeReport(stats, compareSummary) {
  const categories = ["overflow", "clipped", "unreachable", "touch", "fontScale", "textures", "cls", "isolation"];
  let totalPassed = 0;
  let totalFailed = 0;

  console.log("\n=== Responsive Regression Summary ===");
  for (const cat of categories) {
    const s = stats[cat];
    if (!s) continue;
    totalPassed += s.passed;
    totalFailed += s.failed;
    const status = s.failed === 0 ? "PASS" : "FAIL";
    console.log(`[${status}] ${cat.padEnd(12)} pass=${s.passed} fail=${s.failed}`);
    for (const f of s.findings.slice(0, 5)) {
      console.log(`   -> ${f.id}: ${formatFinding(cat, f)}`);
    }
    if (s.findings.length > 5) {
      console.log(`   -> ... and ${s.findings.length - 5} more (see report.json)`);
    }
  }

  if (compareSummary) {
    const cmpStatus = compareSummary.pass ? "PASS" : "FAIL";
    console.log(
      `[${cmpStatus}] screenshots  compared=${compareSummary.comparedCount} identical=${compareSummary.identicalCount} changed=${compareSummary.changedCount} missing=${compareSummary.missingInCandidate.length}`
    );
    if (!compareSummary.pass) totalFailed++;
    else totalPassed++;
  }

  console.log(`Total checks: ${totalPassed} passed, ${totalFailed} failed\n`);
  return totalFailed === 0;
}

function formatFinding(cat, f) {
  if (cat === "overflow") {
    const top = f.offenders?.[0];
    return `overflow=${f.overflowPx}px (${f.scrollWidth}>${f.innerWidth})${top ? ` [${top.selector} right=${top.right}]` : ""}`;
  }
  if (cat === "clipped") {
    const top = f.items?.[0];
    return `${f.count} clipped${top ? ` [${top.kind} ${top.selector} "${top.text}"]` : ""}`;
  }
  if (cat === "unreachable") {
    const top = f.items?.[0];
    return `${f.count} unreachable${top ? ` [${top.reason} ${top.selector} "${top.label}"${top.hitBy ? ` hit=${top.hitBy}` : ""}]` : ""}`;
  }
  if (cat === "touch") {
    const top = f.items?.[0];
    return `${f.count} <44px${top ? ` [${top.selector} ${top.width}x${top.height} "${top.label}"]` : ""}`;
  }
  if (cat === "fontScale") {
    const top = f.nonScaling?.[0];
    return `root=${f.rootRatio}x, ${f.nonScalingCount} static elements${top ? ` [${top.selector} ${top.normalPx}->${top.bigPx}px "${top.text}"]` : ""}`;
  }
  if (cat === "textures") return `failures=${f.failures.join(", ")}`;
  if (cat === "cls") return `CLS=${f.clsScore}, maxRectDelta=${f.maxRectDeltaPx}px`;
  if (cat === "isolation") return f.errors.join("; ");
  return JSON.stringify(f);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const screenshotDir = path.join(opts.outDir, "screenshots");
  const diffDir = path.join(opts.outDir, "diffs");
  fs.mkdirSync(opts.outDir, { recursive: true });
  if (opts.screenshots) fs.mkdirSync(screenshotDir, { recursive: true });

  const stats = {};
  const browser = await launchBrowser();
  let compareSummary = null;

  try {
    console.log(
      `Running F04-A harness across ${opts.targets.length} screen(s) x ${opts.viewports.length} viewport(s)...`
    );

    // The gallery takes longest, so it goes first.
    const jobs = opts.targets.flatMap((screen) => opts.viewports.map((viewport) => [screen, viewport])).sort(([a], [b]) => (b.kind === "gallery") - (a.kind === "gallery"));
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let job; (job = jobs.shift());) {
        const [screen, viewport] = job;
        await (screen.kind === "gallery" ? runGalleryViewport : runStandardScreenViewport)(browser, opts, screen, viewport, stats, screenshotDir);
      }
    }));
    // Whoever finishes first is a matter of luck; the report keeps one order.
    for (const one of Object.values(stats)) one.findings.sort((a, b) => a.id.localeCompare(b.id));

    if (opts.compareDir && opts.screenshots) {
      compareSummary = await compareDirectories(opts.compareDir, screenshotDir, diffDir, { browser });
    }
  } finally {
    await browser.close();
  }

  const report = {
    generatedAt: new Date().toISOString(),
    devUrl: opts.devUrl,
    prodUrl: opts.prodUrl,
    viewports: opts.viewports,
    screens: opts.targets,
    stats,
    compareSummary,
  };
  const reportPath = path.join(opts.outDir, "report.json");
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`Report written to ${reportPath}`);

  const allPassed = summarizeReport(stats, compareSummary);
  if (!allPassed && !opts.reportOnly) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
