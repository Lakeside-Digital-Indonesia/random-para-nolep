"use strict";

const os = require("node:os");
const { loadPlaywright, chromiumPath: resolveChromiumExecutable } = require("../browser.cjs");

function buildLaunchArgs(gpuMode = "software") {
  if (gpuMode === "software") {
    return ["--disable-gpu", "--num-raster-threads=1"];
  }
  if (gpuMode === "auto" || gpuMode === "hardware") {
    return [];
  }
  throw new Error(`Unknown gpuMode "${gpuMode}". Expected "software" or "auto".`);
}

async function launchBrowser({ gpuMode = "software", headless = true } = {}) {
  const { chromium } = loadPlaywright();
  const executablePath = resolveChromiumExecutable();
  const args = buildLaunchArgs(gpuMode);
  const browser = await chromium.launch({
    executablePath,
    headless,
    args,
  });
  return {
    browser,
    meta: {
      browserVersion: browser.version(),
      executablePath: executablePath || "playwright-default",
      gpuMode,
      launchArgs: args,
      headless,
      platform: `${os.platform()} ${os.release()} ${os.arch()}`,
      cpuModel: os.cpus()[0]?.model || "unknown",
      cpuCores: os.cpus().length,
    },
  };
}

/**
 * Non-invasive page instrumentation injected before any app script runs.
 * - Isolates localStorage (read-only Map containing only rpn.learn.settings.v1)
 * - Wraps requestAnimationFrame / cancelAnimationFrame to observe callbacks & frame deltas
 * - Tracks offscreen <canvas> creations + estimated RGBA8 byte allocations
 * - Optionally counts clearRect / drawImage / fillRect via CanvasRenderingContext2D prototype
 * - Observes longtask & layout-shift entries via PerformanceObserver
 * - Tracks input-to-frame latency on demand during pointer/wheel interaction windows
 */
