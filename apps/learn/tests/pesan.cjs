const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "pesan", ["byte"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "pesan"));

  // The pieces go by a computer in between, and read in the order they come they mean something else.
  assert.match(await drawn(), /komputer perantara/);
  await tap("Potong pesannya");
  await tap("Kirim potongannya");
  await tap("Baca di HP Raka");
  assert.match(await status(), /IKAN MAKAN MOCI/);
  await tap("Cari cara menyusunnya");

  // 1/4. The word gets its name on a screen that says it is not the quota one buys.
  assert.match(await status(), /paket[\s\S]*Ini bukan paket data yang kamu beli[\s\S]*kuota internet/);
  assert.match(await drawn(), /Nomor 1: MOCI, ke Raka/);
  await tap("Kirim paketnya");
  await tap("Susun paketnya");
  await tap("Susun pesan lain");
  await tap("TOPI INI BARU");
  await tap("Coba yang lain");
  await tap("MOCI CARI DINI");
  await tap("Minta petunjuk");
  assert.match(await status(), /Cari No\. 1 dulu/);
  await tap("Coba yang lain");
  await tap("TAS RAKA BESAR");
  await tap("Lanjut");

  // 2/4. One is lost, and only that one is sent again. Watching it is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Tunggu sebentar");
  assert.match(await drawn(), /Nomor 2: belum datang/);
  await tap("Minta nomor 2");
  assert.match(await status(), /mengirim ulang paket nomor 2 saja/);
  assert.equal(await slips(), before);
  await tap("Cari sebabnya");
  await tap("Nomor 1 dan 3 sudah ada");
  await tap("Lanjut");

  // 3/4. What is left over takes a packet of its own, and the size is said to be made up.
  assert.match(await status(), /latihan[\s\S]*Paket sungguhan jauh lebih besar/);
  await tap("Potong per 5 byte");
  assert.match(await drawn(), /nomor 3: 2 byte/);
  await tap("Hitung pesan lain");
  await tap("2 paket");
  assert.match(await status(), /sisa 3 byte/);
  await tap("Coba yang lain");
  await tap("3 paket");
  await tap("Lanjut");

  // 4/4. The sentence sounds right, and one packet is missing all the same.
  await tap("Periksa HP Ibu");
  assert.match(await status(), /BELI APEL SAJA/);
  await tap("Lengkap dan urut");
  await tap("Coba yang lain");
  await tap("Lengkap dan urut");
  await tap("Bantu HP Ibu");
  await tap("Nomor 2");
  assert.match(await drawn(), /Nomor 1: BELI\. Nomor 2: APEL\. Nomor 3: DUA\. Nomor 4: SAJA/);
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
