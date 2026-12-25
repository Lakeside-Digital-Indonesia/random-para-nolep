/** The answers of "Bengkel", part by part. What each field means is in main.cjs. */
const assert = require("node:assert/strict");
const { dismissBriefIfOpen, tapLocator, tapButton, checkInstructionBox, testHint, editCodeEditor } = require("../common.cjs");
const { press, pick, number, then } = require("../gerak.cjs");

const SHOPS = [
  {
    name: "Warung Bu Sri",
    intro: "Buka dari jam 6 pagi.",
    items: [["Nasi uduk", "Rp12.000"], ["Es teh", "Rp4.000"], ["Gorengan", "Rp2.000"]],
    yes: "Pesan",
    no: "Batal",
    note: "Diantar sekitar 15 menit.",
  },
  {
    name: "Motor Pak Jo",
    intro: "Servis santai, hasil rapi.",
    items: [["Ganti oli", "Rp55.000"], ["Tambal ban", "Rp15.000"], ["Servis ringan", "Rp70.000"]],
    yes: "Booking",
    no: "Nanti dulu",
    note: "Hari Minggu libur.",
  },
  {
    name: "Kos Kucing",
    intro: "Titip kucing, tidurnya nyenyak.",
    items: [["Sehari", "Rp40.000"], ["Seminggu", "Rp240.000"], ["Mandi", "Rp50.000"]],
    yes: "Titip",
    no: "Tanya dulu",
    note: "Mainan dibawa sendiri.",
  },
];

function healthySource(shop) {
  return {
    html: `<h1>${shop.name}</h1>
<p>${shop.intro}</p>
<img class="foto" src="kucing.png" alt="Kucing penjaga">

<div class="menu">
${shop.items.map(([name, price]) => `  <div class="kartu"><b>${name}</b> <span>${price}</span></div>`).join("\n")}
</div>

<div class="barisan">
  <button class="tombol">${shop.yes}</button>
  <button class="tombol">${shop.no}</button>
</div>
<p>${shop.note}</p>`,
    css: `body { color: #17182b; }
.foto { width: 96px; }
.menu { display: grid; gap: 12px; }
.kartu {
  display: flex;
  justify-content: space-between;
  padding: 14px;
  border: 2px solid #17182b;
}
.barisan { display: flex; gap: 12px; }
.tombol {
  padding: 13px 26px;
  color: #ffffff;
  background: #3a30e8;
}`,
  };
}

async function openShopAndAwaitResult(page) {
  await tapButton(page, "Buka tokonya");
  await page.waitForFunction(() => {
    const say = document.querySelector(".say")?.textContent ?? "";
    return say.includes("Tokonya hidup lagi.") || say.includes("Masih ada yang bikin pelanggan kabur");
  }, null, { timeout: 10000 });
}

async function fixEasyRound(page) {
  await tapButton(page, "halaman.html");
  // Ensure title is <h1> and closed with </h1>, intro and note are <p>
  const titleGroup = page.locator('[aria-label="Tanda untuk judul"]');
  await tapLocator(titleGroup.locator("button", { hasText: "<h1>" }), page, "bengkel-easy-title-h1");
  const closeSlot = page.locator("button.slot", { hasText: "pasang </h1>" });
  if (await closeSlot.count()) await tapLocator(closeSlot, page, "bengkel-easy-close-h1");

  const introGroup = page.locator('[aria-label="Tanda untuk kalimat pembuka"]');
  await tapLocator(introGroup.locator("button", { hasText: "<p>" }), page, "bengkel-easy-intro-p");

  const noteGroup = page.locator('[aria-label="Tanda untuk catatan bawah"]');
  await tapLocator(noteGroup.locator("button", { hasText: "<p>" }), page, "bengkel-easy-note-p");

  await tapButton(page, "gaya.css");
  for (const [label, val] of [
    ["gap menu", "12"],
    ["padding kartu", "14"],
    ["gap tombol-tombol", "12"],
    ["padding tombol", "14"],
  ]) {
    await page.locator(`input[aria-label="${label}"]`).fill(val);
  }
}

