#!/usr/bin/env node
/**
 * Plays the end-of-part exams through the UI like a learner at mobile and desktop sizes.
 * Blocks /api and external origins. Progress to unlock the exam is seeded only in the
 * test browser's localStorage; every exam result comes from playing through the screen.
 *
 * Usage:
 *   UJIAN_PORT=4771 node apps/learn/tests/ujian.cjs
 *   node apps/learn/tests/ujian.cjs --url http://127.0.0.1:4771 [--json]
 *   node apps/learn/tests/ujian.cjs --selftest --url http://127.0.0.1:4771
 */
const assert = require("node:assert/strict");
const { execFileSync, spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { safeUrl, loadPlaywright, chromiumPath } = require("./browser.cjs");

const LEARN_DIR = path.resolve(__dirname, "..");
const REPO_DIR = path.resolve(LEARN_DIR, "../..");
const JOURNAL_KEY = "rpn.learn.journal.v1";
const PLACE_KEY = "rpn.learn.place.v1";
const INTENTIONAL_404 = [/\/moci\.png$/, /\/foto\/moci\.jpg$/, /\/favicon\.ico$/];
const ALLOWED_DOT_STATES = new Set(["done", "now", "next"]);
/** On a wide screen the size buttons share a row with the title, and on a short one the task sits close under them. */
const VIEWS = [
  { name: "hp", width: 360, height: 740, touch: true },
  { name: "laptop", width: 1395, height: 700, touch: false },
  { name: "laptop-pendek", width: 942, height: 472, touch: false },
];
const LEAK_VERDICT_RE = /\b(lulus ujian|belum lulus|jawaban benar|jawaban salah|benar!|salah!|betul!)\b/i;

const LEAK_ATTRIBUTE_RE = /\b(benar|betul|salah|lulus|right|wrong|correct|ok)\b|\bskor\b|\bnilai\b/i;

function parseCli(argv = process.argv.slice(2)) {
  const defaultPort = process.env.UJIAN_PORT || "4771";
  const out = {
    url: `http://127.0.0.1:${defaultPort}`,
    selftest: false,
    json: false,
    motion: "on",
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--url" && argv[i + 1]) out.url = argv[++i];
    else if (arg === "--port" && argv[i + 1]) out.url = `http://127.0.0.1:${argv[++i]}`;
    else if (arg === "--motion" && (argv[i + 1] === "on" || argv[i + 1] === "off")) out.motion = argv[++i];
    else if (arg === "--selftest") out.selftest = true;
    else if (arg === "--json") out.json = true;
  }
  out.url = safeUrl(out.url).replace(/\/$/, "");
  return out;
}

/** Reads the authoritative exam definitions and case bank from kasus-ujian.ts via bun. */
function loadExamBank() {
  const code = `
    const none = () => {};
    Object.assign(globalThis, { location: { origin: "http://tes" }, addEventListener: none, document: { addEventListener: none, visibilityState: "hidden", documentElement: { dataset: {} } } });
    const [{ ASKED, FORGIVEN, exams, cases, examId }, { lessons }] = await Promise.all([
      import("./apps/learn/src/lessons/kasus-ujian.ts"),
      import("./apps/learn/src/lessons/index.ts"),
    ]);
    const names = Object.fromEntries(lessons.map((l) => [l.id, l.name]));
    console.log(JSON.stringify({
      ASKED,
      FORGIVEN,
      exams,
      examIds: Object.fromEntries(Object.keys(exams).map((k) => [k, examId(k)])),
      names,
      cases: cases.map(({ id, skill, address, file, fixed, symptom, truth, given, sizes }) => ({
        id, skill, address, file, fixed, symptom, truth, given: given ?? null, sizes: !!sizes,
      })),
    }));
  `;
  const raw = execFileSync("bun", ["-e", code], { cwd: REPO_DIR, encoding: "utf8" });
  const bank = JSON.parse(raw);
  bank.bySymptom = new Map(bank.cases.map((one) => [one.symptom, one]));
  return bank;
}

function ensureWritableXdg() {
  const xdgBase = path.join(os.tmpdir(), "rpn-q03-ujian-xdg");
  for (const [envName, sub] of [["XDG_CONFIG_HOME", "config"], ["XDG_CACHE_HOME", "cache"]]) {
    const dir = process.env[envName] || path.join(os.homedir(), sub === "config" ? ".config" : ".cache");
    try {
      fs.accessSync(dir, fs.constants.W_OK);
    } catch {
      const fb = path.join(xdgBase, sub);
      fs.mkdirSync(fb, { recursive: true });
      process.env[envName] = fb;
    }
  }
}

async function launchChromium() {
  ensureWritableXdg();
  const { chromium } = loadPlaywright();
  return chromium.launch({
    executablePath: chromiumPath(),
    args: ["--disable-gpu", "--num-raster-threads=1"],
  });
}

function makePassedEntries(lessonIds) {
  const now = Date.now();
  return lessonIds.map((lesson, i) => ({
    id: `seed-${lesson}-${i}`,
    v: 1,
    at: new Date(now - (lessonIds.length - i + 1) * 60_000).toISOString(),
    lesson,
    scene: "akhir",
    kind: "passed",
  }));
}

async function createExamContext(browser, origin, { width, height, hasTouch, isMobile, prereqIds = [], motion = "on" }) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch,
    isMobile,
    serviceWorkers: "block",
  });
  const errors = [];
  const apiBlocked = [];
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);

  await page.route("**/*", (route) => {
    const reqUrl = route.request().url();
    let parsed;
    try {
      parsed = new URL(reqUrl);
    } catch {
      return route.abort();
    }
    if (["data:", "blob:", "about:"].includes(parsed.protocol)) return route.continue();
    if (parsed.origin !== origin) {
      errors.push(`External request blocked: ${reqUrl}`);
      return route.abort();
    }
    if (parsed.pathname === "/api" || parsed.pathname.startsWith("/api/")) {
      apiBlocked.push(parsed.pathname);
      return route.abort();
    }
    return route.continue();
  });

  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (/Failed to load resource.*status of 404/i.test(text)) return;
    if (/WebSocket connection to 'ws:\/\/127\.0\.0\.1:\d+\/\?token=/i.test(text)) return;
    if (/net::ERR_FAILED/i.test(text) && apiBlocked.length > 0) return;
    errors.push(`console.error: ${text}`);
  });
  page.on("response", (res) => {
    if (res.status() < 400) return;
    const reqUrl = res.url();
    if (res.status() === 404 && INTENTIONAL_404.some((re) => re.test(new URL(reqUrl).pathname))) return;
    errors.push(`HTTP ${res.status()}: ${reqUrl}`);
  });

  await page.addInitScript(({ journalKey, entries, motion }) => {
    localStorage.setItem("rpn.learn.settings.v1", JSON.stringify({ motion, size: "normal", texture: "full" }));
    if (entries.length && !localStorage.getItem(journalKey)) {
      localStorage.setItem(journalKey, JSON.stringify(entries));
    }
  }, { journalKey: JOURNAL_KEY, entries: makePassedEntries(prereqIds), motion });

  return { context, page, errors, apiBlocked };
}

