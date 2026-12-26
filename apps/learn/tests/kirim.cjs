const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "kirim", ["http", "ukuran"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "kirim"));

  // Four fifths have left, and not a piece of it is on the site.
  await tap("Kirim foto");
  assert.match(await drawn(), /80%\. terputus/);
  await tap("Buka di HP Raka");
  assert.match(await status(), /Sepotong pun tidak/);
  await tap("Lihat sisi server");

  // 1/4. What was called kirim and ambil gets its real name on the request itself.
  assert.match(await drawn(), /Request: kirim \/foto/);
  await tap("Lihat tulisan asli");
  assert.match(await drawn(), /Request: POST \/foto/);
  await tap("Selesaikan kiriman");
  assert.match(await drawn(), /Kode: 201\. Di halaman: foto Moci/);
  await tap("Tebak arahnya");
  await tap("Naik, POST");
  await tap("Coba yang lain");
  await tap("Naik, POST");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Naik, POST");
  await tap("Lanjut");

  // 2/4. A full bar, and still nothing from the server. Waiting is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Kirim lagi");
  assert.match(await drawn(), /100%\. menunggu server/);
  await tap("Tunggu kodenya");
  assert.equal(await slips(), before);
  await tap("Baca kiriman lain");
  await tap("Belum pasti");
  await tap("Lanjut");

  // 3/4. Up and down have numbers of their own, and one round asks for the way down.
  await tap("Hitung kirimannya");
  assert.ok((await status()).includes(`${800 / 100} detik`));
  await tap("Hitung yang lain");
  await tap("2 detik");
  await tap("Coba yang lain");
  await tap(`${900 / 450} detik`);
  await tap("Lanjut");

  // 4/4. Pressing again without looking makes two of them.
  await tap("Tentukan langkahnya");
  await tap("Kirim lagi");
  assert.match(await drawn(), /dua gambar sama/);
  await tap("Coba yang lain");
  await tap("Biarkan saja");
  await tap("Hitung salinannya");
  await tap("2 gambar");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
