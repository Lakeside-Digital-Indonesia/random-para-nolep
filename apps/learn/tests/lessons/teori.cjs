/** Every theory card on every screen: nothing pushed out, the way on in reach, and each term's meaning opens above it. */
const assert = require("node:assert/strict");
const { launchChromium, parseCli } = require("./common.cjs");
const LESSONS = ["isi", "struktur", "alamat", "jarak", "layar", "periksa-ai", "online"];
(async () => {
  const { url } = parseCli(), browser = await launchChromium();
  let cards = 0, terms = 0;
  try {
    await Promise.all([[320, 568, "big"], [360, 740, "normal"], [568, 320, "big"], [942, 472, "big"], [1395, 700, "normal"]].map(async ([width, height, size]) => {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 700 });
      await context.route("**/api/**", (route) => route.abort());
      await context.addInitScript(({ lessons, size }) => {
        localStorage.setItem("rpn.learn.settings.v1", JSON.stringify({ texture: "full", motion: "off", size }));
        localStorage.setItem("rpn.learn.journal.v1", JSON.stringify(["penjawab", ...lessons].map((lesson, i) => ({ id: lesson, v: 1, at: new Date(Date.now() - 9e5 + i).toISOString(), lesson, scene: "akhir", kind: "passed" }))));
        localStorage.setItem("rpn.learn.place.v1", JSON.stringify(lessons.map((lesson) => ({ lesson, at: 1 }))));
      }, { lessons: LESSONS, size });
      const page = await context.newPage();
      for (const lesson of LESSONS) {
        await page.goto("about:blank");
        await page.goto(`${url}/#/${lesson}`);
        for (;;) {
          await page.locator(".lesson-text").waitFor();
          const at = `${lesson} ${width} ${size} "${await page.locator(".scene h1").textContent()}"`;
          const out = await page.evaluate(() => [...document.querySelectorAll("main :is(button, p, h1, code, .try, .rule)")].filter((one) => { const box = one.getBoundingClientRect(); return box.width && box.right > innerWidth + 1; }).map((one) => one.textContent.slice(0, 40)));
          assert.deepEqual(out, [], `${at}: outside the screen`);
          const on = await page.locator(".dock .go").boundingBox();
          assert.ok(on.height >= 44, `${at}: way on is ${on.height}px high`);
          for (const term of await page.locator("[data-istilah] button").all()) {
            await term.click();
            assert.equal(await page.locator("[popover]:popover-open").count(), 1, `${at}: the meaning does not open`);
            const box = await page.locator("[popover]:popover-open").boundingBox();
            assert.ok(box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= height, `${at}: the meaning is cut off`);
            await page.keyboard.press("Escape");
            terms++;
          }
          cards++;
          const next = page.getByRole("button", { name: "Kartu berikutnya" });
          if (!(await next.count())) break;
          await next.click();
        }
      }
      await context.close();
    }));
    console.log(`PASS ${cards} theory cards, ${terms} terms opened`);
  } finally { await browser.close(); }
})().catch((error) => { console.error("FAIL", error); process.exitCode = 1; });
