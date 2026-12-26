const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "prosesor", ["nurut"], [
  async (tap, page) => {
    const status = () => page.locator("[data-comic] [role=status]").innerText();
    // What a screen reader gets in place of the drawing: every value of the moment, and the instruction.
    const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
    const entries = scene => page.evaluate(scene => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
      .filter(event => event.lesson === "prosesor" && event.scene === scene), scene);
    const says = async kind => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);

    // 1/4: a wrong guess is still shown its screen, and three answers leave two after a miss.
    await says("guess");
    const tadi = page.getByRole("button", { name: "Tadi, lihat layar sebelumnya", exact: true });
    assert.equal(await tadi.count(), 0);
    await tap("8 poin");
    await says("wrong");
    assert.match(await status(), /menampilkan 2 poin/);

    // Looking back shows the question and the answer that was given, and writes nothing.
    const written = await page.evaluate(() => localStorage.getItem("rpn.learn.journal.v1"));
    await tadi.click();
    assert.match(await status(), /Tadi · 1\/4[\s\S]*Poin Dini 6[\s\S]*Kamu memilih “8 poin”/);
    assert.equal(await page.getByRole("button", { name: "2 poin", exact: true }).count(), 0);
    await tap("Kembali ke soal");
    await says("wrong");
    assert.match(await status(), /menampilkan 2 poin/);
    assert.equal(await page.evaluate(() => localStorage.getItem("rpn.learn.journal.v1")), written);
    await tap("Cari yang kurang");
    await says(null);
    await tap("Hanya poin lama");
    assert.match(await status(), /menampilkan 6/);
    await tap("Coba lagi");
    await says(null);
    await tap("Hanya poin baru");
    await tap("Coba lagi");
    await tap("Poin lama dan poin baru");
    await says("right");
    await tap("Lanjut");

    // 2/4: one step a press. Each one is a result of the machine, never a guess of the learner.
    await says(null);
    // The part before this one can still be looked at.
    await tadi.click();
    assert.match(await status(), /Tadi · 1\/4[\s\S]*Game perlu dua angka/);
    await tap("Kembali ke soal");
    await tap("Baca nilai");
    await says("seen");
    assert.match(await drawn(), /CPU membaca 6 dan 2\./);
    await tap("Ambil instruksi");
    assert.match(await status(), /instruksi tambah/);
    assert.match(await drawn(), /instruksinya tambah/);
    await tap("Hitung");
    assert.match(await status(), /6 \+ 2 = 8/);
    assert.match(await drawn(), /Catatan 6\..*Layar 6\./);
    await tap("Catat hasil");
    assert.match(await drawn(), /Catatan 8\..*Layar 6\./);
    await tap("Tampilkan");
    assert.match(await drawn(), /Catatan 8\..*Layar 8\./);
    assert.deepEqual(await entries("coba"), []);
    // A new round starts from 6 again. The bonus is not added to the 8 of the round before.
    await tap("Ronde baru");
    await says("guess");
    assert.match(await drawn(), /Catatan 6\..*instruksinya kurang\. Layar 6\./);
    await tap("Hasil 8");
    await says("wrong");
    assert.match(await status(), /6 − 2 = 4/);
    await tap("Bandingkan");
    await says(null);
    await tap("CPU menebak maunya Dini");
    assert.match(await status(), /tidak menebak/);
    await tap("Nilai yang dibaca");
    assert.match(await status(), /tetap 6 dan 2/);
    await tap("Instruksi yang diambil");
    await says("right");
    assert.match(await status(), /tambah menghasilkan 8 dan kurang menghasilkan 4/);
    await tap("Lanjut");

    // 3/4: whoever only switches to the other button after a miss has to miss again.
    const hint = page.getByRole("button", { name: "Minta petunjuk" });
    assert.match(await status(), /topi/);
    await tap("Tambah 2");
    await says("wrong");
    assert.match(await status(), /6 \+ 2 = 8/);
    await tap("Ronde lain");
    assert.equal(await hint.count(), 0);
    await tap("Kurangi 3");
    assert.match(await status(), /4 − 3 = 1/);
    await tap("Ronde lain");
    await tap("Minta petunjuk");
    await says("hint");
    await tap("Kembali ke ronde");
    assert.equal(await hint.count(), 0);
    assert.equal((await entries("coba")).filter(event => event.kind === "hint").length, 1);
    await tap("Kurangi 3");
    await says("right");
    assert.match(await status(), /7 − 3 = 4/);
    await tap("Lanjut");

    // 4/4: two rounds with the same screen. Looking inside is free, and only then the page asks.
    assert.match(await status(), /Ronde A/);
    assert.match(await drawn(), /Catatan belum diperiksa\..*CPU belum diperiksa\. Layar 6\./);
    const before = await entries("coba");
    await tap("Periksa catatan");
    await says("seen");
    await tap("Periksa CPU");
    assert.match(await status(), /6 \+ 2 = 8/);
    assert.deepEqual(await entries("coba"), before);
    await tap("Hitungan di CPU");
    await says("wrong");
    assert.match(await status(), /sesuai harapan/);
    await tap("Catatan poin");
    assert.match(await status(), /sama dengan hasil hitung/);
    await tap("Tampilan layar");
    await says("right");
    // Showing again reads what is kept. It does not run the bonus a second time.
    await tap("Tampilkan ulang");
    assert.match(await drawn(), /Catatan 8\..*6 \+ 2 = 8\. Layar 8\./);
    await tap("Buka ronde B");
    assert.match(await drawn(), /Layar 6\./);
    await tap("Periksa CPU");
    assert.match(await status(), /7 − 1 = 6/);
    await tap("Periksa catatan");
    await tap("Tampilan layar");
    assert.match(await status(), /sudah diperbarui/);
    await tap("Hitungan di CPU");
    await says("right");
    await tap("Buka kasus toko");
    assert.ok(!(await entries("coba")).some(event => event.kind === "solved"));

    // The shop: each miss moves the fault, and a case that comes back starts from its own numbers.
    assert.match(await status(), /stok 7, datang 3/);
    await tap("Jalankan instruksi lagi");
    await says("wrong");
    assert.match(await status(), /10 \+ 3 = 13/);
    await tap("Kasus lain");
    assert.match(await drawn(), /Catatan 11\..*8 \+ 3 = 11\. Layar 11\./);
    await tap("Tampilkan ulang catatan");
    assert.match(await status(), /tetap menampilkan 11/);
    await tap("Kasus lain");
    assert.match(await drawn(), /Catatan 9\..*Layar 5\./);
    await tap("Ganti instruksinya");
    assert.match(await status(), /5 − 4 = 1/);
    await tap("Kasus lain");
    assert.match(await drawn(), /Catatan 10\..*7 \+ 3 = 10\. Layar 7\./);
    await tap("Tampilkan ulang catatan");
    await says("right");
    assert.match(await status(), /tidak masuk dua kali/);
    await tap("Tutup kasus");
    assert.match(await status(), /hanya mewakili nilai/);
    await tap("Lanjut");
  },
]);
