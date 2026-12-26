const assert = require("node:assert/strict");

/** Worked out here again, so a script with a number typed in would be caught. */
const bytes = text => [...new TextEncoder().encode(text)].join(" "), odd = new TextDecoder("windows-1252").decode(new TextEncoder().encode("Café"));

require("./main-dasar.cjs")(process.env.DASAR_PORT, "teks", ["byte"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "teks"));

  await tap("Kirim pesan");
  assert.ok((await status()).includes(odd));
  await tap("Lihat caranya");

  // 1/4. A table of four letters.
  await tap("Baca pesan lain");
  await tap("KUBA");
  assert.match(await status(), /2 4 3 1 terbaca BUKA/);
  await tap("Coba yang lain");
  await tap("BAKU");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("BAKU");
  await tap("Lanjut");

  // 2/4. One, two and four bytes, as the encoder writes them.
  await tap("Coba yang lain");
  await tap("1 byte");
  assert.ok((await drawn()).includes(bytes("🐱")));
  await tap("Coba yang lain");
  await tap("2 byte");
  for (const sign of ["A", "é", "🐱"]) assert.ok((await drawn()).includes(`${sign}: ${bytes(sign)}.`));
  await tap("Cari sebabnya");
  await tap("Emoji berwarna");
  await tap("Satu byte cuma 256 pola");
  await tap("Lanjut");

  // 3/4. The same bytes and another rule, then bytes that did change. The rule can be turned back, and the bytes stay.
  await tap("Lihat byte-nya");
  assert.ok((await drawn()).includes(`HP Dini: ${bytes("Café")}. HP Raka: ${bytes("Café")}. Terbaca: ${odd}.`));
  await tap("Byte-nya berubah");
  await tap("Coba yang lain");
  await tap("Byte-nya berubah");
  await tap("Betulkan HP Raka");
  const written = await entries();
  await tap("Baca dengan UTF-8");
  assert.ok((await drawn()).includes(`Byte: ${bytes("Café")}. Aturan baca: UTF-8. Terbaca: Café.`));
  await tap("Kembali ke aturan lama");
  assert.ok((await drawn()).includes(`Byte: ${bytes("Café")}. Aturan baca: 1 byte 1 huruf. Terbaca: ${odd}.`));
  await tap("Baca dengan UTF-8");
  assert.deepEqual(await entries(), written);
  await tap("Pakai UTF-8");
  await tap("Lanjut");

  // 4/4. As long on the screen, and not in bytes.
  await tap("Sama saja");
  assert.match(await status(), /4 byte, HAI🐱 7 byte/);
  await tap("Coba yang lain");
  await tap("Café");
  await tap("Pilih status");
  await tap("🐱🐱🐱");
  assert.match(await status(), /KUCINGKU memakai 8 byte[\s\S]*memang 3, tapi ruangnya 12 byte/);
  await tap("Coba yang lain");
  await tap("🐱🐱");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
