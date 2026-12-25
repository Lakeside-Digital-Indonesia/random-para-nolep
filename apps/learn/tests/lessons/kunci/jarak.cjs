/** The answers of "Kasih napas", part by part. What each field means is in main.cjs. */
const assert = require("node:assert/strict");
const { settle } = require("../../browser.cjs");
const { createLessonContext, tapButton, tapLocator, dismissBriefIfOpen, checkInstructionBox, testHint, testTheoryDialogFromHelp, dragSliderTo } = require("../common.cjs");
const { press, pick, number, then } = require("../gerak.cjs");

const LESSON_ID = "jarak";

/**
 * How many pairs of padding and gap always pass, wherever a thumb lands: the whole circle a thumb can hit lies on the
 * button, the other button stays out of its reach, and every price stays on the phone. Counted at 4063a02, before the
 * board. Fewer would make the question harder than it was.
 */
const FAIR = [[1395, 700, "normal", 190], [1280, 600, "normal", 670], [942, 472, "big", 24], [360, 740, "big", 61], [375, 553, "normal", 44]];
async function countFair(browser, url, prereqIds) {
  for (const [width, height, size, least] of FAIR) {
    const { context, page } = await createLessonContext(browser, url, { width, height, prereqIds });
    try {
      await page.goto(url);
      await page.evaluate(({ size, lesson }) => {
        localStorage.setItem("rpn.learn.settings.v1", JSON.stringify({ texture: "full", motion: "off", size }));
        localStorage.setItem("rpn.learn.place.v1", JSON.stringify([{ lesson, at: 4, changed: new Date().toISOString() }]));
        location.hash = `#/${lesson}`;
      }, { size, lesson: LESSON_ID });
      await page.reload();
      await page.locator(".phone").waitFor();
      await dismissBriefIfOpen(page);
      await page.evaluate(() => document.fonts.ready);
      await tapButton(page, "Jeda");
      await settle(page);
      const seen = await page.evaluate(({ aim, touch }) => {
        const phone = document.querySelector(".phone"), rows = [...phone.querySelectorAll("li")], group = phone.querySelector("ul + div"), [yes, no] = group.children, still = document.createElement("style");
        still.textContent = "* { transition:none !important; }";
        document.head.append(still);
        const passes = (padding, gap) => {
          group.style.gap = `${gap}px`;
          for (const one of [yes, no]) one.style.padding = `${padding}px ${padding * 2}px`;
          const roof = phone.getBoundingClientRect().top - 2, own = yes.getBoundingClientRect(), other = no.getBoundingClientRect(), x = own.left + own.width / 2, y = own.top + own.height / 2;
          const near = x + aim > other.left - touch && x - aim < other.right + touch && y + aim > other.top - touch && y - aim < other.bottom + touch;
          return own.width >= 2 * aim && own.height >= 2 * aim && !near && rows.every((one) => one.getBoundingClientRect().top >= roof);
        };
        let count = 0;
        for (let padding = 0; padding <= 60; padding++) for (let gap = 0; gap <= 60; gap += 2) if (passes(padding, gap)) count++;
        const middle = passes(12, 10), around = phone.closest(".paper").getBoundingClientRect(), own = phone.getBoundingClientRect();
        return { count, middle, whole: own.top >= around.top - 1 && own.bottom <= around.bottom + 1 };
      }, { aim: 21, touch: 8 });
      const where = `Jempol kucing ${width}x${height} ${size}`;
      assert.ok(seen.count >= least, `${where}: only ${seen.count} pairs of padding and gap always pass, there were ${least}`);
      assert.ok(seen.middle, `${where}: padding 12 with gap 10 does not always pass`);
      assert.ok(seen.whole, `${where}: a part of the phone is cut off`);
    } finally { await context.close(); }
  }
}

/** Thumbs that always land well solve nothing while nobody has changed a number. One change is enough, and then eight in a row do. */
async function noFreePass(browser, url, prereqIds) {
  const { context, page } = await createLessonContext(browser, url, { width: 360, height: 740, prereqIds });
  try {
    await page.addInitScript(() => { Math.random = () => 0.0001; });
    await page.clock.install();
    await page.goto(url);
    await page.evaluate((lesson) => {
      localStorage.setItem("rpn.learn.place.v1", JSON.stringify([{ lesson, at: 4, changed: new Date().toISOString() }]));
      location.hash = `#/${lesson}`;
    }, LESSON_ID);
    await page.reload();
    await page.locator(".phone").waitFor();
    await dismissBriefIfOpen(page);
    const next = page.getByRole("button", { name: "Lanjut", exact: true }), reply = page.locator(".say");
    // One customer every 820 ms, and after 26 of them the shop goes quiet.
    for (let i = 0; i < 30; i++) await page.clock.runFor(820);
    assert.match(await reply.textContent(), /^0\/8.*Tokonya sepi/, "Luck was counted before a number was changed");
    assert.ok(await next.isDisabled(), "The cats solved the question while nobody touched it");
    await page.getByRole("button", { name: "Tambah gap barisan" }).tap();
    for (let i = 0; i < 12; i++) await page.clock.runFor(820);
    assert.ok(await next.isEnabled(), "Eight in a row after a change do not solve the question");
  } finally { await context.close(); }
}

