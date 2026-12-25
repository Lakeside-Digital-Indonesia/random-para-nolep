"use strict";

// Plays the skill tree at a cheap phone's speed. The slowdown is searched the way DevTools calibrates "low-tier mobile".
// Only the main thread is slowed. The GPU, heat and memory stay a laptop's.

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { safeUrl } = require("../../browser.cjs");
const { launchBrowser, createIsolatedSession } = require("../cdp.cjs");
const { openSkillTree, getPaneBox, measureWindow, performFastPan, pinch } = require("../scenarios.cjs");
const { calibrate, middle, LOW_SCORE, MID_SCORE } = require("../calibrate.cjs");

const PHONE = { width: 360, height: 740 };
const SETTINGS = { texture: "full", motion: "on", size: "normal" };

/** A first visit: how long until the menu shows, and until the map can be touched. */
async function open(browser, baseUrl, rate) {
  const session = await createIsolatedSession(browser, { baseUrl, viewport: PHONE, deviceScaleFactor: 2, settings: SETTINGS });
  try {
    await session.setCpuThrottle(rate);
    await session.page.goto(baseUrl + "/", { waitUntil: "load", timeout: 60000 });
    await session.page.waitForSelector("h1", { state: "attached", timeout: 60000 });
    await session.page.evaluate(() => document.fonts.ready);
    await session.page.waitForTimeout(1000);
    const menu = await session.page.evaluate(() => new Promise((done) => {
      const paint = performance.getEntriesByName("first-contentful-paint")[0];
      let largest = 0, blocked = 0;
      new PerformanceObserver((list) => { for (const one of list.getEntries()) largest = Math.max(largest, one.startTime); }).observe({ type: "largest-contentful-paint", buffered: true });
      // What a long task takes beyond 50 ms is time a tap would have waited.
      new PerformanceObserver((list) => { for (const one of list.getEntries()) blocked += one.duration - 50; }).observe({ type: "longtask", buffered: true });
      setTimeout(() => done({ firstPaintMs: paint ? paint.startTime : null, largestPaintMs: largest || null, blockedMs: blocked }), 0);
    }));
    const toMapMs = await session.page.evaluate(() => new Promise((done) => {
      const from = performance.now();
      location.hash = "/skill";
      const look = () => (document.querySelector(".map .world .node") ? requestAnimationFrame(() => requestAnimationFrame(() => done(performance.now() - from))) : requestAnimationFrame(look));
      look();
    }));
    const round = (n) => (n === null ? null : Number(n.toFixed(1)));
    return { metrics: { firstPaintMs: round(menu.firstPaintMs), largestPaintMs: round(menu.largestPaintMs), blockedMs: round(menu.blockedMs), toMapMs: round(toMapMs) }, pageErrors: session.pageErrors };
  } finally {
    await session.close();
  }
}

/** Standing still, dragging and pinching on the map, each in a fresh page like the other scenarios. */
const MOVES = {
  diam: (session) => session.page.waitForTimeout(3000),
  geser: (session, box) => performFastPan(session.page, box, { sweeps: 3, stepsPerSweep: 20, stepDelayMs: 8 }),
  cubit: (session, box) => pinch(session, box),
};
async function move(browser, baseUrl, rate, name) {
  const session = await createIsolatedSession(browser, { baseUrl, viewport: PHONE, deviceScaleFactor: 2, settings: SETTINGS });
  try {
    await openSkillTree(session.page, baseUrl);
    const box = await getPaneBox(session.page);
    await session.setCpuThrottle(rate);
    const renderer = await session.probeRenderer();
    const metrics = await measureWindow(session, { trackInputLatency: name !== "diam" }, () => MOVES[name](session, box));
    return { metrics, renderer, pageErrors: session.pageErrors };
  } finally {
    await session.close();
  }
}

function gather(runs) {
  const median = {};
  for (const key of new Set(runs.flatMap((run) => Object.keys(run.metrics)))) median[key] = middle(runs.map((run) => run.metrics[key]));
  return { median, runs: runs.map((run) => run.metrics), pageErrors: [...new Set(runs.flatMap((run) => run.pageErrors))] };
}

