const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "http", ["penjawab", "pesan"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "http"));

  // A page that is not there, on a site that is.
  await tap("Buka /fotto");
  assert.match(await drawn(), /klub-moci\.contoh\/fotto\. 404/);
  await tap("Buka halaman depan");
  assert.match(await status(), /situsnya hidup/);
  await tap("Lihat isi kirimannya");

  // 1/4. What is in both messages, and the agreement gets its name.
  await tap("Kirim request");
  assert.match(await drawn(), /Mau apa: ambil\. Halaman: \/foto\. Kode: 200/);
  await tap("Lihat namanya");
  assert.match(await status(), /HTTP bukan alat dan bukan perusahaan/);
  await tap("Tulis request sendiri");
  await tap("ambil /tamu");
  await tap("Coba yang lain");
  await tap("ambil /salam");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("ambil /jadwal");
  await tap("Lanjut");

  // 2/4. The first digit. Breaking the server on purpose is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Kirim ke /fotto");
  assert.match(await drawn(), /Kode: 404/);
  await tap("Rusakkan programnya");
  assert.match(await drawn(), /Kode: 500/);
  assert.equal(await slips(), before);
  await tap("Baca kode lain");
  await tap("Masalah di server");
  await tap("Lanjut");

  // 3/4. A server that is off sends no code, not even 404.
  await tap("Matikan server");
  assert.match(await drawn(), /Kode: tidak ada/);
  await tap("Bedakan gejalanya");
  await tap("Alamat halamannya salah");
  await tap("Coba yang lain");
  await tap("Alamat halamannya salah");
  assert.match(await status(), /ada server yang hidup dan membalas/);
  await tap("Lanjut");

  // 4/4. A code of 200 does not say that the right thing was asked for.
  await tap("Baca catatannya");
  await tap("Server-nya bermasalah");
  await tap("Coba yang lain");
  await tap("Server-nya bermasalah");
  await tap("Pilah kegiatan");
  await tap("Halaman jadwal bus");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