const press = async (locator, hasTouch) => {
  await locator.waitFor({ state: "visible" });
  if (hasTouch) await locator.tap();
  else await locator.click();
};

const readJournal = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]"), JOURNAL_KEY);
const readPlace = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "[]"), PLACE_KEY);
const examEntries = (entries, examId) => entries.filter((entry) => entry.lesson === examId);

async function checkNoOverflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(overflow <= 0.5, `${label}: horizontal overflow ${overflow}px`);
}

async function openDoor(page, origin, examId, partName) {
  await page.goto(`${origin}/#/${examId}`);
  await page.getByRole("heading", { name: `Ujian ${partName}`, exact: true }).waitFor({ state: "visible" });
  await page.getByRole("button", { name: "Mulai ujian", exact: true }).waitFor({ state: "visible" });
  await page.evaluate(() => document.fonts.ready);
  await checkNoOverflow(page, `door:${examId}`);
}

async function readCurrentCase(page, bank, expectedAt) {
  const askLocator = page.locator(".instruction .task");
  await askLocator.waitFor({ state: "visible" });
  const expectedPrefix = `Kasus ${expectedAt + 1} dari ${bank.ASKED}.`;
  await page.waitForFunction(
    (prefix) => {
      const el = document.querySelector(".instruction .task");
      return el && el.textContent && el.textContent.trim().startsWith(prefix);
    },
    expectedPrefix,
    { timeout: 10_000 },
  );
  const todoText = (await page.locator(".instruction p").first().textContent()).trim();
  const match = todoText.match(/^"(.+)" Benerin kodenya\.$/);
  assert.ok(match, `Could not extract symptom from "${todoText}"`);
  const found = bank.bySymptom.get(match[1]);
  assert.ok(found, `Unknown exam symptom: "${match[1]}"`);
  return found;
}

