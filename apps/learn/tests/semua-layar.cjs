#!/usr/bin/env node
/**
 * Every screen in every state, in the ways no other test looks: a phone on its side, a zoomed laptop, 280 px, larger letters in the
 * browser itself, axe, and what a keyboard, a screen reader and forced colours get.
 *   node tests/semua-layar.cjs --url http://127.0.0.1:4740 [--only "part of a name"] [--out <folder for pictures>]
 * The server is made up inside the test browser. Nothing reaches an API.
 */
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { safeUrl, settle, openAs, runTests } = require("./browser.cjs");
const { checkClippedElements, checkUnreachableControls, checkTouchTargets } = require("./responsive/checks.cjs");
const { runAxeAndBuiltin } = require("./accessibility/axe-runner.cjs"), { checkPixelContrast } = require("./accessibility/contrast-pixels.cjs");
const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : ""), { origin } = new URL(safeUrl(option("--url"))), out = option("--out");

const days = (count) => new Date(Date.now() - count * 86_400_000).toISOString();
const passed = (...lessons) => lessons.map((lesson) => ({ id: `${lesson}-ok`, v: 1, at: days(1), lesson, scene: "akhir", kind: "passed" }));
const note = (lesson, scene, kind, more) => ({ id: `${lesson}-${scene}-${kind}`, v: 1, at: days(1), lesson, scene, kind, ...more });
const at = (lesson, part) => [{ lesson, at: part - 1, changed: days(0) }];
const me = { id: "u1", username: "contoh", email: "contoh@example.test", photo: null, admin: false }, boss = { ...me, admin: true };
const WEB = ["isi", "struktur", "alamat", "jarak", "layar", "periksa-ai", "online", "bengkel"], known = passed("penjawab", ...WEB), exams = ["isi-halaman", "tampilan", "interaksi", "cara-kerja"].map((one) => `ujian-${one}`);
const tried = [...known, note("ujian-tampilan", "jarak", "guess", { ok: false }), note("ujian-tampilan", "nilai", "record", { value: 4 })];
const sent = (status, remark = null, id = "p1") => ({ id, trunk: "frontend", live_url: "https://a.contoh.test/halaman-yang-alamatnya-panjang-sekali", code_url: "https://b.contoh.test", story: "Menunya susah di HP kecil.", status, remark, sent_at: days(3), decided_at: status === "waiting" ? null : days(1), username: `kucing_${id}` });
const json = (body) => (to) => to.fulfill({ json: body });
const project = (list, saved = [...known, ...passed(...exams)]) => ["proyek/frontend", { user: me, saved, api: { projects: json(list) } }];
const admin = (list) => ["admin", { user: boss, api: { "admin/projects": json(list) } }];
const press = (...names) => async (page) => { for (const name of names) await page.getByRole("button", { name, exact: true }).first().click(); };
const begin = press("Mulai ujian");
const REMARK = "Di HP kecil menunya keluar layar.\nCek lebar gambarnya.";

