#!/usr/bin/env node
/**
 * The defects U1 to U7, U9 and U12 from docs/design/visual-audit.md, measured so they stay fixed.
 * The API is made up in the browser, so no server or database is needed besides the app.
 *   node tests/visual-defects.cjs --url http://127.0.0.1:4730
 */
const { safeUrl, loadPlaywright, chromiumPath } = require("./browser.cjs");

const at = process.argv.indexOf("--url");
const url = safeUrl(at > 0 ? process.argv[at + 1] : "http://127.0.0.1:4730").replace(/\/$/, "");
const VIEWS = [[942, 472], [1395, 700], [360, 740], [320, 568]];
const passed = (...lessons) => lessons.map((lesson, i) => ({ id: `defect-${lesson}`, v: 1, at: new Date(Date.now() - 60000 + i).toISOString(), lesson, scene: "akhir", kind: "passed" }));
const STATES = { guest: [], going: passed("penjawab", "isi", "struktur"), exam: passed("penjawab", "isi", "struktur", "alamat") };
const user = { id: "u1", email: "tes@contoh.test", username: "tes", admin: false, photo: null };
const project = { id: "p1", trunk: "frontend", live_url: "https://a.contoh.test", code_url: "https://b.contoh.test", story: "", status: "waiting", remark: null, sent_at: new Date().toISOString(), decided_at: null };

async function open(browser, [width, height], route, { size = "normal", journal = [], signedIn = false, late = [], tap } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 700, isMobile: width < 700, serviceWorkers: "block" });
  await context.route("**/api/**", async (to) => {
    const path = new URL(to.request().url()).pathname;
    if (path === "/api/session") return to.fulfill({ json: { user: signedIn ? user : null, google: false } });
    if (path === "/api/sync") { await new Promise((done) => setTimeout(done, 600)); return to.fulfill({ json: { seq: 1, events: late, places: [], more: false } }); }
    if (path === "/api/projects") return to.fulfill({ json: [project] });
    return to.fulfill({ status: 404, body: "" });
  });
  await context.addInitScript(([size, journal]) => {
    localStorage.setItem("rpn.learn.settings.v1", JSON.stringify({ texture: "full", motion: "on", size }));
    if (journal.length) localStorage.setItem("rpn.learn.journal.v1", JSON.stringify(journal));
  }, [size, journal]);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.goto(url + route);
  await page.locator("h1").first().waitFor({ state: "attached" });
  if (tap) await page.locator(".node.sub", { hasText: tap }).click();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  return page;
}

