/**
 * Swaps the theme while the app is in use. Nothing of the old colours may stay on a canvas, and nothing may start over.
 * node tests/palet.cjs --url http://127.0.0.1:4651 [--out <folder for pictures>]
 * The second theme exists only in the test browser. All API traffic is blocked.
 */
const assert = require("node:assert/strict"), fs = require("node:fs");
const { safeUrl, loadPlaywright, chromiumPath } = require("./browser.cjs");
const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
const origin = new URL(safeUrl(option("--url") ?? "http://127.0.0.1:4651")).origin, out = option("--out");
const KEY = "rpn.learn.settings.v1";
const SECOND = { "--text": "#f0f0e0", "--accent": "#00c800", "--signal": "#c86400", "--ink-strong": "#141e00", "--accent-deep": "#006464", "--panel": "#283c00", "--bright": "#fafad2",
  "--skill-none": "#646432", "--skill-none-fill": "#0a0a00", "--skill-locked": "#c8c800", "--skill-locked-fill": "#3c3c00", "--skill-open": "#00a0a0", "--skill-open-fill": "#005050", "--comic-ink": "#500000", "--comic-paper": "#ffe6b4" };
const errors = [];

async function open(browser, route, settings, saved = []) {
  const page = await browser.newPage({ viewport: { width: 942, height: 472 }, serviceWorkers: "block" });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (error) => errors.push(`${route}: ${error.message}`));
  await page.route("**/*", (go) => {
    const url = new URL(go.request().url());
    // Enough of an answer for the sign-in form to appear.
    if (url.origin === origin && url.pathname === "/api/session") return go.fulfill({ json: { user: null, google: true } });
    return url.origin === origin && !url.pathname.startsWith("/api") ? go.continue() : go.abort();
  });
  await page.addInitScript(({ KEY, settings, saved }) => {
    localStorage.setItem(KEY, settings);
    localStorage.setItem("rpn.learn.journal.v1", JSON.stringify(saved.map((lesson) => ({ id: lesson, v: 1, at: new Date(Date.now() - 9e5).toISOString(), lesson, scene: "akhir", kind: "passed" }))));
  }, { KEY, settings: JSON.stringify(settings), saved });
  await page.goto(`${origin}/#/${route}`);
  await page.waitForSelector("h1", { state: "attached" });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: `:root[data-theme=uji]{${Object.entries(SECOND).map((one) => one.join(":")).join(";")}} :root[data-theme=kurang]{--skill-locked:initial}` });
  return page;
}
const wear = (page, theme) => page.evaluate(async (theme) => {
  if (theme) document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme;
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
}, theme);
/** How many solid pixels each of these colours has on all canvases that match. */
const count = (page, selector, colours) => page.evaluate(({ selector, colours }) => {
  const found = Object.fromEntries(colours.map((one) => [one, 0]));
  for (const canvas of document.querySelectorAll(selector)) {
    if (!canvas.width || !canvas.height) continue;
    const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] === 255) { const key = `#${((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]).toString(16).padStart(6, "0")}`; if (key in found) found[key]++; }
  }
  return found;
}, { selector, colours });
async function wears(page, selector, there, gone, at) {
  const seen = await count(page, selector, [...there, ...gone]);
  assert.ok(there.every((one) => seen[one] > 0), `${at}, colours that should be there: ${JSON.stringify(seen)}`);
  assert.ok(gone.every((one) => seen[one] === 0), `${at}, colours left behind: ${JSON.stringify(seen)}`);
}
const shoot = (page, name) => (out ? page.screenshot({ path: `${out}/${name}.png` }) : null);
const OLD = ["#e5484d", "#3d0d1c", "#8d86ff", "#17154a"], NEW = ["#c8c800", "#3c3c00", "#00a0a0", "#283c00"];

