const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "nyasar", ["pesan"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "nyasar"));

  // One number is changed, and the same packet comes to another device.
  await tap("Kirim ke angka Raka");
  assert.match(await drawn(), /Ke: 192\.168\.1\.8\.[\s\S]*sampai di HP Raka/);
  await tap("Kirim dengan akhiran 3");
  assert.match(await drawn(), /Ke: 192\.168\.1\.3\.[\s\S]*sampai di Laptop Ibu/);
  await tap("Cari tahu soal angkanya");

  // 1/4. The word gets its name next to the two other addresses. What is written inside decides nothing.
  assert.match(await status(), /IP[\s\S]*alamat web[\s\S]*alamat memori/);
  await tap("Lihat tablet Paman");
  await tap("Antar tiga paket");
  await tap("HP Raka");
  await tap("Coba yang lain");
  await tap("Laptop Ibu");
  await tap("Minta petunjuk");
  assert.match(await status(), /sampai angka terakhir/);
  await tap("Coba yang lain");
  await tap("Laptop Ibu");
  await tap("Lanjut");

  // 2/4. On the way back the two addresses change places.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  assert.match(await drawn(), /Dari: 192\.168\.1\.5\. Ke: 192\.168\.1\.8/);
  await tap("Balas dari HP Raka");
  assert.match(await drawn(), /Dari: 192\.168\.1\.8\. Ke: 192\.168\.1\.5/);
  await tap("Balas paket lain");
  await tap("192.168.1.3");
  await tap("Lanjut");

  // 3/4. The same phone gets another address in another network, and that is a result and no mistake.
  await tap("Pindah ke Wi-Fi sekolah");
  assert.match(await drawn(), /HP Raka\. Wi-Fi: Sekolah\. IP: 192\.168\.20\.14/);
  await tap("Pulang ke rumah");
  assert.match(await status(), /IP bukan nomor HP dan bukan nama Raka/);
  assert.equal(await slips(), before);
  await tap("Tebak akibatnya");
  await tap("Nomor HP-nya");
  await tap("Coba yang lain");
  await tap("Tablet Paman");
  await tap("Lanjut");

  // 4/4. Three addresses to compare. When all are the same, the address is not to blame.
  await tap("Bandingkan IP-nya");
  await tap("Tujuannya salah ketik");
  await tap("Coba yang lain");
  await tap("Tujuannya salah ketik");
  await tap("Isi alamatnya");
  await tap("192.168.20.19");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
