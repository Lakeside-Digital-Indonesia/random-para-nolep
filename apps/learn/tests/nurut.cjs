const assert = require("node:assert/strict");
require("./main-dasar.cjs")(process.env.DASAR_PORT, "nurut", [], [
  async (tap, page) => {
    const status = () => page.locator("[data-comic] [role=status]").innerText();
    const counts = () => page.locator("[data-comic] section").first().innerText();
    const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
      .filter(event => event.lesson === "nurut" && event.scene === "coba"));
    const misses = async () => (await entries()).filter(event => event.kind === "guess" && event.ok === false).length;
    // What the page says about the last press. A guess is judged by what + does, not when it is made.
    const says = async kind => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);

    await tap("Tekan +");
    assert.match(await status(), /Suara naik dari 2 ke 3/);
    await says("seen");
    await tap("Buka kamera");
    await says(null);
    await tap("Tekan +");
    assert.match(await status(), /menyimpan satu foto/);
    assert.match(await counts(), /Suara 3[\s\S]*Foto 1/);
    await tap("Lanjut");

    // 1/4. What Dini wants does not reach the phone, in the camera and in the player.
    await says("guess");
    await tap("Suara naik");
    await says("guess");
    await tap("Tekan +");
    await says("wrong");
    assert.match(await status(), /Foto bertambah dari 1 jadi 2\. Suara tetap 3/);
    await tap("Buka lagu");
    await tap("Suara naik");
    await tap("Tekan +");
    await says("right");
    assert.match(await status(), /Suara naik dari 3 ke 4\. Foto tetap 2/);
    await tap("Cari sebabnya");
    await says(null);
    await tap("Keinginan Dini");
    await says("wrong");
    assert.match(await status(), /dua kali HP melakukan hal lain/);
    await tap("Tombol + punya satu tugas");
    assert.match(await status(), /Itu dua tugas/);
    await tap("Aplikasi yang terbuka");
    await says("right");
    await tap("Lanjut");

    // 2/4. The screen is hidden, so the instruction is read from the two counts.
    await tap("Tekan +");
    await says("seen");
    assert.match(await status(), /Suara tetap 4\. Foto bertambah dari 2 jadi 3/);
    assert.match(await counts(), /Layar tertutup/);
    await tap("Dua-duanya");
    assert.match(await status(), /suara ikut naik/);
    await tap("Instruksi lagu");
    assert.match(await status(), /fotonya yang bertambah/);
    await tap("Instruksi kamera");
    assert.match(await status(), /kamera menjalankan instruksinya/);
    await tap("Lanjut");

    // 3/4. Keeping the old instruction is a try with a result. It costs no wrong guess, and the extra photo does not stay.
    const before = await misses();
    await tap("Ambil foto");
    await tap("Tekan +");
    await says("seen");
    assert.match(await status(), /Foto jadi 4/);
    assert.equal(await misses(), before);
    await tap("Hapus dan pilih lagi");
    assert.match(await counts(), /Suara 4[\s\S]*Foto 3/);
    await tap("Perbesar gambar");
    await says("guess");
    await tap("Tekan +");
    await says("right");
    assert.match(await status(), /Foto tetap 3/);
    await tap("Lanjut");

    // 4/4. Changing the camera leaves the player alone.
    await tap("Suara tetap 4");
    await tap("Tekan +");
    await says("wrong");
    assert.match(await status(), /Suara naik dari 4 ke 5\. Foto tetap 3/);
    await tap("Coba kasus lain");
    await tap("Enter di catatan");
    assert.match(await status(), /Dari 2 jadi 3 baris/);
    await tap("Enter di obrolan");
    assert.match(await status(), /dari 1 jadi 2/);
    await tap("Ganti instruksi obrolan");
    // Whoever only switches to the other button after a miss has to miss again.
    const hint = page.getByRole("button", { name: "Minta petunjuk" });
    await tap("Obrolan mengirim");
    await says("guess");
    await tap("Enter di catatan");
    await tap("Enter di obrolan");
    await says("wrong");
    assert.match(await status(), /pesan terkirim tetap 2/);
    await tap("Coba lagi");
    assert.match(await counts(), /Catatan 3 baris[\s\S]*Terkirim 2/);
    assert.equal(await hint.count(), 0);
    await tap("Dua-duanya baris baru");
    await tap("Enter di catatan");
    await tap("Enter di obrolan");
    await says("wrong");
    assert.match(await status(), /dari 2 jadi 3/);
    await tap("Coba lagi");
    await tap("Minta petunjuk");
    await says("hint");
    await tap("Tebak lagi");
    assert.equal((await entries()).filter(event => event.kind === "hint").length, 1);
    await tap("Dua-duanya baris baru");
    await tap("Enter di catatan");
    await tap("Enter di obrolan");
    await says("right");
    await tap("Cari sebabnya");
    await tap("Semua aplikasi diganti");
    assert.match(await status(), /sebelum ada yang diganti/);
    await tap("HP tahu maunya Dini");
    assert.match(await status(), /Maunya tidak sampai ke HP/);
    assert.ok(!(await entries()).some(event => event.kind === "solved"));
    await tap("Tiap aplikasi punya instruksinya");
    assert.match(await status(), /catatan tidak ikut berubah/);
    assert.ok((await entries()).filter(event => event.ok === false).every(event => event.thought && event.truth));
    await tap("Lanjut");
  },
]);
