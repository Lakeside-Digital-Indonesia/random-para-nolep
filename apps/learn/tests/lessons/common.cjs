/**
 * Shared Playwright harness for Q03 web-lesson playthrough tests.
 * Uses isolated browser contexts with touch enabled (360x740 default),
 * blocks /api and external origins, never injects completion for the
 * tested lesson, and derives lesson metadata from src/lessons/index.ts.
 */
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const assert = require("node:assert/strict");
const { safeUrl, loadPlaywright, chromiumPath } = require("../browser.cjs");

const FORBIDDEN_PORTS = new Set([
  "4500", "4600",
  ...Array.from({ length: 10 }, (_, i) => String(4690 + i)),
  ...Array.from({ length: 10 }, (_, i) => String(4700 + i)),
]);

function checkPortAllowed(rawUrl) {
  const checked = safeUrl(rawUrl);
  const { port } = new URL(checked);
  if (FORBIDDEN_PORTS.has(port)) {
    throw new Error(`Port ${port} is reserved for another agent/Bryan. Use Q03 ports 4710-4718.`);
  }
  return checked.replace(/\/$/, "");
}

function parseCli(argv = process.argv.slice(2)) {
  const out = { url: process.env.RPN_TEST_URL || "http://127.0.0.1:4710", viewport: "360x740", json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--url" && argv[i + 1]) out.url = argv[++i];
    else if (a === "--port" && argv[i + 1]) out.url = `http://127.0.0.1:${argv[++i]}`;
    else if (a === "--viewport" && argv[i + 1]) out.viewport = argv[++i];
    else if (a === "--json") out.json = true;
  }
  out.url = checkPortAllowed(out.url);
  const [w, h] = out.viewport.split("x").map(Number);
  assert.ok(w > 0 && h > 0, `Invalid viewport: ${out.viewport}`);
  out.width = w;
  out.height = h;
  return out;
}

/**
 * Reads apps/learn/src/lessons/index.ts to derive the authoritative lesson registry,
 * scene counts, and prerequisite graph without duplicating or guessing counts.
 */
function readRegistry() {
  const indexPath = path.resolve(__dirname, "../../src/lessons/index.ts");
  const src = fs.readFileSync(indexPath, "utf8");
  const entries = [];
  const rowRe = /\{\s*id:\s*"([^"]+)"\s*,\s*code:\s*"([^"]+)"\s*,\s*mark:\s*"([^"]+)"\s*,\s*needs:\s*\[([^\]]*)\]\s*,\s*name:\s*"([^"]+)"[^}]*?(?:scenes:\s*\[([^\]]+)\]|stages:\s*\[([^\]]+)\],\s*load:)/gs;
  for (const m of src.matchAll(rowRe)) {
    // A computer lesson is fetched when it is opened, so the list only names its parts.
    const [, id, code, mark, needsRaw, name, scenesRaw = m[7]] = m;
    const needs = [...needsRaw.matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    const scenes = scenesRaw.split(",").map((s) => s.trim()).filter(Boolean);
    entries.push({ id, code, mark, needs, name, scenes, sceneCount: scenes.length });
  }
  // Comics and later lessons have tests of their own, so only the web course is counted here.
  const web = entries.filter((e) => e.code.startsWith("WEB-"));
  // Read with a pattern, so a lesson written another way would be passed over in silence.
  const written = (src.match(/code:\s*"WEB-/g) ?? []).length;
  assert.equal(web.length, written, `index.ts has ${written} web lessons, ${web.length} were read`);
  return { all: entries, web };
}

function ensureWritableXdg() {
  const xdgBase = path.join(os.tmpdir(), "rpn-q03-xdg");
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
    id: `prereq-${lesson}-${i}`,
    v: 1,
    at: new Date(now - (lessonIds.length - i + 1) * 60000).toISOString(),
    lesson,
    scene: "akhir",
    kind: "passed",
  }));
}

const INTENTIONAL_404 = [/\/foto\/gagal\.png$/, /\/mocl\.png$/, /\/kucing\.jpg$/, /\/favicon\.ico$/];