async function fixTypedRound(page) {
  await tapButton(page, "halaman.html");
  const htmlNow = await page.locator("#kode-halaman-html").inputValue();
  const shop = SHOPS.find((s) => htmlNow.includes(s.name));
  assert.ok(shop, `Could not detect shop from Workshop HTML:\n${htmlNow}`);
  const clean = healthySource(shop);
  await editCodeEditor(page, "halaman.html", clean.html);
  await tapButton(page, "gaya.css");
  await editCodeEditor(page, "gaya.css", clean.css);
  return shop.name;
}

/** Two levels, each played twice: once with help, which must not count, and once clean. Three things are broken, others every time. */
async function workshop(page) {
  // Gampang Round 1: try opening broken, use "Tanya pelanggan", fix -> must NOT allow graduation
  await openShopAndAwaitResult(page);
  const failSay = await page.locator(".say").textContent();
  assert.ok(failSay.includes("Masih ada yang bikin pelanggan kabur"), `Expected failure when broken, got: ${failSay}`);

  await testHint(page, "Tanya pelanggan");

  // Also test inspecting an element on the preview page
  await tapLocator(page.locator('[data-spot="title"]').first(), page, "bengkel-inspect");

  await fixEasyRound(page);
  await openShopAndAwaitResult(page);
  const helpedSay = await page.locator(".say").textContent();
  assert.ok(helpedSay.includes("belum dihitung lulus"), `Expected helped warning, got: ${helpedSay}`);
  await tapButton(page, "Kerusakan baru");

  // Verify reload works cleanly mid-lesson (Workshop is single scene at index 0)
  await page.reload();
  await page.locator(".scene h1").waitFor({ state: "visible" });
  await dismissBriefIfOpen(page);

  // Gampang Round 2: clean solve without help -> "Naik ke Sedang"
  await fixEasyRound(page);
  await openShopAndAwaitResult(page);
  await checkInstructionBox(page, "bengkel-gampang-clean", true);
  await tapButton(page, "Naik ke Sedang");

  // Sedang Round 1: fail broken, ask customer, fix -> "Kerusakan baru" (not "Selesai")
  await openShopAndAwaitResult(page);
  const failMed = await page.locator(".say").textContent();
  assert.ok(failMed.includes("Masih ada yang bikin pelanggan kabur"), `Expected failure when broken in Sedang, got: ${failMed}`);
  await testHint(page, "Tanya pelanggan");
  await fixTypedRound(page);
  await openShopAndAwaitResult(page);
  const helpedMedSay = await page.locator(".say").textContent();
  assert.ok(helpedMedSay.includes("belum dihitung lulus"), `Expected helped warning in Sedang, got: ${helpedMedSay}`);
  await tapButton(page, "Kerusakan baru");

  // Sedang Round 2: clean solve without help -> "Selesai"
  await fixTypedRound(page);
  await openShopAndAwaitResult(page);
  await checkInstructionBox(page, "bengkel-sedang-clean", true);
  await tapButton(page, "Selesai");
}

/** Opens the shop and waits until the cats have looked around. */
const serve = (said) => async (page) => { await press("Buka tokonya")(page); await page.locator(".say", { hasText: said }).waitFor(); };
/** Every number and tag of the shop the way it should be, broken or not. */
const mend = async (page) => {
  await press("halaman.html")(page);
  await page.locator('[aria-label="Tanda untuk judul"] button').first().click();
  const open = page.getByRole("button", { name: "pasang </h1>" });
  if (await open.count()) await open.click();
  for (const name of ["kalimat pembuka", "catatan bawah"]) await page.locator(`[aria-label="Tanda untuk ${name}"] button`).last().click();
  await press("gaya.css")(page);
  for (const [label, value] of [["gap menu", 12], ["padding kartu", 14], ["gap tombol-tombol", 12], ["padding tombol", 14]]) await number(label, value)(page);
};

module.exports = {
  parts: [
    // One part with two levels. The lesson writes the second one down as "ketik-sendiri".
    // What is done on the board works whatever is broken.
    { id: "tiga-kerusakan", play: workshop,
      board: [["dipencet", pick('[data-spot="cardPadding"]')], ["kucing kabur", serve("Masih ada")], ["ditanya", press("Tanya pelanggan", "Tanya pelanggan", "Tanya pelanggan")], ["beres", then(mend, serve("Tokonya hidup"))],
        ["sedang", async (page) => { await press("Kerusakan baru", "Sedang")(page); await page.waitForTimeout(450); }], ["css", press("gaya.css")], ["sedang kabur", serve("Masih ada")]] },
  ],
};