/** The page has to show what is being asked: the list stands against its edges until margin is the answer. */
async function spaceTogether(page) {
  await tapButton(page, "margin");
  await testTheoryDialogFromHelp(page);
  const edges = () => page.evaluate(() => {
    const inside = document.querySelector(".case > * > div").getBoundingClientRect(), around = document.querySelector(".case > *").getBoundingClientRect();
    return [inside.left - around.left, inside.top - around.top, around.right - inside.right].map(Math.round);
  });
  for (const answer of ["padding", "gap", "margin", "padding"]) {
    if (answer !== "padding") await settle(page);
    if (answer === "margin") assert.deepEqual(await edges(), [0, 0, 0], "The list has room around it before margin was chosen");
    await tapButton(page, answer);
    if (answer === "margin") { await settle(page); assert.deepEqual(await edges(), [16, 16, 16], "margin gives the list no room"); }
  }
  await checkInstructionBox(page, "jarak-3-kerjain-bareng", true);
  await tapButton(page, "Mulai quiz");
}

/** Pulled by hand, as a thumb would, and then the numbers it ends on. */
async function pullApart(page) {
  await testHint(page, "Colek dikit");
  const padding = await dragSliderTo(page, page.getByRole("slider", { name: "Jarak di dalam kartu, padding" }), 16);
  const gap = await dragSliderTo(page, page.getByRole("slider", { name: "Jarak antar kartu, gap" }), 12);
  assert.ok(padding >= 12 && padding <= 36 && gap >= 8 && gap <= 36, `Unexpected PullApart values: pad=${padding}, gap=${gap}`);
  await checkInstructionBox(page, "jarak-4-tarik-jarak", true);
  await tapButton(page, "Lanjut");
}

/** Where the thumbs land is chance. Half land well by luck, so eight in a row only count once a number was changed. */
async function catQueue(page) {
  await tapButton(page, "Tambah margin barisan");
  assert.equal(await page.locator('input[aria-label="margin barisan"]').inputValue(), "4", "One tap on + adds one step");
  await testTheoryDialogFromHelp(page);
  await tapButton(page, "Kurangi margin barisan");
  await tapButton(page, "Jeda");
  await tapButton(page, "Buka lagi");
  // A size a thumb always hits, and that also fits the phone on the smallest screen.
  await page.locator('input[aria-label="padding tombol"]').fill("12");
  await page.locator('input[aria-label="gap barisan"]').fill("10");
  await page.waitForFunction(() => { const next = [...document.querySelectorAll("button")].find((one) => one.textContent?.trim() === "Lanjut"); return next && !next.disabled; }, null, { timeout: 25000 });
  // There is more to try after this, so the task keeps its box and gets no tick.
  await checkInstructionBox(page, "jarak-5-antrean-kucing", false);
  await tapLocator(page.getByRole("button", { name: "Lanjut", exact: true }), page, "jarak-s5-next");
}

module.exports = {
  resume: 3,
  also: [countFair, noFreePass],
  parts: [
    { id: "dalam-luar", wrong: pick(".options button", "Di luar kartu"), right: pick(".options button", "Di dalam kartu") },
    { id: "teori", cards: 4 },
    { id: "kerjain-bareng", play: spaceTogether, board: [["salah", press("margin")], ["benar", press("padding", "gap", "margin", "padding")]] },
    { id: "tarik-jarak", play: pullApart, board: [["dicolek", press("Colek dikit", "Colek lagi")], ["kelebaran", then(number("gap", 56), number("padding", 56))], ["benar", then(number("gap", 12), number("padding", 16))]] },
    { id: "antrean-kucing", play: catQueue, board: [["margin", then(press("Jeda"), number("margin barisan", 24))], ["lega", then(number("margin barisan", 0), number("padding tombol", 12), number("gap barisan", 10))]] },
    { id: "ingat-lagi", recall: { "isi dan tepi kotaknya": "padding", "di antara kotak": "gap", "mendorong kotak menjauh": "margin", "mengatur tampilan": "css" } },
  ],
};
