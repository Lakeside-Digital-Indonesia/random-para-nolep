/**
 * Every screen of the app and the steps that bring out its states, for tools that hold two builds against each other.
 * Progress, the account and the server's answers are made up inside the test browser. No API is reached.
 * A step has to work on both builds, so it finds things by role or text where it can.
 */
const fs = require("node:fs"), path = require("node:path");
const { readRegistry } = require("../../../tests/lessons/common.cjs");
const ANSWERS = require("../../../tests/lessons/main.cjs").walks();

const NOW = Date.parse("2026-12-25T03:00:00Z"), DAY = 86400000, { all, web } = readRegistry();
const passed = (lessons, days = 1) => lessons.map((lesson, i) => ({ id: `${lesson}-${days}`, v: 1, at: new Date(NOW - days * DAY + i).toISOString(), lesson, scene: "akhir", kind: "passed" }));
const note = (lesson, scene, kind, more) => ({ ...passed([lesson])[0], id: `${lesson}-${scene}-${kind}`, scene, kind, ...more });
const at = (lesson, part) => [{ lesson, at: part, changed: new Date(NOW).toISOString() }];
const EVERY = all.map((one) => one.id), EXAMS = ["isi-halaman", "tampilan", "interaksi", "cara-kerja"].map((part) => `ujian-${part}`), PART1 = ["penjawab", "ramai", "isi", "struktur", "alamat"];
const known = passed(["penjawab", "isi", "struktur", "alamat", "jarak", "layar"]);
const tried = [...known, note("ujian-tampilan", "jarak", "guess", { ok: false }), note("ujian-tampilan", "layar", "guess", { ok: false }), note("ujian-tampilan", "nilai", "record", { value: 4 })];
const wrong = [
  note("isi", "judul", "guess", { ok: false, thought: "Judul itu yang paling besar", truth: "Judul itu yang ditandai h1" }),
  note("isi", "foto", "guess", { ok: false, thought: "src itu keterangan", truth: "src itu alamat file" }),
  note("jarak", "padding", "guess", { ok: false, thought: "margin", truth: "padding" }),
];
const someone = { id: "u1", username: "contoh", email: "contoh@example.test", photo: null, admin: true, google: true }, newcomer = { ...someone, username: null };
const sent = (status, remark = null, more = {}) => ({ id: "p1", trunk: "frontend", live_url: "https://a.contoh.test/halaman-yang-alamatnya-panjang-sekali", code_url: "https://b.contoh.test", story: "Menunya.", status, remark, sent_at: "2026-12-20T03:00:00Z", decided_at: null, username: "contoh", ...more });
const work = [...passed([...EVERY, ...EXAMS]), ...wrong];
const PNG = fs.readFileSync(path.resolve(__dirname, "../../../public/kucing.png"));

const press = (...names) => async (page) => { for (const name of names) await page.getByRole("button", { name, exact: true }).first().click(); };
const key = (name) => (page) => page.keyboard.press(name);
const send = (page) => page.locator(".form .go").first().click();
const fill = (fields, then = send) => async (page) => { for (const [name, value] of Object.entries(fields)) await page.locator(`[name=${name}]`).fill(value); await then(page); };
/** Clicks without scrolling to it, because a hexagon can lie outside the window. */
const poke = (selector, nth = 0, must = true) => async (page) => { const one = page.locator(selector).nth(nth); if (must || await one.count()) await one.evaluate((node) => node.click()); };
const pressIfThere = (name, scope = (page) => page) => async (page) => { const one = scope(page).getByRole("button", { name }).first(); if (await one.count()) await one.click(); };
const finish = (page) => page.getByRole("button", { name: /^(Selesai|Tamat)/ }).first().click();
const PASSWORD = "kucing suka ngoding";

const STATES = [];
const add = (id, route, more = {}, steps = []) => STATES.push({ id, route, ...more, steps });

add("menu", "");
add("menu-jalan", "", { saved: passed(["penjawab", "isi"]), places: at("struktur", 3) });
add("menu-ulang", "", { saved: [...passed(["penjawab", "isi", "struktur"], 20), ...wrong] }, [["pilih", (page) => page.locator("nav a").nth(1).focus()], ["catatan", (page) => page.locator("nav a").last().focus()]]);
add("menu-akun", "", { saved: passed(EVERY), user: someone });
add("menu-ujian", "", { saved: passed(PART1), server: true });
add("menu-proyek", "", { saved: passed([...EVERY, ...EXAMS]), user: newcomer });
add("pengaturan", "", {}, [["buka", press("Pengaturan tampilan")], ["fokus", key("Tab")]]);
add("catatan", "catatan");
add("catatan-isi", "catatan", { saved: [...known, ...wrong] });