/** Route, what is saved or signed in, and what to do to get there. */
const SCREENS = {
  "menu baru": [""], "menu jalan": ["", { user: me, saved: passed("penjawab", "isi"), places: at("struktur", 3) }],
  "menu pengaturan": ["", {}, press("Pengaturan tampilan")],
  "skill tree": ["skill", { saved: known }], "skill tree baru": ["skill"], "skill daftar": ["skill", { saved: known }, press("Versi teks")],
  "catatan kosong": ["catatan"], "catatan": ["catatan", { saved: [...known, note("isi", "judul", "guess", { ok: false, thought: "Judul ditulis pakai p", truth: "Judul utama pakai h1" })] }],
  "ulang kosong": ["ulang"], ulang: ["ulang", { saved: [...known, { ...passed("ramai")[0], at: days(0) }], places: at("isi", 3) }],
  "putaran ulang": ["ulang/memori", { saved: passed("memori") }],
  "putaran ulang selesai": ["ulang/memori", { saved: passed("memori") }, press("Tutup cerita (C)", "Cari sebabnya", "2 kosong + 2 dilepas", "Lanjut")],
  masuk: ["masuk"], daftar: ["daftar"], lupa: ["lupa"], "atur ulang": ["atur-ulang/contoh"], kenalan: ["kenalan", { user: { ...me, username: null } }], "server mati": ["masuk", { down: true }],
  "masuk google gagal": ["masuk/google-gagal"], "sambung google": ["masuk/google-sambung", { api: { "google/join": json({ email: "kucing_yang_alamatnya_panjang@contoh.test" }) } }],
  "masuk salah": ["masuk", {}, async (page) => { await page.getByRole("button", { name: "Masuk", exact: true }).click(); await page.locator("[aria-invalid=true]").first().waitFor(); }],
  akun: ["akun", { user: boss, saved: known }],
  "admin kosong": admin([]), admin: admin([sent("waiting"), sent("waiting", null, "p2")]),
  "admin ditanya": [...admin([sent("waiting")]), press("Terima")], "admin minta perbaikan": [...admin([sent("waiting")]), press("Minta perbaikan")],
  "proyek belum bisa": project([], known), "proyek siap": project([]), "proyek menunggu": project([sent("waiting")]), "proyek perlu perbaikan": project([sent("returned", REMARK)]), "proyek diterima": project([sent("accepted", "Rapi.")], [...known, ...passed(...exams, "proyek-frontend")]),
  terkunci: ["bengkel"], "ujian terkunci": ["ujian-tampilan"],
  "cara main": ["isi", { saved: passed("penjawab") }],
  penjawab: ["penjawab"], ramai: ["ramai", { saved: known }],
  ...Object.fromEntries(WEB.flatMap((id) => [[`${id} 1`, [id, { saved: known }, async (page) => { await page.keyboard.press("Escape"); }]], [`${id} 4`, [id, { saved: known, places: at(id, 4) }]]])),
  "pintu ujian": ["ujian-tampilan", { saved: known }], "pintu ujian lagi": ["ujian-tampilan", { saved: tried }],
  "soal ujian isi": ["ujian-isi-halaman", { saved: known }, begin], "soal ujian tampilan": ["ujian-tampilan", { saved: known }, begin],
  "hasil ujian": ["ujian-tampilan", { saved: known }, async (page) => {
    await begin(page);
    for (let i = 1; i <= 6; i++) { await page.locator(".instruction .task", { hasText: `Kasus ${i} dari 6.` }).waitFor(); await page.locator(".dock .go").click(); }
    await page.getByRole("heading", { name: "Belum lulus", exact: true }).waitFor();
  }],
  "sesi habis": ["catatan", { user: me, api: { sync: (to, now) => (now.user ? to.fulfill({ json: { seq: 1, events: [], places: [], more: false } }) : to.fulfill({ status: 401, json: {} })) } }, async (page, server) => {
    server.user = null; await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await page.locator("[data-ended]").waitFor();
  }],
};

/** One after another on the same page. `fonts` is the size of letters someone chose in the browser itself, 16 by default. */
const SIZES = [
  ["HP rebah", { width: 640, height: 320 }], ["laptop di-zoom 200%", { width: 697, height: 350 }], ["280 px", { width: 280, height: 653 }],
  ["huruf browser 150%", { width: 360, height: 740, fonts: 24 }], ["HP", { width: 360, height: 740 }],
];
/** The pale words are the question of that lesson, and a dialog has a title of its own. */
const MEANT = /data-pale|^multiple-h1/;

