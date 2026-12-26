const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "simpan", ["data-digital"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawing = () => page.locator("[data-comic] .sr").last().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "simpan"));
  const hint = page.getByRole("button", { name: "Minta petunjuk" });
  const slips = async () => (await entries()).filter(event => event.ok === false).length;

  // 1. Always the same answer fails every other round, and the storage stays shut until there is a guess.
  await tap("Tutup aplikasi");
  assert.match(await drawing(), /belum diperiksa/);
  await tap("Foto Moci");
  assert.match(await status(), /Galeri kosong/);
  await tap("Coba keadaan lain");
  await tap("Foto Moci");
  assert.match(await status(), /Menutup galeri tidak menghapus/);
  await tap("Coba keadaan lain");
  await tap("Foto Moci");
  await tap("Coba keadaan lain");
  await tap("Minta petunjuk");
  await tap("Coba lagi");
  assert.equal(await hint.count(), 0);
  await tap("Foto Moci");
  await tap("Coba keadaan lain");
  await tap("Kosong");
  await tap("Lanjut");
  await tap("Lanjut");
  // The notes join a belief that comes back only when its words are the same in every round.
  assert.equal((await entries()).filter(event => /belum disimpan/.test(event.thought)).length, 2);

  // 2. Trying things out is never a wrong guess.
  const before = await entries();
  await tap("Batalkan edit");
  assert.match(await drawing(), /Layar HP: foto asli. Penyimpanan: foto asli/);
  await tap("Ulangi dari awal");
  await tap("Simpan edit");
  await tap("Matikan HP");
  await tap("Nyalakan HP");
  assert.match(await status(), /foto berbintang/);
  await tap("Ulangi dari awal");
  await tap("Matikan HP");
  await tap("Nyalakan HP");
  assert.match(await status(), /menampilkan foto asli/);
  assert.deepEqual(await entries(), before);
  await tap("Cari sebabnya");
  await tap("HP mati menghapus edit");
  await tap("Coba keadaan lain");
  await tap("Bintang sudah tersimpan");
  await tap("Lanjut");
  await tap("Lanjut");

  // 3. Saving by itself: the star is lost before the save and safe after it.
  const slipped = await slips();
  await tap("Mati 08.13");
  assert.match(await status(), /Bintangnya hilang/);
  await tap("Coba waktu lain");
  await tap("Mati 08.16");
  assert.match(await status(), /Bintangnya masih ada/);
  assert.equal(await slips(), slipped);
  await tap("Tebak kejadian baru");
  await tap("Foto berbintang");
  assert.match(await status(), /akan menyimpan lagi 08.45/);
  await tap("Coba keadaan lain");
  await tap("Foto berbintang");
  await tap("Coba keadaan lain");
  await tap("Foto asli");
  await tap("Lanjut");
  assert.match(await status(), /Tiap aplikasi punya waktunya sendiri/);
  await tap("Lanjut");

  // 4. The right note for a wrong reason brings another note.
  await tap("Tulis catatan");
  await tap("Susu saja");
  await tap("Lanjut");
  await tap("Kata pertama pasti aman");
  await tap("Coba catatan lain");
  await tap("Sabun saja");
  await tap("Coba keadaan lain");
  await tap("Kosong");
  await tap("Lanjut");
  await tap("Belum pernah disimpan");
  const all = await entries();
  assert.ok(!all.some(event => event.kind === "passed"));
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
