const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "folder-hp", ["aplikasi", "simpan"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "folder-hp"));

  // Gone from one folder, and found in another.
  await tap("Pindahkan moci.jpg");
  assert.equal(await drawn(), "Folder Sekolah: jadwal.jpg.");
  await tap("Cari moci.jpg");
  assert.match(await drawn(), /Folder Kucing: moci\.jpg/);
  await tap("Pelajari letaknya");

  // 1/4. A place is read from the outside in. What is asked is not marked before it is answered.
  await tap("Buka folder Foto");
  await tap("Buka folder Kucing");
  assert.equal(await drawn(), "Dari luar ke dalam: Foto, lalu Kucing, lalu moci.jpg.");
  await tap("Baca letak lain");
  await tap("Foto");
  await tap("Coba yang lain");
  await tap("Hujan");
  await tap("Minta petunjuk");
  assert.match(await status(), /Kiri paling luar/);
  await tap("Coba yang lain");
  await tap("Liburan");
  await tap("Lanjut");

  // 2/4. A copy is a file of its own. Making and changing one is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Salin ke Cetak");
  await tap("Beri topi");
  assert.equal(await drawn(), "Folder Kucing: moci.jpg. Folder Cetak: moci.jpg bertopi.");
  assert.equal(await slips(), before);
  await tap("Cari sebabnya");
  await tap("Yang di Kucing menyusul");
  await tap("Coba yang lain");
  await tap("Satu");
  await tap("Lanjut");

  // 3/4. One name once in a folder, then the action that fits.
  await tap("Salin sekali lagi");
  assert.match(await drawn(), /Folder Cetak: moci\.jpg, moci-2\.jpg/);
  await tap("Pilih tindakan");
  await tap("Salin");
  await tap("Lanjut");

  // 4/4. From what a search finds, and whether an album is a folder on this phone.
  await tap("Cari kue.jpg");
  await tap("Dihapus");
  await tap("Coba yang lain");
  await tap("Disalin");
  await tap("Lihat album Kue");
  assert.match(await status(), /Album belum tentu folder/);
  await tap("Cek letaknya");
  await tap("Cuma daftar foto");
  await tap("Coba yang lain");
  await tap("Cuma daftar foto");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
