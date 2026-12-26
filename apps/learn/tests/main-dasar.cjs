// A wrong try must be recoverable. Only finishing the four panels earns a pass.
const assert = require("node:assert/strict");
const { watchWords } = require("./istilah.cjs");
const { chromium } = require("playwright-core");
const { safeUrl, chromiumPath } = require("./browser.cjs");

module.exports = async (port, id, needs, answers) => {
  const origin = safeUrl(`http://127.0.0.1:${port}`);
  const browser = await chromium.launch({ executablePath: chromiumPath() });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
    page.setDefaultTimeout(6000);
    await page.route("**/api/**", route => route.abort());
    await page.addInitScript(ids => localStorage.setItem("rpn.learn.journal.v1", JSON.stringify(ids.map(lesson =>
      ({ id: lesson, v: 1, at: new Date().toISOString(), lesson, scene: "akhir", kind: "passed" })))), needs);
    await page.goto(`${origin}/#/${id}`);
    const check = watchWords(page, id);
    const tap = async name => {
      const button = page.getByRole("button", { name, exact: true });
      await button.waitFor();
      await check();
      await button.click();
    };
    for (const index of answers) {
      if (typeof index === "function") {
        await index(tap, page);
        continue;
      }
      const options = page.locator("[data-comic] button[aria-pressed]");
      await options.first().waitFor();
      await check();
      await options.nth(1-index).click();
      await check();
      await tap("Coba lagi");
      await options.nth(index).click();
      await tap("Lanjut");
    }
    await tap("Buka gambar pertama");
    for (let i = 0; i < 3; i++) await tap("Terus?");
    assert.equal(await page.locator("[data-comic] section[data-open]").count(), 4);
    assert.equal(await page.evaluate(id => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).some(e => e.lesson === id && e.kind === "passed"), id), false);
    await tap("Selesai");
    await page.waitForFunction(id => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).some(e => e.lesson === id && e.kind === "passed"), id);
  } finally { await browser.close(); }
};
