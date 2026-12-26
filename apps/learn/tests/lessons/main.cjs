/**
 * Plays a web lesson from its answer key (kunci/<lesson>.cjs) the way a learner would, on a phone.
 * A key lists the parts in order. A part is one of:
 *   { cards: 4 }                                  the theory, with that many cards
 *   { recall: { "words of the question": "answer" } }   the questions at the end
 *   { typed: { file, right, almost }, hint, next, board }   a file to type in: the right text, and one that is nearly
 *       right. Kumpulkan stays disabled until every goal is met, so a wrong answer cannot be handed in, and that is tried.
 *   { wrong, right, hint, theory, next, board }   an exercise:
 *       wrong   a move that must not solve it, or false with `why` when the exercise has no wrong answer to give
 *       right   a move that solves it
 *       hint    the hint button has to give a hint
 *       theory  the wrong answer has to offer the theory
 *       next    the button that goes on, "Lanjut" unless said
 *       board   the states the board test looks at, when a wrong and a right answer do not show them all
 *   { play, board }                               an exercise with checks of its own: a function that plays the whole part
 *       Such a part holds its answer twice, in `play` and in `board`. Change both together.
 * `resume` is the part before which leaving and coming back is tried. `also` are checks beside the play-through.
 * Moves are made in gerak.cjs.
 *   node tests/lessons/main.cjs --url http://127.0.0.1:4710 --only alamat,jarak
 */
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { parseCli, readRegistry, launchChromium, createLessonContext, getJournal, openLesson, tapButton, checkNoHorizontalOverflow, checkInstructionBox, testHint, testTheoryDialogFromHelp, playTheory, testMidExitAndResume, testLookBack, playRecall, verifyCompletionAndReload } = require("./common.cjs");

const { press, write, then } = require("./gerak.cjs");

const keyOf = (id) => require(`./kunci/${id}.cjs`);
const hasKey = (id) => fs.existsSync(path.join(__dirname, "kunci", `${id}.cjs`));

const FIELDS = ["id", "cards", "recall", "typed", "wrong", "why", "right", "hint", "theory", "next", "board", "play"];
/** What is wrong with a key, in words that name the lesson and the part. Nothing wrong gives an empty list. */
function faults(id, key, parts) {
  const bad = [], say = (at, what) => bad.push(`${id} part ${at + 1}${key.parts[at]?.id ? ` (${key.parts[at].id})` : ""}: ${what}`);
  for (const name of Object.keys(key)) if (!["parts", "resume", "also"].includes(name)) bad.push(`${id}: the key has a field "${name}" that is not known`);
  if (key.parts.length !== parts) bad.push(`${id}: the key has ${key.parts.length} parts, the lesson has ${parts}`);
  // Leaving in the middle and coming back is tried once per lesson, before the part named here.
  if (key.parts.length > 1 ? !(Number.isInteger(key.resume) && key.resume >= 1 && key.resume < key.parts.length) : key.resume !== undefined) bad.push(`${id}: resume has to be a part from 1 to ${key.parts.length - 1}, counted from 0${key.parts.length > 1 ? "" : ", and a lesson of one part has none"}`);
  key.parts.forEach((part, at) => {
    // A name that is not known would be left out without a word, such as hnt for hint.
    for (const name of Object.keys(part)) if (!FIELDS.includes(name)) say(at, `has a field "${name}" that is not known`);
    if (!part.id) say(at, "has no id");
    const kinds = ["cards", "recall", "typed", "play", "right"].filter((one) => part[one] !== undefined);
    if (!kinds.length) return say(at, "has no right answer (right), and is no theory (cards), recall, typed file or part with steps of its own (play)");
    if (part.cards !== undefined || part.recall !== undefined) return;
    if (part.typed) { const { file, right, almost } = part.typed; if (![file, right, almost].every((one) => typeof one === "string" && one) || right === almost) say(at, "typed needs a file, the right text and another text that is nearly right"); return; }
    if (part.play) { if (!part.board && !part.right) say(at, "has steps of its own (play), so the board test needs its way through it: add board"); return; }
    if (typeof part.right !== "function") say(at, "right has to be a move");
    if (part.wrong === undefined) say(at, "has no wrong answer (wrong). If there is none to give, write wrong: false and why");
    else if (part.wrong === false && !part.why) say(at, "wrong: false needs a why");
    else if (part.wrong !== false && typeof part.wrong !== "function") say(at, "wrong has to be a move or false");
    if (part.theory && !part.wrong) say(at, "the theory is offered after a wrong answer, so theory needs wrong");
  });
  return bad;
}

