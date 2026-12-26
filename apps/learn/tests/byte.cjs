const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "byte", ["biner"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "byte"));

  // The same five bits, cut in two ways.
  await tap("Simpan berderet");
  assert.match(await status(), /10111/);
  await tap("Baca lagi");
  assert.match(await drawn(), /10 terbaca Dini 2\. 111 terbaca Raka 7/);
  await tap("Buat aturan panjangnya");

  // 1/4. The rule is shown with a line for each byte. After that they lie in one row, and a bracket says which byte is which.
  assert.equal(await drawn(), "Bit 00000101, 00000011.");
  await tap("Baca per delapan bit");
  await tap("Baca deretan lain");
  assert.equal(await drawn(), "Byte 1: 00000110. Byte 2: 00001001.");
  await tap("15 stiker");
  await tap("Coba yang lain");
  await tap("10 stiker");
  await tap("Minta petunjuk");
  assert.match(await status(), /mulai dari kanan: 1, 2, 4, 8/);
  await tap("Coba yang lain");
  await tap("12 stiker");
  await tap("Lanjut");

  // 2/4. 256 patterns, 255 at most.
  await tap("Cari stiker terbanyak");
  await tap("256 stiker");
  assert.match(await status(), /Terbanyak 255[\s\S]*satu dipakai untuk 0/);
  await tap("Coba yang lain");
  await tap("31 stiker");
  await tap("Cari sebabnya");
  await tap("Satu pola rusak");
  await tap("0 memakai satu pola");
  assert.match(await status(), /256 pola, dari 0 sampai 255/);
  await tap("Lanjut");

  // 3/4. What does not fit is read as another number. Seeing that is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Simpan di 1 byte");
  assert.match(await status(), /44 stiker/);
  assert.equal(await slips(), before);
  await tap("Pakai byte tambahan");
  await tap("1 byte");
  await tap("Coba yang lain");
  await tap("1 byte");
  assert.match(await status(), /200 stiker muat di 1 byte/);
  await tap("Lanjut");

  // 4/4. A count that drops, a count that is exactly full, and how many bits to add.
  await tap("Tambah 16 tayangan");
  assert.match(await status(), /menulis 10/);
  await tap("Tayangannya berkurang");
  assert.match(await status(), /250 \+ 16 = 266[\s\S]*Tidak ada tayangan yang ditarik/);
  await tap("Coba yang lain");
  await tap("Masih muat");
  await tap("Perbaiki tempatnya");
  await tap("2 bit");
  assert.match(await status(), /10 bit sampai 1\.023/);
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