function options(argv) {
  const opts = { url: null, against: null, gpu: "software", runs: 3, calibrations: 3, out: null };
  for (let i = 0; i < argv.length; i++) {
    const next = () => argv[++i];
    if (argv[i] === "--url") opts.url = next();
    else if (argv[i] === "--against") opts.against = next();
    else if (argv[i] === "--gpu") opts.gpu = next();
    else if (argv[i] === "--runs") opts.runs = Number(next());
    else if (argv[i] === "--calibrations") opts.calibrations = Number(next());
    else if (argv[i] === "--out") opts.out = next();
    else throw new Error(`Unknown option ${argv[i]}. Known: --url --against --gpu <software|auto> --runs --calibrations --out`);
  }
  if (!opts.url) throw new Error("Give the preview server with --url, for example --url http://127.0.0.1:4671");
  safeUrl(opts.url);
  if (opts.against) safeUrl(opts.against);
  return opts;
}

function print(tier, rate, side, scenes) {
  const { buka, diam, geser, cubit } = Object.fromEntries(Object.entries(scenes).map(([name, scene]) => [name, scene.median]));
  console.log(`[${tier} ${rate}x${side ? `, ${side}` : ""}]`);
  console.log(`  buka   first paint ${buka.firstPaintMs} ms | largest paint ${buka.largestPaintMs} ms | blocked ${buka.blockedMs} ms | menu to map ${buka.toMapMs} ms`);
  for (const [name, m] of [["diam", diam], ["geser", geser], ["cubit", cubit]]) {
    console.log(`  ${name.padEnd(6)} p50 ${m.frameTimeP50Ms} ms | p95 ${m.frameTimeP95Ms} ms | worst ${m.frameTimeMaxMs} ms | late >25ms ${m.droppedOver25ms}, >50ms ${m.droppedOver50ms} of ${m.rafCallbacks} | main thread ${m.taskDurationMs} ms, style ${m.recalcStyleCount}x, layout ${m.layoutCount}x | touch to frame p95 ${m.eventToFrameP95Ms} ms`);
  }
}

async function main() {
  const opts = options(process.argv.slice(2));
  const { browser, meta } = await launchBrowser({ gpuMode: opts.gpu, headless: true });
  const report = { schemaVersion: 1, timestamp: new Date().toISOString(), revision: execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim(), config: { url: opts.url, against: opts.against, viewport: PHONE, deviceScaleFactor: 2, runs: opts.runs }, environment: meta, targets: { low: LOW_SCORE, mid: MID_SCORE }, calibration: null, renderer: null, tiers: {} };
  // With --against, the two builds take turns run by run, so a laptop that speeds up or slows down hits both alike.
  const sides = [["tiers", opts.url], ...(opts.against ? [["against", opts.against]] : [])];
  if (opts.against) report.against = {};
  let failed = false;
  try {
    const found = (report.calibration = await calibrate(browser, opts.calibrations));
    console.log(`This machine scores ${found.own}. Mid-tier phone (${MID_SCORE}) at ${found.mid}x, low-tier phone (${LOW_SCORE}) at ${found.low}x.`);
    console.log(`  each search: ${found.tries.map((t) => `${t.mid}x/${t.low}x`).join("  ")}`);
    // 6x stays in, to read these numbers beside the old goal.
    for (const [tier, rate] of [["laptop", 1], ["menengah", found.mid], ["enam", 6], ["bawah", found.low]]) {
      const runs = Object.fromEntries(sides.map(([key]) => [key, { buka: [], ...Object.fromEntries(Object.keys(MOVES).map((name) => [name, []])) }]));
      for (const name of ["buka", ...Object.keys(MOVES)]) {
        for (let i = 0; i < opts.runs; i++) {
          for (const [key, url] of sides) runs[key][name].push(name === "buka" ? await open(browser, url, rate) : await move(browser, url, rate, name));
        }
      }
      for (const [key, url] of sides) {
        const scenes = Object.fromEntries(Object.entries(runs[key]).map(([name, list]) => [name, gather(list)]));
        report[key][tier] = { rate, scenes };
        report.renderer ??= runs[key].diam[0].renderer;
        print(tier, rate, opts.against ? url : "", scenes);
        for (const [name, scene] of Object.entries(scenes)) {
          if (scene.pageErrors.length) {
            failed = true;
            console.error(`  errors in ${name}: ${scene.pageErrors.join(" | ")}`);
          }
        }
      }
    }
  } finally {
    await browser.close();
  }
  if (opts.out) {
    fs.mkdirSync(path.dirname(opts.out), { recursive: true });
    fs.writeFileSync(opts.out, JSON.stringify(report, null, 2) + "\n");
    console.log(`Saved to ${opts.out}`);
  }
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