/** The states the board test and the cascade check walk through in one part: a name and a move, one after the other. */
function walkOf(part) {
  if (part.cards) {
    // Every card of the theory, each with its last example.
    const last = (page) => page.locator(".try .choices button").last().click();
    return [["dicoba", last], ...Array.from({ length: part.cards - 1 }, (_, i) => [`kartu ${i + 2}`, async (page) => { await press("Kartu berikutnya")(page); await last(page); }])];
  }
  if (part.recall) {
    const check = async (page, text) => { await page.locator("#ingat").fill(text); await page.getByRole("button", { name: "Cek" }).click(); };
    return [["salah", (page) => check(page, "index.html")], ["selesai", async (page) => {
      await press("Lanjut")(page);
      // Gone at once after the last answer, so there is nothing to wait for.
      for (const label = page.locator(".ask-me label"); await label.count();) { const ask = await label.textContent(); await check(page, Object.entries(part.recall).find(([words]) => ask.includes(words))?.[1] ?? ""); }
    }]];
  }
  if (part.typed) return [...(part.board ?? []), ["selesai", then(write(part.typed.file, part.typed.right), press("Kumpulkan"))]];
  if (part.board) return [...part.board, ...(part.play || !part.right || part.board.some(([name]) => /^(benar|selesai)/.test(name)) ? [] : [["selesai", part.right]])];
  return [...(part.wrong ? [["salah", part.wrong]] : []), ["benar", part.right]];
}
/** The walk of every part of every lesson that has a key, by lesson and by the number of the part. */
const walks = () => Object.fromEntries(readRegistry().web.filter((one) => hasKey(one.id)).map((one) => [one.id, Object.fromEntries(keyOf(one.id).parts.map((part, at) => [at + 1, walkOf(part)]))]));

/** The page is judged a moment after the typing stops, so this waits for the verdict to arrive. */
async function handIn(page, want, label) {
  await page.waitForFunction((want) => { const button = [...document.querySelectorAll(".dock button")].find((one) => one.textContent.trim() === "Kumpulkan"); return button && button.disabled !== want; }, want, { timeout: 4000 })
    .catch(() => assert.fail(`${label}: Kumpulkan should be ${want ? "enabled" : "disabled"}`));
}
const offered = (page, name) => page.getByRole("button", { name, exact: true }).isVisible();

async function playPart(page, id, part, number) {
  const label = `${id}-${number}-${part.id}`;
  // The part before may still be on the page for a moment after its last button.
  await page.locator(`header.bar ol[aria-label^="Bagian ${number} dari"]`).waitFor();
  if (part.cards) return playTheory(page, part.cards, part.next ? { nextLabel: part.next } : {});
  if (part.recall) return playRecall(page, id, Object.entries(part.recall).map(([askFragment, answer]) => ({ askFragment, answer })));
  if (part.play) return part.play(page);
  // Help that the key does not name would never be tried, and nobody would notice.
  if (!part.hint) assert.ok(!(await offered(page, "Colek dikit")), "The lesson offers a hint here that the key does not try: add hint: true");
  if (part.typed) {
    const { file, right, almost } = part.typed;
    if (part.hint) await testHint(page);
    await write(file, right)(page);
    await handIn(page, true, "the right text");
    await write(file, almost)(page);
    await handIn(page, false, "a text that is nearly right");
    await write(file, right)(page);
    await handIn(page, true, "the right text again");
    await press("Kumpulkan")(page);
  } else {
    if (part.wrong) {
      await part.wrong(page);
      await page.locator('.say[data-tone="wrong"]').waitFor();
      await checkNoHorizontalOverflow(page, `${label}, wrong`);
      assert.equal(await page.locator(".todo[data-done]").count(), 0, "The wrong answer solved the part");
      assert.ok(!(await getJournal(page)).some((one) => one.lesson === id && one.scene === part.id && one.kind === "solved"), "The wrong answer was written down as solved");
      if (part.theory) await testTheoryDialogFromHelp(page);
      else assert.ok(!(await offered(page, "Lihat teorinya")), "The lesson offers the theory after this wrong answer and the key does not try it: add theory: true");
    }
    if (part.hint) await testHint(page);
    await part.right(page);
  }
  await checkNoHorizontalOverflow(page, `${label}, right`);
  await checkInstructionBox(page, label, true);
  await tapButton(page, part.next ?? "Lanjut");
}

