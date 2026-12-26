const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "pembuka", ["http"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "pembuka"));

  // The app opens without the internet, and the page does not.
  await tap("Buka Jelajah");
  await tap("Buka Klub Moci");
  assert.match(await drawn(), /klub-moci\.contoh\. tidak tersambung/);
  await tap("Lihat apa kerjanya");

  // 1/4. Three jobs, and only then a name for what does them.
  await tap("Minta file-nya");
  await tap("Baca file-nya");
  assert.equal(await drawn(), "Tiga tugas: minta selesai, baca selesai, gambar belum.");
  assert.doesNotMatch(await status(), /browser/i);
  await tap("Gambar halamannya");
  assert.match(await status(), /browser\/aplikasi pembuka web/i);
  await tap("Cek HP Raka");
  await tap("Meminta file-nya");
  await tap("Coba yang lain");
  await tap("Membaca file-nya");
  await tap("Minta petunjuk");
  assert.match(await status(), /minta, baca, gambar/);
  await tap("Coba yang lain");
  await tap("Meminta file-nya");
  await tap("Lanjut");

  // 2/4. Another search engine in the same browser.
  await tap("Cari katanya");
  await tap("Pakai Temukan");
  assert.match(await status(), /aplikasinya tetap Jelajah/);
  await tap("Bedakan ketiganya");
  await tap("Mesin pencarinya");
  await tap("Lanjut");

  // 3/4. Three files for one page. Asking for them is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Minta halamannya");
  assert.match(await drawn(), /ada, tapi polos/);
  await tap("Minta gayanya");
  await tap("Minta fotonya");
  assert.match(await drawn(), /dengan warna dan jarak, fotonya tampak/);
  assert.equal(await slips(), before);
  await tap("Cari yang gagal");
  await tap("File isinya");
  await tap("Coba yang lain");
  await tap("File isinya");
  await tap("Lanjut");

  // 4/4. One sentence, said of three things.
  await tap("Cek HP mereka");
  await tap("Internetnya mati");
  assert.match(await status(), /Pesan Nenek terkirim/);
  await tap("Coba yang lain");
  await tap("Satu situs yang mati");
  await tap("Bantu mereka");
  await tap("Bisa, server-nya sama");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
