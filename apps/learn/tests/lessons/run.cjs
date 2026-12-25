#!/usr/bin/env node
/**
 * Plays every web lesson from its answer key in kunci/, side by side. How a key is written is in main.cjs.
 * Also verifies the lesson registry count and prerequisite lock order in UI.
 *
 * Usage:
 *   node apps/learn/tests/lessons/run.cjs --url http://127.0.0.1:4710 [--viewport 360x740] [--json]
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {
  parseCli,
  readRegistry,
  launchChromium,
  createLessonContext,
  dismissBriefIfOpen,
  tapButton,
} = require("./common.cjs");

const { play } = require("./main.cjs");

async function verifyLockOrder(browser, opts) {
  const { web } = readRegistry();
  const stages = [
    { label: "fresh", passed: [], expectOpen: [] },
    { label: "after-penjawab", passed: ["penjawab"], expectOpen: ["isi"] },
    { label: "after-isi", passed: ["isi"], expectOpen: ["isi", "struktur", "alamat", "jarak"] },
    { label: "after-isi-jarak", passed: ["isi", "jarak"], expectOpen: ["isi", "struktur", "alamat", "jarak", "layar"] },
    { label: "after-isi-alamat", passed: ["isi", "alamat"], expectOpen: ["isi", "struktur", "alamat", "jarak", "online"] },
    { label: "after-struktur-layar", passed: ["isi", "jarak", "struktur", "layar"], expectOpen: ["isi", "struktur", "alamat", "jarak", "layar", "periksa-ai"] },
    { label: "after-all-prereqs", passed: ["isi", "jarak", "struktur", "layar", "alamat"], expectOpen: web.map((l) => l.id) },
  ];

  for (const stage of stages) {
    const { context, page, errors } = await createLessonContext(browser, opts.url, {
      width: opts.width,
      height: opts.height,
      prereqIds: stage.passed,
    });
    try {
      for (const lesson of web) {
        await page.goto(`${opts.url}/#/${lesson.id}`);
        await page.locator("h1").first().waitFor({ state: "visible" });
        await page.evaluate(() => document.fonts.ready);
        await dismissBriefIfOpen(page);
        const heading = (await page.locator("h1").first().textContent()).trim();
        const shouldOpen = stage.expectOpen.includes(lesson.id);
        if (shouldOpen) {
          assert.ok(!heading.includes("masih terkunci"), `[lock:${stage.label}] Expected ${lesson.id} open, got "${heading}"`);
        } else {
          assert.ok(heading.includes(`${lesson.name} masih terkunci`), `[lock:${stage.label}] Expected ${lesson.id} locked, got "${heading}"`);
        }
      }
      assert.deepEqual(errors, [], `Runtime errors during lock check ${stage.label}: ${errors.join("; ")}`);
    } finally {
      await context.close();
    }
  }
  return { status: "pass", stagesChecked: stages.length };
}

(async () => {
  const argv = process.argv.slice(2);
  const opts = parseCli(argv);
  let outFile = null;
  let only = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--out" && argv[i + 1]) outFile = argv[++i];
    if (argv[i] === "--only" && argv[i + 1]) only = new Set(argv[++i].split(","));
  }

  const { all, web } = readRegistry();
  const totalAllScenes = all.reduce((sum, l) => sum + l.sceneCount, 0);
  const totalWebScenes = web.reduce((sum, l) => sum + l.sceneCount, 0);

  const selected = web.filter((l) => !only || only.has(l.id));
  const browser = await launchChromium();
  const started = Date.now();
  try {
    const [lockResult, lessonResults] = await Promise.all([
      only && !only.has("kunci") ? Promise.resolve({ status: "skipped" }) : verifyLockOrder(browser, opts),
      Promise.all(selected.map((l) => play(browser, opts, l.id))),
    ]);

    const summary = {
      url: opts.url,
      viewport: opts.viewport,
      durationMs: Date.now() - started,
      registry: {
        totalLessons: all.length,
        totalScenes: totalAllScenes,
        excluded: all.filter((l) => !web.includes(l)).map((l) => l.id),
        webLessons: web.length,
        webScenes: totalWebScenes,
      },
      lockOrder: lockResult,
      lessons: lessonResults,
    };

    if (outFile) fs.writeFileSync(outFile, JSON.stringify(summary, null, 2));
    if (opts.json) {
      console.log(JSON.stringify(summary, null, 2));
    } else {
      console.log(lockResult.status === "skipped" ? "SKIP lock-order (add kunci to --only)" : `PASS lock-order (${lockResult.stagesChecked} stages)`);
      for (const r of lessonResults) {
        console.log(`PASS ${r.lesson}: ${r.scenes.length}/${r.totalScenes} scenes`);
      }
      console.log(`DONE ${lessonResults.length}/${web.length} web lessons (${totalWebScenes} scenes) in ${summary.durationMs}ms`);
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error("FAIL", err);
  process.exitCode = 1;
});