async function play(browser, opts, id) {
  const meta = readRegistry().web.find((one) => one.id === id), key = keyOf(id);
  assert.ok(meta, `Missing ${id} in registry`);
  assert.deepEqual(faults(id, key, meta.sceneCount), []);
  const { context, page, errors } = await createLessonContext(browser, opts.url, { width: opts.width, height: opts.height, prereqIds: meta.needs });
  // A learner on a phone taps, and some faults only show under a finger.
  page.touch = true;
  try {
    for (const check of key.also ?? []) await check(browser, opts.url, meta.needs);
    await openLesson(page, opts.url, id);
    for (const [at, part] of key.parts.entries()) {
      const before = (await getJournal(page)).length, elsewhere = (scene) => key.parts.some((one) => one !== part && one.id === scene);
      try {
        if (at && at === key.resume) await testMidExitAndResume(page, opts.url, id, at, meta.sceneCount);
        await playPart(page, id, part, at + 1);
        if (at < key.parts.length - 1) await testLookBack(page, at);
      } catch (error) {
        // The lesson writes down where a guess, a hint or a solution happened. The name of another part there means the parts were moved.
        const here = (await getJournal(page).catch(() => [])).slice(before).filter((one) => one.lesson === id).map((one) => one.scene).find(elsewhere);
        error.message = `${id} part ${at + 1} (${part.id}): ${here ? `the lesson is at "${here}" here, so the key and the lesson are in another order. ` : ""}${error.message}`;
        throw error;
      }
      // A part that is solved writes its own name down. Without that, the lesson and the key do not speak of the same part.
      const seen = (await getJournal(page)).slice(before).filter((one) => one.lesson === id && one.kind === "solved").map((one) => one.scene), other = seen.find(elsewhere);
      assert.ok(part.cards || seen.includes(part.id), `${id} part ${at + 1} (${part.id}): ${other ? `the lesson calls this part "${other}", so the key and the lesson are in another order` : `the lesson did not write this part down as solved${seen.length ? `, only ${[...new Set(seen)].join(", ")}` : ""}`}`);
    }
    await verifyCompletionAndReload(page, opts.url, id);
    assert.deepEqual(errors, [], `Runtime errors in ${id}: ${errors.join("; ")}`);
    return { lesson: id, totalScenes: meta.sceneCount, scenes: key.parts.map((part, at) => ({ scene: at + 1, id: part.id, status: "pass" })), status: "pass" };
  } finally { await context.close(); }
}

module.exports = { play, faults, walkOf, walks, keyOf, hasKey };
if (require.main === module) (async () => {
  const argv = process.argv.slice(2), opts = parseCli(argv), only = argv.includes("--only") ? argv[argv.indexOf("--only") + 1].split(",") : readRegistry().web.map((one) => one.id).filter(hasKey);
  const browser = await launchChromium(), started = Date.now();
  try { for (const result of await Promise.all(only.map((id) => play(browser, opts, id)))) console.log(`PASS ${result.lesson}: ${result.totalScenes}/${result.totalScenes} parts`); } finally { await browser.close(); }
  console.log(`DONE ${only.length} lessons in ${Date.now() - started}ms`);
})().catch((error) => { console.error("FAIL", error.message); process.exitCode = 1; });