const TREE = [["induk", poke(".node.trunk,[data-key].trunk")], ["bagian", poke(".node.sub")], ["skill", poke(".node:not(.sub):not(.trunk)")], ["terkunci", poke(".node[data-state=locked]", 0, false)], ["kosong", poke(".node[data-state=none]", 0, false)], ["arti", pressIfThere("Arti tanda")], ["teks", (page) => page.getByRole("button", { name: /Versi teks/ }).click()]];
for (const [id, saved] of [["awal", []], ["jalan", [...passed(["penjawab", "isi", "struktur"]), ...wrong]], ["ulang", passed(EVERY, 30)], ["semua", passed([...EVERY, ...EXAMS, "proyek-frontend"])]]) add(`pohon-${id}`, "skill", { saved, late: 1500 }, TREE);
const BRANCH = [["induk", poke(".node.trunk")], ["skill", poke(".node:not(.sub):not(.trunk)", 2)], ["mulai", (page) => page.locator(".node[data-state=now],.node[data-state=open]").first().evaluate((node) => node.click()).catch(() => {})], ["bagian", poke(".node.sub", 1)]];
for (const [id, saved] of [["siap-ujian", passed(PART1)], ["siap-proyek", passed([...EVERY, ...EXAMS])], ["lewat-ujian", passed(["penjawab", "ujian-isi-halaman"])], ["awet", [...passed(EVERY, 30), ...passed(EVERY, 1)]]]) add(`pohon-${id}`, "skill", { saved, late: 1200 }, BRANCH);
add("pohon-tengah", "skill", { saved: passed(["penjawab", "isi"]), places: at("struktur", 3), late: 1200 }, [["lanjut", poke(".node[data-state=now]")], ["menunjuk", (page) => page.getByRole("button", { name: "Perkecil" }).click()]]);

add("tawaran", "isi", { server: true, saved: passed(["penjawab"]), places: at("isi", 6) }, [...ANSWERS.isi[7], ["tamat", finish], ["ke pohon", async (page) => { await page.evaluate(() => { location.hash = "#/skill"; }); await page.waitForTimeout(1200); }]]);
add("rapikan", "struktur", { saved: passed(EVERY), places: at("struktur", 5) }, [["tab", async (page) => { await page.locator(".editor textarea").first().focus(); await page.keyboard.press("Tab"); }], ["rapi", press("Rapikan")]]);
for (const id of ["bengkel", "isi", "ujian-tampilan"]) add(`kunci-${id}`, id);

add("masuk", "masuk", { server: true }, [["salah", fill({ email: "a@b.test", password: PASSWORD })], ["lihat", poke(".entry button", 0, false)]]);
add("masuk-kosong", "masuk", { server: true }, [["galat", send], ["fokus", (page) => page.locator("[name=email]").focus()]]);
add("masuk-tunggu", "masuk", { server: true, hang: ["login"] }, [["tunggu", fill({ email: "a@b.test", password: PASSWORD })]]);
add("daftar", "daftar", { server: true }, [["galat", fill({ email: "salah", password: "a" })]]);
add("lupa", "lupa", { server: true, api: { forgot: { status: 204 } } }, [["terkirim", fill({ email: "a@b.test" })]]);
add("atur", "atur-ulang/contoh", { server: true, api: { reset: { status: 410, json: {} } } }, [["basi", fill({ password: PASSWORD })]]);
add("atur-beres", "atur-ulang/contoh", { server: true, api: { reset: { status: 204 } } }, [["beres", fill({ password: PASSWORD })]]);
add("kenalan", "kenalan", { user: newcomer }, [["galat", fill({ username: "a b" })]]);
add("server-mati", "masuk", {}, [["ulang", send]]);