/** Chips past their button, a panel that slides sideways, and controls or edges over the names that matter. */
const tree = () => {
  const box = (one) => { const r = one.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const meet = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2;
  const panel = document.querySelector(".about"), pane = box(document.querySelector(".pane")), strip = box(document.querySelector(".strip.status"));
  const bad = [...document.querySelectorAll(".needed button")].filter((one) => box(one.querySelector("small")).r > box(one).r || box(one.querySelector("span")).r > box(one).r).map((one) => `U1 ${one.textContent}`);
  if (panel.scrollWidth > panel.clientWidth) bad.push(`U1 panel ${panel.scrollWidth} > ${panel.clientWidth}`);
  const pointer = document.querySelector(".pointer"), covers = [...document.querySelectorAll(".tools button, #legend"), ...(pointer.hidden ? [] : [pointer])];
  const cat = document.querySelector(".guide-cat img"), name = document.querySelector(".node[aria-pressed=true] .name");
  for (const [what, one] of [["kucing", cat], ["nama", name]]) {
    const r = box(one);
    // Other names may slide under the buttons, as on any map. The one to play next may not.
    for (const cover of covers) if (meet(r, box(cover))) bad.push(`U4/U5 ${cover.textContent || "panah"} di atas ${what}`);
    if (r.l < pane.l - 1 || r.r > pane.r + 1 || r.t < strip.b - 1 || r.b > pane.b + 1) bad.push(`U4 ${what} terpotong ${JSON.stringify(Object.values(r).map(Math.round))} di ${JSON.stringify(Object.values(pane).map(Math.round))}`);
  }
  return { bad, chosen: panel.querySelector("h2").textContent };
};

async function main() {
  const browser = await loadPlaywright().chromium.launch({ executablePath: chromiumPath(), args: ["--disable-gpu"] });
  const jobs = [], found = [];
  const job = (name, run) => jobs.push(async () => { try { for (const one of await run()) found.push(`${name}: ${one}`); } catch (error) { found.push(`${name}: ${error.message.split("\n")[0]}`); } });
  const visit = async (view, route, options, look) => { const page = await open(browser, view, route, options); try { return await look(page); } finally { await page.context().close(); } };
  for (const view of VIEWS) for (const size of ["normal", "big"]) {
    for (const [state, journal] of Object.entries(STATES)) job(`tree ${state} ${view} ${size}`, () => visit(view, "/#/skill", { size, journal }, async (page) => (await page.evaluate(tree)).bad));
    job(`akun ${view} ${size}`, () => visit(view, "/#/akun", { size, signedIn: true }, (page) => page.evaluate(() => {
      const bad = [], own = document.querySelector("[data-trunks]").getBoundingClientRect();
      const names = [...document.querySelectorAll("[data-trunks]>.trunk")].map((one) => { const range = document.createRange(); range.selectNodeContents(one.children[1]); return [one.children[1].textContent, range.getBoundingClientRect()]; });
      names.forEach(([a, r], i) => { if (r.right > own.right + 1) bad.push(`U6 ${a} keluar`); const [b, next] = names[i + 1] ?? []; if (next && Math.abs(next.top - r.top) < 40 && next.left > r.left && next.left - r.right < 4) bad.push(`U6 ${a} dan ${b} berjarak ${(next.left - r.right).toFixed(1)}`); });
      return bad;
    })));
  }
  for (const view of VIEWS) {
    job(`progres terlambat ${view}`, () => visit(view, "/#/skill", { signedIn: true, late: STATES.exam }, async (page) => {
      await page.waitForFunction(() => localStorage.getItem("rpn.learn.journal.v1")?.includes("alamat"));
      // The cat walks over once its new place is known.
      await page.waitForTimeout(3200);
      const { bad, chosen } = await page.evaluate(tree);
      return [...bad, ...(chosen === "Isi halaman" ? [] : [`U2 memilih ${chosen}`])];
    }));
    job(`proyek menunggu ${view}`, () => visit(view, "/#/proyek/frontend", { signedIn: true }, async (page) => ((await page.getByRole("heading", { name: "Lagi diperiksa" }).count()) === 1 ? [] : ["U3 status harus tampil sekali"])));
    job(`atur ulang ${view}`, () => visit(view, "/#/atur-ulang/contoh", {}, async (page) => ((await page.getByRole("heading", { name: "Semua perangkat keluar" }).count()) === 1 ? [] : ["U3 peringatan harus tampil sekali"])));
  }
  job("pilihan sendiri", () => visit([1395, 700], "/#/skill", { signedIn: true, late: STATES.exam, tap: "Yang menjawab" }, async (page) => {
    // Someone who already chose keeps that choice when their progress arrives.
    await page.waitForFunction(() => localStorage.getItem("rpn.learn.journal.v1")?.includes("alamat"));
    const { chosen } = await page.evaluate(tree);
    return chosen === "Yang menjawab" ? [] : [`U2 pilihan sendiri diganti jadi ${chosen}`];
  }));
  for (const width of [320, 360, 375, 390]) job(`tautan masuk ${width}`, () => visit([width, 740], "/#/masuk", {}, (page) => page.evaluate(() => {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('header [href="#/daftar"]'));
    const gap = document.querySelector("header .gear").getBoundingClientRect().left - range.getBoundingClientRect().right;
    return gap < 4 ? [`U12 jarak ke tombol pengaturan ${Math.round(gap)}`] : [];
  })));
  job("terkunci", () => visit([942, 472], "/#/bengkel", {}, async (page) => {
    // The needs are rows now, so none can be joined with "dan" twice. Every one has to be there.
    const needs = await page.locator(".form li b").allTextContents(), text = await page.locator(".form").textContent();
    return needs.join() === "Pecah yang numpuk,Foto yang hilang,Muat di HP teman" && !/ dan .* dan /.test(text) ? [] : [`U9 ${needs.join()}: ${text}`];
  }));
  job("celah di belakang huruf", () => visit([1395, 700], "/#/skill", {}, (page) => page.evaluate(async () => {
    const mark = document.querySelector(".node[aria-pressed=true] .hex b").getBoundingClientRect(), paper = document.querySelector("canvas.tears"), own = paper.getBoundingClientRect(), scale = paper.width / own.width;
    const x = Math.round((mark.left + mark.width / 2 - own.left) * scale), y = Math.round((mark.top + mark.height / 2 - 9 - own.top) * scale);
    let holes = 0;
    for (let i = 0; i < 180; i++) { const { data } = paper.getContext("2d").getImageData(x, y, 1, Math.round(18 * scale)); for (let j = 3; j < data.length; j += 4) if (data[j] < 20) { holes++; break; } await new Promise((done) => setTimeout(done, 83)); }
    return holes ? [`U7 ${holes} dari 180 gambar bercelah`] : [];
  })));
  const total = jobs.length;
  await Promise.all(Array.from({ length: 4 }, async () => { for (let next; (next = jobs.shift());) await next(); }));
  await browser.close();
  found.sort().forEach((one) => console.log(`GAGAL ${one}`));
  console.log(`${total} pemeriksaan, ${found.length} cacat`);
  if (found.length) process.exitCode = 1;
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
