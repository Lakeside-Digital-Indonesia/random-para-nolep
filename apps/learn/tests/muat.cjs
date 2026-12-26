/**
 * A computer lesson is downloaded when it is opened, and then whole: the menu fetches none, a lesson that is open goes on
 * without internet, and one that did not arrive says so and can be tried again.
 *   node tests/muat.cjs --url http://127.0.0.1:4740
 */
const assert = require("node:assert/strict"), { chromium } = require("playwright-core"), { safeUrl, chromiumPath } = require("./browser.cjs");
const { origin } = new URL(safeUrl(process.argv[process.argv.indexOf("--url") + 1]));
const OWN = /\/assets\/nurut-[\w-]+\.js$/;

(async () => {
  const browser = await chromium.launch({ executablePath: chromiumPath() });
  try {
    const open = async () => {
      const context = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, reducedMotion: "reduce", serviceWorkers: "block" }), page = await context.newPage(), asked = [], errors = [];
      page.setDefaultTimeout(6000);
      page.on("request", (one) => asked.push(new URL(one.url()).pathname));
      page.on("pageerror", (error) => errors.push(error.message));
      await page.route("**/api/**", (one) => one.abort());
      await page.goto(`${origin}/#/`, { waitUntil: "networkidle" });
      return { context, page, asked, errors, enter: () => page.evaluate(() => { location.hash = "#/nurut"; }), focused: () => page.evaluate(() => document.activeElement.tagName) };
    };
    const comic = (page) => page.locator("[data-comic]").waitFor();

    // The menu needs no lesson. Once a lesson is open the connection may go.
    const well = await open();
    const early = well.asked.length;
    assert.deepEqual(well.asked.filter((one) => OWN.test(one)), []);
    await well.enter(); await comic(well.page);
    assert.equal(well.asked.slice(early).filter((one) => OWN.test(one)).length, 1);
    assert.equal(await well.focused(), "BUTTON");
    await well.page.waitForLoadState("networkidle");
    const opened = well.asked.length;
    await well.context.setOffline(true);
    await well.page.getByRole("button", { name: "Tekan +", exact: true }).click();
    await comic(well.page);
    assert.deepEqual(well.asked.slice(opened).filter((one) => one.startsWith("/assets/")), []);
    assert.deepEqual(well.errors, []);
    await well.context.close();

    // While it is on its way there is a way out, and when it does not come there is a second try.
    const poor = await open();
    let let_go;
    await poor.page.route(OWN, async (route) => { await new Promise((go) => { let_go = go; }); await route.abort(); });
    await poor.enter();
    await poor.page.getByRole("status").filter({ hasText: "Sebentar" }).waitFor();
    assert.equal(await poor.page.getByRole("link", { name: "Keluar", exact: true }).count(), 1);
    while (!let_go) await poor.page.waitForTimeout(20);
    let_go();
    await poor.page.getByRole("heading", { name: "Materinya belum terbuka" }).waitFor();
    assert.equal(await poor.focused(), "H1");
    const again = () => poor.page.getByRole("button", { name: "Coba lagi", exact: true });
    // Without internet the message stays. Reloading would leave the learner with an empty browser page.
    await poor.page.unroute(OWN);
    await poor.context.setOffline(true);
    await again().click();
    await poor.page.waitForFunction(() => !document.querySelector("[aria-busy=true], [aria-disabled=true]"));
    assert.equal(await again().count(), 1);
    await poor.context.setOffline(false);
    await again().click();
    await comic(poor.page);
    assert.equal(await poor.page.evaluate(() => location.hash), "#/nurut");
    await poor.context.close();
    console.log("muat.cjs: materi diunduh saat dibuka, jalan tanpa internet, dan bisa dicoba lagi");
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
