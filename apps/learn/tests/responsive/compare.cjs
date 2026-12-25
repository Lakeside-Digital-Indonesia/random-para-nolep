#!/usr/bin/env node
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { DEFAULTS } = require("./config.cjs");
const { launchBrowser } = require("./playwright.cjs");

function sha256(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function listPngFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".png"))
    .sort();
}

async function compareDirectories(baselineDir, candidateDir, diffOutDir, options = {}) {
  const channelThreshold = options.channelThreshold ?? DEFAULTS.diffChannelThreshold;
  const ratioThreshold = options.ratioThreshold ?? DEFAULTS.diffRatioThreshold;
  const browser = options.browser;
  const ownBrowser = !browser;

  const baseFiles = listPngFiles(baselineDir);
  const candFiles = listPngFiles(candidateDir);
  const baseSet = new Set(baseFiles);
  const candSet = new Set(candFiles);

  const missingInCandidate = baseFiles.filter((f) => !candSet.has(f));
  const addedInCandidate = candFiles.filter((f) => !baseSet.has(f));
  const common = baseFiles.filter((f) => candSet.has(f));

  const results = [];
  const needPixelDiff = [];

  for (const file of common) {
    const bufA = fs.readFileSync(path.join(baselineDir, file));
    const bufB = fs.readFileSync(path.join(candidateDir, file));
    const hashA = sha256(bufA);
    const hashB = sha256(bufB);
    if (hashA === hashB) {
      results.push({
        file,
        status: "identical",
        diffPixels: 0,
        totalPixels: null,
        diffRatio: 0,
        hashA,
        hashB,
      });
    } else {
      needPixelDiff.push({ file, bufA, bufB, hashA, hashB });
    }
  }

  if (needPixelDiff.length > 0) {
    if (diffOutDir) fs.mkdirSync(diffOutDir, { recursive: true });
    const activeBrowser = browser || (await launchBrowser());
    const context = await activeBrowser.newContext();
    const page = await context.newPage();

    try {
      for (const item of needPixelDiff) {
        const b64A = "data:image/png;base64," + item.bufA.toString("base64");
        const b64B = "data:image/png;base64," + item.bufB.toString("base64");

        const diffRes = await page.evaluate(
          async ({ srcA, srcB, chThresh }) => {
            const load = (src) =>
              new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = reject;
                img.src = src;
              });

            const [imgA, imgB] = await Promise.all([load(srcA), load(srcB)]);
            const width = Math.max(imgA.width, imgB.width);
            const height = Math.max(imgA.height, imgB.height);
            const sizeMismatch = imgA.width !== imgB.width || imgA.height !== imgB.height;

            const draw = (img) => {
              const canvas = document.createElement("canvas");
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext("2d");
              ctx.drawImage(img, 0, 0);
              return ctx.getImageData(0, 0, width, height);
            };

            const dataA = draw(imgA).data;
            const dataB = draw(imgB).data;
            const diffCanvas = document.createElement("canvas");
            diffCanvas.width = width;
            diffCanvas.height = height;
            const diffCtx = diffCanvas.getContext("2d");
            const diffImg = diffCtx.createImageData(width, height);
            const out = diffImg.data;

            let diffPixels = 0;
            const totalPixels = width * height;
            for (let i = 0; i < dataA.length; i += 4) {
              const dr = Math.abs(dataA[i] - dataB[i]);
              const dg = Math.abs(dataA[i + 1] - dataB[i + 1]);
              const db = Math.abs(dataA[i + 2] - dataB[i + 2]);
              const da = Math.abs(dataA[i + 3] - dataB[i + 3]);
              if (dr > chThresh || dg > chThresh || db > chThresh || da > chThresh) {
                diffPixels++;
                out[i] = 255;
                out[i + 1] = 86;
                out[i + 2] = 224;
                out[i + 3] = 255;
              } else {
                const luma = Math.round((dataB[i] * 0.3 + dataB[i + 1] * 0.59 + dataB[i + 2] * 0.11) * 0.35);
                out[i] = luma;
                out[i + 1] = luma;
                out[i + 2] = luma;
                out[i + 3] = 255;
              }
            }

            diffCtx.putImageData(diffImg, 0, 0);
            return {
              widthA: imgA.width,
              heightA: imgA.height,
              widthB: imgB.width,
              heightB: imgB.height,
              sizeMismatch,
              diffPixels,
              totalPixels,
              diffRatio: totalPixels ? diffPixels / totalPixels : 0,
              diffDataUrl: diffPixels > 0 ? diffCanvas.toDataURL("image/png") : null,
            };
          },
          { srcA: b64A, srcB: b64B, chThresh: channelThreshold }
        );

        let diffPath = null;
        if (diffRes.diffDataUrl && diffOutDir) {
          diffPath = path.join(diffOutDir, item.file);
          const raw = diffRes.diffDataUrl.replace(/^data:image\/png;base64,/, "");
          fs.writeFileSync(diffPath, Buffer.from(raw, "base64"));
        }

        const changed = diffRes.sizeMismatch || diffRes.diffRatio > ratioThreshold;
        results.push({
          file: item.file,
          status: changed ? "changed" : "within-threshold",
          sizeMismatch: diffRes.sizeMismatch,
          widthA: diffRes.widthA,
          heightA: diffRes.heightA,
          widthB: diffRes.widthB,
          heightB: diffRes.heightB,
          diffPixels: diffRes.diffPixels,
          totalPixels: diffRes.totalPixels,
          diffRatio: Math.round(diffRes.diffRatio * 1000000) / 1000000,
          diffPath,
          hashA: item.hashA,
          hashB: item.hashB,
        });
      }
    } finally {
      await context.close();
      if (ownBrowser) await activeBrowser.close();
    }
  }

  const changedCount = results.filter((r) => r.status === "changed").length;
  const pass = missingInCandidate.length === 0 && changedCount === 0;

  return {
    pass,
    baselineDir,
    candidateDir,
    comparedCount: common.length,
    identicalCount: results.filter((r) => r.status === "identical").length,
    withinThresholdCount: results.filter((r) => r.status === "within-threshold").length,
    changedCount,
    missingInCandidate,
    addedInCandidate,
    results,
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length < 2 || args.includes("--help") || args.includes("-h")) {
    console.log("Usage: node compare.cjs <baselineDir> <candidateDir> [diffOutDir] [--threshold 0.001]");
    process.exit(args.includes("--help") || args.includes("-h") ? 0 : 1);
  }
  const positional = [];
  let ratioThreshold = DEFAULTS.diffRatioThreshold;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--threshold" && i + 1 < args.length) {
      ratioThreshold = Number(args[++i]);
    } else {
      positional.push(args[i]);
    }
  }
  const [baselineDir, candidateDir, diffOutDir] = positional;
  compareDirectories(path.resolve(baselineDir), path.resolve(candidateDir), diffOutDir ? path.resolve(diffOutDir) : null, {
    ratioThreshold,
  })
    .then((summary) => {
      console.log(
        `Screenshot compare: ${summary.comparedCount} compared, ${summary.identicalCount} identical, ${summary.withinThresholdCount} within-threshold, ${summary.changedCount} changed, ${summary.missingInCandidate.length} missing`
      );
      for (const r of summary.results) {
        if (r.status === "changed") {
          console.log(
            `  CHANGED ${r.file}: ${r.diffPixels}/${r.totalPixels} px (${(r.diffRatio * 100).toFixed(3)}%)${r.diffPath ? " -> " + r.diffPath : ""}`
          );
        }
      }
      if (summary.missingInCandidate.length > 0) {
        console.log(`  MISSING: ${summary.missingInCandidate.join(", ")}`);
      }
      if (!summary.pass) process.exitCode = 1;
    })
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    });
}

module.exports = { compareDirectories };