async function createLessonContext(browser, origin, { width = 360, height = 740, prereqIds = [], motion = "on" } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: true,
    isMobile: width <= 480,
    serviceWorkers: "block",
  });
  const errors = [];
  const apiBlocked = [];
  // A page that is wider than the screen for a frame or two jumps under the thumb. Measured only after a tap, it is
  // caught on some runs and missed on others, so every frame is looked at.
  const wide = new Set();
  await context.exposeBinding("__rpnWide", (_, where) => { if (!wide.has(where)) { wide.add(where); errors.push(`wider than the screen for a moment: ${where}`); } });
  await context.addInitScript(() => {
    const look = () => {
      const root = document.documentElement;
      if (root.scrollWidth > root.clientWidth + 1) window.__rpnWide?.(`${root.scrollWidth} > ${root.clientWidth} at "${(document.querySelector("h1")?.textContent ?? "").trim().slice(0, 40)}"`);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);

  await page.route("**/*", (route) => {
    const reqUrl = route.request().url();
    let parsed;
    try { parsed = new URL(reqUrl); } catch { return route.abort(); }
    if (parsed.protocol === "data:" || parsed.protocol === "blob:" || parsed.protocol === "about:") {
      return route.continue();
    }
    if (parsed.origin !== origin) {
      errors.push(`External request blocked: ${reqUrl}`);
      return route.abort();
    }
    if (parsed.pathname.startsWith("/api")) {
      apiBlocked.push(parsed.pathname);
      return route.abort();
    }
    return route.continue();
  });

  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("response", (res) => {
    if (res.status() >= 400) {
      const u = res.url();
      if (u.startsWith(origin) && !new URL(u).pathname.startsWith("/api") && !INTENTIONAL_404.some((re) => re.test(u))) {
        errors.push(`HTTP ${res.status()} on ${u}`);
      }
    }
  });

  await page.addInitScript(({ entries, settings }) => {
    if (!localStorage.getItem("rpn.learn.settings.v1")) {
      localStorage.setItem("rpn.learn.settings.v1", JSON.stringify(settings));
    }
    if (entries.length && !localStorage.getItem("rpn.learn.journal.v1")) {
      localStorage.setItem("rpn.learn.journal.v1", JSON.stringify(entries));
    }
  }, {
    entries: makePassedEntries(prereqIds),
    settings: { texture: "full", size: "normal", motion },
  });

  return { context, page, errors, apiBlocked };
}

async function getJournal(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1") || "[]"));
}

async function getPlaces(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.place.v1") || "[]"));
}

async function checkNoHorizontalOverflow(page, label) {
  const info = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: document.documentElement.clientWidth,
  }));
  assert.ok(info.scrollWidth <= info.innerWidth + 1, `${label}: horizontal overflow ${info.scrollWidth} > ${info.innerWidth}`);
}

async function tapLocator(locator, page, label) {
  await locator.waitFor({ state: "visible" });
  await locator.scrollIntoViewIfNeeded();
  await locator.tap();
  if (page) await checkNoHorizontalOverflow(page, label || "tap");
}

async function tapButton(page, name, exact = true) {
  const btn = page.getByRole("button", { name, exact });
  await btn.waitFor({ state: "visible" });
  await page.waitForFunction(
    ([n, ex]) => {
      const btns = [...document.querySelectorAll("button")];
      const match = btns.find((b) => [b.textContent?.trim(), b.ariaLabel].some((one) => (ex ? one === n : one?.includes(n))));
      return match && !match.disabled;
    },
    [name, exact]
  ).catch(() => {});
  await btn.scrollIntoViewIfNeeded();
  await btn.tap();
  await checkNoHorizontalOverflow(page, `button:${name}`);
}

async function dismissBriefIfOpen(page) {
  const dialog = page.locator('dialog.guide[aria-label="Cara main"]');
  if (await dialog.count()) {
    await dialog.waitFor({ state: "visible" });
    await tapButton(page, "Paham");
    await dialog.waitFor({ state: "detached" }).catch(() => {});
  }
}

async function openLesson(page, origin, lessonId) {
  await page.goto(`${origin}/#/${lessonId}`);
  await page.locator(".scene h1").waitFor({ state: "visible" });
  await page.evaluate(() => document.fonts.ready);
  await dismissBriefIfOpen(page);
}

/**
 * Verifies `.instruction` remains a visible, styled box after solving a scene.
 * When `expectDone` is true, also verifies `.todo[data-done]` and the `::before` tick.
 */
