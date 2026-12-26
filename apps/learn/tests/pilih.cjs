const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "pilih", ["klik"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "pilih"));

  await tap("Lihat keluhan");
  assert.match(await drawn(), /Tombol Makan: tertutup foto[\s\S]*Simpan: kode 500[\s\S]*Jam 7 pagi[\s\S]*Jadwal Dini/);
  await tap("Cari tahu");
  await tap("Kenali tugasnya");

  // 1/4. Six kinds of work, known by what they do.
  await tap("Server dan jaringan");
  await tap("Uji dan keamanan");
  assert.doesNotMatch(await drawn(), /Belum dikenal/);
  await tap("Tebak tugasnya");
  await tap("Membuat tampilan");
  await tap("Coba yang lain");
  await tap("Menguji");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Mengurus jaringan");
  await tap("Lanjut");

  // 2/4. Sending it untested moves the fault somewhere else. Trying that is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Kirim tanpa diuji");
  assert.match(await drawn(), /Tombol Makan: tertutup foto/);
  await tap("Uji dulu");
  assert.equal(await slips(), before);
  await tap("Cari alasannya");
  await tap("Server-nya bisa mati");
  await tap("Lanjut");

  // 3/4. A complaint that was missed comes back, until all four are mended.
  await tap("Membuat server");
  assert.doesNotMatch(await drawn(), /beres/);
  await tap("Coba yang lain");
  await tap("Membuat server");
  assert.match(await status(), /tinggal 3/);
  await tap("Keluhan berikutnya");
  await tap("Membuat tampilan");
  await tap("Keluhan berikutnya");
  await tap("Mengurus jaringan");
  await tap("Keluhan berikutnya");
  await tap("Menjaga keamanan");
  assert.equal((await drawn()).match(/beres/g).length, 4);
  await tap("Lanjut");

  // 4/4. One person with three jobs, a job nobody has, and a title that says little.
  await tap("Cocokkan");
  await tap("Periksa pembagian");
  await tap("Menjaga keamanan");
  await tap("Lihat nama jabatan");
  assert.match(await drawn(), /Web Engineer/);
  await tap("Mengurus jaringan");

  // What the learner would like is no guess, so nothing is written down about it.
  const told = (await entries()).filter(event => event.kind === "guess").length;
  await tap("Sekarang giliranku");
  await tap("Menguji atau keamanan");
  await tap("Dua-duanya");
  assert.match(await status(), /boleh mencoba yang lain/);
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "guess").length, told);
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
