const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "ganda", ["proses"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "ganda"));

  // One after the other leaves one of them standing still.
  await tap("Game dulu");
  assert.match(await drawn(), /giliran 3 Game, giliran 4 Lagu/);
  await tap("Lagu dulu");
  await tap("Atur gilirannya");

  // 1/4. The learner hands out the turns. Two in a row is seen, and is no mistake.
  await tap("Game");
  assert.match(await status(), /Lagu menunggu dua giliran berturut-turut/);
  await tap("Ulangi");
  await tap("Lagu");
  await tap("Game");
  await tap("Lagu");
  assert.equal(await drawn(), "Inti: giliran 1 Game, giliran 2 Lagu, giliran 3 Game, giliran 4 Lagu.");
  assert.equal((await entries()).filter(event => event.kind === "guess").length, 0);
  await tap("Baca giliran lain");
  await tap("3 giliran");
  await tap("Coba yang lain");
  await tap("5 giliran");
  await tap("Minta petunjuk");
  assert.match(await status(), /Cari huruf L/);
  await tap("Coba yang lain");
  await tap("4 giliran");
  await tap("Lanjut");

  // 2/4. The order changes who is done first, never when the last one is.
  await tap("Kerjakan bergantian");
  assert.match(await status(), /Foto selesai di giliran 5, Video di giliran 6/);
  await tap("Kerjakan satu per satu");
  assert.match(await status(), /Foto selesai di giliran 3, Video tetap di giliran 6/);
  await tap("Hitung yang lain");
  await tap("Giliran 4");
  await tap("Coba yang lain");
  await tap("Giliran 5");
  await tap("Lanjut");

  // 3/4. Two cores do two at once, and one process gains nothing from the second.
  await tap("Pakai dua inti");
  await tap("Coba pekerjaan lain");
  await tap("Giliran 3");
  await tap("Coba yang lain");
  await tap("Giliran 4");
  assert.match(await status(), /Inti 2 tidak punya pekerjaan/);
  await tap("Lanjut");

  // 4/4. Waiting for data is not a lack of room.
  await tap("Cek HP Ibu");
  await tap("RAM kurang");
  assert.match(await status(), /RAM-nya cukup/);
  await tap("Coba yang lain");
  await tap("RAM kurang");
  await tap("Atur giliran berikutnya");
  await tap("Video");
  await tap("Coba yang lain");
  await tap("Video");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
