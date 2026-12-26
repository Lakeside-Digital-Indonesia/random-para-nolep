const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "nama-web", ["penjawab", "nyasar"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "nama-web"));

  // A packet does not leave with a name on it.
  await tap("Tulis namanya");
  assert.match(await drawn(), /Ke: klub-moci\.contoh\.[\s\S]*tertahan/);
  await tap("Tulis IP-nya");
  assert.match(await drawn(), /Ke: 203\.0\.113\.7\.[\s\S]*sampai/);
  await tap("Cari yang mengisi IP-nya");

  // 1/4. The number from one, the page from another.
  await tap("Tanya DNS");
  assert.match(await status(), /Cuma itu, tanpa halamannya/);
  await tap("Minta halamannya");
  await tap("Jadi DNS");
  await tap("192.0.2.40");
  await tap("Coba yang lain");
  await tap("192.0.2.14");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("192.0.2.40");
  await tap("Lanjut");

  // 2/4. The site moved. One phone still goes to the old place, and that is no mistake of the learner.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Buka di dua HP");
  assert.match(await drawn(), /HP Dini: 203\.0\.113\.7\. HP Raka: 198\.51\.100\.20/);
  await tap("Tunggu simpanannya");
  assert.match(await drawn(), /HP Dini: 198\.51\.100\.20\. HP Raka: 198\.51\.100\.20/);
  assert.equal(await slips(), before);
  await tap("Cari sebabnya");
  await tap("HP-nya menyimpan IP lama");
  await tap("Lanjut");

  // 3/4. It stops at the first step or at the second.
  await tap("Tanya klub-moco");
  assert.match(await drawn(), /DNS memberi: nama tidak ada/);
  await tap("Matikan server-nya");
  assert.match(await drawn(), /DNS memberi: 203\.0\.113\.7\. Ke server: tidak dibalas/);
  await tap("Bedakan gangguannya");
  await tap("Server-nya mati");
  await tap("Coba yang lain");
  await tap("Server-nya mati");
  await tap("Lanjut");

  // 4/4. Three customers, three reasons.
  await tap("Periksa HP pelanggan");
  await tap("Masih memakai IP lama");
  await tap("Coba yang lain");
  await tap("Masih memakai IP lama");
  await tap("Bantu Bibi");
  await tap("Nyalakan lagi server lama");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
