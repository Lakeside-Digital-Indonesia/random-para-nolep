"use strict";

// Finds the CPU slowdown at which this machine scores like a known phone, the way DevTools calibrates its presets.

// Scores DevTools aims for, from CalibrationController.ts in devtools-frontend:
// 264 is a Moto G Power (2022), 1000 a Pixel 5.
const LOW_SCORE = 264;
const MID_SCORE = 1000;
const BENCHMARK_MS = 250;

/**
 * Lighthouse's BenchmarkIndex: the average of a GC-heavy loop and an array copy. Runs inside the page.
 * Copyright 2018 Google LLC, Apache-2.0, see LICENSE-lighthouse.txt. Changed: shortened, and its duration can be set.
 */
function benchmarkIndex(duration) {
  const halfTime = duration / 2;
  function withGC() {
    const start = Date.now();
    let iterations = 0;
    while (Date.now() - start < halfTime) {
      let s = "";
      for (let j = 0; j < 10000; j++) s += "a";
      if (s.length === 1) throw new Error("never happens, keeps the loop from being optimised away");
      iterations++;
    }
    return Math.round(iterations / 10 / ((Date.now() - start) / 1000));
  }
  function withoutGC() {
    const a = [], b = [];
    for (let i = 0; i < 100000; i++) a[i] = b[i] = i;
    const start = Date.now();
    let iterations = 0;
    // The clock is read every tenth round, which avoids a slow path on some Intel CPUs.
    while (iterations % 10 !== 0 || Date.now() - start < halfTime) {
      const src = iterations % 2 === 0 ? a : b, tgt = iterations % 2 === 0 ? b : a;
      for (let j = 0; j < src.length; j++) tgt[j] = src[j];
      iterations++;
    }
    return Math.round(iterations / 10 / ((Date.now() - start) / 1000));
  }
  return (withGC() + withoutGC()) / 2;
}

const middle = (values) => {
  const sorted = values.filter((v) => typeof v === "number" && Number.isFinite(v)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const at = sorted.length >> 1;
  return sorted.length % 2 ? sorted[at] : Number(((sorted[at - 1] + sorted[at]) / 2).toFixed(3));
};

/** One search for both slowdowns, the way DevTools does it. */
async function calibrateOnce(browser) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage(), cdp = await context.newCDPSession(page);
    await page.goto("about:blank");
    const seen = new Map();
    const score = async (rate) => {
      if (!seen.has(rate)) {
        await cdp.send("Emulation.setCPUThrottlingRate", { rate });
        seen.set(rate, await page.evaluate(benchmarkIndex, BENCHMARK_MS));
      }
      return seen.get(rate);
    };
    // The backend cuts the rate to two decimals.
    const cut = (n) => Math.floor(n * 100) / 100;
    const find = async (target, lower, upper) => {
      let rate = 0;
      for (let i = 0; i < 8; i++) {
        rate = cut((upper + lower) / 2);
        const got = await score(rate);
        if (Math.abs(target - got) < 10) break;
        if (got < target) upper = rate;
        else lower = rate;
      }
      return rate;
    };
    // The first go also warms the page up, so it is thrown away.
    await score(1);
    seen.clear();
    const own = await score(1);
    if (own < MID_SCORE) throw new Error(`This machine scores ${own}, under the ${MID_SCORE} of a mid-tier phone. It cannot play one.`);
    const low = await find(LOW_SCORE, 1, (own / LOW_SCORE) * 1.5);
    const near = low / (MID_SCORE / LOW_SCORE);
    const mid = await find(MID_SCORE, near - near / 4, near + near / 4);
    return { own, low, mid, lowScore: seen.get(low), midScore: seen.get(mid) };
  } finally {
    await context.close();
  }
}

/** The median of a few searches, since one alone can land far off. */
async function calibrate(browser, times = 3) {
  const tries = [];
  for (let i = 0; i < times; i++) tries.push(await calibrateOnce(browser));
  return { own: middle(tries.map((t) => t.own)), low: middle(tries.map((t) => t.low)), mid: middle(tries.map((t) => t.mid)), tries };
}

module.exports = { calibrate, middle, LOW_SCORE, MID_SCORE };
