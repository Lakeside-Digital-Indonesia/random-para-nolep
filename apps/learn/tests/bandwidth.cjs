const assert = require("node:assert/strict");

/** Counted here again, apart from the lesson: megabytes over megabits a second. */
const time = (mb, line) => String(mb * 8 / line).replace(".", ",") + " detik";

require("./main-dasar.cjs")(process.env.DASAR_PORT, "bandwidth", ["pesan", "ukuran"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "bandwidth"));

  // Ten and ten, and it is not one second.
  await tap("Unduh 1 detik");
  assert.match(await drawn(), /1,25 dari 10 MB/);
  await tap("Tunggu sampai selesai");
  assert.ok((await status()).includes(time(10, 10)));
  await tap("Cari beda MB dan Mb");

  // 1/4. Eight of the one make one of the other. The time is said to be the fastest there can be.
  await tap("Ubah 10 MB");
  await tap("Hitung waktunya");
  assert.match(await status(), /waktu paling cepat dalam latihan/);
  await tap("Ubah ukuran lain");
  await tap("3 Mb");
  await tap("Coba yang lain");
  await tap("320 MB");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("48 Mb");
  await tap("Lanjut");

  // 2/4. Two devices share it. Watching that is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Laptop Ibu ikut");
  assert.ok((await status()).includes(time(10, 5)));
  assert.equal(await slips(), before);
  await tap("Hitung pembagiannya");
  await tap("5 Mbps");
  await tap("Lanjut");

  // 3/4. Widening the wrong part changes nothing.
  await tap("Lebarkan Wi-Fi");
  assert.match(await status(), /tetap 8 detik/);
  await tap("Lebarkan kabel rumah");
  assert.ok((await status()).includes(time(10, 40)));
  await tap("Hitung jalur lain");
  await tap("0,8 detik");
  assert.ok((await status()).includes(time(10, 20)));
  await tap("Coba yang lain");
  await tap(time(5, 8));
  await tap("Lanjut");

  // 4/4. What holds it back is found before anything is paid for.
  await tap("Periksa jalurnya");
  await tap("Kabel rumahnya sempit");
  await tap("Coba yang lain");
  await tap("Situsnya yang sempit");
  await tap("Bantu Paman");
  await tap("Tambah bandwidth rumah");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
