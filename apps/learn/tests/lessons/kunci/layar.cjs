/** The answers of "Muat di HP teman", part by part. What each field means is in main.cjs. */
const assert = require("node:assert/strict");
const { tapLocator, tapButton, checkInstructionBox, testHint, testTheoryDialogFromHelp, dragSliderTo, editCodeEditor } = require("../common.cjs");
const { press, at, write, slide, then } = require("../gerak.cjs");

const ANSWER = `.foto {
  width: 100%;
  height: 90px;
  background: #ffd3f6;
}
.daftar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.kartu {
  flex: 0 0 170px;
  padding: 14px;
  background: #cfd5ff;
}`;

async function chooseMotion(page, name) {
  await page.getByRole("button", { name: "Pengaturan tampilan", exact: true }).tap();
  const choice = page.getByRole("group", { name: "Gerak", exact: true }).getByRole("button", { name, exact: true });
  await choice.tap();
  assert.equal(await choice.getAttribute("aria-pressed"), "true", `Gerak ${name} was not chosen`);
  await tapButton(page, "Selesai");
}

/** The page is judged a moment after the typing stops, so this waits for the verdict to arrive. */
async function expectReady(page, want, label) {
  await page.waitForFunction((want) => {
    const button = [...document.querySelectorAll(".dock button")].find((one) => one.textContent.trim() === "Kumpulkan");
    return button && button.disabled !== want;
  }, want, { timeout: 4000 }).catch(async () => {
    const goals = await page.locator(".goals li").evaluateAll((list) => list.map((one) => `${one.textContent}: ${one.dataset.done}`));
    assert.fail(`${label}: Kumpulkan should be ${want ? "enabled" : "disabled"} (${goals.join(", ")})`);
  });
}

/** The edge is pulled by hand until the page is as narrow as a phone, and only then the culprit shows. */
async function findTheWide(page) {
  await testHint(page, "Colek dikit");
  const w1 = await dragSliderTo(page, page.getByRole("slider", { name: "Lebar layar" }), 360);
  assert.ok(w1 < 500, `Expected width < 500, got ${w1}`);
  await tapButton(page, "Warung Bu Sri buka tiap hari");
  await tapButton(page, "Jumat gratis es teh");
  await checkInstructionBox(page, "layar-1-cari-pelakunya", true);
  await tapButton(page, "Lanjut");
}

/** The answers are locked while the page shows what the last one did. */
async function howWide(page) {
  await tapLocator(page.locator(".options button", { hasText: "320px" }), page, "layar-s4-wrong");
  await page.waitForFunction(() => {
    const btn = [...document.querySelectorAll(".options button")].find((b) => b.textContent?.includes("100%"));
    return btn && !btn.disabled;
  }, null, { timeout: 8000 });
  await testTheoryDialogFromHelp(page);
  await tapLocator(page.locator(".options button", { hasText: "100%" }), page, "layar-s4-right");
  await page.waitForFunction(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Lanjut");
    return btn && !btn.disabled;
  }, null, { timeout: 8000 });
  await checkInstructionBox(page, "layar-4-seberapa-lebar", true);
  await tapButton(page, "Lanjut");
}

async function letThemWrap(page) {
  await testHint(page, "Colek dikit");
  await tapLocator(page.locator('.code [aria-label="display"]').getByRole("button", { name: "flex", exact: true }), page, "layar-s5-flex");
  await dragSliderTo(page, page.getByRole("slider", { name: "Lebar layar" }), 360);
  await testTheoryDialogFromHelp(page);
  await tapLocator(page.locator('.code [aria-label="flex-wrap"]').getByRole("button", { name: "wrap", exact: true }), page, "layar-s5-wrap");
  await dragSliderTo(page, page.getByRole("slider", { name: "Lebar layar" }), 640);
  await checkInstructionBox(page, "layar-5-boleh-turun", true);
  await tapButton(page, "Lanjut");
}

/** The right answer has to be accepted with movement on and off, on the laptop and on the phone. */
async function typeTheWidth(page) {
  await testHint(page, "Colek dikit");
  for (const motion of ["Nyala", "Mati"]) {
    await chooseMotion(page, motion);
    for (const view of ["Laptop", "HP"]) {
      await tapButton(page, view);
      await editCodeEditor(page, "gaya.css", ANSWER.replace("  flex-wrap: wrap;\n", ""));
      await expectReady(page, false, `Gerak ${motion}, ${view}, without flex-wrap`);
      await editCodeEditor(page, "gaya.css", ANSWER);
      await expectReady(page, true, `Gerak ${motion}, ${view}, right answer`);
    }
  }
  await tapButton(page, "Kumpulkan");
  await checkInstructionBox(page, "layar-6-ketik-lebar", true);
  await tapButton(page, "Lanjut");
}

const edge = (width) => slide("Lebar layar", width);

module.exports = {
  resume: 3,
  parts: [
    { id: "cari-pelakunya", play: findTheWide, board: [["dicolek", press("Colek dikit", "Colek lagi")], ["sekecil HP", edge(320)], ["salah", press("Warung Bu Sri buka tiap hari")], ["benar", press("Jumat gratis es teh")]] },
    { id: "teori", cards: 4 },
    { id: "kerjain-bareng", wrong: press("width: 300px"), theory: true, right: press("width: 100%", "display: flex", "flex-wrap: wrap", "Cek lagi di laptop"), next: "Mulai quiz",
      board: [["salah", press("width: 300px")], ["berjajar", press("width: 100%", "display: flex")], ["benar", press("flex-wrap: wrap", "Cek lagi di laptop")]] },
    { id: "seberapa-lebar", play: howWide, board: [["salah", at(".options button", 0)], ["salah lagi", at(".options button", 1)], ["benar", at(".options button", 2)]] },
    { id: "boleh-turun", play: letThemWrap, board: [["keluar", then(press("flex"), edge(320))], ["benar", then(press("wrap"), edge(640))]] },
    { id: "ketik-lebar", play: typeTheWidth,
      board: [["laptop", press("Laptop")], ["dicolek", press("Colek dikit", "Colek lagi", "Colek lagi", "Colek lagi")], ["selesai", then(write("gaya.css", ANSWER), press("Kumpulkan"))]] },
    { id: "ingat-lagi", recall: { "ikut lebar tempatnya": "%", "display: apa": "flex", "ukuran yang selalu tetap": "px", "flex-wrap: apa": "wrap" } },
  ],
};