async function checkInstructionBox(page, sceneLabel, expectDone = true) {
  const res = await page.evaluate(async (wantDone) => {
    const todo = document.querySelector(".todo");
    const box = document.querySelector(".todo .instruction");
    if (!todo || !box) return { ok: false, reason: "missing .todo or .instruction" };
    // With motion off every change still takes a .01ms transition, so an instant read gets the old style.
    await Promise.allSettled(box.getAnimations().filter((one) => one instanceof CSSTransition).map((one) => one.finished));
    const rect = box.getBoundingClientRect();
    const cs = getComputedStyle(box);
    const before = getComputedStyle(box, "::before");
    const hasDone = todo.hasAttribute("data-done");
    const hasBg = cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent";
    return {
      ok: rect.width >= 40 && rect.height >= 20 && hasBg && (!wantDone || (hasDone && parseFloat(cs.paddingLeft) >= 30 && before.width !== "0px")),
      width: rect.width,
      height: rect.height,
      bg: cs.backgroundColor,
      paddingLeft: cs.paddingLeft,
      hasDone,
      beforeWidth: before.width,
    };
  }, expectDone);
  assert.ok(res.ok, `${sceneLabel}: .instruction box invalid after solved: ${JSON.stringify(res)}`);
}

async function testHint(page, label = "Colek dikit") {
  const beforeHints = await page.locator(".say .hint").count();
  const beforeEntries = (await getJournal(page)).length;
  await tapButton(page, label);
  const afterHints = await page.locator(".say .hint").count();
  assert.ok(afterHints > beforeHints, `Expected hint text to appear after tapping "${label}"`);
  const entries = await getJournal(page);
  assert.ok(entries.slice(beforeEntries).some((e) => e.kind === "hint"), "Expected hint event in journal");
}

async function testTheoryDialogFromHelp(page) {
  // Without the button it matters whether the wrong answer arrived at all: written down but no help is a fault of the app, nothing written is a lost tap.
  await page.getByRole("button", { name: "Lihat teorinya", exact: true }).waitFor({ state: "visible" }).catch(async (error) => {
    const seen = await page.evaluate(() => ({
      title: document.querySelector(".ask>h1")?.textContent, reply: document.querySelector(".say")?.textContent, tone: document.querySelector(".say")?.dataset.tone,
      buttons: [...document.querySelectorAll(".moves button")].map((one) => one.textContent.trim()),
      journal: JSON.parse(localStorage.getItem("rpn.learn.journal.v1") ?? "[]").at(-1), numbers: [...document.querySelectorAll(".code input")].map((one) => `${one.ariaLabel} ${one.value}`),
    }));
    throw new Error(`No help after a wrong answer: ${JSON.stringify(seen)}`, { cause: error });
  });
  await tapButton(page, "Lihat teorinya");
  const dialog = page.locator('dialog.guide[aria-label="Teori"]');
  await dialog.waitFor({ state: "visible" });
  const heading = await dialog.locator("h1").textContent();
  assert.ok(heading && heading.trim().length > 0, "Theory dialog heading empty");
  await tapButton(page, "Balik main");
  await dialog.waitFor({ state: "detached" });
}

async function playTheory(page, expectedCards, { nextLabel = "Kerjain bareng" } = {}) {
  for (let i = 0; i < expectedCards; i++) {
    await page.locator(`.todo .instruction`).waitFor({ state: "visible" });
    const askText = await page.locator(".todo .instruction .task").textContent();
    assert.ok(askText.includes(`Teori ${i + 1} dari ${expectedCards}`), `Expected Teori ${i + 1} dari ${expectedCards}, got ${askText}`);
    const choices = page.locator(".try .choices button");
    const count = await choices.count();
    assert.ok(count >= 1, `Expected interactive demo choices on theory card ${i + 1}`);
    if (count > 1) await tapLocator(choices.nth(1), page, `theory-demo-${i + 1}`);
    else await tapLocator(choices.nth(0), page, `theory-demo-${i + 1}`);
    await checkInstructionBox(page, `teori-${i + 1}`, false);
    if (i < expectedCards - 1) await tapButton(page, "Kartu berikutnya");
    else await tapButton(page, nextLabel);
  }
}

