const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "simpan-foto", ["byte", "simpan"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "simpan-foto"));

  await tap("Perbesar");
  await tap("Lihat yang disimpan");
  assert.match(await drawn(), /Baris 1: 0, 180, 180, 180, 0\./);
  await tap("Ubah bilangannya");

  // 1/4. A wrong pixel changes alone and can be put back. The right one ends it only when the rest is as it was.
  await tap("Geser ke kanan");
  await tap("Geser ke bawah");
  await tap("Ganti jadi 255");
  assert.match(await status(), /Yang berubah cuma kolom 4, baris 4/);
  await tap("Geser ke bawah");
  await tap("Geser ke bawah");
  await tap("Geser ke bawah");
  await tap("Ganti jadi 0");
  assert.match(await drawn(), /Baris 3: 0, 255, 0, 0, 0\. Baris 4: 180, 0, 0, 255, 180/);
  await tap("Geser ke bawah");
  await tap("Ganti jadi 0");
  assert.match(await status(), /Cuma piksel itu yang jadi hitam/);
  await tap("Ganti piksel lain");
  await tap("Kolom 1, baris 4: 255");
  assert.match(await drawn(), /Baris 4: 255, 0, 0, 0, 180/);
  await tap("Coba yang lain");
  await tap("Kolom 3, baris 4: 0");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Kolom 1, baris 4: 0");
  await tap("Lanjut");

  // 2/4. The same three numbers in another order are another colour, and a choice shows its own.
  await tap("Nyalakan hijau juga");
  await tap("Buat warna lain");
  await tap("0, 0, 255");
  assert.match(await drawn(), /Satu piksel biru/);
  await tap("Coba yang lain");
  await tap("255, 255, 255");
  await tap("Bandingkan dua warna");
  await tap("Jumlahnya berbeda");
  await tap("Letak 255-nya berbeda");
  await tap("Lanjut");

  // 3/4. Four times as many pixels, seen in the new grid. Then bytes.
  await tap("40 piksel");
  assert.match(await drawn(), /Kisi 10 kali 8, 4 bagian berisi 20 piksel/);
  await tap("Coba yang lain");
  await tap("24 piksel");
  await tap("Hitung byte-nya");
  await tap("80 byte");
  await tap("Coba yang lain");
  await tap("80 byte");
  assert.match(await status(), /data mentah/);
  await tap("Lanjut");

  // 4/4. The raw size stays, the file differs, for three different reasons.
  await tap("Lihat cara menulisnya");
  await tap("Cek baris lain");
  await tap("Baris 3");
  await tap("Coba yang lain");
  await tap("Baris 1");
  assert.match(await status(), /4 kali 40, 4 kali 90/);
  await tap("Bandingkan file lain");
  await tap("Jumlah piksel");
  await tap("Coba yang lain");
  await tap("Jumlah piksel");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
