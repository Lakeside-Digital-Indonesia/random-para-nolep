// Plays "Seribu orang bareng" to the end in fresh browsers. All API traffic is blocked.
// node tests/ramai.cjs [folder for pictures], with the built app on RAMAI_PORT.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { safeUrl, chromiumPath } = require("./browser.cjs");
const { watchWords } = require("./istilah.cjs");
const { runAxeAndBuiltin } = require("./accessibility/axe-runner.cjs");
const given = process.argv.indexOf("--url"), origin = safeUrl(given > 0 ? process.argv[given + 1] : `http://127.0.0.1:${process.env.RAMAI_PORT || 4651}`), output = process.argv[2]?.startsWith("--") ? "" : process.argv[2];
const steps = ["Buka halaman Raka", "Bagikan ke grup", "Buka lagi", "HP Dini jadi lemot", "Halamannya jadi lebih besar", "Server-nya lagi membalas request orang lain", "Lanjut",
  "Colek dikit", "Buka pintunya", "1000 orang", "Buka pintunya", "10 orang", "100 orang", "1 server", "2 server", "5 server", "Buka pintunya", "Lanjut",
  "Terus?", "Sebelumnya", "Terus?", "Terus?", "Terus?", "Terus?", "Coba di kejadian lain",
  "Server-nya sudah tua", "Semua orang mengirim request di waktu yang sama", "Lanjut", "Aku jadi dilayani duluan", "Queue-nya makin panjang", "Lanjut", "HP-ku jadi lebih kencang", "Yang masuk bareng berkurang, atau server-nya ditambah", "Lanjut", "Buka gambar pertama", "Terus?", "Terus?", "Terus?", "Selesai"];
const kinds = [["kok-lama", "guess", false], ["kok-lama", "guess", false], ["kok-lama", "guess", true], ["kok-lama", "solved"], ["semua-kebagian", "hint"], ["semua-kebagian", "solved"],
  ["namanya-1", "solved"], ["namanya-2", "solved"], ["namanya-1", "solved"], ["namanya-2", "solved"], ["namanya-3", "solved"], ["namanya-4", "solved"], ["namanya-5", "solved"],
  ["lain-tiket", "guess", false], ["lain-tiket", "guess", true], ["lain-ulang", "guess", false], ["lain-ulang", "guess", true], ["lain-rilis", "guess", false], ["lain-rilis", "guess", true], ["kejadian-lain", "solved"], ["kesimpulan", "solved"], ["akhir", "passed"]];
const errors = [];
async function open(browser, { width, height, passed = true, ...settings }) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, serviceWorkers: "block" });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) => (route.request().url().startsWith(`${origin}/`) && !route.request().url().includes("/api") ? route.continue() : route.abort()));
  await page.addInitScript(({ settings, passed }) => {
    localStorage.setItem("rpn.learn.settings.v1", JSON.stringify(settings));
    if (passed && !localStorage.getItem("rpn.learn.journal.v1")) localStorage.setItem("rpn.learn.journal.v1", JSON.stringify([{ id: "before", v: 1, at: new Date(Date.now() - 9e5).toISOString(), lesson: "penjawab", scene: "akhir", kind: "passed" }]));
    window.frames_ = 0;
    const next = requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (draw) => { window.frames_++; return next(draw); };
  }, { settings, passed });
  await page.goto(`${origin}/#/ramai`);
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const written = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1") || "[]").filter((one) => one.id !== "before"));

async function play(browser, width, height, size, texture) {
  const page = await open(browser, { width, height, size, texture, motion: "off" });
  const words = watchWords(page, "ramai");
  for (const [i, name] of steps.entries()) {
    const target = button(page, name), at = `${width} ${size} ${texture} ${i} ${name}`;
    await target.waitFor();
    await page.evaluate(() => Promise.all(document.getAnimations().map((one) => one.finished)));
    await words();
    const box = await target.boundingBox();
    assert.ok(box.height >= 44 && box.y >= 0 && box.y + box.height <= height + 0.5, `${at}: ${JSON.stringify(box)}`);
    const room = await page.evaluate(() => {
      const main = document.querySelector("main"), status = document.querySelector("article [role=status]"), staff = [...document.querySelectorAll("[class*=staff] svg")];
      return { wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, main: main.scrollHeight - main.clientHeight, status: status.scrollHeight - status.clientHeight, small: document.querySelector("[data-shot]").getBoundingClientRect().height < 120, cut: staff.some((one) => one.getBoundingClientRect().bottom > one.parentElement.getBoundingClientRect().bottom + 1 || one.getBoundingClientRect().height < 14) };
    });
    assert.ok(room.wide <= 0 && room.main <= 1 && room.status <= 1 && !room.small && !room.cut, `${at}: ${JSON.stringify(room)}`);
    if (size === "normal") assert.deepEqual((await runAxeAndBuiltin(page)).axe.violations.map((one) => one.id), [], at);
    if (output && texture === "full") await page.screenshot({ path: `${output}/${width}-${size}-${String(i).padStart(2, "0")}.png` });
    await target.tap();
  }
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter((one) => one.kind === "passed").length === 2);
  const entries = await written(page);
  assert.deepEqual(entries.map((one) => [one.scene, one.kind, ...(one.kind === "guess" ? [one.ok] : [])]), kinds);
  assert.ok(entries.every((one) => one.lesson === "ramai"));
  assert.ok(entries.filter((one) => one.ok === false).every((one) => one.thought.includes("?") && one.truth), "a wrong guess keeps its question and the truth");
  await page.close();
}
async function moving(browser) {
  const page = await open(browser, { width: 360, height: 740, size: "normal", texture: "full", motion: "on" });
  for (const name of steps.slice(0, 3)) await button(page, name).click();
  for (const name of ["Server-nya lagi membalas request orang lain", "Lanjut", "Buka pintunya"]) await button(page, name).click();
  await page.waitForTimeout(700);
  assert.ok((await page.locator("[class*=clock]").textContent()).match(/detik|menit/), "the clock runs");
  await button(page, "Lagi dilayani…").click();
  await page.getByText("Dini menunggu 1 menit 40 detik").waitFor();
  await page.waitForTimeout(900);
  const before = await page.evaluate(() => window.frames_);
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => window.frames_), before, "nothing is drawn while waiting for the learner");
  // Leaving halfway keeps the place and the notes, and nothing twice.
  const saved = await written(page);
  await page.reload();
  await button(page, "Buka pintunya").waitFor();
  assert.deepEqual(await written(page), saved);
  await page.close();
  const fresh = await open(browser, { width: 360, height: 740, passed: false, size: "normal", texture: "full", motion: "on" });
  await fresh.getByText("masih terkunci").first().waitFor();
  await fresh.close();
}
(async () => {
  const browser = await chromium.launch({ executablePath: chromiumPath() });
  try {
    // Large letters leave the least room, so every window has them. Normal ones are for axe, with and without texture.
    const all = [[360, 740, "normal", "full"], [1395, 700, "normal", "off"], ...[[568, 320], [320, 568], [360, 740], [942, 472], [1395, 700]].map(([w, h]) => [w, h, "big", "full"])];
    await moving(browser);
    console.log("movement, idle, reload and lock OK");
    await Promise.all(Array.from({ length: 4 }, async () => { for (let one; (one = all.shift());) { await play(browser, ...one); console.log(one.join(" "), "OK"); } }));
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
