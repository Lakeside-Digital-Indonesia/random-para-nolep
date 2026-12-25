"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { safeUrl } = require("../browser.cjs");
const { launchBrowser } = require("./cdp.cjs");
const { SCENARIO_ORDER, SCENARIO_RUNNERS } = require("./scenarios.cjs");
const { compareReports, printComparisonConsole } = require("./compare.cjs");
const { calibrate } = require("./calibrate.cjs");

/** What P01, P03 and P04 reached. --strict fails when one of them is lost. */
const GOALS = [
  ["motion-off", "rafCallbacks", 5, "frames asked for while nothing moves"],
  // Six frames. The same build gave 33 to 67 ms from one hour to the next, so this only catches a big step back.
  ["pinch-low", "frameTimeP95Ms", 100, "ms between frames for 95% of a pinch on a low-tier phone"],
  ["pinch-low", "canvasCreated", 120, "canvases made during one pinch"],
  // 78 when the camera is drawn once a frame, 153 when every finger draws it. Does not depend on the machine's speed.
  ["pinch-low", "layoutCount", 100, "layouts during one pinch"],
];

function parseArgs(argv) {
  const opts = {
    url: "http://127.0.0.1:4631",
    scenario: "all",
    runs: 3,
    durationMs: 4000,
    cycles: 5,
    viewport: { width: 1395, height: 700 },
    deviceScaleFactor: null,
    gpuMode: "software",
    enableCanvasProxy: true,
    out: null,
    compare: null,
    label: "run",
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--url") {
      opts.url = next().replace(/\/+$/, "");
    } else if (arg === "--scenario") {
      opts.scenario = next();
    } else if (arg === "--runs") {
      opts.runs = Math.max(1, parseInt(next(), 10));
    } else if (arg === "--duration") {
      opts.durationMs = Math.max(500, parseInt(next(), 10));
    } else if (arg === "--cycles") {
      opts.cycles = Math.max(1, parseInt(next(), 10));
    } else if (arg === "--viewport") {
      const m = /^(\d+)x(\d+)$/i.exec(next());
      if (!m) throw new Error("Expected --viewport <width>x<height>, e.g. 360x740");
      opts.viewport = { width: Number(m[1]), height: Number(m[2]) };
    } else if (arg === "--dpr") {
      opts.deviceScaleFactor = Number(next());
    } else if (arg === "--gpu") {
      opts.gpuMode = next();
    } else if (arg === "--no-canvas-proxy") {
      opts.enableCanvasProxy = false;
    } else if (arg === "--out") {
      opts.out = path.resolve(next());
    } else if (arg === "--compare") {
      opts.compare = path.resolve(next());
    } else if (arg === "--strict") {
      opts.strict = true;
    } else if (arg === "--label") {
      opts.label = next();
    } else {
      throw new Error(`Unknown flag: ${arg}`);
    }
  }

  safeUrl(opts.url);
  if (opts.deviceScaleFactor === null) {
    opts.deviceScaleFactor = opts.viewport.width < 700 ? 2 : 1;
  }
  return opts;
}

function printHelp() {
  console.log(`Real Browser Performance Benchmark Harness (apps/learn)

Usage:
  node run.cjs [options]

Options:
  --url <url>             Target apps/learn URL (default: http://127.0.0.1:4631)
  --scenario <list|all|goals|rest>  Comma-separated scenarios, "all", those with a goal, or those without (default: all)
                          Available: ${SCENARIO_ORDER.join(", ")}
  --runs <n>              Repetitions per scenario (default: 3)
  --duration <ms>         Idle window duration for motion-off/motion-on (default: 4000)
  --cycles <n>            Navigation cycles for open-close (default: 5)
  --viewport <WxH>        Viewport dimensions (default: 1395x700)
  --dpr <n>               Device scale factor (default: 2 if width < 700 else 1)
  --gpu <software|auto>   Chromium GPU mode (default: software)
  --no-canvas-proxy       Disable CanvasRenderingContext2D call counters
  --out <path.json>       Write compact JSON report to file
  --compare <base.json>   Compare results against a baseline JSON report
  --strict                Exit 1 when a goal in GOALS is missed
  --label <name>          Label for this benchmark report (default: run)
  -h, --help              Show this help message
`);
}

