"use strict";

const { createIsolatedSession, summarizeWindow } = require("./cdp.cjs");

const SCENARIO_ORDER = [
  "motion-off",
  "motion-on",
  "zoom-sweep",
  "pan-fast",
  "open-close",
  "cpu-throttle-6x",
  "pinch",
  "pinch-low",
];

/**
 * Mounts `/` first so fonts settle before entering `#/skill` (matching tokens/check.cjs).
 */
async function openSkillTree(page, baseUrl) {
  await page.goto(baseUrl + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("h1", { state: "attached", timeout: 8000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    location.hash = "/skill";
  });
  await page.locator(".map .world .node").first().waitFor({ state: "attached", timeout: 8000 });
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].filter((img) => img.loading !== "lazy").map((img) => img.decode().catch(() => {}))
    );
    await document.fonts.ready;
  });
  await page.waitForTimeout(500);
}

async function getPaneBox(page) {
  const box = await page.locator(".map .pane").boundingBox();
  if (!box || box.width < 40 || box.height < 40) {
    throw new Error(`Invalid .map .pane bounding box: ${JSON.stringify(box)}`);
  }
  return box;
}

async function measureWindow(session, { trackInputLatency = false } = {}, actionFn) {
  const cdpBefore = await session.getMetricsMap();
  const t0 = performance.now();
  await session.page.evaluate(
    (opts) => window.__perf.start(opts),
    { trackInputLatency }
  );
  await actionFn();
  const perfData = await session.page.evaluate(() => window.__perf.stop());
  const elapsedMs = performance.now() - t0;
  const cdpAfter = await session.getMetricsMap();
  return summarizeWindow(perfData, cdpBefore, cdpAfter, elapsedMs);
}

/**
 * Scenario 1: Gerak Mati (motion: "off") at #/skill
 */
async function runMotionOff(browser, options) {
  const { baseUrl, viewport, deviceScaleFactor, durationMs = 4000, enableCanvasProxy = true } = options;
  const session = await createIsolatedSession(browser, {
    baseUrl,
    viewport,
    deviceScaleFactor,
    settings: { texture: "full", motion: "off", size: "normal" },
    enableCanvasProxy,
  });

  try {
    await openSkillTree(session.page, baseUrl);
    const renderer = await session.probeRenderer();
    const summary = await measureWindow(session, { trackInputLatency: false }, async () => {
      await session.page.waitForTimeout(durationMs);
    });
    return {
      scenario: "motion-off",
      renderer,
      metrics: summary,
      pageErrors: session.pageErrors,
      failedRequests: session.failedRequests,
    };
  } finally {
    await session.close();
  }
}

/**
 * Scenario 2: Gerak Hidup (motion: "on") at #/skill
 */
async function runMotionOn(browser, options) {
  const { baseUrl, viewport, deviceScaleFactor, durationMs = 4000, enableCanvasProxy = true } = options;
  const session = await createIsolatedSession(browser, {
    baseUrl,
    viewport,
    deviceScaleFactor,
    settings: { texture: "full", motion: "on", size: "normal" },
    enableCanvasProxy,
  });

  try {
    await openSkillTree(session.page, baseUrl);
    const renderer = await session.probeRenderer();
    const summary = await measureWindow(session, { trackInputLatency: false }, async () => {
      await session.page.waitForTimeout(durationMs);
    });
    return {
      scenario: "motion-on",
      renderer,
      metrics: summary,
      pageErrors: session.pageErrors,
      failedRequests: session.failedRequests,
    };
  } finally {
    await session.close();
  }
}

/**
 * Helper to drive wheel zoom sweep across SkillTree's [0.03, 1.7] range.
 * SkillTree.tsx treats deltaY >= 100 as mouse wheel zoom: by = Math.exp(-deltaY * 0.0015).
 * Default home k ~0.85: 20 steps of +120 reaches 0.03, 24 steps of -120 reaches 1.7,
 * 24 steps of +120 returns to 0.03, 20 steps of -120 returns near 0.85.
 */
