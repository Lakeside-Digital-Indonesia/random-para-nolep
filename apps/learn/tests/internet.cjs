const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "internet", ["router"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "internet"));

  // From one network to the next, and no giant computer on the way.
  await tap("Ikuti pesannya");
  await tap("Ikuti sampai Raka");
  assert.match(await drawn(), /Rumah Dini, Elang, Pari, Lebah, Rumah Raka/);
  assert.match(await status(), /Tidak ada komputer raksasa/);
  await tap("Cari internetnya");

  // 1/4. All of them together are the internet.
  await tap("Sambungkan");
  await tap("Tebak batasnya");
  await tap("Komputer pusatnya");
  await tap("Coba yang lain");
  await tap("Ya, Wi-Fi-nya nyala");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Bertambah satu jaringan");
  await tap("Lanjut");

  // 2/4. One is switched off and the message still arrives. Trying that is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Matikan ISP Pari");
  assert.match(await drawn(), /Elang, Rusa, Lebah, Rumah Raka\. Jaringan Pari mati/);
  await tap("Matikan ISP Elang");
  assert.match(await drawn(), /Rusa, Lebah, Rumah Raka\. Jaringan Elang dan Pari mati/);
  assert.equal(await slips(), before);
  await tap("Cari siapa yang terputus");
  await tap("Rumah Raka saja");
  await tap("Lanjut");

  // 3/4. Without the browser, chat and game go on.
  await tap("Tutup pembuka web");
  assert.match(await drawn(), /Halaman web: tertutup\. Obrolan: lancar\. Game bareng Raka: lancar/);
  await tap("Pilah kegiatan lain");
  await tap("Web, lewat internet");
  await tap("Coba yang lain");
  await tap("Tanpa internet");
  await tap("Lanjut");

  // 4/4. Cables on the sea floor, and evidence about where it is broken.
  await tap("Lihat jalannya");
  assert.match(await status(), /kabel di dasar laut/);
  await tap("Pilih jalan lain");
  await tap("Kabel laut B");
  await tap("Periksa gangguan");
  await tap("ISP rumah Dini");
  await tap("Coba yang lain");
  await tap("ISP rumah Dini");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
