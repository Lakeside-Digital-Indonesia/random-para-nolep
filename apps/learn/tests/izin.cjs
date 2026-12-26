const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "izin", ["aplikasi"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "izin"));

  // Refused, and the lamp still works.
  await tap("Buka Senter");
  await tap("Jangan izinkan");
  assert.equal(await drawn(), "Senter meminta kontak lewat sistem operasi. Hasilnya: ditolak.");
  await tap("Lihat yang mengatur");

  // 1/4. Opened and shut again. Trying both is no mistake.
  await tap("Izinkan");
  assert.match(await drawn(), /Hasilnya: diberikan/);
  await tap("Cabut izin");
  assert.match(await drawn(), /Hasilnya: ditolak/);
  assert.equal((await entries()).filter(event => event.kind === "guess").length, 0);
  await tap("Baca izin di HP Raka");
  await tap("Dibuka");
  assert.match(await status(), /adalah Kamera, bukan Peta/);
  await tap("Coba yang lain");
  await tap("Ditolak");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Ditampilkan pilihannya");
  await tap("Lanjut");

  // 2/4. Once is over when the app is closed.
  await tap("Sekali ini");
  await tap("Buka Peta besok");
  assert.match(await drawn(), /belum dipilih/);
  await tap("Cek izin lain");
  await tap("Tidak, sedang ditutup");
  await tap("Lanjut");

  // 3/4. What the app is for decides.
  await tap("Izinkan selama dipakai");
  await tap("Timbang izin lain");
  await tap("Izinkan sekali");
  await tap("Coba yang lain");
  await tap("Izinkan selama dipakai");
  await tap("Lanjut");

  // 4/4. Allowed, and still not to be trusted with it.
  await tap("Cek izinnya");
  await tap("Kontak");
  assert.match(await status(), /tidak menjamin/);
  await tap("Bantu mereka");
  await tap("Biarkan, sudah diizinkan");
  await tap("Coba yang lain");
  await tap("Belum tentu");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
