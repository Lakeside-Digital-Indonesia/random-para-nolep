const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "https", ["http"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "https"));

  // Written as it is, so whoever passes it on can read it.
  await tap("Kirim pesan");
  await tap("Lihat dari sana");
  assert.match(await drawn(), /Halaman: \/tamu\. Isi: HADIAH DI LACI/);
  await tap("Cari cara menutupnya");

  // 1/4. On the way only the name of the site is left. At the other end it can be read again.
  await tap("Kirim lewat HTTPS");
  assert.match(await drawn(), /Situs: klub-moci\.contoh\. Halaman: teracak/);
  assert.doesNotMatch(await drawn(), /HADIAH/);
  await tap("Lihat di server");
  assert.match(await drawn(), /HADIAH DI LACI/);
  await tap("Tebak yang terlihat");
  await tap("Tidak ada sama sekali");
  await tap("Coba yang lain");
  await tap("Cuma nama situsnya");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Tidak ada sama sekali");
  await tap("Lanjut");

  // 2/4. Another server cannot show the name. Trying it is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Cocokkan namanya");
  await tap("Server lain mengaku");
  assert.match(await status(), /berhenti dan menampilkan peringatan/);
  assert.equal(await slips(), before);
  await tap("Periksa yang lain");
  await tap("Berhenti, namanya beda");
  await tap("Lanjut");

  // 3/4. The lock is real, and it is another site all the same.
  await tap("Perhatikan alamatnya");
  assert.match(await drawn(), /klub-mocii\.contoh\. Gembok: ada/);
  await tap("Apa arti gemboknya?");
  assert.match(await status(), /tidak tahu pemiliknya jujur/);
  await tap("Cari alamat yang asli");
  await tap("Nomor 1");
  assert.match(await status(), /milik hadiah\.contoh/);
  await tap("Coba yang lain");
  await tap("Nomor 1");
  await tap("Lanjut");

  // 4/4. The name first, then the lock. Public Wi-Fi is no reason to stop.
  await tap("Periksa layarnya");
  await tap("Masuk saja");
  await tap("Coba yang lain");
  await tap("Tunda, jalurnya terbuka");
  await tap("Tebak yang diketahui");
  await tap("Tidak tahu");
  assert.match(await status(), /Wi-Fi umum boleh dipakai/);
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