const short = (one) => [one.reason ?? one.kind ?? "small", one.label || one.text || one.selector, one.width ? `${Math.round(one.width)}x${Math.round(one.height)}` : "", one.hitBy ? `under ${one.hitBy}` : "", one.edges?.join("+") ?? ""].filter(Boolean).join(" ");
const still = async (page) => { await settle(page); await settle(page); };
async function visit(browser, name, view) {
  const [route, options, act] = SCREENS[name], { page, server } = await openAs(browser, origin, route, { ...options, ...view });
  await act?.(page, server);
  await page.locator("[role=status]", { hasText: "Sebentar..." }).waitFor({ state: "detached" });
  await still(page);
  return page;
}
async function fits(page, name) {
  // `innerWidth` would grow along with a page that is too wide.
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const reach = (await checkUnreachableControls(page)).items, clipped = (await checkClippedElements(page)).items, small = (await checkTouchTargets(page, { touch: true })).items;
  return [
    ...(wide > 0 ? [`${wide}px too wide`] : []), ...clipped.map(short),
    // The notice lies over the page until someone presses one of its two buttons.
    ...reach.filter((one) => name !== "sesi habis" || !one.hitBy).map(short),
    // A word with its meaning stands in a sentence, and a slider is pulled along its height.
    ...small.filter((one) => !/^[\w ]+\/[\w ]+$/.test(one.label) && !(one.selector === "input" && one.height >= 43.5)).map(short),
  ];
}
async function reads(page) {
  const { axe, builtinFindings } = await runAxeAndBuiltin(page), pixels = await checkPixelContrast(page);
  return [
    ...axe.violations.map((one) => `axe ${one.id}: ${one.nodes.slice(0, 3).map((node) => node.target.join(" ")).join(", ")}`).filter((one) => !MEANT.test(one) && !/data-pale/.test(one)),
    ...builtinFindings.map((one) => `${one.ruleId}: ${one.target ?? one.message}`).filter((one) => !MEANT.test(one)),
    ...pixels.findings.map((one) => `contrast ${one.ratio} below ${one.required} on ${one.target}`),
  ];
}

const tests = {};
for (const name of Object.keys(SCREENS)) tests[`${name}: fits everywhere, and axe finds nothing`] = async (browser) => {
  const page = await visit(browser, name, SIZES[0][1]), cdp = await page.context().newCDPSession(page), wrong = [];
  for (const [how, { width, height, fonts = 16 }] of SIZES) {
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: fonts, fixed: Math.round(fonts * 0.8125) } });
    await page.setViewportSize({ width, height });
    await still(page);
    if (out) await page.screenshot({ path: path.join(out, `${name} ${how}.png`.replace(/[^\w.]+/g, "-")) });
    wrong.push(...(await fits(page, name)).map((one) => `${how}: ${one}`));
  }
  wrong.push(...await reads(page));
  assert.deepEqual(wrong, []);
  await page.context().close();
};