async function performZoomSweep(page, box, { cycles = 1, stepDelayMs = 18 } = {}) {
  const cx = box.x + box.width * 0.5;
  const cy = box.y + box.height * 0.45;
  await page.mouse.move(cx, cy);

  const steps = [];
  for (let c = 0; c < cycles; c++) {
    for (let i = 0; i < 20; i++) steps.push(120);   // ~0.85 -> 0.03
    for (let i = 0; i < 24; i++) steps.push(-120);  // 0.03 -> 1.70
    for (let i = 0; i < 24; i++) steps.push(120);   // 1.70 -> 0.03
    for (let i = 0; i < 20; i++) steps.push(-120);  // 0.03 -> ~0.85
  }

  for (const dy of steps) {
    await page.mouse.wheel(0, dy);
    if (stepDelayMs > 0) {
      await page.waitForTimeout(stepDelayMs);
    }
  }
  await page.waitForTimeout(80);
}

/**
 * Scenario 3: Zoom berulang at #/skill
 */
async function runZoomSweep(browser, options) {
  const { baseUrl, viewport, deviceScaleFactor, enableCanvasProxy = true } = options;
  const session = await createIsolatedSession(browser, {
    baseUrl,
    viewport,
    deviceScaleFactor,
    settings: { texture: "full", motion: "on", size: "normal" },
    enableCanvasProxy,
  });

  try {
    await openSkillTree(session.page, baseUrl);
    const box = await getPaneBox(session.page);
    const summary = await measureWindow(session, { trackInputLatency: true }, async () => {
      await performZoomSweep(session.page, box, { cycles: 1, stepDelayMs: 18 });
    });
    return {
      scenario: "zoom-sweep",
      metrics: summary,
      pageErrors: session.pageErrors,
      failedRequests: session.failedRequests,
    };
  } finally {
    await session.close();
  }
}

/**
 * Helper to execute fast pointermove drags across the skill tree canvas.
 */
async function performFastPan(page, box, { sweeps = 4, stepsPerSweep = 24, stepDelayMs = 8 } = {}) {
  const safeLeft = box.x + box.width * 0.2;
  const safeRight = box.x + box.width * 0.8;
  const safeTop = box.y + box.height * 0.25;
  const safeBottom = box.y + box.height * 0.72;
  const midX = (safeLeft + safeRight) / 2;
  const midY = (safeTop + safeBottom) / 2;

  const waypoints = [];
  for (let s = 0; s < sweeps; s++) {
    waypoints.push(
      [safeRight, midY - 60],
      [safeLeft, midY + 60],
      [midX - 50, safeBottom],
      [midX + 50, safeTop]
    );
  }
  waypoints.push([midX, midY]);

  await page.mouse.move(midX, midY);
  await page.mouse.down();
  let curX = midX;
  let curY = midY;

  for (const [targetX, targetY] of waypoints) {
    for (let i = 1; i <= stepsPerSweep; i++) {
      const t = i / stepsPerSweep;
      const nx = curX + (targetX - curX) * t;
      const ny = curY + (targetY - curY) * t;
      await page.mouse.move(nx, ny, { steps: 1 });
      if (stepDelayMs > 0) {
        await page.waitForTimeout(stepDelayMs);
      }
    }
    curX = targetX;
    curY = targetY;
  }

  await page.mouse.up();
  await page.waitForTimeout(80);
}

/**
 * Scenario 4: Pan cepat at #/skill
 */
async function runPanFast(browser, options) {
  const { baseUrl, viewport, deviceScaleFactor, enableCanvasProxy = true } = options;
  const session = await createIsolatedSession(browser, {
    baseUrl,
    viewport,
    deviceScaleFactor,
    settings: { texture: "full", motion: "on", size: "normal" },
    enableCanvasProxy,
  });

  try {
    await openSkillTree(session.page, baseUrl);
    const box = await getPaneBox(session.page);
    const summary = await measureWindow(session, { trackInputLatency: true }, async () => {
      await performFastPan(session.page, box, { sweeps: 3, stepsPerSweep: 20, stepDelayMs: 8 });
    });
    return {
      scenario: "pan-fast",
      metrics: summary,
      pageErrors: session.pageErrors,
      failedRequests: session.failedRequests,
    };
  } finally {
    await session.close();
  }
}

/**
 * Scenario 5: Buka-tutup skill tree (/ <-> #/skill across N cycles)
 */
