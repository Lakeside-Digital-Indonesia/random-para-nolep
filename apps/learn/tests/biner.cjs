const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "biner", ["data-digital"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "biner"));

  await tap("Tambah 2 kue");
  assert.match(await status(), /5 kue[\s\S]*mengira ada 4/);
  await tap("Ganti arti lampunya");

  // 1/4. Making five is trying, so nothing is written, also after a lamp too many.
  await tap("Coba lampunya");
  await tap("Lampu 8 · mati");
  await tap("Lampu 8 · nyala");
  await tap("Lampu 4 · mati");
  await tap("Lampu 1 · mati");
  assert.match(await drawn(), /Papan 0101.*4 \+ 1 = 5 kue/);
  assert.ok(!(await entries()).some(event => event.kind === "guess"));
  await tap("Baca papan lain");
  // The sum is not in the drawing or in its label while it is asked for.
  assert.doesNotMatch(await drawn(), /4 \+ 2/);
  await tap("2 kue");
  assert.match(await status(), /4 \+ 2 = 6/);
  await tap("Coba yang lain");
  await tap("1001 kue");
  await tap("Minta petunjuk");
  assert.match(await status(), /Jumlahkan hanya yang lampunya nyala/);
  await tap("Coba yang lain");
  await tap("7 kue");
  await tap("Lanjut");

  // 2/4. 0011 and 1100, and then a board where fewer lamps stand for more.
  assert.match(await status(), /0011[\s\S]*1100/);
  await tap("Sama banyak");
  assert.match(await status(), /Pagi 3 kue, sore 12 kue/);
  await tap("Coba yang lain");
  await tap("Pagi");
  await tap("Cari sebabnya");
  await tap("Banyaknya lampu");
  await tap("Letak lampunya");
  await tap("Lanjut");

  // 3/4. One bit turned over, then a number written the way a decimal one looks.
  await tap("14 kue");
  assert.match(await status(), /1110[\s\S]*6 \+ 8 = 14/);
  await tap("Tulis jumlah baru");
  await tap("0010");
  assert.match(await status(), /10 kue ditulis 1010/);
  await tap("Coba yang lain");
  await tap("1011");
  await tap("Lanjut");

  // 4/4. The counter is full at seven, and the number of lamps to add follows from the largest number, not from the difference.
  await tap("Satu pengunjung masuk");
  assert.match(await status(), /000/);
  await tap("Penghitungnya rusak");
  await tap("Lampu 8 tidak ada");
  assert.match(await status(), /8 pola, dari 0 sampai 7/);
  await tap("Tambah lampu");
  await tap("5 lampu");
  await tap("Coba yang lain");
  await tap("2 lampu");
  assert.match(await status(), /5 lampu bisa menulis sampai 31/);
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