function resolveScenarios(spec) {
  if (spec === "all") return [...SCENARIO_ORDER];
  const goals = [...new Set(GOALS.map(([name]) => name))];
  if (spec === "goals") return goals;
  if (spec === "rest") return SCENARIO_ORDER.filter((name) => !goals.includes(name));
  const requested = spec.split(",").map((s) => s.trim()).filter(Boolean);
  for (const name of requested) {
    if (!Object.hasOwn(SCENARIO_RUNNERS, name)) {
      throw new Error(`Unknown scenario "${name}". Valid: ${SCENARIO_ORDER.join(", ")}`);
    }
  }
  return requested;
}

function medianOf(values) {
  const nums = values.filter((v) => typeof v === "number" && Number.isFinite(v));
  if (!nums.length) return null;
  nums.sort((a, b) => a - b);
  const mid = Math.floor(nums.length / 2);
  if (nums.length % 2 === 1) return nums[mid];
  return Number(((nums[mid - 1] + nums[mid]) / 2).toFixed(4));
}

function aggregateRuns(runs) {
  const keys = [...new Set(runs.flatMap((r) => Object.keys(r.metrics)))];
  const median = {};
  for (const key of keys) {
    const vals = runs.map((r) => r.metrics[key]);
    if (vals.every((v) => typeof v === "boolean")) {
      median[key] = vals.every(Boolean);
    } else if (vals.some((v) => typeof v === "number")) {
      median[key] = medianOf(vals);
    }
  }
  const pageErrors = [...new Set(runs.flatMap((r) => r.pageErrors || []))];
  const failedRequests = [...new Set(runs.flatMap((r) => r.failedRequests || []))];
  return {
    median,
    runs: runs.map((r) => r.metrics),
    pageErrors,
    failedRequests,
  };
}

