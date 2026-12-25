"use strict";

// After a change to how the map follows the hand: the same input has to leave the camera where an older build leaves it.
// usage: node tests/performance/camera.cjs --url <new build> --against <older build>

const { safeUrl } = require("../browser.cjs");
const { launchBrowser, createIsolatedSession } = require("./cdp.cjs");
const { openSkillTree, getPaneBox, pinch } = require("./scenarios.cjs");

const PHONE = { width: 360, height: 740 };

/** The camera as the page shows it: where the sheet sits and how large. */
async function camera(page) {
  // Fingers and the wheel are drawn at the next frame, and a flight to a skill takes 320 ms.
  await page.waitForTimeout(450);
  return page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
    const [x, y, k] = document.querySelector(".map .world").style.transform.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number);
    // What the glitch canvas holds, to see it was drawn for this same place. It only stands still with Gerak Mati.
    let ink = 0;
    for (const letter of document.querySelector(".map .pane canvas").toDataURL()) ink = (ink * 31 + letter.charCodeAt(0)) | 0;
    done({ x, y, k, ink });
  }))));
}

const STEPS = [
  ["geser", async ({ page }, box) => {
    // The benchmark's own drag ends where it began, which would prove nothing here.
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(x + i * 5, y - i * 8);
    await page.mouse.up();
  }],
  ["cubit", (session, box) => pinch(session, box)],
  ["roda mouse, di luar tengah", async ({ page }, box) => {
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
    for (const by of [-300, -300, 200]) await page.mouse.wheel(0, by);
  }],
  ["dua jari di trackpad", async ({ page }) => { for (let i = 0; i < 6; i++) await page.mouse.wheel(18, 12); }],
  ["layar diputar", ({ page }) => page.setViewportSize({ width: PHONE.height, height: PHONE.width })],
  ["layar kembali", ({ page }) => page.setViewportSize(PHONE)],
  ["pilih skill, panel terbuka", async ({ page }) => {
    const at = await page.evaluate(() => {
      const pane = document.querySelector(".map .pane").getBoundingClientRect();
      for (const node of document.querySelectorAll(".map .world .node.skill")) {
        const box = node.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
        if (x > pane.left + 40 && x < pane.right - 80 && y > pane.top + 90 && y < pane.bottom - 90 && node.contains(document.elementFromPoint(x, y))) return { x, y };
      }
      return null;
    });
    if (!at) throw new Error("No skill in view to choose");
    await page.mouse.click(at.x, at.y);
  }],
  ["panah kanan", ({ page }) => page.keyboard.press("ArrowRight")],
];

async function play(browser, baseUrl, motion) {
  const session = await createIsolatedSession(browser, { baseUrl, viewport: PHONE, deviceScaleFactor: 2, settings: { texture: "full", motion, size: "normal" } });
  try {
    await openSkillTree(session.page, baseUrl);
    const seen = [["awal", await camera(session.page)]];
    for (const [name, step] of STEPS) {
      await step(session, await getPaneBox(session.page));
      seen.push([name, await camera(session.page)]);
    }
    if (session.pageErrors.length) throw new Error(`Page errors at ${baseUrl}: ${session.pageErrors.join(" | ")}`);
    return seen;
  } finally {
    await session.close();
  }
}

async function main() {
  const args = process.argv.slice(2), of = (name) => args[args.indexOf(name) + 1];
  if (!args.includes("--url") || !args.includes("--against")) throw new Error("usage: camera.cjs --url <new build> --against <older build>");
  const url = safeUrl(of("--url")), against = safeUrl(of("--against"));
  const { browser } = await launchBrowser({ gpuMode: "software", headless: true });
  let apart = 0;
  try {
    for (const motion of ["on", "off"]) {
      const now = await play(browser, url, motion), then = await play(browser, against, motion);
      for (let i = 0; i < now.length; i++) {
        const [name, a] = now[i], b = then[i][1];
        // Half a pixel and a thousandth of the zoom: under what the eye or a tap can tell.
        const same = Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.k - b.k) < 0.001 && (motion === "on" || a.ink === b.ink);
        if (!same) apart++;
        console.log(`${same ? "SAMA" : "BEDA"}  gerak ${motion}  ${name.padEnd(28)} ${a.x.toFixed(1)}, ${a.y.toFixed(1)} @ ${a.k.toFixed(4)}${same ? "" : `   dulu ${b.x.toFixed(1)}, ${b.y.toFixed(1)} @ ${b.k.toFixed(4)}${a.ink === b.ink ? "" : ", glitch lain"}`}`);
      }
    }
  } finally {
    await browser.close();
  }
  if (apart) {
    console.log(`${apart} langkah berakhir di tempat lain.`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
