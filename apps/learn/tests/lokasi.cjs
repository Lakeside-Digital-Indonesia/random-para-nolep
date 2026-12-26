const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "lokasi", ["memori"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "lokasi"));

  // Looking for what is inside finds two boxes, and the wrong one changes.
  await tap("Dapat 1 koin");
  assert.equal((await drawn()).match(/isi 3/g).length, 2);
  await tap("Ubah yang pertama");
  assert.match(await drawn(), /Nyawa, isi 4\.[\s\S]*Koin, isi 3/);
  await tap("Beri nomor kotaknya");

  // 1/4. The address is not what is inside, and help comes after two misses.
  await tap("Pergi ke alamat 43");
  await tap("Cari data lain");
  await tap("Level 45");
  assert.match(await status(), /45 itu alamatnya/);
  await tap("Coba yang lain");
  await tap("3 detik");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("1 musuh");
  await tap("Lanjut");

  // 2/4. One box changes, its address and its neighbours do not.
  await tap("Tulis 4 ke alamat 43");
  assert.match(await drawn(), /alamat 42 isi 8\. alamat 43 isi 4\. alamat 44 isi 1/);
  await tap("Tebak tulisan lain");
  await tap("9");
  assert.match(await drawn(), /alamat 44 isi 9\. alamat 45 isi 6/);
  await tap("Coba yang lain");
  await tap("2");
  await tap("Cari sebabnya");
  await tap("Angka barunya kecil");
  await tap("Hanya satu alamat disebut");
  await tap("Lanjut");

  // 3/4. The number first, then the address. The copy goes on from the boxes as they were left.
  await tap("Tulis 41 ke alamat 2");
  await tap("Coba yang lain");
  await tap("Tulis 7 ke alamat 43");
  await tap("Coba menyalin");
  assert.match(await drawn(), /alamat 41 isi 2\. alamat 42 isi 8\. alamat 43 isi 7/);
  await tap("0");
  assert.match(await drawn(), /alamat 44 isi 6\. alamat 45 isi 6/);
  await tap("Coba yang lain");
  await tap("2");
  await tap("Lanjut");

  // 4/4. The step that went astray, and what it wrote over stays until it is written again.
  await tap("Putar lagu 12");
  assert.match(await drawn(), /Volume, alamat 60 isi 12\. Lagu, alamat 61 isi 3/);
  await tap("Buka catatannya");
  await tap("Langkah 1");
  await tap("Coba yang lain");
  await tap("Langkah 1");
  await tap("Perbaiki langkahnya");
  await tap("5");
  assert.match(await status(), /Volume masih 12[\s\S]*tidak pulih sendiri/);
  await tap("Coba yang lain");
  await tap("8");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
