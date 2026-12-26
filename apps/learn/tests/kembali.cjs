/**
 * The back button in the middle of something asks first, and only then. It never asks where nothing would be lost.
 *   node tests/kembali.cjs --url http://127.0.0.1:4740
 */
const assert = require("node:assert/strict"), { chromium } = require("playwright-core"), { safeUrl, chromiumPath } = require("./browser.cjs");
const { origin } = new URL(safeUrl(process.argv[process.argv.indexOf("--url") + 1]));

(async () => {
  const browser = await chromium.launch({ executablePath: chromiumPath() });
  try {
    const open = async (route) => {
      const context = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, reducedMotion: "reduce" }), page = await context.newPage();
      page.setDefaultTimeout(6000);
      page.errors = [];
      page.on("pageerror", (error) => page.errors.push(error.message));
      await page.route("**/api/**", (one) => one.abort());
      await page.addInitScript(() => {
        if (localStorage.getItem("rpn.learn.journal.v1")) return;
        // The newest goes first when more than three reviews are due.
        const at = (lesson) => new Date(Date.now() - (lesson === "data-digital" ? 2 : 4) * 864e5).toISOString();
        localStorage.setItem("rpn.learn.journal.v1", JSON.stringify(["penjawab", "isi", "struktur", "alamat", "jarak", "layar", "nurut", "data-digital"].map((lesson) => ({ id: lesson, v: 1, at: at(lesson), lesson, scene: "akhir", kind: "passed" }))));
      });
      await page.goto(`${origin}/#/skill`);
      await page.locator("h1").first().waitFor();
      await page.evaluate((to) => { location.hash = `#/${to}`; }, route);
      const tap = (name) => page.getByRole("button", { name, exact: true }).click(), at = () => page.evaluate(() => location.hash);
      // Closed is not gone yet: the role is hidden a moment before the page takes the window away and guards itself again.
      const gone = () => page.locator("dialog[role=alertdialog]").waitFor({ state: "detached" });
      const ask = page.getByRole("alertdialog"), back = () => page.evaluate(() => history.back()), lands = (hash) => page.waitForFunction((want) => location.hash === want, hash);
      return { page, tap, at, ask, gone, back, lands, close: async () => { assert.deepEqual(page.errors, []); await context.close(); } };
    };

    // A lesson: nothing is asked before the first press.
    const lesson = await open("nurut");
    await lesson.page.locator("[data-comic]").waitFor();
    await lesson.back(); await lesson.lands("#/skill");
    assert.equal(await lesson.ask.count(), 0);
    await lesson.page.evaluate(() => { location.hash = "#/nurut"; });
    await lesson.tap("Tekan +");
    const told = await lesson.page.locator("[data-comic] [role=status]").innerText();
    await lesson.back(); await lesson.ask.waitFor();
    assert.match(await lesson.ask.innerText(), /keluar dari materi\?[\s\S]*langkah pertama/i);
    // The safe answer has the focus, and Escape is the same as staying.
    assert.equal(await lesson.page.evaluate(() => document.activeElement.textContent), "Lanjut belajar");
    await lesson.tap("Lanjut belajar"); await lesson.gone();
    assert.equal(await lesson.page.locator("[data-comic] [role=status]").innerText(), told);
    await lesson.back(); await lesson.ask.waitFor(); await lesson.page.keyboard.press("Escape"); await lesson.gone();
    assert.equal(await lesson.at(), "#/nurut");
    // With a window open, back closes the window and nothing else.
    await lesson.page.getByRole("button", { name: /^Langkahmu/ }).click();
    await lesson.back(); await lesson.page.locator("dialog[aria-label=Langkahmu]").waitFor({ state: "detached" });
    assert.deepEqual([await lesson.at(), await lesson.ask.count()], ["#/nurut", 0]);
    // Leaving goes to where the learner came from, in one press.
    await lesson.back(); await lesson.ask.waitFor(); await lesson.tap("Keluar"); await lesson.lands("#/skill");
    await lesson.close();

    // The link in the bar says what it does, so it does not ask.
    const link = await open("nurut");
    await link.tap("Tekan +"); await link.page.getByRole("link", { name: "Keluar" }).click(); await link.lands("#/");
    assert.equal(await link.ask.count(), 0);
    await link.close();

    // A review asks halfway, and is free to leave from its result.
    const review = await open("ulang/data-digital");
    await review.tap("Tutup"); await review.back(); await review.ask.waitFor();
    assert.match(await review.ask.innerText(), /belum dihitung/);
    await review.tap("Lanjut kerjakan");
    await review.tap("Cari sebabnya"); await review.tap("Jumlah kiriman masih 3"); await review.tap("Lanjut");
    await review.page.locator("[data-board]").waitFor(); await review.back(); await review.lands("#/skill");
    assert.equal(await review.ask.count(), 0);
    await review.close();

    // An exam keeps nothing, so it asks from its first case.
    const exam = await open("ujian-tampilan");
    await exam.tap("Mulai ujian"); await exam.page.locator(".instruction .task").waitFor();
    await exam.back(); await exam.ask.waitFor();
    assert.match(await exam.ask.innerText(), /tidak disimpan/);
    await exam.tap("Lanjut ujian"); await exam.gone();
    assert.match(await exam.page.locator(".instruction .task").innerText(), /Kasus 1 dari 6/);
    await exam.close();
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