const state = (page) => page.evaluate(() => { const one = document.activeElement; return { title: document.title.split(" | ")[0], focus: one === document.body ? "nothing" : one.localName === "h1" ? one.textContent : one.ariaLabel || one.textContent.trim(), about: document.getElementById(one.getAttribute("aria-describedby"))?.textContent ?? "" }; });
/** Presses Tab until this has the focus. The box for code keeps Tab to itself until Escape. */
async function tabTo(page, name) {
  for (let i = 0; i < 30; i++) {
    if (await page.evaluate(() => document.activeElement.localName === "textarea")) await page.keyboard.press("Escape");
    await page.keyboard.press("Tab");
    if ((await state(page)).focus === name) return;
  }
  assert.fail(`Tab never reaches "${name}"`);
}
Object.assign(tests, {
  async "an exam from the door to the result, by keyboard, and each question is told"(browser) {
    const page = await visit(browser, "pintu ujian", {});
    assert.deepEqual(await state(page), { title: "Ujian Tampilan", focus: "Ujian Tampilan", about: "" });
    await tabTo(page, "Mulai ujian"); await page.keyboard.press("Enter");
    for (let i = 1; i <= 6; i++) {
      await page.locator(".instruction .task", { hasText: `Kasus ${i} dari 6.` }).waitFor();
      const now = await state(page);
      // Thirty presses take 26 ms. While the preview is still loading they all land in it, and no person is that fast.
      await page.waitForFunction(() => document.querySelector("main iframe")?.contentDocument?.body?.childElementCount > 0);
      assert.equal(now.focus, "Ujian Tampilan"); assert.match(now.about, new RegExp(`^Kasus ${i} dari 6\\. .+Benerin kodenya\\.$`));
      await tabTo(page, i < 6 ? "Kunci jawaban" : "Kumpulkan"); await page.keyboard.press("Enter");
    }
    await page.getByRole("heading", { name: "Belum lulus", exact: true }).waitFor();
    assert.equal((await state(page)).focus, "Belum lulus");
    await tabTo(page, "Coba lagi");
    await page.context().close();
  },
  async "every screen names its tab and has the focus on arrival, also after signing in"(browser) {
    const { page } = await openAs(browser, origin, "masuk", { saved: known, api: { login: (to, now) => { now.user = me; return to.fulfill({ json: me }); } } });
    assert.deepEqual(await state(page), { title: "Masuk", focus: "Masuk", about: "" });
    await page.locator("[name=email]").fill("contoh@example.test"); await page.locator("[name=password]").fill("kucing suka ngoding"); await page.keyboard.press("Enter");
    await page.waitForFunction(() => location.hash === "#/"); await still(page);
    const seen = [["", await state(page)]];
    for (const route of ["skill", "catatan", "akun", "isi", ""]) { await page.evaluate((to) => { location.hash = `#/${to}`; }, route); await page.waitForTimeout(150); await still(page); seen.push([route, await state(page)]); }
    assert.deepEqual(seen.map(([route, { title, focus }]) => [route, title, focus]), [["", "Belajar", "Mau ke mana?"], ["skill", "Skill tree", "Skill tree"], ["catatan", "Catatanku", "Kukira, ternyata"], ["akun", "Akun", "contoh"], ["isi", "Rebut halamannya", "Rebut halamannya"], ["", "Belajar", "Mau ke mana?"]]);
    await page.context().close();
  },
  async "movement stops when the device asks for it while the app is open"(browser) {
    const { page } = await openAs(browser, origin, "", { motion: "on", width: 1395, height: 700 }), moving = () => page.evaluate(() => document.getAnimations().filter((one) => one.playState === "running" && one.effect.getComputedTiming().duration > 1).length);
    for (const route of ["", "masuk"]) {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.evaluate((to) => { location.hash = `#/${to}`; }, route); await page.waitForTimeout(300);
      assert.ok(await moving() > 0, `nothing moves on #/${route}, so this proves nothing`);
      await page.emulateMedia({ reducedMotion: "reduce" }); await page.waitForTimeout(100);
      assert.equal(await moving(), 0, `#/${route}`);
    }
    await page.context().close();
  },
  async "with forced colours a choice, a part and a page still show"(browser) {
    for (const colorScheme of ["light", "dark"]) {
      const look = (page, selector) => page.locator(selector).first().evaluate((one) => { const { color, backgroundColor } = getComputedStyle(one); return [color, backgroundColor]; }), media = { forcedColors: "active", colorScheme };
      const menu = await visit(browser, "menu pengaturan", { media }), [on, off] = [await look(menu, "dialog [aria-pressed=true]"), await look(menu, "dialog [aria-pressed=false]")];
      assert.notEqual(on[1], off[1], `${colorScheme}: the choice looks like the others`); assert.notEqual(on[0], on[1]);
      await menu.context().close();
      const lesson = await visit(browser, "struktur 4", { media }), parts = await Promise.all(["done", "now", "next"].map(async (one) => (await look(lesson, `.bar li[data-state=${one}]`))[1]));
      assert.equal(new Set(parts).size, 3, `${colorScheme}: the parts look alike`);
      const paper = await look(lesson, ".toy>.page");
      assert.notEqual(paper[0], paper[1], `${colorScheme}: the page is unreadable`); assert.notEqual(paper[1], "rgba(0, 0, 0, 0)");
      await lesson.context().close();
    }
  },
});
if (out) fs.mkdirSync(out, { recursive: true });
runTests(tests, option("--only"));
