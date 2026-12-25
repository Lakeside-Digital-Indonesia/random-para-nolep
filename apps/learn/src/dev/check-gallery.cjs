const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const output = process.argv[2];
const dev = `http://127.0.0.1:${process.env.DEV_PORT || 4519}`;
const prod = `http://127.0.0.1:${process.env.PROD_PORT || 4518}`;

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium" });
  try {
    for (const [width, height] of [[1395,700], [942,472], [360,740], [320,568]]) {
      const page = await browser.newPage({ viewport:{width,height}, reducedMotion:"reduce", serviceWorkers:"block" });
      page.setDefaultTimeout(6000);
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.route("**/*", route => {
        const { origin, pathname } = new URL(route.request().url());
        if (origin === dev && /\/api|\/lib\/(journal|sync|place)\.ts/.test(pathname)) errors.push(pathname);
        return [dev,prod].includes(origin) && !pathname.startsWith("/api") ? route.continue() : route.abort();
      });
      await page.goto(dev + "/#/gaya");
      const group = page.locator("select").first(), state = page.locator("select").nth(1);
      await group.waitFor();
      await page.locator(".gear").click();
      await page.getByRole("button",{name:"Besar", exact:true}).click();
      await page.getByRole("button",{name:"Selesai"}).click();
      let examples = 0;
      for (const name of await group.locator("option").allTextContents()) {
        await group.selectOption(name);
        const options = await state.locator("option").allTextContents();
        for (const [index,label] of options.entries()) {
          await state.selectOption(String(index));
          examples++;
          await page.evaluate(() => document.fonts.ready);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),0, name + label + width);
          if (name === "Menu") {
            const link = page.locator("nav a").first();
            await link.hover();
            await link.focus();
            await page.keyboard.press("ArrowDown");
            await page.keyboard.press("Enter");
            await page.getByRole("button",{name:/Tujuan contoh/}).click();
          }
          if (label === "Mati") assert.equal(await page.locator("form button:not(:disabled)").count(), 0);
          if (name === "Formulir" && label === "Salah") await page.locator('[aria-invalid="true"]').first().waitFor();
          if (label === "Memuat") await page.locator('form [aria-disabled="true"]').first().waitFor();
          await page.evaluate(() => scrollTo(0,0));
          if (output) await page.screenshot({path:output + "/" + width + "-" + name + index + ".png",fullPage:true,animations:"disabled"});
        }
      }
      assert.deepEqual(errors,[]);
      assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k=>k!=="rpn.learn.settings.v1")),[]);
      await page.goto(prod + "/#/gaya");
      await page.locator("nav a").first().waitFor();
      assert.equal(await page.getByText("Galeri gaya").count(),0);
      await page.goto(prod + "/#/penjawab");
      await page.locator("[data-comic=penjawab]").waitFor();
      assert.deepEqual(errors,[]);
      console.log(width, `${examples} examples, no journal/API, production menu and lesson OK`);
      await page.close();
    }
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
