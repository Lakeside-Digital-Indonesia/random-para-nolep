/** The short rounds of the NOL lessons: one that counts, one with help, one that is left, and what each leaves in the journal. */
const assert = require("node:assert/strict"), { chromium } = require("playwright-core"), { safeUrl, chromiumPath } = require("./browser.cjs");
const { origin } = new URL(safeUrl(process.argv[process.argv.indexOf("--url") + 1])), ID = "data-digital";

(async () => {
  const browser = await chromium.launch({ executablePath: chromiumPath() });
  try {
    const context = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, reducedMotion: "reduce", timezoneId: "Asia/Jakarta" }), page = await context.newPage(), errors = [];
    page.setDefaultTimeout(6000);
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/api/**", (route) => route.abort());
    await page.clock.install({ time: new Date("2026-03-02T10:00:00+07:00") });
    await page.goto(origin);
    await page.evaluate((id) => {
      const passed = (lesson) => ({ id: lesson, v: 1, at: new Date().toISOString(), lesson, scene: "akhir", kind: "passed", value: 20260302 });
      localStorage.setItem("rpn.learn.journal.v1", JSON.stringify([passed("nurut"), passed(id), passed("isi")]));
      localStorage.setItem("rpn.learn.place.v1", JSON.stringify([{ lesson: id, at: 1, changed: new Date().toISOString() }]));
    }, ID);
    const day = async (date) => { await page.clock.setFixedTime(new Date(`2026-03-0${date}T10:00:00+07:00`)); await page.reload(); };
    const tap = (name) => page.getByRole("button", { name, exact: true }).click();
    const status = () => page.locator("[data-comic] [role=status]").innerText();
    const told = () => page.locator("[data-board]").innerText();
    const mine = () => page.evaluate((id) => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter((one) => one.lesson === id), ID);
    const results = async () => (await mine()).filter((one) => one.kind === "passed").map((one) => one.ok);
    const start = async () => { await page.goto(`${origin}/#/ulang`); await page.locator(`a[href="#/ulang/${ID}"]`).click(); await page.locator("[data-comic]").waitFor(); };

    // Before its turn there is no round, only the list. So it cannot pass a lesson or be played twice on one day.
    await page.goto(`${origin}/#/ulang/${ID}`);
    await page.waitForURL(/#\/ulang$/);
    // A lesson that was never passed cannot be passed here either, and one without cases is still played whole.
    for (const other of ["memori", "isi"]) { await page.goto(`${origin}/#/ulang/${other}`); await page.waitForURL(/#\/ulang$/); }

    // Tuesday, on their own.
    await day(3); await page.goto(`${origin}/#/ulang`);
    await page.locator('a[href="#/isi"]').waitFor();
    await start();
    assert.match(await status(), /belum menekan Kirim/);
    await tap("Tutup"); await tap("Cari sebabnya");
    assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), null);
    await tap("Jumlah kiriman masih 3"); await tap("Lanjut");
    assert.match(await told(), /tanpa salah dan tanpa petunjuk, jadi hari ini dihitung[\s\S]*besok, 1 dari 2 hari berhasil/);
    assert.deepEqual(await results(), [undefined, true]);
    await page.reload(); await page.waitForURL(/#\/ulang$/);

    // Wednesday, another case. Left after a miss, it takes no turn, and the next round is not the question just explained.
    await day(4); await start();
    assert.match(await status(), /Satu rusak/);
    await tap("6 menu");
    await page.getByRole("link", { name: "Keluar" }).click();
    assert.deepEqual(await results(), [undefined, true]);
    await start();
    assert.match(await status(), /sudah diperbaiki/);
    // The price of a hint is told before it opens, and turning back costs nothing.
    await tap("Petunjuk");
    assert.match(await page.getByRole("dialog", { name: "Petunjuk" }).innerText(), /belum dihitung/);
    await tap("Coba sendiri dulu");
    assert.ok(!(await mine()).some((one) => one.kind === "hint"));
    await tap("Petunjuk"); await tap("Buka petunjuk"); await tap("Kembali ke kasus");
    await tap("8 menu"); await tap("Cari sebabnya"); await tap("Tiga lampu, 2 × 2 × 2"); await tap("Lanjut");
    assert.match(await told(), /petunjuknya dibuka, jadi hari ini belum dihitung[\s\S]*besok, 1 dari 2/);
    assert.deepEqual(await results(), [undefined, true, false]);

    // Thursday, on their own again: done.
    await day(5); await start();
    assert.match(await status(), /dua dari tiga lampu/);
    await tap("2 menu"); await tap("Cari sebabnya"); await tap("Satu lampu: mati, nyala"); await tap("Lanjut");
    assert.match(await told(), /2 dari 2 hari berhasil/);
    assert.deepEqual(await results(), [undefined, true, false, true]);
    await page.goto(`${origin}/#/ulang`); await page.reload();
    assert.equal(await page.locator(`a[href="#/ulang/${ID}"]`).count(), 0);

    // The bookmark in the lesson is where it was, and everything written here belongs to the round.
    assert.equal(await page.evaluate((id) => JSON.parse(localStorage.getItem("rpn.learn.place.v1")).find((one) => one.lesson === id).at, ID), 1);
    assert.deepEqual([...new Set((await mine()).filter((one) => one.kind !== "passed").map((one) => one.scene))], ["ulang"]);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
