const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "proses", ["aplikasi", "memori"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "proses"));

  // Off the screen, and still heard.
  await tap("Tutup tampilan Lagu");
  assert.equal(await drawn(), "Layar utama tampil. Lagunya bunyi.");
  await tap("Buka Kamera");
  await tap("Lihat ke dalam HP");

  // 1/4. Three that run, one that shows.
  await tap("Buka Piano");
  assert.equal(await drawn(), "Di layar: Piano. Di RAM: Lagu, Kamera, Piano. File yang tersimpan: Lagu, Piano, Kamera.");
  await tap("Baca HP lain");
  await tap("Lagu");
  assert.match(await status(), /tidak tampil di layar, tapi prosesnya ada di RAM/);
  await tap("Coba yang lain");
  await tap("Piano");
  await tap("Minta petunjuk");
  assert.match(await status(), /Bandingkan baris File dengan baris RAM/);
  await tap("Coba yang lain");
  await tap("Piano");
  await tap("Lanjut");

  // 2/4. Each action changes a row of its own, and trying them is no mistake.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Tutup tampilan");
  assert.equal(await drawn(), "Di layar: layar utama. Di RAM: Lagu. File yang tersimpan: Lagu.");
  await tap("Hentikan proses");
  assert.equal(await drawn(), "Di layar: layar utama. Di RAM: kosong. File yang tersimpan: Lagu.");
  await tap("Copot Lagu");
  assert.equal(await drawn(), "Di layar: layar utama. Di RAM: kosong. File yang tersimpan: kosong.");
  assert.equal(await slips(), before);
  await tap("Cari sebabnya");
  await tap("Prosesnya masih jalan");
  await tap("Coba yang lain");
  await tap("Prosesnya masih jalan");
  await tap("Lanjut");

  // 3/4. The same process comes back as it was.
  await tap("Tutup, lalu buka lagi");
  assert.match(await status(), /masih macet/);
  await tap("Pilih tindakan lain");
  await tap("Hentikan prosesnya");
  await tap("Lanjut");

  // 4/4. The phone stops one by itself, and does not say when.
  await tap("Kembali ke Lukis");
  await tap("Lihat keadaan tadi");
  await tap("Lukis dicopot");
  await tap("Coba yang lain");
  await tap("Prosesnya masih jalan");
  assert.match(await status(), /sistem operasi[\s\S]*Waktunya tidak pasti/);
  await tap("Cari cara aman");
  await tap("Biarkan saja");
  await tap("Coba yang lain");
  await tap("Cek lagi nanti");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
