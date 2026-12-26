const assert = require("node:assert/strict");

/** Worked out here again, apart from the lesson. */
const size = (long, per, bits, channels = 1) => (long*per*bits*channels/8).toLocaleString("id-ID");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "ukuran", ["audio"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "ukuran"));

  await tap("Lihat ukurannya");
  assert.ok((await drawn()).includes(`Rekaman pertama: ${size(2, 8, 4)} byte. Rekaman kedua: ${size(2, 16, 4, 2)} byte.`));
  await tap("Cara menghitungnya");

  // 1/4. Counted step by step, to a byte.
  await tap("Hitung bitnya");
  await tap("Jadikan byte");
  assert.match(await status(), /64 : 8 = 8 byte/);
  await tap("Hitung yang lain");
  await tap("128 byte");
  assert.match(await status(), /4 × 8 × 4 : 8 = 16 byte[\s\S]*masih dalam bit/);
  await tap("Coba yang lain");
  await tap("8 byte");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("32 byte");
  await tap("Lanjut");

  // 2/4. One change at a time, always from the same recording.
  await tap("8 byte");
  assert.match(await status(), /2 kali semula/);
  await tap("Coba yang lain");
  assert.match(await drawn(), /Lama: 6 detik\. Sampel per detik: 8\. Bit per sampel: 4\. Kanal: 1\./);
  await tap("24 byte");
  await tap("Kembali ke dua rekaman");
  await tap("Moci lebih keras");
  await tap("Sampel dan kanalnya");
  await tap("Lanjut");

  // 3/4. A real recording to the byte, and what KB means here.
  await tap("Hitung");
  assert.ok((await status()).includes(`= ${size(3, 44100, 16, 2)} byte`));
  assert.match(await status(), /1 KB berarti 1\.000 byte/);
  await tap("Hitung dalam KB");
  await tap("640 KB");
  await tap("Coba yang lain");
  await tap("160 KB");
  await tap("Bandingkan dengan HP");
  await tap("Hitungannya salah");
  await tap("Ditulis lebih ringkas");
  // The size after that is not given as a number, since nobody can tell from this.
  assert.doesNotMatch(await status(), /\d+ (KB|persen)|\d%/);
  await tap("Lanjut");

  // 4/4. The right recording for a wrong reason brings another card.
  await tap("Rekaman B");
  assert.match(await status(), /terpotong jadi 1 detik/);
  await tap("Coba yang lain");
  await tap("Rekaman B");
  await tap("Pilih alasannya");
  await tap("Angkanya di tengah");
  await tap("Coba kartu lain");
  await tap("Rekaman C");
  await tap("Pilih alasannya");
  await tap("Paling rapat yang muat");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
