const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "ingat", ["pembuka", "simpan"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "ingat"));

  // The same person and the same site, and only one of the phones is greeted by name.
  await tap("Isi nama Dini");
  await tap("Buka besok pagi");
  assert.match(await status(), /Halo, Dini!/);
  await tap("Buka di HP Ibu");
  assert.match(await status(), /Halo, siapa\?/);
  await tap("Cari di mana diingatnya");

  // 1/4. The note lies in one browser. The word is told apart from the cake.
  await tap("Lihat catatannya");
  assert.match(await status(), /cookie[\s\S]*tidak ada kuenya/);
  await tap("Lihat HP Ibu");
  assert.match(await drawn(), /klub-moci\.contoh: tidak ada/);
  await tap("Tebak sapaannya");
  await tap("Halo, Dini!");
  await tap("Coba yang lain");
  await tap("Halo, Dini!");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Halo, Dini!");
  await tap("Lanjut");

  // 2/4. The note is gone and the photo on the site is not. Wiping it is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Hapus cookie-nya");
  assert.match(await drawn(), /Di browser: tidak ada\. Di situs: foto Moci/);
  await tap("Isi lagi namanya");
  assert.equal(await slips(), before);
  await tap("Bedakan tempatnya");
  await tap("Tetap ada");
  await tap("Lanjut");

  // 3/4. A site that looks alike gets nothing.
  await tap("Buka jadwal bus");
  await tap("Jadi browser");
  await tap("nama: Dini");
  await tap("Coba yang lain");
  assert.match(await status(), /klub-mocii\.contoh/);
  await tap("Tidak ada");
  await tap("Lanjut");

  // 4/4. The first row that differs, and wiping no more than needed.
  await tap("Periksa keranjangnya");
  await tap("Perangkatnya beda");
  await tap("Coba yang lain");
  await tap("Cookie-nya dihapus");
  await tap("Pilih yang dihapus");
  await tap("Semua cookie");
  assert.match(await drawn(), /Akun di toko: ada/);
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