function initInstrumentation({ settings, enableCanvasProxy = true }) {
  const prefs = new Map([["rpn.learn.settings.v1", JSON.stringify(settings)]]);
  Object.defineProperty(window, "localStorage", {
    configurable: false,
    value: {
      getItem: (key) => (prefs.has(key) ? prefs.get(key) : null),
      setItem: (key) => {
        throw new Error(`Unexpected storage write during benchmark: ${key}`);
      },
      removeItem: (key) => {
        throw new Error(`Unexpected storage removal during benchmark: ${key}`);
      },
      clear: () => {
        throw new Error("Unexpected storage clear during benchmark");
      },
      key: (index) => Array.from(prefs.keys())[index] ?? null,
      get length() {
        return prefs.size;
      },
    },
  });

  const trackedCanvasRefs = [];
  const measuredCanvasSizes = new WeakMap();

  const state = {
    collecting: false,
    trackInputLatency: false,
    rafCallbacks: 0,
    rafTimestamps: [],
    rafExecDurations: [],
    pendingRafIds: new Set(),
    canvasCreated: 0,
    canvasAllocatedBytes: 0,
    canvasResizes: 0,
    clearRectCount: 0,
    drawImageCount: 0,
    fillRectCount: 0,
    longTasks: [],
    layoutShifts: [],
    eventToFrameLatencies: [],
    _pendingInputTs: null,
    _inputRafQueued: false,
  };

  function resetMetrics() {
    state.rafCallbacks = 0;
    state.rafTimestamps = [];
    state.rafExecDurations = [];
    state.canvasCreated = 0;
    state.canvasAllocatedBytes = 0;
    state.canvasResizes = 0;
    state.clearRectCount = 0;
    state.drawImageCount = 0;
    state.fillRectCount = 0;
    state.longTasks = [];
    state.layoutShifts = [];
    state.eventToFrameLatencies = [];
    state._pendingInputTs = null;
    state._inputRafQueued = false;
  }

  function recordCanvasSize(canvas) {
    if (!state.collecting || !canvas) return;
    const w = canvas.width | 0;
    const h = canvas.height | 0;
    if (w <= 0 || h <= 0) return;
    const bytes = w * h * 4;
    const prev = measuredCanvasSizes.get(canvas);
    if (!prev) {
      measuredCanvasSizes.set(canvas, { w, h, bytes });
      state.canvasAllocatedBytes += bytes;
    } else if (prev.w !== w || prev.h !== h) {
      measuredCanvasSizes.set(canvas, { w, h, bytes });
      state.canvasAllocatedBytes += bytes;
      state.canvasResizes += 1;
    }
  }

  const origRAF = window.requestAnimationFrame.bind(window);
  const origCancelRAF = window.cancelAnimationFrame.bind(window);

  window.requestAnimationFrame = function patchedRAF(callback) {
    const id = origRAF((now) => {
      state.pendingRafIds.delete(id);
      if (state.collecting) {
        state.rafCallbacks += 1;
        // Callbacks of one frame share its time. Counted once, or a second callback would look like a frame of 0 ms.
        if (state.rafTimestamps[state.rafTimestamps.length - 1] !== now) state.rafTimestamps.push(now);
      }
      const t0 = performance.now();
      try {
        return callback(now);
      } finally {
        if (state.collecting) {
          state.rafExecDurations.push(performance.now() - t0);
        }
      }
    });
    state.pendingRafIds.add(id);
    return id;
  };

  window.cancelAnimationFrame = function patchedCancelRAF(id) {
    state.pendingRafIds.delete(id);
    return origCancelRAF(id);
  };

  const origCreateElement = document.createElement.bind(document);
  document.createElement = function patchedCreateElement(tagName, options) {
    const el = origCreateElement(tagName, options);
    if (typeof tagName === "string" && tagName.toLowerCase() === "canvas") {
      if (typeof WeakRef === "function") {
        trackedCanvasRefs.push(new WeakRef(el));
      }
      if (state.collecting) {
        state.canvasCreated += 1;
      }
    }
    return el;
  };

  if (enableCanvasProxy && typeof CanvasRenderingContext2D !== "undefined") {
    const proto = CanvasRenderingContext2D.prototype;
    const origClearRect = proto.clearRect;
    const origDrawImage = proto.drawImage;
    const origFillRect = proto.fillRect;
    const origFill = proto.fill;

    proto.clearRect = function patchedClearRect() {
      if (state.collecting) {
        state.clearRectCount += 1;
        recordCanvasSize(this.canvas);
      }
      return origClearRect.apply(this, arguments);
    };

    proto.drawImage = function patchedDrawImage() {
      if (state.collecting) {
        state.drawImageCount += 1;
        recordCanvasSize(this.canvas);
        const src = arguments[0];
        if (src && src.tagName === "CANVAS") {
          recordCanvasSize(src);
        }
      }
      return origDrawImage.apply(this, arguments);
    };

    proto.fillRect = function patchedFillRect() {
      if (state.collecting) {
        state.fillRectCount += 1;
        recordCanvasSize(this.canvas);
      }
      return origFillRect.apply(this, arguments);
    };

    proto.fill = function patchedFill() {
      if (state.collecting) {
        recordCanvasSize(this.canvas);
      }
      return origFill.apply(this, arguments);
    };
  }

  if (typeof PerformanceObserver === "function") {
    try {
      const ltObserver = new PerformanceObserver((list) => {
        if (!state.collecting) return;
        for (const entry of list.getEntries()) {
          state.longTasks.push({
            startTime: entry.startTime,
            duration: entry.duration,
          });
        }
      });
      ltObserver.observe({ type: "longtask", buffered: false });
    } catch {
      // longtask observer unavailable
    }

    try {
      const lsObserver = new PerformanceObserver((list) => {
        if (!state.collecting) return;
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            state.layoutShifts.push({
              startTime: entry.startTime,
              value: entry.value,
            });
          }
        }
      });
      lsObserver.observe({ type: "layout-shift", buffered: false });
    } catch {
      // layout-shift observer unavailable
    }
  }

  function onInputEvent() {
    if (!state.collecting || !state.trackInputLatency) return;
    const tEvent = performance.now();
    if (state._pendingInputTs === null) {
      state._pendingInputTs = tEvent;
    }
    if (!state._inputRafQueued) {
      state._inputRafQueued = true;
      origRAF(() => {
        const end = performance.now();
        const start = state._pendingInputTs;
        state._pendingInputTs = null;
        state._inputRafQueued = false;
        if (state.collecting && start !== null) {
          state.eventToFrameLatencies.push(end - start);
        }
      });
    }
  }

  window.addEventListener("pointermove", onInputEvent, { capture: true, passive: true });
  window.addEventListener("wheel", onInputEvent, { capture: true, passive: true });

  window.__perf = {
    start({ trackInputLatency = false } = {}) {
      resetMetrics();
      state.trackInputLatency = Boolean(trackInputLatency);
      state.collecting = true;
    },
    stop() {
      state.collecting = false;
      state.trackInputLatency = false;
      // Prune collected WeakRefs and count still-live canvas instances
      let liveCanvases = 0;
      for (let i = trackedCanvasRefs.length - 1; i >= 0; i--) {
        const ref = trackedCanvasRefs[i].deref();
        if (ref) {
          liveCanvases += 1;
          recordCanvasSize(ref);
        } else {
          trackedCanvasRefs.splice(i, 1);
        }
      }
      return {
        rafCallbacks: state.rafCallbacks,
        rafTimestamps: state.rafTimestamps.slice(),
        rafExecDurations: state.rafExecDurations.slice(),
        pendingRafCount: state.pendingRafIds.size,
        canvasCreated: state.canvasCreated,
        canvasAllocatedBytes: state.canvasAllocatedBytes,
        canvasResizes: state.canvasResizes,
        liveTrackedCanvases: liveCanvases,
        domCanvasCount: document.querySelectorAll("canvas").length,
        clearRectCount: state.clearRectCount,
        drawImageCount: state.drawImageCount,
        fillRectCount: state.fillRectCount,
        longTasks: state.longTasks.slice(),
        layoutShifts: state.layoutShifts.slice(),
        eventToFrameLatencies: state.eventToFrameLatencies.slice(),
      };
    },
    snapshotCounts() {
      let liveCanvases = 0;
      for (let i = trackedCanvasRefs.length - 1; i >= 0; i--) {
        if (trackedCanvasRefs[i].deref()) liveCanvases += 1;
        else trackedCanvasRefs.splice(i, 1);
      }
      return {
        pendingRafCount: state.pendingRafIds.size,
        liveTrackedCanvases: liveCanvases,
        domCanvasCount: document.querySelectorAll("canvas").length,
      };
    },
  };
}

