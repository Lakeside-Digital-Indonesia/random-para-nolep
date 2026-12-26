const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "wifi", ["pesan"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "wifi"));

  // Full lines, and the message stays where it is, also next to the box.
  await tap("Kirim pesan");
  assert.match(await drawn(), /4 dari 4\. belum terkirim/);
  await tap("Dekati kotaknya");
  assert.match(await drawn(), /4 dari 4\. belum terkirim/);
  await tap("Ikuti jalur pesannya");

  // 1/4. The lines measure one of the two connections.
  await tap("Lihat garis sinyal");
  assert.match(await status(), /cuma mengukur gelombang radio antara HP dan router/);
  await tap("Tebak garis sinyalnya");
  await tap("Kosong");
  await tap("Coba yang lain");
  await tap("Keduanya");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("HP tersambung ke router");
  await tap("Lanjut");

  // 2/4. Another app and another device tell where it is. Trying them is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Putar video");
  await tap("Coba laptop Ibu");
  assert.match(await drawn(), /Router ke Perantara putus/);
  assert.equal(await slips(), before);
  await tap("Baca bukti lain");
  await tap("Perantaranya mati");
  await tap("Lanjut");

  // 3/4. Mobile data goes by a mast, and does not wake an app that is down.
  await tap("Pakai data seluler");
  assert.match(await drawn(), /HP Dini, Menara, Perantara/);
  await tap("Tebak kapan menolong");
  await tap("Ya, jalurnya baru");
  await tap("Coba yang lain");
  await tap("HP Dini");
  await tap("Lanjut");

  // 4/4. The same three places, told apart by evidence alone.
  await tap("Kumpulkan bukti");
  await tap("HP ke router");
  await tap("Coba yang lain");
  await tap("HP ke router");
  assert.match(await drawn(), /HP Raka ke Router putus/);
  await tap("Bantu Raka");
  await tap("Pakai data seluler");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
