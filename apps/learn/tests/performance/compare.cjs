"use strict";

const fs = require("node:fs");
const path = require("node:path");

// Direction hint for visual assessment ("lower" = lower is better, "higher" = higher is better, "info" = informational)
const METRIC_DIRECTION = {
  rafCallbacks: "lower",
  rafRateHz: "info",
  frameTimeP50Ms: "lower",
  frameTimeP95Ms: "lower",
  frameTimeP99Ms: "lower",
  frameTimeMaxMs: "lower",
  frameTimeMeanMs: "lower",
  jitterStddevMs: "lower",
  jitterP95MinusP50Ms: "lower",
  rafExecP95Ms: "lower",
  rafExecMaxMs: "lower",
  droppedOver25ms: "lower",
  droppedOver50ms: "lower",
  eventToFrameP50Ms: "lower",
  eventToFrameP95Ms: "lower",
  eventToFrameMaxMs: "lower",
  longTasksCount: "lower",
  longTasksTotalMs: "lower",
  longTasksMaxMs: "lower",
  layoutShiftsCount: "lower",
  cls: "lower",
  canvasCreated: "lower",
  canvasAllocatedBytes: "lower",
  canvasAllocatedMiB: "lower",
  canvasResizes: "lower",
  clearRectCount: "lower",
  drawImageCount: "lower",
  fillRectCount: "lower",
  taskDurationMs: "lower",
  scriptDurationMs: "lower",
  layoutDurationMs: "lower",
  recalcStyleDurationMs: "lower",
  layoutCount: "lower",
  recalcStyleCount: "lower",
  cycleDurationMeanMs: "lower",
  jsHeapDeltaBytes: "lower",
  jsHeapDeltaKiB: "lower",
  nodesDelta: "lower",
  listenersDelta: "lower",
  domCanvasDelta: "lower",
  liveTrackedCanvasesDelta: "lower",
  pendingRafAfter: "lower",
};

function compareReports(baseline, candidate) {
  const baseScenarios = baseline.scenarios || {};
  const candScenarios = candidate.scenarios || {};
  const names = [...new Set([...Object.keys(baseScenarios), ...Object.keys(candScenarios)])];
  const scenarios = {};

  for (const name of names) {
    const baseMetrics = baseScenarios[name]?.median || {};
    const candMetrics = candScenarios[name]?.median || {};
    const keys = [...new Set([...Object.keys(baseMetrics), ...Object.keys(candMetrics)])];
    const rows = {};

    for (const key of keys) {
      const b = baseMetrics[key];
      const c = candMetrics[key];
      if (typeof b !== "number" && typeof c !== "number") continue;
      const baseNum = typeof b === "number" ? b : null;
      const candNum = typeof c === "number" ? c : null;
      const delta = baseNum !== null && candNum !== null ? Number((candNum - baseNum).toFixed(4)) : null;
      let pct = null;
      if (delta !== null && baseNum !== 0) {
        pct = Number(((delta / Math.abs(baseNum)) * 100).toFixed(2));
      } else if (delta === 0 && baseNum === 0) {
        pct = 0;
      }
      rows[key] = {
        baseline: baseNum,
        candidate: candNum,
        delta,
        pct,
        direction: METRIC_DIRECTION[key] || "info",
      };
    }

    scenarios[name] = rows;
  }

  return {
    baselineLabel: baseline.label || "baseline",
    candidateLabel: candidate.label || "candidate",
    scenarios,
  };
}

function formatNum(v) {
  if (v === null || v === undefined) return "-";
  if (Number.isInteger(v)) return String(v);
  return Number(v).toFixed(3).replace(/\.?0+$/, "");
}

function formatPct(pct) {
  if (pct === null || pct === undefined) return "n/a";
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(2)}%`;
}

function formatDelta(delta) {
  if (delta === null || delta === undefined) return "n/a";
  const sign = delta > 0 ? "+" : "";
  return `${sign}${formatNum(delta)}`;
}

function formatComparisonMarkdown(diff) {
  const lines = [];
  lines.push(`# Benchmark Comparison: ${diff.baselineLabel} vs ${diff.candidateLabel}`);
  lines.push("");

  for (const [scenario, metrics] of Object.entries(diff.scenarios)) {
    lines.push(`## ${scenario}`);
    lines.push("");
    lines.push(`| Metric | ${diff.baselineLabel} | ${diff.candidateLabel} | Delta | % Change | Goal |`);
    lines.push("|---|---:|---:|---:|---:|---|");
    for (const [key, row] of Object.entries(metrics)) {
      lines.push(
        `| \`${key}\` | ${formatNum(row.baseline)} | ${formatNum(row.candidate)} | ${formatDelta(row.delta)} | ${formatPct(row.pct)} | ${row.direction} |`
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}

function printComparisonConsole(diff) {
  console.log(`\n=== Comparison: ${diff.baselineLabel} -> ${diff.candidateLabel} ===`);
  for (const [scenario, metrics] of Object.entries(diff.scenarios)) {
    console.log(`\n[${scenario}]`);
    for (const [key, row] of Object.entries(metrics)) {
      console.log(
        `  ${key.padEnd(26)} ${formatNum(row.baseline).padStart(10)} -> ${formatNum(row.candidate).padStart(10)}  (${formatDelta(row.delta)}, ${formatPct(row.pct)})`
      );
    }
  }
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage: node compare.cjs <baseline.json> <candidate.json> [--md <output.md>]");
    process.exit(0);
  }
  if (args.length < 2) {
    console.log("Usage: node compare.cjs <baseline.json> <candidate.json> [--md <output.md>]");
    process.exit(1);
  }

  const basePath = path.resolve(args[0]);
  const candPath = path.resolve(args[1]);
  let mdOut = null;
  for (let i = 2; i < args.length; i++) {
    if (args[i] === "--md" && args[i + 1]) {
      mdOut = path.resolve(args[++i]);
    }
  }

  const baseline = JSON.parse(fs.readFileSync(basePath, "utf8"));
  const candidate = JSON.parse(fs.readFileSync(candPath, "utf8"));
  const diff = compareReports(baseline, candidate);

  printComparisonConsole(diff);
  if (mdOut) {
    fs.mkdirSync(path.dirname(mdOut), { recursive: true });
    fs.writeFileSync(mdOut, formatComparisonMarkdown(diff));
    console.log(`\nWrote comparison markdown to ${mdOut}`);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  compareReports,
  formatComparisonMarkdown,
  printComparisonConsole,
};
