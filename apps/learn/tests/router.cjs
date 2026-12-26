const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "router", ["nyasar", "wifi"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "router"));

  // A cable breaks, and the next packet takes another way without Dini doing anything.
  await tap("Kirim paket pertama");
  assert.match(await drawn(), /Rumah Dini, A, B, D, Rumah Raka/);
  await tap("Kirim paket kedua");
  assert.match(await drawn(), /Rumah Dini, A, C, D, Rumah Raka\. Kabel B ke D putus/);
  await tap("Cari siapa yang memilih");

  // 1/4. One step at a time, by the notes of each router.
  await tap("Teruskan dari A");
  assert.match(await status(), /B tidak diberi tahu jalan selanjutnya/);
  await tap("Teruskan dari B");
  await tap("Baca catatan router");
  await tap("Router D");
  await tap("Coba yang lain");
  await tap("Router E");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Router D");
  assert.match(await status(), /router saling memberi kabar/);
  await tap("Lanjut");

  // 2/4. Two packets of one message on two ways. Watching it is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Kirim nomor 2");
  assert.match(await drawn(), /A, C, D/);
  assert.equal(await slips(), before);
  await tap("Cari akibatnya");
  await tap("Ya, disusun dulu");
  await tap("Lanjut");

  // 3/4. Without its radio the box at home still passes packets on.
  await tap("Matikan pemancarnya");
  assert.match(await drawn(), /Pemancar Wi-Fi: mati\. Router: nyala\. HP, tanpa kabel: terputus\. Komputer, kabel: terkirim/);
  await tap("Pisahkan tugasnya");
  await tap("Router");
  await tap("Lanjut");

  // 4/4. A way that starts well can end at a cross. With no way left nothing arrives.
  await tap("Lihat kabelnya");
  await tap("Lewat Q");
  assert.match(await status(), /P ke Q tersambung, tapi kabel Q ke T putus/);
  await tap("Coba yang lain");
  await tap("Lewat S");
  await tap("Putuskan kabel lain");
  await tap("Tidak sampai dulu");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