async function assertNoLeak(page, bank, { examId, currentCase, partCases, baselineJournal, at, label }) {
  const currentJournal = await readJournal(page);
  assert.deepEqual(
    currentJournal,
    baselineJournal,
    `${label} [case ${at + 1}]: journal changed before exam finished`,
  );

  const currentPlace = await readPlace(page);
  assert.ok(
    !currentPlace.some((entry) => entry.lesson === examId),
    `${label} [case ${at + 1}]: place stored mid-exam for ${examId}`,
  );

  const snapshot = await page.evaluate(() => {
    const say = document.querySelector(".dock .say");
    const dots = [...document.querySelectorAll("header.bar ol li")].map((li) => li.getAttribute("data-state"));
    const hints = document.querySelectorAll(".hint").length;
    const wrongs = document.querySelectorAll(".wrongs").length;
    const buttons = [...document.querySelectorAll("button")].map((b) => (b.textContent || "").trim());
    const instruction = document.querySelector(".instruction")?.textContent || "";
    const bodyText = document.body.innerText || "";
    const header = document.querySelector("header.bar");
    // Everything outside the page under repair, where a score could hide without being visible.
    const attributes = [...document.querySelectorAll("body, body *")].filter((one) => !one.closest(".toy")).flatMap((one) => [...one.attributes].filter(({ name }) => /^(aria-|data-|title$|alt$)/.test(name)).map(({ name, value }) => `${name}=${value}`));
    return {
      headerText: [...header.children].filter((one) => !["OL", "DIALOG"].includes(one.tagName)).map((one) => one.textContent.trim()).filter(Boolean).join("|"),
      listText: header.querySelector("ol").textContent.trim(),
      listLabel: header.querySelector("ol").getAttribute("aria-label"),
      dotAttributes: [...new Set([...header.querySelectorAll("ol li")].flatMap((one) => one.getAttributeNames()))],
      attributes: [document.title, ...attributes],
      sayText: (say?.textContent || "").trim(),
      sayTone: say?.getAttribute("data-tone") || null,
      dots,
      hints,
      wrongs,
      buttons,
      instruction,
      bodyText,
    };
  });

  const expectedSay = currentCase.given ?? (currentCase.sizes ? "Harus enak di HP dan di laptop." : "Hasilnya baru ketahuan di akhir.");
  assert.equal(snapshot.sayText, expectedSay, `${label} [case ${at + 1}]: leaked/unexpected .say text "${snapshot.sayText}"`);
  assert.equal(snapshot.sayTone, null, `${label} [case ${at + 1}]: leaked data-tone="${snapshot.sayTone}" on .dock .say`);
  assert.equal(snapshot.hints, 0, `${label} [case ${at + 1}]: hint leaked during exam`);
  assert.equal(snapshot.wrongs, 0, `${label} [case ${at + 1}]: .wrongs leaked during exam`);

  for (const forbidden of ["Colek dikit", "Colek lagi", "Lihat teorinya", "Teori", "Cara main"]) {
    assert.ok(!snapshot.buttons.includes(forbidden), `${label} [case ${at + 1}]: forbidden help button "${forbidden}" visible`);
  }

  assert.equal(snapshot.dots.length, bank.ASKED, `${label} [case ${at + 1}]: expected ${bank.ASKED} progress dots`);
  for (const [i, state] of snapshot.dots.entries()) {
    assert.ok(ALLOWED_DOT_STATES.has(state), `${label} [case ${at + 1}]: dot ${i} leaked data-state="${state}"`);
    const expectedState = i < at ? "done" : i === at ? "now" : "next";
    assert.equal(state, expectedState, `${label} [case ${at + 1}]: dot ${i} expected "${expectedState}", got "${state}"`);
  }

  assert.equal(snapshot.headerText, "Keluar|UJIAN", `${label} [case ${at + 1}]: header leaked "${snapshot.headerText}"`);
  assert.equal(snapshot.listText, "", `${label} [case ${at + 1}]: progress leaked text "${snapshot.listText}"`);
  assert.equal(snapshot.listLabel, `Kasus ${at + 1} dari ${bank.ASKED}`, `${label} [case ${at + 1}]: progress label leaked "${snapshot.listLabel}"`);
  assert.deepEqual(snapshot.dotAttributes, ["data-state"], `${label} [case ${at + 1}]: progress dots leaked ${snapshot.dotAttributes}`);
  const leaky = snapshot.attributes.filter((one) => LEAK_ATTRIBUTE_RE.test(one));
  assert.deepEqual(leaky, [], `${label} [case ${at + 1}]: verdict leaked in an attribute`);

  const sanitizedBody = snapshot.bodyText.replace(snapshot.instruction, "").replace(snapshot.sayText, "");
  assert.ok(!LEAK_VERDICT_RE.test(sanitizedBody), `${label} [case ${at + 1}]: verdict word leaked in DOM`);

  for (const one of partCases) {
    assert.ok(!snapshot.bodyText.includes(one.truth), `${label} [case ${at + 1}]: truth leaked for ${one.id}`);
  }
}

async function applyFix(page, one) {
  const editor = page.locator(`textarea[aria-label="${one.file}"]`);
  await editor.waitFor({ state: "visible" });
  await editor.fill(one.fixed);
  await page.waitForFunction(
    ({ file, expected }) => {
      const iframe = document.querySelector("iframe[title='Hasil kodenya']");
      const doc = iframe?.contentDocument;
      if (!doc) return false;
      if (file === "gaya.css") {
        const style = doc.querySelectorAll("style")[1];
        return !!style && style.textContent === expected;
      }
      const img = doc.querySelector("img");
      if (expected.includes("foto/moci.png") && (!img || img.getAttribute("src") !== "foto/moci.png")) return false;
      return doc.body.innerHTML.trim().length > 0;
    },
    { file: one.file, expected: one.fixed },
    { timeout: 10_000 },
  );
  // Let preview settle (including image decode for alamat cases).
  await page.waitForTimeout(80);
}

async function checkSizeToggleIfNeeded(page, one, hasTouch, label) {
  if (!one.sizes) return;
  const hp = page.getByRole("button", { name: "HP", exact: true });
  const laptop = page.getByRole("button", { name: "Laptop", exact: true });
  assert.equal(await hp.getAttribute("aria-pressed"), "true", `${label}: HP should start pressed for ${one.id}`);
  await press(laptop, hasTouch);
  assert.equal(await laptop.getAttribute("aria-pressed"), "true", `${label}: Laptop should become pressed for ${one.id}`);
  await press(hp, hasTouch);
  assert.equal(await hp.getAttribute("aria-pressed"), "true", `${label}: HP should toggle back for ${one.id}`);
}

/**
 * Plays a full 6-case round.
 * solveIndices: Set of 0-based case indices (0..5) to repair; others are left broken.
 */
async function playRound(page, bank, { examId, part, solveIndices, hasTouch, label, checkToggle = false }) {
  const partCases = bank.cases.filter((one) => bank.exams[part].skills.includes(one.skill));
  const baselineJournal = await readJournal(page);
  const drawn = [];
  const missed = [];

  for (let at = 0; at < bank.ASKED; at++) {
    const one = await readCurrentCase(page, bank, at);
    drawn.push(one);
    await checkNoOverflow(page, `${label}:case-${at + 1}`);
    await assertNoLeak(page, bank, { examId, currentCase: one, partCases, baselineJournal, at, label });
    if (checkToggle) await checkSizeToggleIfNeeded(page, one, hasTouch, `${label}:case-${at + 1}`);

    if (solveIndices.has(at)) {
      await applyFix(page, one);
      // Confirm editing didn't trigger any mid-exam leak either.
      await assertNoLeak(page, bank, { examId, currentCase: one, partCases, baselineJournal, at, label: `${label}:edited` });
    } else {
      missed.push(one);
    }

    const submitLabel = at === bank.ASKED - 1 ? "Kumpulkan" : "Kunci jawaban";
    await press(page.getByRole("button", { name: submitLabel, exact: true }), hasTouch);
  }

  return { drawn, missed, baselineJournal };
}

