/** The answers of "Rebut halamannya", part by part. What each field means is in main.cjs. */
const assert = require("node:assert/strict");
const { tapLocator, tapButton, checkInstructionBox, testHint } = require("../common.cjs");
const { press, pick, at, mark, fill, then } = require("../gerak.cjs");

/** A space more or less does not make the page someone's own. */
async function makeItYours(page) {
  await testHint(page, "Colek dikit");
  // A space more or less does not make the page someone's own.
  await page.locator('input[aria-label="Judul di halaman"]').fill("Raka ");
  await page.locator('textarea[aria-label="Cerita di halaman"]').fill(" Suka mancing dan nonton bola. ");
  assert.deepEqual(await page.locator(".goals li").evaluateAll((list) => list.map((one) => one.dataset.done)), ["false", "false", "false"], "Only spaces were added, so nothing is theirs yet");
  await page.locator('input[aria-label="Judul di halaman"]').fill("Moci");
  await page.locator('textarea[aria-label="Cerita di halaman"]').fill("Suka tidur di keyboard.");
  await tapLocator(page.locator('button[aria-label^="Ganti foto."]'), page, "isi-s4-photo");
  await checkInstructionBox(page, "isi-4-jadi-punyamu", true);
  await tapButton(page, "Ini punyaku");
}

const tag = (text) => pick(".choice button", text);

module.exports = {
  resume: 3,
  parts: [
    { id: "cari-judul", wrong: at(".code button.line", 0), hint: true, right: at(".code button.line", 1),
      // The second wrong one is pressed without a pointer, which would scroll the line into view by itself.
      board: [["salah", at(".code button.line", -1)], ["salah lagi", (page) => page.locator(".code button.line").first().evaluate((one) => one.click())], ["benar", at(".code button.line", 1)]] },
    { id: "teori", cards: 4 },
    { id: "kerjain-bareng", wrong: tag("<p>"), theory: true, right: then(tag("<h1>"), tag("<p>"), tag("<p>"), tag("<p>")), next: "Mulai quiz" },
    { id: "jadi-punyamu", play: makeItYours,
      board: [["panjang", then(fill('input[aria-label="Judul di kode"]', "Warung Kopi Raka dan Bu Sri!"), fill('textarea[aria-label="Cerita di halaman"]', "Suka mancing di kali belakang rumah, nonton bola sampai subuh, lalu buka warung kopi tiap sore bareng Bu Sri ya."))],
        ["selesai", pick('button[aria-label^="Ganti foto."]')]] },
    { id: "penutup-hilang", wrong: pick('button[aria-label="taruh sini, setelah baris 2"]'), theory: true, hint: true, right: pick('button[aria-label="taruh sini, setelah baris 1"]'),
      board: [["salah", at(".code .slot", -1)], ["benar", at(".code .slot", 0)]] },
    { id: "kucing-hilang", wrong: then(mark(0, "<h1>"), mark(1, "<p>"), mark(2, "<p>")), theory: true, right: then(mark(0, "<p>"), mark(1, "<h1>")) },
    { id: "ingat-lagi", recall: { "judul utama": "h1", "cuma ada di penutup": "/", "Tag untuk foto": "img", "kalimat biasa": "p", "Nama file foto": "src" } },
  ],
};