add("akun", "akun", { user: someone, saved: work }, [["foto", pressIfThere(/foto/i)]]);
add("akun-memuat", "akun", { server: true, hang: ["session"] });
add("akun-baru", "akun", { user: someone });
/** The exam while its answer is on the way: the check never comes back and the wait that follows is skipped. */
add("ujian-sibuk", "ujian-tampilan", { saved: passed(EVERY) }, [["mulai", press("Mulai ujian")], ["sebentar", async (page) => {
  await page.evaluate(() => { Promise.allSettled = () => new Promise(() => {}); const later = setTimeout; window.setTimeout = (run, ms, ...rest) => (ms === 1500 ? 0 : later(run, ms, ...rest)); });
  await page.locator(".dock .go").click(); await page.waitForTimeout(100);
}]]);
add("admin", "admin", { user: someone, saved: work }, [
  ["tanya terima", async (page) => { await page.getByRole("button", { name: "Terima", exact: true }).first().click(); await page.waitForTimeout(1200); }],
  ["nggak jadi", async (page) => { await page.getByRole("button", { name: "Nggak jadi" }).click(); await page.waitForTimeout(1200); }],
  ["tanpa catatan", (page) => page.getByRole("button", { name: "Minta perbaikan" }).first().click()],
]);
add("admin-kosong", "admin", { user: someone, saved: work, api: { "admin/projects": { status: 200, json: [] } } });
add("admin-galat", "admin", { user: someone, saved: work, api: { "admin/projects": { status: 500, json: {} } } });
add("admin-tolak", "admin", { user: someone, saved: work, api: { "admin/projects/p1": { status: 409, json: {} }, "admin/projects/p1/verdict": { status: 409, json: {} } } }, [["ditolak server", async (page) => { await page.locator("textarea").first().fill("Rapikan jaraknya."); await page.getByRole("button", { name: "Minta perbaikan" }).first().click(); await page.waitForTimeout(500); }]]);
add("foto", "akun", { user: someone, saved: work, api: { photo: { status: 500, json: {} } } }, [
  ["potong", async (page) => { await page.locator("input[type=file]").first().setInputFiles({ name: "a.png", mimeType: "image/png", buffer: PNG }); await page.locator("dialog[open]").waitFor(); }],
  ["gagal kirim", async (page) => { await page.locator("dialog[open] .go").click(); await page.waitForTimeout(400); }],
]);
add("foto-rusak", "akun", { user: someone, saved: work }, [["rusak", async (page) => { await page.locator("input[type=file]").first().setInputFiles({ name: "a.png", mimeType: "image/png", buffer: Buffer.from("bukan gambar") }); await page.waitForTimeout(300); }]]);

add("proyek-ditolak", "proyek/frontend", { user: someone, saved: work, projects: [sent("returned", "Betulkan.")] }, [["ditolak server", async (page) => {
  await page.route("**/api/projects", (to) => (to.request().method() === "GET" ? to.fallback() : to.fulfill({ status: 409, json: {} })));
  await page.locator("[name=story]").fill("Beres."); await send(page); await page.waitForTimeout(300);
}]]);
const PROJECTS = { siap: [], menunggu: [sent("waiting")], perbaikan: [sent("returned", "Di HP kecil menunya keluar layar.\nCek lebar gambarnya.")], diterima: [sent("accepted", "Rapi.")] };
for (const [id, projects] of Object.entries(PROJECTS)) add(`proyek-${id}`, "proyek/frontend", { user: someone, saved: passed([...EVERY, ...EXAMS, ...(id === "diterima" ? ["proyek-frontend"] : [])]), projects }, id === "menunggu" ? [["batal", press("Batalkan kiriman")]] : id === "siap" ? [["galat", send]] : []);
add("proyek-belum", "proyek/frontend", { user: someone, saved: known });

for (const [id, route, places] of [["menu", ""], ["pohon", "skill"], ["catatan", "catatan"], ["ujian", "ujian-tampilan"], ["materi", "isi", at("isi", 1)]]) add(`berakhir-${id}`, route, { server: true, saved: passed(EVERY), places, ended: true, late: 700 });
add("ujian-pintu", "ujian-tampilan", { saved: known });
add("ujian-lagi", "ujian-tampilan", { saved: tried });
for (const exam of EXAMS.slice(0, 2)) add(exam, exam, { saved: passed(EVERY) }, [["mulai", press("Mulai ujian")], ...[1, 2, 3, 4, 5, 6].map((i) => [`kasus ${i} dikumpulkan`, (page) => page.locator(".dock .go").click()])]);

for (const lesson of all) for (let part = 0; part < lesson.sceneCount; part++) {
  // The queue of cats runs on a timer, so there the test holds the clock.
  add(`${lesson.id}-${part + 1}`, lesson.id, { saved: passed(EVERY), places: part ? at(lesson.id, part) : [], queue: lesson.id === "jarak" && part === 4 }, [...(part === 0 ? [["tutup panduan", key("Escape")]] : []), ...(ANSWERS[lesson.id]?.[part + 1] ?? [])]);
}
for (const lesson of web) {
  add(`teori-${lesson.id}`, lesson.id, { saved: passed(EVERY), places: at(lesson.id, 2) }, [["buka", pressIfThere("Teori", (page) => page.locator("header"))], ...[1, 2, 3, 4].map((i) => [`kartu ${i + 1}`, async (page) => {
    const tab = page.locator("dialog[open] .tabs button").nth(i);
    if (await tab.count()) { await tab.click(); await page.locator("dialog[open] .choices button").last().click().catch(() => {}); }
  }])]);
  add(`tamat-${lesson.id}`, lesson.id, { saved: [...passed(["penjawab"]), ...passed(EVERY).filter((one) => one.lesson !== lesson.id)], places: at(lesson.id, lesson.sceneCount - 1) }, lesson.id === "bengkel" ? [] : [...(ANSWERS[lesson.id]?.[lesson.sceneCount] ?? []), ["tamat", finish]]);
}