async function runOpenClose(browser, options) {
  const { baseUrl, viewport, deviceScaleFactor, cycles = 5, enableCanvasProxy = true } = options;
  const session = await createIsolatedSession(browser, {
    baseUrl,
    viewport,
    deviceScaleFactor,
    settings: { texture: "full", motion: "on", size: "normal" },
    enableCanvasProxy,
  });

  try {
    // Load Menu and run 1 warmup cycle so module & image caches stabilize before measuring retention
    await session.page.goto(baseUrl + "/", { waitUntil: "domcontentloaded" });
    await session.page.waitForSelector(".home nav h1", { state: "attached", timeout: 8000 });
    await session.page.evaluate(() => document.fonts.ready);

    await session.page.locator('.home a[href="#/skill"]').first().click();
    await session.page.locator(".map .world .node").first().waitFor({ state: "attached", timeout: 8000 });
    await session.page.waitForTimeout(200);
    await session.page.locator('.map .bar a[href="#/"]:not(.brand)').first().click();
    await session.page.locator(".home nav h1").waitFor({ state: "attached", timeout: 8000 });
    await session.page.waitForTimeout(200);

    const gcSupported = await session.collectGarbage();
    await session.page.waitForTimeout(150);
    const cdpBefore = await session.getMetricsMap();
    const domBefore = await session.page.evaluate(() => window.__perf.snapshotCounts());

    const cycleTimes = [];
    const windowSummary = await measureWindow(session, { trackInputLatency: false }, async () => {
      for (let i = 0; i < cycles; i++) {
        const c0 = performance.now();
        await session.page.locator('.home a[href="#/skill"]').first().click();
        await session.page.locator(".map .world .node").first().waitFor({ state: "attached", timeout: 8000 });
        await session.page.waitForTimeout(120);
        await session.page.locator('.map .bar a[href="#/"]:not(.brand)').first().click();
        await session.page.locator(".home nav h1").waitFor({ state: "attached", timeout: 8000 });
        await session.page.waitForTimeout(120);
        cycleTimes.push(performance.now() - c0);
      }
    });

    await session.collectGarbage();
    await session.page.waitForTimeout(150);
    const cdpAfter = await session.getMetricsMap();
    const domAfter = await session.page.evaluate(() => window.__perf.snapshotCounts());

    const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
    const jsHeapBeforeBytes = num(cdpBefore.JSHeapUsedSize);
    const jsHeapAfterBytes = num(cdpAfter.JSHeapUsedSize);
    const jsHeapDeltaBytes = jsHeapAfterBytes - jsHeapBeforeBytes;

    return {
      scenario: "open-close",
      metrics: {
        cycles,
        gcSupported,
        cycleDurationMeanMs: Number(
          (cycleTimes.reduce((a, b) => a + b, 0) / Math.max(1, cycleTimes.length)).toFixed(2)
        ),
        jsHeapBeforeBytes,
        jsHeapAfterBytes,
        jsHeapDeltaBytes,
        jsHeapDeltaKiB: Number((jsHeapDeltaBytes / 1024).toFixed(2)),
        nodesBefore: num(cdpBefore.Nodes),
        nodesAfter: num(cdpAfter.Nodes),
        nodesDelta: Math.round(num(cdpAfter.Nodes) - num(cdpBefore.Nodes)),
        listenersBefore: num(cdpBefore.JSEventListeners),
        listenersAfter: num(cdpAfter.JSEventListeners),
        listenersDelta: Math.round(num(cdpAfter.JSEventListeners) - num(cdpBefore.JSEventListeners)),
        domCanvasBefore: domBefore.domCanvasCount,
        domCanvasAfter: domAfter.domCanvasCount,
        domCanvasDelta: domAfter.domCanvasCount - domBefore.domCanvasCount,
        liveTrackedCanvasesBefore: domBefore.liveTrackedCanvases,
        liveTrackedCanvasesAfter: domAfter.liveTrackedCanvases,
        liveTrackedCanvasesDelta: domAfter.liveTrackedCanvases - domBefore.liveTrackedCanvases,
        pendingRafAfter: domAfter.pendingRafCount,
        scriptDurationMs: windowSummary.scriptDurationMs,
        taskDurationMs: windowSummary.taskDurationMs,
        longTasksCount: windowSummary.longTasksCount,
      },
      pageErrors: session.pageErrors,
      failedRequests: session.failedRequests,
    };
  } finally {
    await session.close();
  }
}

