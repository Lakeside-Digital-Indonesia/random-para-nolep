#!/usr/bin/env node
/**
 * The account form on a narrow screen, by keyboard, and sent twice in a hurry.
 *   node tests/formulir.cjs --url http://127.0.0.1:4740
 * The server is made up inside the test browser. Nothing reaches an API.
 */
const assert = require("node:assert/strict");
const { safeUrl, loadPlaywright, chromiumPath } = require("./browser.cjs");
const url = safeUrl(process.argv[process.argv.indexOf("--url") + 1]), { origin } = new URL(url);

async function open(browser, route, { width = 942, height = 472, size = "normal", login } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
  await context.route("**/*", async (route) => {
    const to = new URL(route.request().url());
    if (to.origin !== origin) return route.abort();
    if (!to.pathname.startsWith("/api/")) return route.continue();
    if (to.pathname === "/api/session") return route.fulfill({ json: { user: null, google: true } });
    if (to.pathname === "/api/login" && login) return login(route);
    return route.fulfill({ status: 404, json: {} });
  });
  await context.addInitScript((settings) => localStorage.setItem("rpn.learn.settings.v1", settings), JSON.stringify({ texture: "off", size, motion: "off" }));
  const page = await context.newPage();
  await page.goto(`${origin}/#/${route}`);
  await page.locator("form input").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { page, close: () => context.close() };
}
const active = (page) => page.evaluate(() => {
  const one = document.activeElement, shown = (node) => { const style = getComputedStyle(node); return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0; };
  return { name: one.getAttribute("name") ?? one.textContent.trim(), seen: shown(one) || shown(one.parentElement) };
});

const tests = {
  async "Tab goes through the form in order, and shows where it is"(browser) {
    const { page, close } = await open(browser, "masuk");
    await page.locator("[name=email]").focus();
    const seen = [await active(page)];
    for (let i = 0; i < 3; i++) { await page.keyboard.press("Tab"); seen.push(await active(page)); }
    assert.deepEqual(seen.map((one) => one.name), ["email", "password", "Lihat", "Masuk"]);
    assert.ok(seen.every((one) => one.seen), JSON.stringify(seen));
    await close();
  },
  async "Space and Enter show and hide the password, and the name says what the button does"(browser) {
    const { page, close } = await open(browser, "masuk");
    const password = page.locator("[name=password]"), button = page.locator(".entry button");
    await button.focus();
    await page.keyboard.press("Space");
    assert.equal(await password.getAttribute("type"), "text");
    assert.equal(await button.getAttribute("aria-label"), "Tutup kata sandi");
    assert.equal(await button.getAttribute("aria-pressed"), null, "a changing name and a pressed state contradict each other");
    await page.keyboard.press("Enter");
    assert.equal(await password.getAttribute("type"), "password");
    assert.equal(await button.getAttribute("aria-label"), "Lihat kata sandi");
    await close();
  },
  async "a complaint takes the focus, is tied to its field and is said once"(browser) {
    const { page, close } = await open(browser, "daftar");
    await page.locator("form [type=submit], form .go").first().click();
    const first = page.locator("[aria-invalid=true]").first();
    await first.waitFor();
    const found = await first.evaluate((field) => { const note = document.getElementById(field.getAttribute("aria-describedby")); return { focused: document.activeElement === field, bad: note?.classList.contains("bad"), text: note?.textContent ?? "", loud: !!note?.closest("[role=alert]") || !!note?.querySelector("[role=alert]") }; });
    assert.ok(found.focused && found.bad && found.text, JSON.stringify(found));
    assert.ok(!found.loud, "read out by the focus and again as an alert");
    // The complaint takes the place of the hint, so the form does not grow by two lines per field.
    assert.equal(await page.locator(".field:has([aria-invalid=true]) .tip").count(), 0);
    await close();
  },
  async "three quick taps and Enter send once, and an answer unlocks the form"(browser) {
    let calls = 0, answer; const held = new Promise((done) => (answer = done));
    const { page, close } = await open(browser, "masuk", { login: async (route) => { calls++; await held; return route.fulfill({ status: 401, json: {} }); } });
    await page.locator("[name=email]").fill("contoh@example.test");
    await page.locator("[name=password]").fill("kucing suka ngoding");
    await page.evaluate(() => { const button = document.querySelector("form .go"); button.click(); button.click(); button.click(); });
    await page.locator("form .go[aria-disabled=true]").waitFor();
    await page.locator("[name=password]").press("Enter");
    await page.waitForTimeout(150);
    assert.equal(calls, 1);
    answer();
    await page.locator("form [role=alert]:not(:empty)").waitFor();
    await page.locator("[name=password]").press("Enter");
    await page.waitForTimeout(150);
    assert.equal(calls, 2, "the form stays locked after an answer");
    await close();
  },
};
for (const route of ["masuk", "daftar", "lupa"]) for (const [width, height] of [[320, 568], [360, 740], [942, 472]]) for (const size of ["normal", "big"]) tests[`#/${route} fits, ${width}x${height} ${size}`] = async (browser) => {
  const { page, close } = await open(browser, route, { width, height, size });
  const out = await page.evaluate(() => {
    const form = document.querySelector(".form"), style = getComputedStyle(form), right = form.getBoundingClientRect().right - parseFloat(style.paddingRight);
    return [...form.querySelectorAll("*")].filter((one) => one.getBoundingClientRect().width > 1 && one.getBoundingClientRect().right > Math.min(right, innerWidth) + 1).map((one) => `${one.localName} "${one.textContent.trim().slice(0, 20)}" ${Math.round(one.getBoundingClientRect().right - right)}`);
  });
  assert.deepEqual(out, []);
  await close();
};

(async () => {
  const browser = await loadPlaywright().chromium.launch({ executablePath: chromiumPath() });
  let failed = 0;
  const queue = Object.entries(tests);
  // Four at a time, to stay light next to other checks.
  await Promise.all(Array.from({ length: 4 }, async () => { for (let one; (one = queue.shift());) {
    const [name, test] = one;
    try { await test(browser); console.log(`ok   ${name}`); }
    catch (error) { failed++; console.log(`fail ${name}\n     ${error.message.split("\n").slice(0, 8).join("\n     ")}`); }
  } }));
  await browser.close();
  console.log(`${Object.keys(tests).length - failed}/${Object.keys(tests).length} passed`);
  process.exitCode = failed ? 1 : 0;
})();