/** Which part of the app a state belongs to, in the words `bun run cek` plans with. */
const LESSONS = new Set(EVERY), PAGES = { "": "menu", skill: "tree", catatan: "notes" };
const groupOf = (state) => PAGES[state.route] ?? (state.route.startsWith("ujian-") ? "exam" : LESSONS.has(state.route) ? `lesson:${state.route}` : "gate");

/** Opens one state in a context of its own. Time and chance are fixed, so two builds are asked the same questions. */
async function open(browser, url, state) {
  const origin = new URL(url).origin, context = await browser.newContext({ viewport: { width: 1395, height: 700 }, serviceWorkers: "block" });
  context.setDefaultTimeout(7000);
  const waiting = sent("waiting"), answers = {
    session: { user: state.user ?? null, google: true }, sync: { seq: 1, events: [], places: [], more: false }, projects: state.projects ?? [],
    "admin/projects": [waiting, { ...waiting, id: "p2", username: "raka" }, { ...waiting, id: "p3", status: "accepted" }, { ...waiting, id: "p4", status: "returned", remark: "Perbaiki." }],
  };
  await context.route("**/*", (to) => {
    const asked = new URL(to.request().url());
    if (asked.origin !== origin) return asked.protocol.startsWith("http") ? to.abort() : to.continue();
    if (!asked.pathname.startsWith("/api/")) return to.continue();
    if (!state.user && !state.server) return to.abort();
    const name = asked.pathname.slice(5);
    // Left unanswered on purpose, to see the screen while it waits.
    if (state.hang?.includes(name)) return;
    if (state.api?.[name]) return to.fulfill(state.api[name]);
    return answers[name] ? to.fulfill({ json: answers[name] }) : to.fulfill({ status: name === "login" ? 401 : 404, json: {} });
  });
  await context.addInitScript(([journal, places, now, ended]) => {
    if (!sessionStorage.getItem("set")) {
      sessionStorage.setItem("set", "1");
      localStorage.setItem("rpn.learn.settings.v1", JSON.stringify({ texture: "full", size: "normal", motion: "off" }));
      localStorage.setItem("rpn.learn.journal.v1", journal); localStorage.setItem("rpn.learn.place.v1", places);
      // A session that ended by itself leaves these behind.
      if (ended) { localStorage.setItem("rpn.learn.sync.v1", JSON.stringify({ account: "u1", sent: [], seq: 0 })); localStorage.setItem("rpn.learn.left.v1", JSON.stringify({ u1: [] })); }
    }
    let seed = 7;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const RealDate = Date;
    window.Date = class extends RealDate { constructor(...args) { super(...(args.length ? args : [now])); } static now() { return now; } };
  }, [JSON.stringify(state.saved ?? []), JSON.stringify(state.places ?? []), NOW, !!state.ended]);
  const page = await context.newPage(), errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // The page's timers answer to the test, so what a screen does a moment later can be brought about at once.
  await page.clock.install({ time: NOW - 60000 });
  if (state.queue) await page.clock.pauseAt(NOW);
  await page.goto(`${origin}/#/${state.route}`);
  await page.locator("h1,.form [role=status]").first().waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready);
  if (!state.queue) await page.waitForTimeout(state.late ?? 250);
  return { page, errors, close: () => context.close() };
}

/** Lets the page take in a change. Where the test holds the clock, the clock is what moves it on. */
const rest = (page, state) => (state.queue ? page.clock.runFor(200) : page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))));

/** Runs the timers of the next second, such as the tick that appears a moment after a preview changes. */
const settle = (page, state) => page.clock.runFor(state.queue ? 200 : 1000);

/** Shown whatever the page says: the arrow to the next lesson comes and goes with where the map stands, which follows from every size the window had before. */
const SHOWN = "button[class*=pointer]";

/** `only` holds parts of ids, or a whole id followed by `=`. `groups` holds the words of groupOf. */
const pick = ({ only = [], groups = null } = {}) => STATES.filter((state) => (!only.length || only.some((one) => (one.endsWith("=") ? state.id === one.slice(0, -1) : state.id.includes(one)))) && (!groups || groups.includes(groupOf(state))));

module.exports = { STATES, SHOWN, groupOf, open, rest, settle, pick };
