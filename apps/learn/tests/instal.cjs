const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "instal", ["aplikasi"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "instal"));

  // All of it is here, and there is still no app.
  await tap("Unduh Piano");
  assert.match(await status(), /100%[\s\S]*belum ada di layar utama/);
  await tap("Buka daftar aplikasi");
  assert.equal(await drawn(), "Daftar aplikasi di HP Dini: Kamera, Lagu.");
  await tap("Lihat langkahnya");

  // 1/4. Three steps after the download.
  await tap("Periksa file pemasang");
  await tap("Taruh file Piano");
  assert.match(await drawn(), /taruh selesai, daftar belum/);
  await tap("Daftarkan Piano");
  await tap("Cek HP Raka");
  await tap("Daftarkan");
  await tap("Coba yang lain");
  await tap("Taruh file");
  await tap("Minta petunjuk");
  assert.match(await status(), /unduh, periksa, taruh file, daftarkan/);
  await tap("Coba yang lain");
  await tap("Periksa");
  await tap("Lanjut");

  // 2/4. An update leaves what was made, taking the app off does not. Trying both is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Perbarui Piano");
  assert.equal(await drawn(), "File Piano: versi 2. Rekaman: 3.");
  await tap("Copot Piano");
  assert.equal(await drawn(), "File Piano: tidak ada. Rekaman: tidak ada.");
  assert.equal(await slips(), before);
  await tap("Cari sebabnya");
  await tap("Cuma file Catur diganti");
  await tap("Lanjut");

  // 3/4. The old version stays until the new one is ready.
  await tap("Perbarui Balap");
  assert.match(await drawn(), /taruh gagal/);
  await tap("Pilih tindakan");
  await tap("Perbarui");
  await tap("Coba yang lain");
  await tap("Perbarui");
  await tap("Lanjut");

  // 4/4. What a check finds, and what to do with an installer from nowhere.
  await tap("Lihat hasilnya");
  await tap("Pembuatnya tidak jelas");
  assert.match(await status(), /Niat pembuatnya tidak bisa dilihat/);
  await tap("Pilih langkah aman");
  await tap("Coba kirim ulang");
  await tap("Coba yang lain");
  await tap("Unduh lagi dari toko");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
