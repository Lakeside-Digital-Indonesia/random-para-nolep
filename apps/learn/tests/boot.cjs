const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "boot", ["proses", "hardware"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "boot"));

  // A logo, and nothing behind it that could answer.
  await tap("Nyalakan HP");
  await tap("Sentuh layar");
  assert.equal(await drawn(), "Layar: Logo. RAM: kosong. Simpan: Sistem operasi, Foto. Chip: Program kecil.");
  await tap("Lihat tahapnya");

  // 1/4. One stage readies the next.
  await tap("Jalankan");
  await tap("Salin sistem operasi");
  assert.match(await drawn(), /RAM: Sistem operasi\. Simpan: Sistem operasi, Foto/);
  await tap("Mulai proses pertama");
  assert.match(await drawn(), /Layar: Layar utama/);
  await tap("Cek HP lain");
  await tap("Mulai proses pertama");
  await tap("Coba yang lain");
  await tap("Salin sistem operasi");
  await tap("Minta petunjuk");
  assert.match(await status(), /program kecil, periksa, salin/);
  await tap("Coba yang lain");
  await tap("Periksa bagian penting");
  await tap("Lanjut");

  // 2/4. Without the small one, nobody reads the storage. Taking it out is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Nyalakan HP");
  assert.equal(await drawn(), "Layar: gelap. RAM: kosong. Simpan: Sistem operasi, Foto. Chip: kosong.");
  await tap("Kembalikan programnya");
  assert.equal(await slips(), before);
  await tap("Cari sebabnya");
  await tap("Ia belum berjalan");
  await tap("Lanjut");

  // 3/4. RAM starts over.
  await tap("Matikan HP");
  assert.match(await drawn(), /RAM: kosong/);
  await tap("Nyalakan lagi");
  await tap("Cek yang lain");
  await tap("Masih ada");
  await tap("Coba yang lain");
  await tap("Masih ada");
  await tap("Lanjut");

  // 4/4. The last stage that worked, and nothing that would wipe the phone.
  await tap("Lihat catatan");
  await tap("Pemeriksaan");
  await tap("Cari yang diperiksa");
  await tap("RAM");
  await tap("Coba yang lain");
  await tap("RAM");
  assert.match(await status(), /Jangan memilih menu yang menghapus data/);
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
