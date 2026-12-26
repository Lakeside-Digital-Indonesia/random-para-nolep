const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "grafis", ["simpan-foto", "prosesor"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "grafis"));

  await tap("Kerjakan 1 piksel");
  await tap("Kerjakan 7 lagi");
  assert.match(await drawn(), /8 dari 32 piksel selesai dalam 8 giliran/);
  await tap("Cari bantuan");

  // 1/4. Preparing takes turns and changes no pixel.
  await tap("Siapkan instruksi");
  assert.match(await drawn(), /0 dari 32 piksel selesai dalam 2 giliran/);
  await tap("Jalankan GPU");
  assert.match(await drawn(), /32 dari 32 piksel selesai dalam 6 giliran/);
  await tap("Bagi tugasnya");
  await tap("Layar");
  await tap("Coba yang lain");
  await tap("GPU");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Layar");
  await tap("Lanjut");

  // 2/4. The turns, and why they can be shared.
  await tap("48 giliran");
  assert.match(await status(), /48 ÷ 8 = 6 giliran, ditambah 2 jadi 8/);
  await tap("Coba yang lain");
  await tap("4 giliran");
  await tap("Cari sebabnya");
  await tap("Bilangannya sama semua");
  await tap("Tidak saling menunggu");
  await tap("Lanjut");

  // 3/4. The GPU loses a small job, wins a large one, and cannot hurry what waits for itself.
  await tap("Dibantu GPU");
  assert.match(await status(), /CPU sendiri 2 giliran, dibantu GPU 3/);
  await tap("Coba yang lain");
  await tap("Dibantu GPU");
  assert.match(await status(), /CPU sendiri 40 giliran, dibantu GPU 7/);
  await tap("Hitung pantulan bola");
  await tap("4 tinggi");
  assert.match(await drawn(), /yang sudah diketahui: 160, 80\./);
  await tap("Coba yang lain");
  await tap("3 tinggi");
  await tap("Lanjut");

  // 4/4. The rule that has to go in order, and what a larger GPU does not change.
  await tap("Buka daftar efek");
  await tap("Efek C");
  await tap("Coba yang lain");
  await tap("Efek A");
  await tap("Coba GPU lebih besar");
  await tap("Sudah muat sekaligus");
  await tap("Coba yang lain");
  await tap("Tidak saling menunggu");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