/**
 * Scenario 6: CPU throttle 6x (idle + pan + zoom under Emulation.setCPUThrottlingRate(6))
 */
async function runCpuThrottle6x(browser, options) {
  const { baseUrl, viewport, deviceScaleFactor, enableCanvasProxy = true } = options;
  const session = await createIsolatedSession(browser, {
    baseUrl,
    viewport,
    deviceScaleFactor,
    settings: { texture: "full", motion: "on", size: "normal" },
    enableCanvasProxy,
  });

  try {
    await openSkillTree(session.page, baseUrl);
    const box = await getPaneBox(session.page);
    await session.setCpuThrottle(6);
    await session.page.waitForTimeout(200);

    const summary = await measureWindow(session, { trackInputLatency: true }, async () => {
      // Brief idle under 6x CPU throttle
      await session.page.waitForTimeout(1200);
      // Fast pan under 6x CPU throttle
      await performFastPan(session.page, box, { sweeps: 2, stepsPerSweep: 14, stepDelayMs: 12 });
      // Zoom sweep under 6x CPU throttle
      await performZoomSweep(session.page, box, { cycles: 1, stepDelayMs: 22 });
    });

    return {
      scenario: "cpu-throttle-6x",
      metrics: {
        cpuThrottleRate: 6,
        ...summary,
      },
      pageErrors: session.pageErrors,
      failedRequests: session.failedRequests,
    };
  } finally {
    try {
      await session.setCpuThrottle(1);
    } catch {
      // ignore if closed
    }
    await session.close();
  }
}

/** Zoom the way a phone does it. A wheel jumps between a few sizes; two fingers pass through all of them. */
async function pinch(session, box) {
  const x = box.x + box.width / 2, y = box.y + box.height * 0.45;
  const send = (type, gap) => session.cdp.send("Input.dispatchTouchEvent", { type, touchPoints: gap === null ? [] : [{ x: x - gap, y, id: 1 }, { x: x + gap, y, id: 2 }] });
  for (const [from, to] of [[150, 20], [20, 150], [20, 150], [150, 20]]) {
    await send("touchStart", from);
    for (let i = 1; i <= 36; i++) await send("touchMove", from + ((to - from) * i) / 36);
    await send("touchEnd", null);
  }
  await session.page.waitForTimeout(80);
}
const runPinch = (name, rateOf) => async (browser, { baseUrl, enableCanvasProxy = true, lowRate }) => {
  // Always the size of a phone, whatever the other scenarios use.
  const session = await createIsolatedSession(browser, { baseUrl, viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, settings: { texture: "full", motion: "on", size: "normal" }, enableCanvasProxy });
  try {
    await openSkillTree(session.page, baseUrl);
    const box = await getPaneBox(session.page);
    await session.setCpuThrottle(rateOf(lowRate));
    const metrics = await measureWindow(session, { trackInputLatency: true }, () => pinch(session, box));
    return { scenario: name, metrics, pageErrors: session.pageErrors, failedRequests: session.failedRequests };
  } finally {
    await session.close();
  }
};

const SCENARIO_RUNNERS = {
  "motion-off": runMotionOff,
  "motion-on": runMotionOn,
  "zoom-sweep": runZoomSweep,
  "pan-fast": runPanFast,
  "open-close": runOpenClose,
  "cpu-throttle-6x": runCpuThrottle6x,
  pinch: runPinch("pinch", () => 1),
  // Kept for reading old reports. 6x is a different phone on every laptop, so the goal moved to pinch-low.
  "pinch-6x": runPinch("pinch-6x", () => 6),
  "pinch-low": runPinch("pinch-low", (low) => low),
};

module.exports = {
  SCENARIO_ORDER,
  SCENARIO_RUNNERS,
  // The same moves at other speeds, for mobile/ukur.cjs.
  openSkillTree,
  getPaneBox,
  measureWindow,
  performFastPan,
  pinch,
};
