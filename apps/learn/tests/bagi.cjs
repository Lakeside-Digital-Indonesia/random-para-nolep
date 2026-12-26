const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "bagi", ["proses", "misi-hp"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "bagi"));

  // Nobody divides, and one writes over the other.
  await tap("Buka Game");
  await tap("Lihat catatan");
  assert.match(await drawn(), /Belum dibagi\. Isinya 1 M, 2 O, 3 7, 4 0\./);
  await tap("Bagi ruangnya");

  // 1/4. A room each, and no looking into another.
  await tap("Tulis di keduanya");
  assert.match(await drawn(), /Kotak 1 sampai 4 ruang Catatan\. Kotak 5 sampai 6 ruang Game\. Kotak 7 sampai 8 kosong\. Isinya 1 M, 2 O, 3 C, 4 I, 5 7, 6 0\./);
  await tap("Baca kotak 2");
  assert.match(await status(), /Ditolak/);
  await tap("Cek HP lain");
  await tap("Kotak 8");
  await tap("Coba yang lain");
  await tap("Kotak 4");
  await tap("Minta petunjuk");
  assert.match(await status(), /di atas garis itu/);
  await tap("Coba yang lain");
  await tap("Kotak 6");
  await tap("Lanjut");

  // 2/4. Room comes and goes while it runs. Trying that is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Tulis KU");
  assert.match(await drawn(), /Kotak 7 sampai 8 ruang Catatan/);
  await tap("Hapus KU");
  assert.equal(await slips(), before);
  await tap("Cari sebabnya");
  await tap("Itu ruang Game");
  await tap("Lanjut");

  // 3/4. What is idle and out of sight is the likely one, and no more than likely.
  await tap("Lanjutkan Game");
  await tap("Cek keadaan lain");
  await tap("Lagu");
  await tap("Coba yang lain");
  await tap("Lagu");
  assert.match(await status(), /bukan janji/);
  await tap("Lanjut");

  // 4/4. Why it closed, and what became of the other one.
  await tap("Lihat kejadiannya");
  await tap("RAM kurang");
  await tap("Coba yang lain");
  await tap("RAM kurang");
  await tap("Cek Catatan");
  await tap("Tetap utuh");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
