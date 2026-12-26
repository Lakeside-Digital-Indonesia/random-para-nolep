const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "tulisan", ["pembuka"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "tulisan"));

  // The finger stays, and what is under it has moved.
  assert.equal(await drawn(), "Baris 1: Album Moci. Baris 2: Hapus. Baris 3: Simpan. Jarinya di baris 3.");
  await tap("Tekan Simpan");
  assert.equal(await drawn(), "Baris 1: Album Moci. Baris 2: Foto. Baris 3: Hapus. Baris 4: Simpan. Jarinya di baris 3.");
  await tap("Lihat hasilnya");
  await tap("Cari sebabnya");

  // 1/4. Drawn as it comes.
  await tap("Buka halamannya");
  await tap("Tunggu fotonya");
  assert.match(await drawn(), /Baris 3: Simpan/);
  await tap("Hitung gesernya");
  await tap("Baris 3");
  await tap("Coba yang lain");
  await tap("Baris 4");
  await tap("Minta petunjuk");
  assert.match(await status(), /mendorongnya turun sebanyak barisnya/);
  await tap("Coba yang lain");
  await tap("Baris 3");
  await tap("Lanjut");

  // 2/4. With a place kept, nothing moves.
  await tap("Buka halamannya");
  const before = await drawn();
  await tap("Tunggu fotonya");
  assert.equal(await drawn(), before.replace("tempat foto", "Foto"));
  await tap("Cari sebabnya");
  await tap("Tempatnya sudah ada");
  await tap("Lanjut");

  // 3/4. Scrolling asks for nothing, and one number for little. Trying both is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, was = await slips();
  await tap("Gulir ke bawah");
  assert.match(await drawn(), /Request: 5/);
  await tap("Tekan Suka");
  assert.match(await drawn(), /Suka: 8\. Request: 6/);
  assert.equal(await slips(), was);
  await tap("Cek yang lain");
  await tap("Minta semuanya lagi");
  await tap("Coba yang lain");
  await tap("Minta semuanya lagi");
  await tap("Lanjut");

  // 4/4. The same complaint, read from what happened just before.
  await tap("Baca catatannya");
  await tap("Iklannya datang belakangan");
  await tap("Coba yang lain");
  await tap("Iklannya datang belakangan");
  await tap("Bantu pembuatnya");
  await tap("Sediakan tempatnya");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
