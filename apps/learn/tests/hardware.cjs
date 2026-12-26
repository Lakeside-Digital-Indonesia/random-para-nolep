const assert = require("node:assert/strict");
require("./main-dasar.cjs")(process.env.DASAR_PORT, "hardware", ["nurut", "io"], [
  async (tap, page) => {
    const status = () => page.locator("[data-comic] [role=status]").innerText();
    // The words under the drawing. On a small phone the drawing itself is too small to read from.
    const strip = () => page.locator("[data-comic] section").first().innerText();
    const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
      .filter(event => event.lesson === "hardware" && event.scene === "coba"));
    const misses = async () => (await entries()).filter(event => event.kind === "guess" && event.ok === false).length;
    const says = async kind => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);

    // The opening: three apps do their part, and all three are silent.
    await tap("Buka aplikasi lagu");
    await says("seen");
    await tap("Buka aplikasi video");
    assert.match(await strip(), /putar video[\s\S]*senyap/);
    await tap("Lanjut");

    // 1/4. The phone cut open says nobody has to open their own. A miss brings another piece to find.
    assert.match(await status(), /tidak perlu dibongkar/);
    await tap("Telusuri sentuhan");
    assert.match(await strip(), /L Layar sentuh/);
    await tap("Terus ke chip");
    await tap("Terus ke speaker");
    assert.match(await strip(), /S Speaker/);
    await tap("Kenali yang lain");
    await says("guess");
    await tap("Kamera");
    await says("wrong");
    assert.match(await status(), /butuh listrik/);
    await tap("Coba yang lain");
    assert.match(await status(), /merekam suaranya/);
    await tap("Mikrofon");
    await says("right");
    assert.match(await status(), /disebut hardware/);
    await tap("Lanjut");

    // 2/4. Switching the electricity is a try, not a guess. The question after it moves on with every miss.
    const before = await misses();
    await tap("Alirkan listrik");
    await says("seen");
    assert.match(await strip(), /Ada listrik: 1[\s\S]*Senyap/);
    await tap("Hentikan listrik");
    assert.match(await strip(), /Tidak ada: 0/);
    assert.equal(await misses(), before);
    await tap("Lanjut ke soal");
    const hint = page.getByRole("button", { name: "Minta petunjuk" });
    await tap("Diam di depan: senyap");
    assert.match(await status(), /Begitu 0, ia kembali/);
    assert.equal(await hint.count(), 0);
    await tap("Coba yang lain");
    await tap("Maju mundur: bunyi");
    assert.match(await status(), /tidak pernah kembali/);
    await tap("Minta petunjuk");
    await says("hint");
    assert.equal((await entries()).filter(event => event.kind === "hint").length, 1);
    await tap("Coba yang lain");
    await tap("Diam di belakang: senyap");
    await says("right");
    assert.match(await status(), /Ini penyederhanaan/);
    await tap("Lanjut");

    // 3/4. The same button is wrong for three silent apps and right for one.
    await tap("Aplikasi piano");
    assert.match(await status(), /tidak mengubah dua yang lain/);
    await tap("Coba yang lain");
    assert.match(await strip(), /senyap[\s\S]*berbunyi[\s\S]*berbunyi/);
    await tap("Aplikasi piano");
    await says("right");
    await tap("Lanjut");

    // 4/4. Two tries without a screwdriver. Running them costs no wrong guess.
    const tries = await misses();
    await tap("Buka aplikasi lagu");
    await says("seen");
    await tap("Colok earphone");
    assert.match(await status(), /di earphone berbunyi/);
    assert.equal(await misses(), tries);
    await tap("Chip");
    await says("wrong");
    assert.match(await status(), /Chip masih mengirim/);
    await tap("Coba keadaan lain");
    await tap("Colok earphone");
    await tap("Buka aplikasi lagu");
    assert.match(await status(), /speaker HP: berbunyi/);
    await tap("Aplikasi piano");
    await says("right");
    assert.match(await status(), /tidak perlu tukang servis/);
    await tap("Kasus lain");
    assert.ok(!(await entries()).some(event => event.kind === "solved"));
    await tap("Mikrofon");
    await says("right");
    assert.match(await status(), /bandingkan beberapa aplikasi/);
    assert.ok((await entries()).filter(event => event.ok === false).every(event => event.thought && event.truth));
    await tap("Lanjut");
  },
]);