/** Every step that is done opens again as it was left, answers nothing, and gives the step underneath back untouched. */
async function testLookBack(page, at) {
  const under = page.locator(".play>main").first(), box = page.getByRole("dialog", { name: "Langkahmu" });
  await under.locator("h1").first().waitFor();
  const before = await under.innerText(), written = JSON.stringify(await getJournal(page));
  await page.getByRole("button", { name: /^Langkahmu/ }).click();
  const rows = box.locator("li"), look = async (i) => {
    await rows.nth(i).getByRole("button").click();
    const title = await box.locator("main h1").first().textContent();
    assert.ok(title.trim(), `Step ${i + 1} opens without its title`);
    const wide = await box.evaluate((one) => one.scrollWidth - one.clientWidth);
    assert.ok(wide <= 1, `Step ${i + 1} is ${wide}px too wide when it is looked at again`);
  };
  assert.equal(await rows.locator("button").count(), at + 1, "Not every finished step can be opened");
  await look(at);
  // A copy keeps the page the learner made, and its buttons are only a picture.
  await page.waitForFunction(() => [...document.querySelectorAll("dialog main iframe")].every((one) => one.contentDocument?.body?.childElementCount), null, { timeout: 4000 }).catch(() => assert.fail(`The page of step ${at + 1} is empty when it is looked at again`));
  assert.equal(await box.locator("main button:not([aria-disabled=true])").count(), 0, "A button in a finished step can still be pressed");
  await box.getByRole("button", { name: "Kembali ke soal" }).click();
  // Closed is not gone yet: the role is hidden a moment before React takes the copy away.
  await page.locator("dialog[aria-label=Langkahmu]").waitFor({ state: "detached" });
  assert.equal(await under.innerText(), before, "Looking back changed the step underneath");
  assert.equal(JSON.stringify(await getJournal(page)), written, "Looking back was written down");
}

async function testMidExitAndResume(page, origin, lessonId, expectedIndex, totalScenes) {
  const savedBeforeExit = await getJournal(page);
  await tapLocator(page.locator('header.bar a[href="#/"]'), page, "exit-mid");
  await page.locator("nav").waitFor({ state: "visible" });
  const places = await getPlaces(page);
  const bm = places.find((p) => p.lesson === lessonId);
  assert.equal(bm?.at, expectedIndex, `Expected bookmark at=${expectedIndex} for ${lessonId}, got ${JSON.stringify(bm)}`);

  // Re-enter via Menu "Lanjut" or direct route
  await page.goto(`${origin}/#/${lessonId}`);
  await page.locator(".scene h1").waitFor({ state: "visible" });
  const aria = await page.locator("header.bar ol").getAttribute("aria-label");
  assert.equal(aria, `Bagian ${expectedIndex + 1} dari ${totalScenes}`, `Expected resume at part ${expectedIndex + 1}, got ${aria}`);

  // Also test reload mid-lesson preserves exact scene and journal
  await page.reload();
  await page.locator(".scene h1").waitFor({ state: "visible" });
  const ariaAfterReload = await page.locator("header.bar ol").getAttribute("aria-label");
  assert.equal(ariaAfterReload, `Bagian ${expectedIndex + 1} dari ${totalScenes}`, `Expected reload resume at part ${expectedIndex + 1}, got ${ariaAfterReload}`);
  const afterReloadJournal = await getJournal(page);
  assert.deepEqual(afterReloadJournal, savedBeforeExit, "Journal must persist across mid-lesson exit and reload");
}

async function playRecall(page, lessonId, qaPairs) {
  // Verify wrong answer queues at the end and triggers theory help
  await page.locator("#ingat").fill("zzz");
  await tapButton(page, "Cek");
  await page.locator(".say").waitFor({ state: "visible" });
  const sayWrong = await page.locator(".say").textContent();
  assert.ok(sayWrong.includes("Jawabannya"), `Expected wrong recall feedback, got: ${sayWrong}`);
  await testTheoryDialogFromHelp(page);
  await tapButton(page, "Lanjut");

  // Now answer every question in the queue until solved
  const maxTurns = qaPairs.length + 3;
  for (let t = 0; t < maxTurns; t++) {
    const selesai = page.getByRole("button", { name: "Selesai", exact: true });
    if (await selesai.isVisible() && await selesai.isEnabled()) break;
    const labelText = (await page.locator('label[for="ingat"]').textContent()).trim();
    const match = qaPairs.find((q) => labelText.includes(q.askFragment));
    assert.ok(match, `No recall answer mapped for question: "${labelText}"`);
    await page.locator("#ingat").fill(match.answer);
    await tapButton(page, "Cek");
  }
  await checkInstructionBox(page, `${lessonId}-ingat-lagi`, true);
  await tapButton(page, "Selesai");
}

