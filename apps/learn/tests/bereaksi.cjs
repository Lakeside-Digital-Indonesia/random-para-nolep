const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "bereaksi", ["tulisan", "kode"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "bereaksi"));

  // The same button and the same finger, and only the third press counts.
  await tap("Tekan Suka");
  assert.match(await drawn(), /Suka 4\. Jarinya di baris 3/);
  await tap("Tekan sekali lagi");
  assert.match(await drawn(), /Suka 4/);
  await tap("Tekan ketiga kali");
  assert.match(await drawn(), /Suka 5/);
  await tap("Cari yang terlambat");

  // 1/4. The program comes after the picture of the button.
  await tap("Lihat file-nya");
  assert.match(await drawn(), /Program: masih di jalan/);
  await tap("Tunggu programnya");
  assert.match(await status(), /JavaScript/);
  await tap("Baca aturannya");
  await tap("Latarnya jadi gelap");
  await tap("Coba yang lain");
  await tap("Latarnya jadi gelap");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Latarnya jadi gelap");
  await tap("Lanjut");

  // 2/4. Silent for another reason. Pressing it is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Tekan Bagikan");
  assert.match(await drawn(), /Aturannya: tidak ada/);
  assert.equal(await slips(), before);
  await tap("Cari sebab diam");
  await tap("Programnya berhenti di tengah");
  await tap("Lanjut");

  // 3/4. Without the internet one button works and the other does not.
  await tap("Tekan Malam");
  await tap("Kirim komentar");
  assert.match(await drawn(), /Tombol Malam: jalan\. Kirim komentar: gagal terkirim/);
  await tap("Pilah tombol lain");
  await tap("Tetap jalan");
  assert.match(await drawn(), /Di layar: Suka 5\. Di server: masih 4/);
  await tap("Coba yang lain");
  await tap("Tetap jalan");
  await tap("Lanjut");

  // 4/4. A message on the screen proves that the program runs.
  await tap("Periksa HP mereka");
  await tap("Programnya belum datang");
  await tap("Coba yang lain");
  await tap("Programnya belum datang");
  await tap("Bedakan tempatnya");
  await tap("Di server saja");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
