/** The answers of "Periksa kerja AI", part by part. What each field means is in main.cjs. */
const assert = require("node:assert/strict");
const { tapLocator, tapButton, checkInstructionBox, testTheoryDialogFromHelp } = require("../common.cjs");
const { press, then } = require("../gerak.cjs");

const CLAIM_VERDICT = {
  "Tulisan abu-abu muda ini tetap mudah dibaca.": false,
  "Menu lebih lebar dan tetap muat di HP.": false,
  "Saya hapus kode foto yang nggak terpakai.": false,
  "Alamat baru ini langsung membuka menu.": false,
  "Saya cuma merapikan tampilan harga.": false,
  "Saya buat jam buka lebih jelas.": false,
  "Tulisan menu sekarang lebih jauh dari garis kotak.": true,
  "Saya renggangkan dua kotak menu.": true,
  "Saya jadikan Menu sebagai judul bagian.": true,
  "Saya perjelas keterangan foto.": true,
};

async function inspectCurrentProposal(page) {
  const checkBtn = page.locator('[aria-label="Cara memeriksa"] button').first();
  const label = (await checkBtn.textContent()).trim();
  await tapLocator(checkBtn, page, `ai-check-${label}`);
  if (label === "Lihat versi sebelumnya") {
    await tapButton(page, "Lihat versi AI");
  }
}

/** Five proposals in a fixed order, each looked at with the tool that shows what it did. */
async function checkTheClaims(page) {
  const fixedOrder = [
    { tool: "Lihat versi sebelumnya", beforeAi: true, good: true, testWrongFirst: true },
    { tool: "Coba di layar HP", beforeAi: false, good: false },
    { tool: "Lihat versi sebelumnya", beforeAi: true, good: false },
    { tool: "Buka link menu", beforeAi: false, good: false },
    { tool: "Coba tanpa foto", beforeAi: false, good: true },
  ];
  for (const item of fixedOrder) {
    await tapButton(page, item.tool);
    if (item.beforeAi) await tapButton(page, "Lihat versi AI");
    if (item.testWrongFirst) {
      await tapButton(page, item.good ? "Tolak" : "Terima");
      await testTheoryDialogFromHelp(page);
    }
    await tapButton(page, item.good ? "Terima" : "Tolak");
  }
  await checkInstructionBox(page, "ai-3-buktikan-dulu", true);
  await tapButton(page, "Mulai quiz");
}

/** Four proposals, others every time. The first is answered wrong on purpose, to see the round start over. */
async function onYourOwn(page) {
  // Round 1: intentionally get proposal 0 wrong to verify Coba lagi retry flow
  for (let i = 0; i < 4; i++) {
    const claim = (await page.locator('.desk p > b:text-is("AI") + span').textContent()).trim();
    assert.ok(claim in CLAIM_VERDICT, `Unknown AI claim: ${claim}`);
    const good = CLAIM_VERDICT[claim];
    await inspectCurrentProposal(page);
    await tapButton(page, i === 0 ? (good ? "Tolak" : "Terima") : (good ? "Terima" : "Tolak"));
  }
  await tapButton(page, "Coba lagi");

  // Round 2: get all 4 right
  for (let i = 0; i < 4; i++) {
    const claim = (await page.locator('.desk p > b:text-is("AI") + span').textContent()).trim();
    assert.ok(claim in CLAIM_VERDICT, `Unknown AI claim: ${claim}`);
    const good = CLAIM_VERDICT[claim];
    await inspectCurrentProposal(page);
    await tapButton(page, good ? "Terima" : "Tolak");
  }
  await checkInstructionBox(page, "ai-5-putuskan-sendiri", true);
  await tapButton(page, "Lanjut");
}

const sun = (page) => page.getByRole("slider").fill("90");

module.exports = {
  resume: 3,
  parts: [
    { id: "kena-matahari", wrong: then(sun, press("Terima")), right: press("Tolak"), board: [["siang", sun], ["salah", press("Terima")], ["benar", press("Tolak")]] },
    { id: "teori", cards: 4 },
    { id: "buktikan-dulu", play: checkTheClaims,
      board: [["versi lama", press("Lihat versi sebelumnya")], ["versi AI", press("Lihat versi AI")], ["salah", press("Tolak")], ["layar HP", press("Terima", "Coba di layar HP")],
        ["kode panjang", press("Tolak", "Lihat versi sebelumnya", "Lihat versi AI")], ["link", press("Tolak", "Buka link menu")], ["tanpa foto", press("Tolak", "Coba tanpa foto")], ["benar", press("Terima")]] },
    { id: "minta-ulang", wrong: press("Bikin lebih bagus dong"), theory: true, right: press("Gelapkan warna tulisannya. Yang lain jangan diubah"),
      board: [["salah", press("Bikin lebih bagus dong")], ["salah lagi", press("Tulisannya susah dibaca")], ["benar", press("Gelapkan warna tulisannya. Yang lain jangan diubah")]] },
    // Another four every time. Refusing all of them is never right for all.
    { id: "putuskan-sendiri", play: onYourOwn,
      board: [["matahari", press("Coba di bawah matahari")], ["hasil", then(press("Tolak"), press("Coba tanpa foto", "Tolak"), press("Coba tanpa foto", "Tolak"), press("Coba tanpa foto", "Tolak"))]] },
    { id: "ingat-lagi", recall: { "Kode baru dari AI": "+", "Terima atau tolak": "tolak", "Kode lama yang dibuang": "-", "harus di...": "cek" } },
  ],
};
