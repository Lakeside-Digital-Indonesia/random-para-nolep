const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "ngelag", ["bandwidth", "ramai", "router"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "ngelag"));

  // Twice as wide, and just as late.
  await tap("Tekan lompat");
  assert.match(await status(), /angka simulasi/);
  await tap("Lebarkan internetnya");
  assert.match(await drawn(), /300 milidetik/);
  await tap("Ikuti tekanan tombolnya");

  // 1/4. There and back.
  await tap("Ikuti ke server");
  await tap("Ikuti kembali");
  assert.match(await drawn(), /150 milidetik\. Kembali ke HP: 150 milidetik\. Latency: 300 milidetik/);
  await tap("Hitung yang lain");
  await tap("40 milidetik");
  await tap("Coba yang lain");
  await tap("110 milidetik");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Sesudah 50 milidetik");
  await tap("Lanjut");

  // 2/4. The three parts always add up to what is shown.
  const adds = async () => { const [far, routers, waiting, sum] = (await drawn()).match(/\d+/g).map(Number); assert.equal(far + routers + waiting, sum); return sum; };
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  assert.equal(await adds(), 300);
  await tap("Pilih server dekat");
  assert.equal(await adds(), 220);
  await tap("Tunggu sampai sepi");
  assert.equal(await adds(), 40);
  assert.equal(await slips(), before);
  await tap("Tebak sebabnya");
  await tap("Queue");
  assert.match(await status(), /sinyal penuh pun bisa terlambat/);
  await tap("Lanjut");

  // 3/4. Ten times as wide helps the download and not the button.
  await tap("Besarkan bandwidth");
  assert.match(await drawn(), /Mengunduh game: 8 detik\. Menekan tombol: 40 milidetik/);
  await tap("Pilih yang dibutuhkan");
  await tap("Bandwidth lebih besar");
  await tap("Coba yang lain");
  await tap("Bandwidth lebih besar");
  await tap("Lanjut");

  // 4/4. Two times of the day tell a long way from a busy one.
  await tap("Lihat ukurannya");
  await tap("Server-nya jauh");
  await tap("Coba yang lain");
  await tap("Bandwidth-nya kurang");
  await tap("Bantu Tante");
  await tap("Pilih server dekat");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
