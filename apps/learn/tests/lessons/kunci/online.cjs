/** The answers of "Biar bisa dibuka orang", part by part. What each field means is in main.cjs. */
const assert = require("node:assert/strict");
const { tapButton, checkInstructionBox, testHint, testTheoryDialogFromHelp } = require("../common.cjs");
const { press } = require("../gerak.cjs");

const REPAIR_FOR_COMPLAINT = {
  "Katanya webnya nggak ketemu.": { right: "Betulkan nama web di link", wrong: "Nyalakan servernya" },
  "Domainnya udah kubeli, kok nggak kebuka?": { right: "Sambungkan domain ke server", wrong: "Nyalakan servernya" },
  "Muter terus, nggak muncul-muncul.": { right: "Nyalakan servernya", wrong: "Sambungkan domain ke server" },
  "Halaman promonya kosong.": { right: "Upload file yang diminta", wrong: "Sambungkan domain ke server" },
  "Aku ketik nama webnya doang, malah 404.": { right: "Ganti nama halaman.html jadi index.html", wrong: "Nyalakan servernya" },
  "Menunya nggak ada, katanya.": { right: "Betulkan nama file di link", wrong: "Betulkan nama web di link" },
};

async function sendAndAwaitStops(page, label = "Kirim request") {
  await tapButton(page, label);
  await page.locator('[aria-label="Pilih perbaikan"] button').first().waitFor({ state: "visible", timeout: 8000 });
}

async function sendAndAwaitOk(page) {
  await tapButton(page, "Kirim lagi");
  await page.waitForFunction(() => {
    const btns = [...document.querySelectorAll("button")];
    return btns.some((b) => (b.textContent?.trim() === "Keluhan berikutnya" || b.textContent?.trim() === "Lanjut") && !b.disabled);
  }, null, { timeout: 8000 });
}

/** Three complaints in a fixed order. The first gets a wrong repair before the right one, and stops again. */
async function traceIt(page) {
  await testHint(page, "Colek dikit");
  // Complaint 1: salah-nama (with wrong repair first, then resend to see stop again)
  await sendAndAwaitStops(page, "Kirim request");
  await tapButton(page, "Nyalakan servernya");
  await sendAndAwaitStops(page, "Kirim lagi");
  await testTheoryDialogFromHelp(page);
  await tapButton(page, "Betulkan nama web di link");
  await sendAndAwaitOk(page);
  await tapButton(page, "Keluhan berikutnya");
  // Complaint 2: server-mati
  await sendAndAwaitStops(page, "Kirim request");
  await tapButton(page, "Nyalakan servernya");
  await sendAndAwaitOk(page);
  await tapButton(page, "Keluhan berikutnya");
  // Complaint 3: belum-diunggah
  await sendAndAwaitStops(page, "Kirim request");
  await tapButton(page, "Upload file yang diminta");
  await sendAndAwaitOk(page);
  await checkInstructionBox(page, "online-4-lacak-permintaan", true);
  await tapButton(page, "Lanjut");
}

/** Six complaints in another order every time. Three have to be right at the first try. */
async function traceAlone(page) {
  let firstTrySolved = 0;
  let didWrongTest = false;
  while (firstTrySolved < 3) {
    const taskText = (await page.locator(".todo .instruction .task").textContent()).trim();
    const match = Object.keys(REPAIR_FOR_COMPLAINT).find((s) => taskText.includes(s));
    assert.ok(match, `Unknown complaint task: "${taskText}"`);
    const plan = REPAIR_FOR_COMPLAINT[match];

    await sendAndAwaitStops(page, "Kirim request");
    if (!didWrongTest) {
      didWrongTest = true;
      await tapButton(page, plan.wrong);
      await sendAndAwaitStops(page, "Kirim lagi");
      await tapButton(page, plan.right);
      await sendAndAwaitOk(page);
      await tapButton(page, "Keluhan berikutnya");
      continue;
    }
    await tapButton(page, plan.right);
    await sendAndAwaitOk(page);
    firstTrySolved++;
    if (firstTrySolved < 3) await tapButton(page, "Keluhan berikutnya");
  }
  await checkInstructionBox(page, "online-6-keluhan-sendiri", true);
  await tapButton(page, "Lanjut");
}

const PAGE = "<head>\n  <title>Kopi Raka</title>\n  <meta name=\"viewport\" content=\"width=device-width\">\n</head>\n<body>\n  <h1>Kopi Raka</h1>\n  <p>Buka tiap sore di teras.</p>\n  <h2>Menu</h2>\n  <ul>\n    <li>Kopi susu</li>\n    <li>Teh tarik</li>\n  </ul>\n</body>";

module.exports = {
  resume: 3,
  parts: [
    { id: "kirim-link", wrong: press("file:///C:/Raka/halaman.html"), right: press("https://kopi-raka.contoh") },
    { id: "teori", cards: 5 },
    { id: "kerjain-bareng", wrong: press("Isi server"), theory: true, right: press("DNS", "Alamat servernya", "404", "200"), next: "Mulai quiz",
      board: [["salah", press("Isi server")], ["di server", press("DNS", "Alamat servernya")], ["benar", press("404", "200")]] },
    { id: "lacak-permintaan", play: traceIt,
      board: [["dicolek", press("Colek dikit")], ["berhenti", press("Kirim request")], ["diperbaiki", press("Nyalakan servernya")], ["masih berhenti", press("Kirim lagi")], ["jalan", press("Betulkan nama web di link", "Kirim lagi")],
        ["selesai", press("Keluhan berikutnya", "Kirim request", "Nyalakan servernya", "Kirim lagi", "Keluhan berikutnya", "Kirim request", "Upload file yang diminta", "Kirim lagi")]] },
    { id: "ketik-viewport", hint: true, typed: { file: "halaman.html", right: PAGE, almost: PAGE.replace("width=device-width", "width=900") },
      board: [["dicolek", press("Colek dikit", "Colek lagi")]] },
    // Shuffled every time, so the board only looks at what they all have in common.
    { id: "keluhan-sendiri", play: traceAlone, board: [["berhenti", press("Kirim request")]] },
    { id: "ingat-lagi", recall: { "membagikan halamanmu": "server", "Yang mencarikan": "dns", "filenya nggak ada": "404", "halaman depan": "index.html", "pas di HP": "viewport" } },
  ],
};