function formatSummaryLine(name, med) {
  if (name === "motion-off") {
    return `rAF=${med.rafCallbacks} (${med.rafRateHz} Hz) | clearRect=${med.clearRectCount} | script=${med.scriptDurationMs}ms | task=${med.taskDurationMs}ms`;
  }
  if (name === "motion-on") {
    return `rAF=${med.rafCallbacks} (${med.rafRateHz} Hz) | p50=${med.frameTimeP50Ms}ms p95=${med.frameTimeP95Ms}ms max=${med.frameTimeMaxMs}ms | jitterSD=${med.jitterStddevMs}ms | longTasks=${med.longTasksCount} | script=${med.scriptDurationMs}ms`;
  }
  if (name === "zoom-sweep" || name.startsWith("pinch")) {
    return `canvasNew=${med.canvasCreated} (${med.canvasAllocatedMiB} MiB) | clearRect=${med.clearRectCount} drawImage=${med.drawImageCount} | drop>25ms=${med.droppedOver25ms} >50ms=${med.droppedOver50ms} | p95=${med.frameTimeP95Ms}ms max=${med.frameTimeMaxMs}ms`;
  }
  if (name === "pan-fast") {
    return `layout=${med.layoutCount} (${med.layoutDurationMs}ms) | recalc=${med.recalcStyleCount} (${med.recalcStyleDurationMs}ms) | ev2frame p50=${med.eventToFrameP50Ms}ms p95=${med.eventToFrameP95Ms}ms | frame p95=${med.frameTimeP95Ms}ms`;
  }
  if (name === "open-close") {
    return `cycles=${med.cycles} (gc=${med.gcSupported}) | heapDelta=${med.jsHeapDeltaKiB} KiB | nodesDelta=${med.nodesDelta} | listenersDelta=${med.listenersDelta} | canvasDelta=${med.domCanvasDelta}/${med.liveTrackedCanvasesDelta}`;
  }
  if (name === "cpu-throttle-6x") {
    return `p50=${med.frameTimeP50Ms}ms p95=${med.frameTimeP95Ms}ms max=${med.frameTimeMaxMs}ms | ev2frame p95=${med.eventToFrameP95Ms}ms | longTasks=${med.longTasksCount} (${med.longTasksTotalMs}ms) | drop>50ms=${med.droppedOver50ms}`;
  }
  return JSON.stringify(med);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const scenariosToRun = resolveScenarios(opts.scenario);
  const { browser, meta } = await launchBrowser({
    gpuMode: opts.gpuMode,
    headless: true,
  });

  const report = {
    schemaVersion: 1,
    label: opts.label,
    timestamp: new Date().toISOString(),
    config: {
      url: opts.url,
      viewport: opts.viewport,
      deviceScaleFactor: opts.deviceScaleFactor,
      runs: opts.runs,
      durationMs: opts.durationMs,
      cycles: opts.cycles,
      enableCanvasProxy: opts.enableCanvasProxy,
    },
    environment: meta,
    renderer: null,
    scenarios: {},
  };

  let hadPageErrors = false;

  try {
    console.log(
      `Running ${scenariosToRun.length} scenario(s) x ${opts.runs} run(s) on ${opts.url} (${opts.viewport.width}x${opts.viewport.height} @ DPR ${opts.deviceScaleFactor}, gpu=${opts.gpuMode})`
    );

    let lowRate;
    if (scenariosToRun.includes("pinch-low")) {
      report.calibration = await calibrate(browser);
      lowRate = report.calibration.low;
      console.log(`  a low-tier phone is ${lowRate}x here (each search: ${report.calibration.tries.map((one) => `${one.low}x`).join(" ")})`);
    }

    for (const name of scenariosToRun) {
      const runner = SCENARIO_RUNNERS[name];
      const runs = [];
      for (let r = 0; r < opts.runs; r++) {
        const result = await runner(browser, {
          baseUrl: opts.url,
          viewport: opts.viewport,
          deviceScaleFactor: opts.deviceScaleFactor,
          durationMs: opts.durationMs,
          cycles: opts.cycles,
          enableCanvasProxy: opts.enableCanvasProxy,
          lowRate,
        });
        if (!report.renderer && result.renderer) {
          report.renderer = result.renderer;
        }
        runs.push(result);
      }

      const aggregated = aggregateRuns(runs);
      report.scenarios[name] = aggregated;

      console.log(`  [${name}] ${formatSummaryLine(name, aggregated.median)}`);
      if (aggregated.pageErrors.length > 0) {
        hadPageErrors = true;
        console.error(`    pageErrors: ${aggregated.pageErrors.join(" | ")}`);
      }
      if (aggregated.failedRequests.length > 0) {
        console.warn(`    failedRequests: ${aggregated.failedRequests.join(" | ")}`);
      }
    }
  } finally {
    await browser.close();
  }

  if (opts.out) {
    fs.mkdirSync(path.dirname(opts.out), { recursive: true });
    fs.writeFileSync(opts.out, JSON.stringify(report, null, 2) + "\n");
    console.log(`\nSaved benchmark report to ${opts.out}`);
  }

  if (opts.compare) {
    const baseline = JSON.parse(fs.readFileSync(opts.compare, "utf8"));
    const diff = compareReports(baseline, report);
    printComparisonConsole(diff);
  }

  const missed = GOALS.filter(([name, metric, most]) => report.scenarios[name]?.median[metric] > most);
  for (const [name, metric, most, what] of missed) console.log(`  goal missed: ${name} ${report.scenarios[name].median[metric]} > ${most} ${what}`);
  if (hadPageErrors || (opts.strict && missed.length)) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
