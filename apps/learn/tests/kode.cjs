const assert = require("node:assert/strict");
require("./main-dasar.cjs")(process.env.DASAR_PORT, "kode", ["nurut", "prosesor"], [
  async (tap, page) => {
    const status = () => page.locator("[data-comic] [role=status]").innerText();
    // The trail and the count as words under the drawing, whatever the size of the squares.
    const strip = () => page.locator("[data-comic] section").first().innerText();
    const button = name => page.getByRole("button", { name, exact: true });
    const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
      .filter(event => event.lesson === "kode" && event.scene === "coba"));
    const misses = async () => (await entries()).filter(event => event.kind === "guess" && event.ok === false).length;
    const says = async kind => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);
    assert.equal(await page.locator("textarea, input, [contenteditable]").count(), 0);

    // The opening: one instruction a press, each with what it changed.
    await tap("Jalankan instruksi 1");
    await says("seen");
    assert.match(await status(), /Instruksi 1: ke kanan\. Moci pindah dari petak 1 ke petak 2/);
    await tap("Jalankan instruksi 2");
    await tap("Jalankan instruksi 3");
    assert.match(await strip(), /Jejak 1 2 3 7[\s\S]*Ikan 1/);
    await tap("Lanjut");

    // 1/4. A miss brings another program to read. Help comes after the second one.
    await says("guess");
    await tap("Petak 4");
    await says("wrong");
    assert.match(await status(), /turun ke petak 5 dulu/);
    assert.equal(await button("Minta petunjuk").count(), 0);
    await tap("Coba yang lain");
    await tap("Petak 8");
    await tap("Minta petunjuk");
    await says("hint");
    assert.equal((await entries()).filter(event => event.kind === "hint").length, 1);
    await tap("Coba yang lain");
    await tap("Petak 6");
    await says("right");
    assert.match(await status(), /disebut program/);
    await tap("Lanjut");

    // 2/4. The old program misses from another square. A program that fails is a try, and another one is right by where it ends.
    await tap("Jalankan");
    await says("seen");
    assert.match(await status(), /berhenti di petak 8/);
    await tap("Susun program baru");
    const before = await misses();
    await tap("+ Kanan");
    await tap("+ Kanan");
    await tap("Jalankan");
    await says("seen");
    assert.match(await status(), /Jejaknya 2, 3, 4\.[\s\S]*belum terambil semua/);
    assert.equal(await misses(), before);
    await tap("Susun ulang");
    await tap("+ Bawah");
    await tap("+ Kanan");
    await tap("Jalankan");
    await says("right");
    assert.match(await status(), /Jejaknya 2, 6, 7/);
    await tap("Lanjut");

    // 3/4. The loop has a limit of five, can be stopped between rounds, and a stop after the last fish is as right as the last round.
    await tap("Jalankan");
    assert.match(await status(), /Putaran 1 dari 2/);
    await tap("Hentikan");
    await says("seen");
    assert.match(await status(), /berhenti sesudah 1 putaran\. Ikan di petak 3 dan 4 belum terambil/);
    await tap("Atur ulang");
    for (let i = 0; i < 3; i++) await tap("Tambah putaran");
    assert.equal(await button("Tambah putaran").count(), 0);
    await tap("Kurangi putaran");
    await tap("Jalankan");
    await tap("Putaran berikutnya");
    await tap("Putaran berikutnya");
    assert.match(await strip(), /Jejak 1 2 3 4[\s\S]*Ikan 3/);
    await tap("Hentikan");
    await says("right");
    assert.match(await status(), /dihentikan sesudah 3 putaran[\s\S]*disebut loop/);
    await tap("Lanjut");

    // 4/4. A change is judged by running it. Then a grid of another shape, with a program of four at most.
    await tap("Bawah dulu, baru ulangi");
    await says("wrong");
    assert.match(await status(), /jejaknya 1, 5, 6, 7/);
    await tap("Coba yang lain");
    await tap("Ulangi 2 kali, bukan 3");
    await says("right");
    await tap("Kisi baru");
    for (const step of ["+ Kanan", "+ Bawah", "+ Kanan", "+ Bawah"]) await tap(step);
    assert.equal(await button("+ Kanan").count(), 0);
    assert.ok(!(await entries()).some(event => event.kind === "solved"));
    await tap("Jalankan");
    await says("right");
    assert.match(await status(), /Jejaknya 1, 2, 5, 6, 9/);
    assert.ok((await entries()).filter(event => event.ok === false).every(event => event.thought && event.truth));
    await tap("Lanjut");
  },
]);