/**
 * Creates an isolated browser context + page + CDP session with storage isolation
 * and /api + external origin request blocking (matching tokens/check.cjs).
 */
async function createIsolatedSession(
  browser,
  {
    baseUrl,
    viewport = { width: 1395, height: 700 },
    deviceScaleFactor = 1,
    settings = { texture: "full", motion: "on", size: "normal" },
    enableCanvasProxy = true,
  }
) {
  const origin = new URL(baseUrl).origin;
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor,
    reducedMotion: "no-preference",
    serviceWorkers: "block",
  });

  await context.route("**/*", (route) => {
    const reqUrl = new URL(route.request().url());
    if (reqUrl.origin !== origin || reqUrl.pathname.startsWith("/api")) {
      return route.abort();
    }
    return route.continue();
  });

  await context.addInitScript(initInstrumentation, {
    settings,
    enableCanvasProxy,
  });

  const page = await context.newPage();
  const pageErrors = [];
  const failedRequests = [];

  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });
  page.on("response", (res) => {
    if (!res.ok()) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  try {
    await cdp.send("HeapProfiler.enable");
  } catch {
    // optional
  }

  return {
    context,
    page,
    cdp,
    pageErrors,
    failedRequests,
    async getMetricsMap() {
      const { metrics } = await cdp.send("Performance.getMetrics");
      const out = {};
      for (const m of metrics) {
        out[m.name] = m.value;
      }
      return out;
    },
    async collectGarbage() {
      try {
        await cdp.send("HeapProfiler.collectGarbage");
        return true;
      } catch {
        return false;
      }
    },
    async setCpuThrottle(rate) {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate });
    },
    async probeRenderer() {
      return page.evaluate(() => {
        try {
          const c = document.createElement("canvas");
          const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
          if (!gl) return { webgl: false, renderer: "unavailable" };
          const ext = gl.getExtension("WEBGL_debug_renderer_info");
          return {
            webgl: true,
            renderer: ext
              ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
              : gl.getParameter(gl.RENDERER),
            vendor: ext
              ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL)
              : gl.getParameter(gl.VENDOR),
          };
        } catch {
          return { webgl: false, renderer: "error" };
        }
      });
    },
    async close() {
      try {
        await cdp.detach();
      } catch {
        // ignore
      }
      await context.close();
    },
  };
}

function diffCdpMetrics(before, after) {
  const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
  const deltaSecToMs = (name) =>
    Number(((num(after[name]) - num(before[name])) * 1000).toFixed(3));
  const deltaCount = (name) => Math.round(num(after[name]) - num(before[name]));

  return {
    taskDurationMs: deltaSecToMs("TaskDuration"),
    scriptDurationMs: deltaSecToMs("ScriptDuration"),
    layoutDurationMs: deltaSecToMs("LayoutDuration"),
    recalcStyleDurationMs: deltaSecToMs("RecalcStyleDuration"),
    layoutCount: deltaCount("LayoutCount"),
    recalcStyleCount: deltaCount("RecalcStyleCount"),
    jsHeapUsedBytesAfter: num(after.JSHeapUsedSize),
    nodesAfter: num(after.Nodes),
    jsEventListenersAfter: num(after.JSEventListeners),
  };
}

