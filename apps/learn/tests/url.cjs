const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "url", ["nama-web", "pembuka", "https"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "url"));

  // The front of an address leads to the front of the site.
  await tap("Buka klub-moci.contoh");
  assert.doesNotMatch(await drawn(), /fotonya tampak/);
  await tap("Tambahkan /lompat");
  assert.match(await drawn(), /klub-moci\.contoh\/lompat.*fotonya tampak/);
  await tap("Baca bagian-bagiannya");

  // 1/4. Every part has its name, until it is asked for.
  assert.equal(await drawn(), "cara membuka: https://. nama situs: klub-moci.contoh. letak halaman: /lompat.");
  await tap("Lihat cara membuka");
  await tap("Lihat nama situs");
  await tap("Lihat letak halaman");
  await tap("Baca alamat lain");
  assert.doesNotMatch(await drawn(), /cara membuka|nama situs|letak halaman/);
  await tap("Nama situs");
  await tap("Coba yang lain");
  await tap("Letak halaman");
  await tap("Minta petunjuk");
  assert.match(await status(), /Cari :\/\/ dulu/);
  await tap("Coba yang lain");
  await tap("Nama situs");
  await tap("Lanjut");

  // 2/4. What stands after the question mark. Changing an address is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Ganti jadi ikan");
  assert.match(await drawn(), /keterangan: \?kata=ikan/);
  await tap("Ganti jadi /tentang");
  assert.equal(await slips(), before);
  await tap("Bandingkan alamat");
  await tap("Halamannya");
  await tap("Lanjut");

  // 3/4. The owner stands right before the ending.
  await tap("Lihat paling kanan");
  await tap("Geser ke kiri");
  assert.match(await drawn(), /pemilik: klub-moci\. akhiran: \.contoh/);
  await tap("Cari pemilik lain");
  await tap("klub-moci");
  await tap("Coba yang lain");
  await tap("klub-moci");
  await tap("Lanjut");

  // 4/4. The right name in the wrong place, and a link that says another address than it opens.
  await tap("Baca susunannya");
  assert.doesNotMatch(await drawn(), /pemilik|letak/);
  await tap("Di tempat pemilik");
  assert.match(await status(), /Pemilik situsnya tagihan/);
  await tap("Coba yang lain");
  await tap("Di tempat pemilik");
  await tap("Bantu Bibi");
  await tap("tagihan.contoh");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
