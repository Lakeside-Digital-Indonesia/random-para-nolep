const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "cache", ["lokasi"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "cache"));

  // The same number is fetched four times.
  await tap("Tampilkan koin");
  await tap("Tampilkan 3 kali lagi");
  assert.match(await drawn(), /20 langkah/);
  await tap("Taruh salinannya");

  // 1/4. The first read leaves a copy, the second one uses it.
  await tap("Baca alamat 43");
  assert.match(await drawn(), /Cache: salinan 43, kosong, kosong[\s\S]* 5 langkah/);
  await tap("Baca 43 lagi");
  assert.match(await drawn(), / 6 langkah/);
  await tap("Hitung bacaan lain");
  await tap("2 langkah");
  assert.match(await status(), /43 dari cache, 41 dari RAM/);
  await tap("Coba yang lain");
  await tap("10 langkah");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("10 langkah");
  await tap("Lanjut");

  // 2/4. Full. What was read again stays, although it came first, and RAM loses nothing.
  await tap("Baca alamat 44");
  assert.match(await status(), /Data di RAM alamat 43 tetap ada/);
  await tap("Tebak yang diganti");
  assert.doesNotMatch(await drawn(), /Baca 44, 5/);
  await tap("43");
  assert.match(await status(), /Salinan 45 diganti 44[\s\S]*masuk paling dulu, tapi baru saja dibaca lagi/);
  await tap("Coba yang lain");
  await tap("43");
  await tap("Cari sebabnya");
  await tap("Sudah hilang dari RAM");
  await tap("Sering dibaca lagi");
  await tap("Lanjut");

  // 3/4. As many reads and the same room, in another order.
  await tap("30 langkah");
  await tap("Coba yang lain");
  await tap("30 langkah");
  assert.match(await status(), /Semuanya dari RAM/);
  await tap("Bandingkan hasilnya");
  assert.match(await drawn(), /14 langkah[\s\S]*18 langkah[\s\S]*30 langkah/);
  await tap("Lanjut");

  // 4/4. What is still there, and three causes for the same rise.
  await tap("Buka cuaca");
  await tap("Hujan (81)");
  assert.match(await status(), /Suhu \(80\) masih ada[\s\S]*Salinan 81 diganti 83/);
  await tap("Coba yang lain");
  await tap("Hujan (81)");
  await tap("Cek langkah yang naik");
  await tap("Cache masih kosong");
  await tap("Coba yang lain");
  await tap("Cache masih kosong");
  await tap("Bedakan cache Chrome");
  assert.match(await status(), /bukan menghapus cache CPU/);
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