async function verifyResultAndJournal(page, bank, { examId, part, expectedRight, missed, baselineJournal, previouslyPassed, hasTouch, label }) {
  const expectedPassed = expectedRight >= bank.ASKED - bank.FORGIVEN;
  const heading = expectedPassed ? "Lulus ujian" : "Belum lulus";
  await page.getByRole("heading", { name: heading, exact: true }).waitFor({ state: "visible" });
  await checkNoOverflow(page, `${label}:result`);

  const bodyText = await page.evaluate(() => document.body.innerText);
  const actualScore = bodyText.match(/\d+ dari \d+ betul\./)?.[0] ?? "(none)";
  const wrongSummary = (await page.locator("ul.wrongs li").allTextContents()).join(" | ");
  assert.ok(bodyText.includes(`${expectedRight} dari ${bank.ASKED} betul.`), `${label}: missing score text "${expectedRight} dari ${bank.ASKED} betul." (got ${actualScore}, wrongs=${wrongSummary})`);

  const wrongs = await page.locator("ul.wrongs li").evaluateAll((items) =>
    items.map((li) => [...li.querySelectorAll("p")].map((p) => (p.textContent || "").trim())),
  );
  assert.equal(wrongs.length, missed.length, `${label}: expected ${missed.length} wrong items, got ${wrongs.length}`);
  for (const one of missed) {
    assert.ok(
      wrongs.some(([sym, truth]) => sym === `"${one.symptom}"` && truth === one.truth),
      `${label}: missing wrong explanation for ${one.id}`,
    );
  }

  const expectedWeak = [...new Set(missed.map((one) => one.skill))];
  if (expectedPassed) {
    await page.getByRole("link", { name: "Lihat di skill tree", exact: true }).waitFor({ state: "visible" });
  } else {
    await page.getByRole("button", { name: "Coba lagi", exact: true }).waitFor({ state: "visible" });
    for (const skill of expectedWeak) {
      const link = page.getByRole("link", { name: `Ulangi ${bank.names[skill]}`, exact: true });
      await link.waitFor({ state: "visible" });
      assert.equal(await link.getAttribute("href"), `#/${skill}`, `${label}: wrong repeat link for ${skill}`);
    }
  }

  const afterJournal = await readJournal(page);
  const delta = afterJournal.slice(baselineJournal.length);
  const guesses = delta.filter((entry) => entry.kind === "guess");
  const records = delta.filter((entry) => entry.kind === "record");
  const passes = delta.filter((entry) => entry.kind === "passed");

  assert.equal(guesses.length, missed.length, `${label}: expected ${missed.length} guess entries, got ${guesses.length}`);
  assert.equal(records.length, 1, `${label}: expected 1 record entry, got ${records.length}`);
  assert.equal(records[0].value, expectedRight, `${label}: expected record value ${expectedRight}, got ${records[0].value}`);
  assert.equal(records[0].scene, "nilai", `${label}: expected record scene "nilai"`);
  assert.equal(passes.length, expectedPassed ? 1 : 0, `${label}: expected ${expectedPassed ? 1 : 0} passed entries, got ${passes.length}`);

  for (const entry of delta) {
    assert.equal(entry.lesson, examId, `${label}: unexpected lesson "${entry.lesson}" in exam delta`);
  }
  const missedSkills = missed.map((one) => one.skill).sort();
  assert.deepEqual(guesses.map((g) => g.scene).sort(), missedSkills, `${label}: guess scenes mismatch`);
  for (const guess of guesses) {
    assert.equal(guess.ok, false, `${label}: guess entry should have ok: false`);
  }
  const told = (list) => list.map(([scene, thought, truth]) => `${scene}: ${thought} -> ${truth}`).sort();
  assert.deepEqual(
    told(guesses.map((one) => [one.scene, one.thought, one.truth])),
    told(missed.map((one) => [one.skill, `"${one.symptom}" sudah kubetulkan`, one.truth])),
    `${label}: guess entries tell another story`,
  );
  if (passes.length) assert.equal(passes[0].scene, "akhir", `${label}: passed scene should be "akhir"`);

  // Verify previouslyPassed rule matches docs/skill-tree.md ("tetap utuh, ujian lagi cuma latihan").
  const allOwn = examEntries(afterJournal, examId);
  assert.equal(allOwn.some((e) => e.kind === "passed"), previouslyPassed || expectedPassed, `${label}: passed state violated`);
  return { expectedWeak, hasTouch };
}

