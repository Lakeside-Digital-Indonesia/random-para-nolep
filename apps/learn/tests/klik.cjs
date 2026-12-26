const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "klik", ["url", "router", "bereaksi"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "klik"));

  // Half a second, and six jobs in it.
  await tap("Ketuk link");
  assert.match(await drawn(), /klub-moci\.contoh\/lompat/);
  await tap("Putar pelan-pelan");
  assert.equal((await drawn()).match(/belum terlihat/g).length, 6);
  await tap("Ikuti dari awal");

  // 1/4. The order is the one of the lessons before this one.
  await tap("Tahap 3 dan 4");
  await tap("Tahap 5 dan 6");
  assert.match(await drawn(), /1: Layar[\s\S]*2: Browser[\s\S]*3: DNS[\s\S]*4: Router[\s\S]*5: Server[\s\S]*6: Browser gambar/);
  await tap("Tebak pekerjanya");
  assert.match(await status(), /198\.51\.100\.20/);
  await tap("Browser");
  await tap("Coba yang lain");
  await tap("DNS");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Browser");
  await tap("Lanjut");

  // 2/4. Without the third the fourth cannot start. Trying that is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Berangkat tanpa DNS");
  assert.match(await drawn(), /Ke: kosong\. Paketnya: tertahan/);
  await tap("Kembalikan DNS");
  assert.match(await drawn(), /Ke: 198\.51\.100\.20\. Paketnya: berangkat/);
  assert.equal(await slips(), before);
  await tap("Cari alasan urutan");
  await tap("Isinya belum datang");
  await tap("Lanjut");

  // 3/4. A hole in the row.
  await tap("Lihat gambarnya");
  assert.match(await drawn(), /3: belum diisi/);
  await tap("Router: teruskan");
  await tap("Coba yang lain");
  await tap("Server: kirim isi");
  await tap("Lanjut");

  // 4/4. From the broken stage to what is seen, and back.
  await tap("Ketuk link");
  assert.match(await drawn(), /1: Layar rusak/);
  await tap("Rusakkan yang lain");
  await tap("Lama menunggu, lalu gagal");
  await tap("Cari dari gejala");
  await tap("DNS");
  await tap("Coba yang lain");
  await tap("Layar");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