async function tree(browser, settings) {
  const at = `tree ${Object.values(settings).join(" ")}`, page = await open(browser, "skill", settings), map = ".world canvas, canvas";
  const place = () => page.evaluate(() => document.querySelector(".world").style.transform);
  await page.waitForTimeout(300);
  await wears(page, map, OLD, NEW, `${at} before`);
  await shoot(page, `tree-${settings.motion}-before`);
  const [stood, stored] = [await place(), await page.evaluate((key) => localStorage.getItem(key), KEY)];
  await wear(page, "uji");
  await wears(page, map, NEW, OLD, `${at} after`);
  await shoot(page, `tree-${settings.motion}-after`);
  assert.equal(await place(), stood, `${at}: the tree moved`);
  // Sizes that were in use before the swap, and new ones.
  for (const by of [-400, -400, 400, 400]) { await page.mouse.move(500, 260); await page.mouse.wheel(0, by); await page.waitForTimeout(120); assert.ok(Object.values(await count(page, map, OLD)).every((n) => n === 0), `${at}: an old sprite after zooming`); }
  assert.equal(await page.evaluate((key) => localStorage.getItem(key), KEY), stored, `${at}: the saved settings changed`);
  assert.deepEqual(await page.evaluate(() => { const { texture, motion, size } = document.documentElement.dataset; return { texture, motion, size }; }), settings);
  await wear(page, null);
  await wears(page, map, OLD, NEW, `${at} back`);
  await page.close();
}
async function missing(browser) {
  const page = await open(browser, "skill", { texture: "full", motion: "off", size: "normal" }), told = [];
  page.on("console", (message) => { if (message.type() === "error") told.push(message.text()); });
  await wear(page, "kurang");
  assert.ok(told.includes("Theme without --skill-locked"), `missing colour: ${told}`);
  await wears(page, "canvas", ["#eef1ff"], ["#e5484d"], "missing colour");
  await page.close();
}
async function comic(browser, texture) {
  const page = await open(browser, "penjawab", { texture, motion: "off", size: "big" }), cats = "canvas[role=img]";
  await page.locator(cats).first().waitFor();
  await wears(page, cats, ["#101017", "#fffef9"], ["#500000", "#ffe6b4"], `comic ${texture} before`);
  await wear(page, "uji");
  await wears(page, cats, ["#500000", "#ffe6b4"], ["#101017", "#fffef9"], `comic ${texture} after`);
  await shoot(page, `comic-${texture}-after`);
  await page.close();
}
/** The line of people is let in while the colours change. It has to go on from where it was. */
async function crowd(browser) {
  const page = await open(browser, "ramai", { texture: "full", motion: "on", size: "normal" }, ["penjawab"]);
  for (const name of ["Buka halaman Raka", "Bagikan ke grup", "Buka lagi", "Server-nya lagi membalas request orang lain", "Lanjut", "Colek dikit"]) await page.getByRole("button", { name, exact: true }).click();
  const line = "canvas:not([role=img]):not([aria-hidden=true][width='1'])", people = () => count(page, line, ["#ff56e0", "#c86400"]);
  const full = (await people())["#ff56e0"];
  await page.getByRole("button", { name: "Buka pintunya", exact: true }).click();
  await page.waitForTimeout(1800);
  const before = (await people())["#ff56e0"];
  assert.ok(before > 0 && before < full * 0.85, `the line is moving: ${before} of ${full}`);
  await wear(page, "uji");
  const after = await people();
  assert.equal(after["#ff56e0"], 0, "the line kept its old colour");
  assert.ok(after["#c86400"] > 0 && after["#c86400"] <= before, `the line went back: ${before} became ${after["#c86400"]}`);
  await page.waitForTimeout(500);
  assert.ok((await people())["#c86400"] < after["#c86400"], "the line stopped");
  await page.close();
}
async function typing(browser) {
  const page = await open(browser, "masuk", { texture: "off", motion: "off", size: "big" }), field = page.locator("input").first();
  await field.fill("kucing");
  await wear(page, "uji");
  assert.deepEqual(await field.evaluate((one) => [one.value, one === document.activeElement]), ["kucing", true]);
  await page.keyboard.type("oren");
  assert.equal(await field.inputValue(), "kucingoren");
  await page.close();
}

(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  const browser = await loadPlaywright().chromium.launch({ executablePath: chromiumPath(), args: ["--disable-gpu", "--num-raster-threads=1"] });
  try {
    await tree(browser, { texture: "full", motion: "on", size: "normal" });
    await tree(browser, { texture: "off", motion: "off", size: "big" });
    await missing(browser);
    for (const texture of ["full", "light", "off"]) await comic(browser, texture);
    await crowd(browser);
    await typing(browser);
    assert.deepEqual(errors, []);
    console.log("Palet: skill tree, komik, antrean dan isian lolos pergantian tema.");
  } finally { await browser.close(); }
})().catch((error) => { console.error(`GAGAL ${error.message}`); process.exitCode = 1; });
