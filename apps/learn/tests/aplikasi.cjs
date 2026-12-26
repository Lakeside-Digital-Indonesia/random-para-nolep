const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "aplikasi", ["nurut"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "aplikasi"));

  // The icon goes, the app stays.
  await tap("Hapus ikon Piano");
  assert.equal(await drawn(), "Ikon di layar utama HP Dini: Kamera, Lagu. Satu tempat kosong.");
  await tap("Buka daftar aplikasi");
  assert.match(await drawn(), /Kamera, Lagu, Piano/);
  await tap("Lihat bagiannya");

  // 1/4. Icon, file, and the app that is open.
  await tap("Buka Piano dari daftar");
  assert.equal(await drawn(), "Ikon Piano tidak ada. File Piano ada. Piano sedang terbuka.");
  await tap("Bedakan ketiganya");
  await tap("Ikon Piano");
  await tap("Coba yang lain");
  await tap("File Piano");
  await tap("Minta petunjuk");
  assert.match(await status(), /Ikon untuk diketuk/);
  await tap("Coba yang lain");
  await tap("Ikon Piano");
  await tap("Lanjut");

  // 2/4. Closing changes neither the icon nor the file.
  await tap("Tutup Piano");
  assert.equal(await drawn(), "Ikon Piano ada. File Piano ada. Piano tidak terbuka.");
  await tap("Buka lagi");
  await tap("Cari sebabnya");
  await tap("File-nya masih di HP");
  await tap("Lanjut");

  // 3/4. Taking it off removes the file. Trying that out is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Copot Piano");
  assert.equal(await drawn(), "Ikon Piano tidak ada. File Piano tidak ada. Piano tidak terbuka.");
  await tap("Pasang Piano lagi");
  assert.equal(await slips(), before);
  await tap("Pilih tindakan");
  await tap("Hapus ikonnya");
  assert.match(await status(), /tetap memakai ruang/);
  await tap("Coba yang lain");
  await tap("Hapus ikonnya");
  await tap("Lanjut");

  // 4/4. "Gone" from the evidence, then the least that helps.
  await tap("Cek HP Ibu");
  await tap("Arisan dicopot");
  await tap("Coba yang lain");
  await tap("Arisan dicopot");
  await tap("Bantu Ibu");
  await tap("Pasang ulang");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
