const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "data-digital", ["nurut"], [
  async (tap, page) => {
    const status = () => page.locator("[data-comic] [role=status]").innerText();
    const events = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
      .filter(event => event.lesson === "data-digital"));
    const wrong = async () => (await events()).filter(event => event.ok === false).length;
    const says = async kind => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);

    await tap("Kirim 0");
    assert.match(await status(), /Moci diam/);
    await tap("Nyalakan lampu");
    assert.match(await status(), /belum bergerak/);
    await tap("Kirim 1");
    await says("seen");
    await tap("Tambah satu lampu");

    // 00 is a message too, a lamp alone moves nothing, and none of it is judged.
    await tap("Coba lampunya");
    await tap("Kirim 00");
    assert.match(await status(), /00 terkirim. Moci diam/);
    await tap("Coba pola lain");
    await tap("Kanan · mati");
    assert.match(await status(), /masih mengikuti kiriman 00/);
    await tap("Kirim 01");
    assert.match(await status(), /ke kanan/);
    await tap("Coba pola lain");
    await tap("Kiri · mati");
    await tap("Kanan · nyala");
    await tap("Kirim 10");
    assert.match(await status(), /ke kiri/);
    await says("seen");
    assert.deepEqual((await events()).filter(event => event.kind === "guess"), []);
    // Whoever only switches to the other button after a miss has to miss again.
    await tap("Baca pola baru");
    await tap("01");
    await says("wrong");
    await tap("Baca pola lain");
    await tap("10");
    await tap("Baca pola lain");
    await tap("10");
    await says("right");
    await tap("Kirim 10");
    await tap("Lanjut");

    // The same 10 means something else on Raka's phone, until the tables agree.
    await tap("Kirim 10");
    assert.match(await status(), /malah ke kanan/);
    await tap("Buka kedua tabel");
    await tap("Arti 10 dan 11 tertukar");
    await tap("Coba tabel lain");
    await tap("Arti 10 dan 01 tertukar");
    await tap("Coba tabel lain");
    await tap("Minta petunjuk");
    await says("hint");
    await tap("Kembali mencocokkan");
    await tap("Arti 10 dan 00 tertukar");
    await says("right");
    await tap("Samakan tabel");
    await tap("Kirim 10 lagi");
    assert.match(await status(), /ke kiri/);
    await tap("Lanjut");

    // Two lamps run out at the fifth message. That verdict waits for the evidence.
    const before = await wrong();
    await tap("Cukup");
    await says("guess");
    await tap("Pakai 01");
    assert.match(await status(), /01 sudah berarti main/);
    await says("seen");
    await tap("Cari pola lain");
    await tap("Kiri · mati");
    await tap("Pakai 11");
    await tap("Kanan · nyala");
    await tap("Pakai 10");
    await tap("Pakai 10");
    await tap("Sudah habis");
    await says("wrong");
    assert.match(await status(), /2 × 2 = 4/);
    await tap("Pasang lampu ketiga");
    await tap("Pakai 000");
    await tap("Atur lagi");
    await tap("Ketiga · mati");
    await tap("Pakai 001");
    await tap("8 pola");
    await says("right");
    await tap("Bandingkan dengan HP");
    assert.match(await status(), /muatan/);
    assert.equal(await wrong(), before + 1);
    await tap("Lanjut");

    // The cause changes sides after a miss: first the pattern, then the table.
    await tap("Kirim 01");
    await tap("Buka kedua tabel");
    await tap("Tabelnya berbeda");
    await tap("Coba kasus lain");
    await tap("Dini salah pilih pola");
    await tap("Coba kasus lain");
    await tap("Dini salah pilih pola");
    await says("right");
    await tap("Kirim 10");
    await says("seen");
    await tap("Atur lampu");
    await tap("Kanan · mati");
    assert.ok(!(await events()).some(event => event.kind === "solved" && event.scene === "coba"));
    await tap("Kirim 11");
    assert.match(await status(), /sesuai tujuan/);
    await tap("Lanjut");
  },
]);