async function verifyDoorAfterAttempt(page, origin, examId, partName, bank, { expectedRight, passedOverall, expectedWeak, isDesktop }) {
  await page.reload();
  await openDoor(page, origin, examId, partName);
  // .gate .detail is hidden below 700px by styles/shared/screens.css (only visible on desktop).
  if (isDesktop) await page.locator("#detail").waitFor({ state: "visible" });
  const doorText = await page.evaluate(() => (document.getElementById("detail")?.textContent || "").replace(/\s+/g, " ").trim());
  assert.ok(doorText.includes(`Terakhir ${expectedRight} dari ${bank.ASKED}`), `door:${examId}: missing "Terakhir ${expectedRight} dari ${bank.ASKED}" in "${doorText}"`);
  if (passedOverall) {
    assert.ok(doorText.includes("Sudah lulus. Ini cuma latihan."), `door:${examId}: missing passed practice copy in "${doorText}"`);
  } else {
    assert.ok(doorText.includes("Masih lemah:"), `door:${examId}: missing weak skills copy in "${doorText}"`);
    for (const skill of expectedWeak) {
      assert.ok(doorText.includes(bank.names[skill]), `door:${examId}: missing weak skill "${bank.names[skill]}" in "${doorText}"`);
    }
  }
}

async function scenarioMobileLifecycle(browser, origin, bank, motion) {
  const part = "isi-halaman", examId = bank.examIds[part], partName = bank.exams[part].name;
  const { context, page, errors } = await createExamContext(browser, origin, {
    width: 360,
    height: 740,
    hasTouch: true,
    isMobile: true,
    motion,
    prereqIds: ["penjawab", ...bank.exams[part].skills],
  });
  try {
    await openDoor(page, origin, examId, partName);
    const doorText = await page.evaluate(() => document.body.innerText);
    const detailText = await page.evaluate(() => document.getElementById("detail")?.textContent || "");
    assert.ok(detailText.includes("Belum pernah dicoba"), "hp-isi: door detail should say Belum pernah dicoba");
    assert.ok(doorText.includes("Lulus kalau salahnya paling banyak 1."), "hp-isi: missing passing rule");

    // 1. Leave halfway after answering 2 cases (1 right, 1 wrong) -> nothing recorded, resets to Door.
    const beforeExit = await readJournal(page);
    await press(page.getByRole("button", { name: "Mulai ujian", exact: true }), true);
    const partCases = bank.cases.filter((one) => bank.exams[part].skills.includes(one.skill));
    const case1 = await readCurrentCase(page, bank, 0);
    await assertNoLeak(page, bank, { examId, currentCase: case1, partCases, baselineJournal: beforeExit, at: 0, label: "hp-exit" });
    await applyFix(page, case1);
    await press(page.getByRole("button", { name: "Kunci jawaban", exact: true }), true);

    const case2 = await readCurrentCase(page, bank, 1);
    await assertNoLeak(page, bank, { examId, currentCase: case2, partCases, baselineJournal: beforeExit, at: 1, label: "hp-exit" });
    await press(page.getByRole("button", { name: "Kunci jawaban", exact: true }), true);

    const case3 = await readCurrentCase(page, bank, 2);
    await assertNoLeak(page, bank, { examId, currentCase: case3, partCases, baselineJournal: beforeExit, at: 2, label: "hp-exit" });
    await press(page.getByRole("link", { name: "Keluar", exact: true }), true);
    await page.waitForURL(/#\/skill$/);
    await page.locator(".map").waitFor({ state: "visible" });
    assert.deepEqual(await readJournal(page), beforeExit, "hp-exit: leaving midway wrote to journal");
    assert.ok(!(await readPlace(page)).some((p) => p.lesson === examId), "hp-exit: leaving midway saved place");

    await openDoor(page, origin, examId, partName);
    const reenterDetail = await page.evaluate(() => document.getElementById("detail")?.textContent || "");
    assert.ok(reenterDetail.includes("Belum pernah dicoba"), `hp-exit: should return to Door after exit, got "${reenterDetail}"`);

    // 2. Fail 4/6.
    await press(page.getByRole("button", { name: "Mulai ujian", exact: true }), true);
    const failRound = await playRound(page, bank, {
      examId, part, solveIndices: new Set([0, 1, 2, 3]), hasTouch: true, label: "hp-isi-fail-4of6",
    });
    const { expectedWeak } = await verifyResultAndJournal(page, bank, {
      examId, part, expectedRight: 4, missed: failRound.missed, baselineJournal: failRound.baselineJournal,
      previouslyPassed: false, hasTouch: true, label: "hp-isi-fail-4of6",
    });

    // 3. Retry immediately via "Coba lagi" (in-memory last[part] must avoid previous 6 cases).
    await press(page.getByRole("button", { name: "Coba lagi", exact: true }), true);
    const passRound = await playRound(page, bank, {
      examId, part, solveIndices: new Set([0, 1, 2, 3, 4]), hasTouch: true, label: "hp-isi-retry-5of6",
    });
    const prevIds = new Set(failRound.drawn.map((one) => one.id));
    const overlap = passRound.drawn.filter((one) => prevIds.has(one.id)).map((one) => one.id);
    assert.deepEqual(overlap, [], `hp-isi-retry: repeated cases from last attempt: ${overlap.join(", ")}`);

    await verifyResultAndJournal(page, bank, {
      examId, part, expectedRight: 5, missed: passRound.missed, baselineJournal: passRound.baselineJournal,
      previouslyPassed: false, hasTouch: true, label: "hp-isi-retry-5of6",
    });
    await verifyDoorAfterAttempt(page, origin, examId, partName, bank, {
      expectedRight: 5, passedOverall: true, expectedWeak: [], isDesktop: false,
    });

    // 4. Failing after passing keeps the part whole ("Sudah lulus. Ini cuma latihan.").
    await press(page.getByRole("button", { name: "Mulai ujian", exact: true }), true);
    const practiceRound = await playRound(page, bank, {
      examId, part, solveIndices: new Set([0, 1, 2, 3]), hasTouch: true, label: "hp-isi-practice-4of6",
    });
    await verifyResultAndJournal(page, bank, {
      examId, part, expectedRight: 4, missed: practiceRound.missed, baselineJournal: practiceRound.baselineJournal,
      previouslyPassed: true, hasTouch: true, label: "hp-isi-practice-4of6",
    });
    await verifyDoorAfterAttempt(page, origin, examId, partName, bank, {
      expectedRight: 4, passedOverall: true, expectedWeak: [], isDesktop: false,
    });

    assert.deepEqual(errors, [], `hp-isi errors: ${errors.join("; ")}`);
    return { name: "hp-isi-halaman-lifecycle", weakAfterFail: expectedWeak, retryOverlap: overlap.length };
  } finally {
    await context.close();
  }
}

async function scenarioDesktopPassAndFail(browser, origin, bank, motion) {
  const part = "isi-halaman", examId = bank.examIds[part], partName = bank.exams[part].name;

  // Desktop 5/6 pass
  const passCtx = await createExamContext(browser, origin, {
    width: 1395, height: 700, hasTouch: false, isMobile: false, motion,
    prereqIds: ["penjawab", ...bank.exams[part].skills],
  });
  try {
    await openDoor(passCtx.page, origin, examId, partName);
    await press(passCtx.page.getByRole("button", { name: "Mulai ujian", exact: true }), false);
    const round = await playRound(passCtx.page, bank, {
      examId, part, solveIndices: new Set([0, 1, 2, 4, 5]), hasTouch: false, label: "desktop-isi-pass-5of6",
    });
    await verifyResultAndJournal(passCtx.page, bank, {
      examId, part, expectedRight: 5, missed: round.missed, baselineJournal: round.baselineJournal,
      previouslyPassed: false, hasTouch: false, label: "desktop-isi-pass-5of6",
    });
    await verifyDoorAfterAttempt(passCtx.page, origin, examId, partName, bank, {
      expectedRight: 5, passedOverall: true, expectedWeak: [], isDesktop: true,
    });
    assert.deepEqual(passCtx.errors, [], `desktop-pass errors: ${passCtx.errors.join("; ")}`);
  } finally {
    await passCtx.context.close();
  }

  // Desktop 4/6 fail + reload Door verification
  const failCtx = await createExamContext(browser, origin, {
    width: 1395, height: 700, hasTouch: false, isMobile: false, motion,
    prereqIds: ["penjawab", ...bank.exams[part].skills],
  });
  try {
    await openDoor(failCtx.page, origin, examId, partName);
    await press(failCtx.page.getByRole("button", { name: "Mulai ujian", exact: true }), false);
    const round = await playRound(failCtx.page, bank, {
      examId, part, solveIndices: new Set([0, 2, 3, 5]), hasTouch: false, label: "desktop-isi-fail-4of6",
    });
    const { expectedWeak } = await verifyResultAndJournal(failCtx.page, bank, {
      examId, part, expectedRight: 4, missed: round.missed, baselineJournal: round.baselineJournal,
      previouslyPassed: false, hasTouch: false, label: "desktop-isi-fail-4of6",
    });
    await verifyDoorAfterAttempt(failCtx.page, origin, examId, partName, bank, {
      expectedRight: 4, passedOverall: false, expectedWeak, isDesktop: true,
    });
    assert.deepEqual(failCtx.errors, [], `desktop-fail errors: ${failCtx.errors.join("; ")}`);
  } finally {
    await failCtx.context.close();
  }

  return { name: "desktop-isi-halaman-pass-and-fail" };
}

async function scenarioTampilan(browser, origin, bank, motion, { name, width, height, touch }) {
  const part = "tampilan", examId = bank.examIds[part], partName = bank.exams[part].name;
  const prereqs = ["penjawab", ...bank.exams["isi-halaman"].skills, bank.examIds["isi-halaman"], ...bank.exams[part].skills];
  const { context, page, errors } = await createExamContext(browser, origin, {
    width, height, hasTouch: touch, isMobile: touch, motion, prereqIds: prereqs,
  });
  try {
    await openDoor(page, origin, examId, partName);
    await press(page.getByRole("button", { name: "Mulai ujian", exact: true }), touch);
    const failRound = await playRound(page, bank, {
      examId, part, solveIndices: new Set([0, 1, 2, 3]), hasTouch: touch, label: `${name}-tampilan-fail-4of6`, checkToggle: true,
    });
    await verifyResultAndJournal(page, bank, {
      examId, part, expectedRight: 4, missed: failRound.missed, baselineJournal: failRound.baselineJournal,
      previouslyPassed: false, hasTouch: touch, label: `${name}-tampilan-fail-4of6`,
    });

    // Retry tampilan: bank has 4 cases per skill and asks 3 each (2 unseen total). Both unseen cases must appear.
    const partCases = bank.cases.filter((one) => bank.exams[part].skills.includes(one.skill));
    const prevIds = new Set(failRound.drawn.map((one) => one.id));
    const unseenIds = partCases.filter((one) => !prevIds.has(one.id)).map((one) => one.id);

    await press(page.getByRole("button", { name: "Coba lagi", exact: true }), touch);
    const passRound = await playRound(page, bank, {
      examId, part, solveIndices: new Set([0, 1, 2, 3, 4]), hasTouch: touch, label: `${name}-tampilan-retry-5of6`,
    });
    const retryIds = new Set(passRound.drawn.map((one) => one.id));
    for (const id of unseenIds) {
      assert.ok(retryIds.has(id), `${name}-tampilan-retry: expected unseen case ${id} to be drawn`);
    }
    await verifyResultAndJournal(page, bank, {
      examId, part, expectedRight: 5, missed: passRound.missed, baselineJournal: passRound.baselineJournal,
      previouslyPassed: false, hasTouch: touch, label: `${name}-tampilan-retry-5of6`,
    });

    assert.deepEqual(errors, [], `${name}-tampilan errors: ${errors.join("; ")}`);
    return { name: `${name}-tampilan-lifecycle-motion-${motion}`, unseenIncluded: unseenIds.length };
  } finally {
    await context.close();
  }
}

/** On a slow computer React cleans up late, so whatever watches the page speaks once more after a case is gone. */
async function scenarioLateCleanup(browser, origin, bank, motion) {
  const part = "isi-halaman", examId = bank.examIds[part];
  const { context, page, errors } = await createExamContext(browser, origin, {
    width: 1395, height: 700, hasTouch: false, isMobile: false, motion, prereqIds: ["penjawab", ...bank.exams[part].skills],
  });
  try {
    await page.addInitScript(() => {
      // React's scheduler runs on a MessageChannel.
      const real = MessagePort.prototype.postMessage;
      MessagePort.prototype.postMessage = function (...message) { setTimeout(() => real.apply(this, message), 60); };
    });
    await openDoor(page, origin, examId, bank.exams[part].name);
    await press(page.getByRole("button", { name: "Mulai ujian", exact: true }), false);
    for (let at = 0; at < bank.ASKED; at++) {
      await readCurrentCase(page, bank, at);
      await page.waitForTimeout(120);
      await press(page.locator(".dock .go"), false);
    }
    await page.getByRole("heading", { name: "Belum lulus", exact: true }).waitFor({ state: "visible" });
    await page.waitForTimeout(150);
    assert.deepEqual(errors, [], `late clean-up errors: ${errors.join("; ")}`);
    return { name: "late-clean-up" };
  } finally {
    await context.close();
  }
}

async function runSuite(origin, motion) {
  const bank = loadExamBank();
  const browser = await launchChromium();
  const started = Date.now();
  try {
    const results = [];
    results.push(await scenarioMobileLifecycle(browser, origin, bank, motion));
    results.push(await scenarioDesktopPassAndFail(browser, origin, bank, motion));
    results.push(await scenarioLateCleanup(browser, origin, bank, motion));
    // Its pages are judged at two widths, which has to work without movement too.
    for (const view of VIEWS) for (const move of motion === "on" ? ["on", "off"] : ["off"]) results.push(await scenarioTampilan(browser, origin, bank, move, view));
    return { url: origin, motion, durationMs: Date.now() - started, scenarios: results };
  } finally {
    await browser.close();
  }
}

function startProxy(upstream, transform) {
  return new Promise((done) => {
    const server = http.createServer(async (req, res) => {
      try {
        const resp = await fetch(upstream + req.url, {
          headers: { accept: req.headers.accept ?? "*/*" },
        });
        const ct = resp.headers.get("content-type") ?? "";
        let buf = Buffer.from(await resp.arrayBuffer());
        if (transform) {
          const next = transform(req.url, ct, buf.toString("utf8"));
          if (typeof next === "string") buf = Buffer.from(next, "utf8");
        }
        const headers = { "content-type": ct };
        if (resp.headers.get("cache-control")) headers["cache-control"] = resp.headers.get("cache-control");
        res.writeHead(resp.status, headers);
        res.end(buf);
      } catch {
        res.writeHead(502).end();
      }
    }).listen(0, "127.0.0.1", () => done(server));
  });
}

function runChild(args) {
  return new Promise((done) => {
    const child = spawn(process.execPath, [__filename, ...args], { env: process.env });
    let text = "";
    child.stdout.on("data", (d) => (text += d));
    child.stderr.on("data", (d) => (text += d));
    child.on("close", (code) => done({ code, text }));
  });
}

async function runSelftest(origin) {
  const cases = [
    {
      name: "clean exam suite passes",
      expectPass: true,
      transform: null,
    },
    {
      name: "catches 5/6 treated as fail",
      expectPass: false,
      expectText: /heading.*Lulus ujian|missing score text|Timeout/i,
      transform: (reqUrl, _ct, body) =>
        reqUrl.includes("/src/lessons/kasus-ujian.ts")
          ? body.replace("right >= ASKED - FORGIVEN", "right >= ASKED")
          : null,
    },
    {
      name: "catches 4/6 treated as pass",
      expectPass: false,
      expectText: /heading.*Belum lulus|Timeout/i,
      transform: (reqUrl, _ct, body) =>
        reqUrl.includes("/src/lessons/kasus-ujian.ts")
          ? body.replace("right >= ASKED - FORGIVEN", "right >= ASKED - 2")
          : null,
    },
    {
      name: "catches per-case verdict leaked in .say",
      expectPass: false,
      expectText: /leaked\/unexpected \.say text/,
      transform: (reqUrl, _ct, body) =>
        reqUrl.includes("/src/lessons/Ujian.tsx")
          ? body.replace("Hasilnya baru ketahuan di akhir.", "Jawaban benar!")
          : null,
    },
    {
      name: "catches progress dot data-state leaking ok/fail",
      expectPass: false,
      expectText: /leaked data-state=/,
      transform: (reqUrl, _ct, body) =>
        reqUrl.includes("/src/lessons/Ujian.tsx")
          ? body.replace('i < at ? "done" : i === at ? "now" : "next"', 'i < at ? (answers[i] ? "right" : "wrong") : i === at ? "now" : "next"')
          : null,
    },
    {
      name: "catches mid-exam journal write before finish",
      expectPass: false,
      expectText: /journal changed before exam finished/,
      transform: (reqUrl, _ct, body) =>
        reqUrl.includes("/src/lessons/Ujian.tsx")
          ? body.replace(
              /if \(next\.length < round!?\.length\) return;/,
              'journal.add({ lesson: id, scene: round[at].skill, kind: "guess", ok }); if (next.length < round.length) return;',
            )
          : null,
    },
    {
      name: "catches retry ignoring previous attempt cases",
      expectPass: false,
      expectText: /repeated cases from last attempt/,
      transform: (reqUrl, _ct, body) =>
        reqUrl.includes("/src/lessons/Ujian.tsx")
          ? body.replace("draw(part, last[part])", "draw(part)")
          : null,
    },
    {
      name: "catches missing passed journal entry on 5/6",
      expectPass: false,
      expectText: /expected 1 passed entries, got 0/,
      transform: (reqUrl, _ct, body) =>
        reqUrl.includes("/src/lessons/Ujian.tsx")
          ? body.replace(/if\s*\(isEnough\(right\)\)\s*journal\.add\(\{\s*lesson:\s*id,\s*scene:\s*"akhir",\s*kind:\s*"passed"\s*\}\);/, "")
          : null,
    },
    {
      name: "catches the score leaking into the header",
      expectPass: false,
      expectText: /header leaked/,
      transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/lessons/Ujian.tsx") ? body.replace('children: "UJIAN"', 'children: `UJIAN ${answers.filter(Boolean).length}`') : null),
    },
    {
      name: "catches the score leaking into an aria-label",
      expectPass: false,
      expectText: /progress label leaked/,
      transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/lessons/Ujian.tsx") ? body.replace("`Kasus ${at + 1} dari ${round.length}`", "`Kasus ${at + 1} dari ${round.length}, ${answers.filter(Boolean).length} betul`") : null),
    },
    {
      name: "catches a wrong explanation in the journal",
      expectPass: false,
      expectText: /tell another story/,
      transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/lessons/Ujian.tsx") ? body.replace("truth: one.truth", "truth: one.symptom") : null),
    },
    {
      name: "catches the task lying over the size buttons on a short laptop",
      expectPass: false,
      expectText: /intercepts pointer events/,
      transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/Board.module.css") ? body.replace("{ grid-area:1/2; display:grid; align-content:center; }", "{ grid-area:1/1; display:grid; align-content:center; }") : null),
    },
    {
      name: "catches a pane that is measured after it left the page",
      expectPass: false,
      expectText: /late clean-up errors/,
      transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/Pane.tsx") ? body.replace("if (!node) return;", "") : null),
    },
    {
      name: "catches layar cases judged at the old width with motion off",
      expectPass: false,
      expectText: /hp-tampilan-fail-4of6: missing score text/,
      transform: (reqUrl, _ct, body) =>
        reqUrl.includes("/src/toys/at.ts")
          ? body.replace('frame.style.transitionProperty = "none";', "")
          : null,
    },
  ];

  // Validate that every mutation actually matches the live served dev file.
  const verifyPaths = ["/src/lessons/Ujian.tsx", "/src/lessons/kasus-ujian.ts", "/src/toys/at.ts", "/src/learning/Board.module.css", "/src/learning/Pane.tsx"];
  const served = Object.fromEntries(
    await Promise.all(verifyPaths.map(async (p) => [p, await (await fetch(origin + p)).text()])),
  );
  for (const c of cases) {
    if (!c.transform) continue;
    const hit = verifyPaths.some((p) => c.transform(p, "text/javascript", served[p]) && c.transform(p, "text/javascript", served[p]) !== served[p]);
    assert.ok(hit, `Selftest fault "${c.name}" did not match any served file — update replacement pattern`);
  }

  let failed = 0;
  const say = (ok, msg) => {
    if (!ok) failed++;
    console.log(`${ok ? "PASS" : "FAIL"} ${msg}`);
  };

  const queue = [...cases];
  const work = async () => { for (let c; (c = queue.shift());) {
    const server = await startProxy(origin, c.transform);
    const proxyUrl = `http://127.0.0.1:${server.address().port}`;
    const res = await runChild(["--url", proxyUrl]);
    server.closeAllConnections();
    server.close();
    const ok = c.expectPass
      ? res.code === 0
      : res.code !== 0 && (!c.expectText || c.expectText.test(res.text));
    say(ok, c.name);
    if (!ok) console.log(res.text.split("\n").slice(0, 20).join("\n"));
  } };
  await Promise.all([work(), work(), work()]);

  for (const port of [4500, 4600]) {
    const res = await runChild(["--url", `http://127.0.0.1:${port}`]);
    say(res.code !== 0 && res.text.includes("belongs to Bryan"), `refuses port ${port}`);
  }

  process.exitCode = failed ? 1 : 0;
}

(async () => {
  const opts = parseCli();
  if (opts.selftest) {
    await runSelftest(opts.url);
    return;
  }
  const summary = await runSuite(opts.url, opts.motion);
  if (opts.json) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    for (const s of summary.scenarios) console.log(`PASS ${s.name}`);
    console.log(`DONE ${summary.scenarios.length} exam scenarios in ${summary.durationMs}ms`);
  }
})().catch((err) => {
  console.error("FAIL", err);
  process.exitCode = 1;
});