async function verifyCompletionAndReload(page, origin, lessonId) {
  await page.locator("h1").waitFor({ state: "visible" });
  const title = (await page.locator("h1").textContent()).trim();
  assert.ok(title === "Bisa. Hari ini." || title === "Ini udah nempel.", `Unexpected Tamat title: ${title}`);

  const entries = await getJournal(page);
  const passed = entries.filter((e) => e.lesson === lessonId && e.kind === "passed");
  assert.equal(passed.length, 1, `Expected 1 passed entry for ${lessonId}, got ${passed.length}`);
  assert.ok(!passed[0].id.startsWith("prereq-"), "Passed entry must come from UI playthrough, not prereq injection");

  const places = await getPlaces(page);
  const bm = places.find((p) => p.lesson === lessonId);
  assert.ok(!bm || bm.at === 0, `Expected bookmark cleared (at=0 or none) after completion, got ${JSON.stringify(bm)}`);

  // Reload on #/<lesson> (restarts lesson cleanly from scene 0) and verify journal persistence
  await page.reload();
  await dismissBriefIfOpen(page);
  await page.locator(".scene h1").waitFor({ state: "visible" });
  assert.deepEqual(await getJournal(page), entries, "Progress lost after reload");

  // Also verify SkillTree and Menu reflect persistence across reload
  await page.goto(`${origin}/#/skill`);
  await page.locator(".tree, main").first().waitFor({ state: "visible" });
  await page.reload();
  assert.deepEqual(await getJournal(page), entries, "Progress lost after reload on SkillTree");
  await page.goto(`${origin}/#/`);
  await page.locator("nav").waitFor({ state: "visible" });
  assert.deepEqual(await getJournal(page), entries, "Progress lost on Menu");
}

async function dragSliderTo(page, locator, targetValue) {
  await locator.waitFor({ state: "visible" });
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  assert.ok(box, "Drag handle bounding box missing");
  // Try real pointer drag across screen first, then fine-tune with arrow keys if scale/clamp leaves off by a few px
  const min = Number(await locator.getAttribute("aria-valuemin"));
  const max = Number(await locator.getAttribute("aria-valuemax"));
  const now = Number(await locator.getAttribute("aria-valuenow"));
  const orient = await locator.getAttribute("aria-orientation");
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const delta = targetValue - now;
  const movePx = orient === "vertical" ? delta : delta;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(orient === "vertical" ? cx : cx + movePx, orient === "vertical" ? cy + movePx : cy, { steps: 6 });
  await page.mouse.up();

  // Read updated value; use keyboard fallback if needed so slider reliably hits exact target
  let current = Number(await locator.getAttribute("aria-valuenow"));
  if (Math.abs(current - targetValue) > 0 && targetValue >= min && targetValue <= max) {
    await locator.focus();
    const key = orient === "vertical"
      ? (current < targetValue ? "ArrowDown" : "ArrowUp")
      : (current < targetValue ? "ArrowRight" : "ArrowLeft");
    for (let i = 0; i < 80 && current !== targetValue; i++) {
      await page.keyboard.press(key);
      current = Number(await locator.getAttribute("aria-valuenow"));
    }
  }
  return current;
}

async function editCodeEditor(page, fileTitle, newValue) {
  const id = `kode-${fileTitle.replace(/\W/g, "-")}`;
  const ta = page.locator(`#${id}`);
  await ta.waitFor({ state: "visible" });
  await ta.fill(newValue);
  // Preview settles after 350ms
  await page.waitForTimeout(450);
}

function runStandalone(runFn) {
  const opts = parseCli();
  (async () => {
    const browser = await launchChromium();
    try {
      const result = await runFn(browser, opts);
      if (opts.json) console.log(JSON.stringify(result, null, 2));
      else console.log(`PASS ${result.lesson} (${result.totalScenes} scenes)`);
    } finally {
      await browser.close();
    }
  })().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}

module.exports = {
  parseCli,
  readRegistry,
  launchChromium,
  createLessonContext,
  getJournal,
  getPlaces,
  checkNoHorizontalOverflow,
  tapLocator,
  tapButton,
  dismissBriefIfOpen,
  openLesson,
  checkInstructionBox,
  testHint,
  testTheoryDialogFromHelp,
  playTheory,
  testMidExitAndResume,
  testLookBack,
  playRecall,
  verifyCompletionAndReload,
  dragSliderTo,
  editCodeEditor,
  runStandalone,
};
