const assert = require("node:assert/strict");
require("./main-dasar.cjs")(process.env.DASAR_PORT, "io", ["nurut"], [
  async (tap, page) => {
    const status = () => page.locator("[data-comic] [role=status]").innerText();
    // What stands under the drawing as words. Every sound in this lesson is one of these, never something to hear.
    const strip = () => page.locator("[data-comic] section").first().innerText();
    const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
      .filter(event => event.lesson === "io" && event.scene === "coba"));
    const misses = async () => (await entries()).filter(event => event.kind === "guess" && event.ok === false).length;
    const says = async kind => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);
    assert.equal(await page.locator("audio, video").count(), 0);

    // The opening: a sound, then two silences that look different on the screen.
    await tap("Sentuh tuts");
    await says("seen");
    assert.match(await strip(), /Tuts menyala[\s\S]*Bunyi do/);
    await tap("Bisukan HP");
    await tap("Sentuh tuts");
    assert.match(await strip(), /Tuts menyala[\s\S]*Senyap/);
    await tap("Pakai sarung tangan");
    await tap("Sentuh tuts");
    assert.match(await strip(), /Tuts mati[\s\S]*Senyap/);
    await tap("Lanjut");

    // 1/4. The same three parts for every place. A right pick leaves no stamp on the next question.
    await says(null);
    await tap("Speaker");
    await says("wrong");
    assert.match(await status(), /tidak merasakan jari/);
    await tap("Layar sentuh");
    await says(null);
    await tap("Aplikasi piano");
    await tap("Aplikasi piano");
    assert.match(await status(), /Bagian lain yang mengeluarkan bunyinya/);
    await tap("Speaker");
    await says("right");
    await tap("Lanjut");

    // 2/4. Looking into a part is a result. Naming a part that still works is a miss, and the path stays as it was.
    const before = await misses();
    await tap("Periksa layar sentuh");
    await says("seen");
    assert.match(await strip(), /terasa/);
    await tap("Putus di layar sentuh");
    await says("wrong");
    assert.match(await status(), /belum putus di sini/);
    assert.equal(await misses(), before + 1);
    await tap("Periksa aplikasi");
    await tap("Periksa speaker");
    assert.match(await strip(), /terasa[\s\S]*bunyikan do[\s\S]*bisu/);
    assert.equal(await misses(), before + 1);
    await tap("Putus di speaker");
    await says("right");
    assert.match(await status(), /Layar sentuh dan aplikasi tetap bekerja/);
    await tap("Lanjut");

    // 3/4. A miss brings another pair, where the part asked for is on the other side.
    await tap("Speaker");
    assert.match(await status(), /Itu output/);
    await tap("Coba keadaan lain");
    assert.match(await status(), /memotret/);
    await tap("Layar");
    await says("right");
    await tap("Lanjut");

    // 4/4. Whoever names the last part again, as in 2/4, misses: this time nothing reached it.
    const hint = page.getByRole("button", { name: "Minta petunjuk" });
    await tap("Periksa layar sentuh");
    await tap("Periksa aplikasi");
    await tap("Periksa speaker");
    assert.match(await strip(), /tak terasa[\s\S]*menunggu[\s\S]*diam/);
    await tap("Putus di speaker");
    await says("wrong");
    assert.match(await status(), /tidak menerima instruksi apa pun/);
    await tap("Coba keadaan lain");
    assert.equal(await hint.count(), 0);
    await tap("Periksa layar sentuh");
    await tap("Putus di layar sentuh");
    assert.match(await status(), /merasakan jari Dini dan mengirim sinyal/);
    await tap("Coba keadaan lain");
    await tap("Minta petunjuk");
    await says("hint");
    await tap("Kembali ke jalur");
    assert.equal((await entries()).filter(event => event.kind === "hint").length, 1);
    await tap("Periksa layar sentuh");
    await tap("Periksa aplikasi");
    await tap("Periksa speaker");
    await tap("Putus di speaker");
    await says("right");
    assert.match(await status(), /masih dibisukan/);
    await tap("Kasus bel");
    // The bell: the same search on a path without a phone.
    await tap("Periksa tombol bel");
    await tap("Periksa kabel");
    assert.match(await strip(), /ditekan[\s\S]*putus/);
    assert.ok(!(await entries()).some(event => event.kind === "solved"));
    await tap("Putus di kabel");
    await says("right");
    assert.match(await status(), /periksa dari depan/);
    assert.ok((await entries()).filter(event => event.ok === false).every(event => event.thought && event.truth));
    await tap("Lanjut");
  },
]);