function computeStats(values) {
  if (!values || values.length === 0) {
    return { count: 0, min: null, p50: null, p95: null, p99: null, max: null, mean: null, stddev: null };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const percentile = (p) => {
    if (n === 1) return sorted[0];
    const idx = (p / 100) * (n - 1);
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
  };
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const variance = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / n;
  const round = (v) => Number(v.toFixed(3));
  return {
    count: n,
    min: round(sorted[0]),
    p50: round(percentile(50)),
    p95: round(percentile(95)),
    p99: round(percentile(99)),
    max: round(sorted[n - 1]),
    mean: round(mean),
    stddev: round(Math.sqrt(variance)),
  };
}

function summarizeWindow(perfData, cdpBefore, cdpAfter, elapsedMs) {
  const ts = perfData.rafTimestamps;
  const deltas = [];
  for (let i = 1; i < ts.length; i++) {
    deltas.push(ts[i] - ts[i - 1]);
  }
  const frameStats = computeStats(deltas);
  const rafExecStats = computeStats(perfData.rafExecDurations);
  const latencyStats = computeStats(perfData.eventToFrameLatencies);
  const ltDurations = perfData.longTasks.map((t) => t.duration);
  const ltStats = computeStats(ltDurations);
  const cdpDelta = diffCdpMetrics(cdpBefore, cdpAfter);

  const droppedOver25ms = deltas.filter((d) => d > 25).length;
  const droppedOver50ms = deltas.filter((d) => d > 50).length;
  const cls = Number(
    perfData.layoutShifts.reduce((acc, item) => acc + item.value, 0).toFixed(5)
  );

  return {
    elapsedMs: Number(elapsedMs.toFixed(1)),
    rafCallbacks: perfData.rafCallbacks,
    rafRateHz: elapsedMs > 0 ? Number(((perfData.rafCallbacks / elapsedMs) * 1000).toFixed(2)) : 0,
    frameTimeP50Ms: frameStats.p50,
    frameTimeP95Ms: frameStats.p95,
    frameTimeP99Ms: frameStats.p99,
    frameTimeMaxMs: frameStats.max,
    frameTimeMeanMs: frameStats.mean,
    jitterStddevMs: frameStats.stddev,
    jitterP95MinusP50Ms:
      frameStats.p95 !== null && frameStats.p50 !== null
        ? Number((frameStats.p95 - frameStats.p50).toFixed(3))
        : null,
    rafExecP95Ms: rafExecStats.p95,
    rafExecMaxMs: rafExecStats.max,
    droppedOver25ms,
    droppedOver50ms,
    eventToFrameP50Ms: latencyStats.p50,
    eventToFrameP95Ms: latencyStats.p95,
    eventToFrameMaxMs: latencyStats.max,
    longTasksCount: perfData.longTasks.length,
    longTasksTotalMs: Number(ltDurations.reduce((a, b) => a + b, 0).toFixed(3)),
    longTasksMaxMs: ltStats.max,
    layoutShiftsCount: perfData.layoutShifts.length,
    cls,
    canvasCreated: perfData.canvasCreated,
    canvasAllocatedBytes: perfData.canvasAllocatedBytes,
    canvasAllocatedMiB: Number((perfData.canvasAllocatedBytes / (1024 * 1024)).toFixed(3)),
    canvasResizes: perfData.canvasResizes,
    clearRectCount: perfData.clearRectCount,
    drawImageCount: perfData.drawImageCount,
    fillRectCount: perfData.fillRectCount,
    taskDurationMs: cdpDelta.taskDurationMs,
    scriptDurationMs: cdpDelta.scriptDurationMs,
    layoutDurationMs: cdpDelta.layoutDurationMs,
    recalcStyleDurationMs: cdpDelta.recalcStyleDurationMs,
    layoutCount: cdpDelta.layoutCount,
    recalcStyleCount: cdpDelta.recalcStyleCount,
  };
}

module.exports = {
  launchBrowser,
  createIsolatedSession,
  computeStats,
  summarizeWindow,
  resolveChromiumExecutable,
};
