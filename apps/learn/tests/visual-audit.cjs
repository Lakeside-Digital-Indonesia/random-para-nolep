#!/usr/bin/env node
/**
 * F01 visual audit capture script.
 * Captures all screen types of apps/learn across the 4 required viewports
 * (942x472, 1395x700, 360x740, 320x568) and saves PNGs plus index.json
 * outside the git repository.
 *
 * Refuses ports 4500 and 4600 (via tests/browser.cjs safeUrl and explicit API port check).
 * Separate from `bun test` (.cjs).
 *
 * Usage:
 *   apps/learn/tests/api.sh f01 4731 4730
 *   RPN_API=http://127.0.0.1:4731 bun run --cwd apps/learn build
 *   RPN_API=http://127.0.0.1:4731 bunx --cwd apps/learn vite preview --host 127.0.0.1 --port 4730 --strictPort
 *   RPN_API=http://127.0.0.1:4731 bunx --cwd apps/learn vite --host 127.0.0.1 --port 4732 --strictPort
 *   node apps/learn/tests/visual-audit.cjs --prod-url http://127.0.0.1:4730 --dev-url http://127.0.0.1:4732 --api-port 4731 --out /path/outside/repo
 */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execSync } = require("node:child_process");
const { safeUrl, loadPlaywright, chromiumPath } = require("./browser.cjs");

const VIEWPORTS = [
  { id: "942x472", width: 942, height: 472, touch: false },
  { id: "1395x700", width: 1395, height: 700, touch: false },
  { id: "360x740", width: 360, height: 740, touch: true },
  { id: "320x568", width: 320, height: 568, touch: true },
];

const SAMPLE_PASSWORD = "kucing suka ngoding";
const ADMIN_EMAIL = "admin@admin.com";
const ADMIN_PASSWORD = "admin123";
const SETTINGS_KEY = "rpn.learn.settings.v1";
const JOURNAL_KEY = "rpn.learn.journal.v1";
const PLACE_KEY = "rpn.learn.place.v1";

function parseArgs(argv) {
  const opts = {
    prodUrl: "http://127.0.0.1:4730",
    devUrl: "http://127.0.0.1:4732",
    apiPort: 4731,
    outDir: path.join(os.tmpdir(), "rpn-f01-screenshots"),
    only: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === "--prod-url") opts.prodUrl = next().replace(/\/$/, "");
    else if (arg === "--dev-url") opts.devUrl = next().replace(/\/$/, "");
    else if (arg === "--api-port") opts.apiPort = Number(next());
    else if (arg === "--out") opts.outDir = path.resolve(next());
    else if (arg === "--only") opts.only = new Set(next().split(",").map((s) => s.trim()).filter(Boolean));
    else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node apps/learn/tests/visual-audit.cjs [--prod-url URL] [--dev-url URL] [--api-port PORT] [--out DIR] [--only id1,id2]");
      process.exit(0);
    } else throw new Error(`Unknown option: ${arg}`);
  }
  safeUrl(opts.prodUrl);
  safeUrl(opts.devUrl);
  if (!Number.isInteger(opts.apiPort) || opts.apiPort < 1024 || opts.apiPort > 65535) {
    throw new Error(`Invalid --api-port: ${opts.apiPort}`);
  }
  safeUrl(`http://127.0.0.1:${opts.apiPort}`);
  return opts;
}

function ensureWritableXdg() {
  const base = path.join(os.tmpdir(), "rpn-chromium-xdg");
  for (const [key, fallback] of [
    ["XDG_CONFIG_HOME", path.join(base, "config")],
    ["XDG_CACHE_HOME", path.join(base, "cache")],
  ]) {
    const cur = process.env[key];
    try {
      if (cur) fs.accessSync(cur, fs.constants.W_OK);
      else fs.accessSync(path.join(os.homedir(), key === "XDG_CONFIG_HOME" ? ".config" : ".cache"), fs.constants.W_OK);
    } catch {
      fs.mkdirSync(fallback, { recursive: true });
      process.env[key] = fallback;
    }
  }
}

async function dismissBrief(page) {
  const btn = page.locator('dialog.guide[open][aria-label="Cara main"]').getByRole("button", { name: "Paham" });
  if (await btn.count()) {
    await btn.click();
    await page.locator('dialog.guide[open]').waitFor({ state: "hidden" });
  }
}

async function openBrief(page) {
  const dlg = page.locator('dialog.guide[open][aria-label="Cara main"]');
  if (!(await dlg.count())) {
    await page.getByRole("button", { name: "Cara main" }).click();
    await dlg.waitFor({ state: "visible" });
  }
}

/** Answers the last scene of "isi", so the finish poster comes from playing. A bookmark past the end starts the lesson over. */
async function finishIsi(page) {
  const answers = [["judul utama", "h1"], ["cuma ada di penutup", "/"], ["Tag untuk foto", "img"], ["kalimat biasa", "p"], ["Nama file foto", "src"]];
  const done = page.getByRole("button", { name: "Selesai", exact: true });
  for (let i = 0; i < answers.length && !(await done.isEnabled()); i++) {
    const ask = await page.locator('label[for="ingat"]').textContent();
    const answer = answers.find(([part]) => ask.includes(part))?.[1];
    if (!answer) throw new Error(`No answer for "${ask}"`);
    await page.locator("#ingat").fill(answer);
    await page.getByRole("button", { name: "Cek", exact: true }).click();
  }
  await done.click();
}

/** The tree picks its starting skill before progress arrives, so a fresh browser needs a second visit to show the usual state. */
async function secondVisit(page) {
  await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key) || "[]").length > 0, JOURNAL_KEY);
  await page.reload({ waitUntil: "domcontentloaded" });
}

async function waitReady(page, extraMs = 260) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = [...document.querySelectorAll("img")];
    await Promise.all(
      imgs.map((img) =>
        img.complete ? Promise.resolve() : new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        })
      )
    );
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  if (extraMs > 0) await page.waitForTimeout(extraMs);
  // An entrance caught halfway looks like clipped text: the instruction box wipes in from the left in 7 steps.
  // Loops never end, so only animations with an end are waited for.
  await page.evaluate(() => Promise.race([
    Promise.all(document.getAnimations().filter((one) => one.effect && one.effect.getComputedTiming().endTime !== Infinity).map((one) => one.finished.catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, 4000)),
  ]));
}

function mkPassed(lessons) {
  const now = new Date().toISOString();
  return lessons.map((lesson, i) => ({
    id: `f01-pass-${lesson}-${i}`,
    v: 1,
    at: now,
    lesson,
    scene: "akhir",
    kind: "passed",
  }));
}

async function newCtx(browser, { viewport, settings = { texture: "full", motion: "on", size: "normal" }, journal = [], places = [], blockApi = false }) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: viewport.touch,
    isMobile: viewport.touch,
    reducedMotion: settings.motion === "off" ? "reduce" : "no-preference",
    serviceWorkers: "block",
  });
  if (blockApi) {
    await context.route("**/api/**", (route) => route.abort("connectionrefused"));
  }
  await context.addInitScript(
    ({ settingsKey, journalKey, placeKey, initialSettings, initialJournal, initialPlaces }) => {
      try {
        localStorage.setItem(settingsKey, JSON.stringify(initialSettings));
        if (initialJournal.length) localStorage.setItem(journalKey, JSON.stringify(initialJournal));
        if (initialPlaces.length) localStorage.setItem(placeKey, JSON.stringify(initialPlaces));
      } catch {}
    },
    {
      settingsKey: SETTINGS_KEY,
      journalKey: JOURNAL_KEY,
      placeKey: PLACE_KEY,
      initialSettings: settings,
      initialJournal: journal,
      initialPlaces: places,
    }
  );
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  return { context, page, errors };
}

async function apiLogin(apiOrigin, email, password) {
  const res = await fetch(`${apiOrigin}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`API login failed for ${email}: HTTP ${res.status}`);
  const setCookie = res.headers.getSetCookie?.() ?? [res.headers.get("set-cookie")].filter(Boolean);
  const cookieHeader = setCookie.map((c) => c.split(";")[0]).join("; ");
  const cookies = setCookie.map((raw) => {
    const pair = raw.split(";")[0];
    const eq = pair.indexOf("=");
    return { name: pair.slice(0, eq), value: pair.slice(eq + 1) };
  });
  return { cookies, cookieHeader };
}

async function apiJson(apiOrigin, cookieHeader, method, route, body) {
  const res = await fetch(`${apiOrigin}${route}`, {
    method,
    headers: {
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch {}
  return { status: res.status, json, text, headers: res.headers };
}

async function applyAuth(context, prodUrl, cookies) {
  const u = new URL(prodUrl);
  await context.addCookies(
    cookies.map((c) => ({
      name: c.name,
      value: c.value,
      domain: u.hostname,
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    }))
  );
}

async function measure(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const scrollW = Math.max(doc.scrollWidth, body ? body.scrollWidth : 0);
    const clientW = doc.clientWidth;
    const overflowX = Math.round((scrollW - clientW) * 100) / 100;
    const h1 = document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim().slice(0, 80) || "";
    const hasDialog = !!document.querySelector("dialog[open]");
    return { scrollW, clientW, overflowX, h1, hasDialog, title: document.title };
  });
}

async function verifyServers(opts) {
  const apiOrigin = `http://127.0.0.1:${opts.apiPort}`;
  // Confirm API port is alive and proxy on prodUrl forwards to it (not 4600).
  const direct = await fetch(`${apiOrigin}/api/session`);
  if (!direct.ok) throw new Error(`Test API on ${apiOrigin} returned HTTP ${direct.status}`);
  const viaProxy = await fetch(`${opts.prodUrl}/api/session`);
  if (!viaProxy.ok) throw new Error(`Preview proxy on ${opts.prodUrl}/api/session returned HTTP ${viaProxy.status}`);
  const auth = await apiLogin(apiOrigin, "contoh_baru@contoh.test", SAMPLE_PASSWORD);
  const proxyCheck = await fetch(`${opts.prodUrl}/api/session`, { headers: { Cookie: auth.cookieHeader } });
  const proxyJson = await proxyCheck.json();
  if (proxyJson?.user?.username !== "contoh_baru") {
    throw new Error(`Preview proxy at ${opts.prodUrl} does not match test API at ${apiOrigin}. Refusing to continue.`);
  }
  await fetch(`${apiOrigin}/api/logout`, { method: "POST", headers: { Cookie: auth.cookieHeader } });
  // Check dev server responds
  const devCheck = await fetch(opts.devUrl);
  if (!devCheck.ok) throw new Error(`Dev server on ${opts.devUrl} returned HTTP ${devCheck.status}`);
}

function getGitSha() {
  try {
    return execSync("git rev-parse HEAD", { encoding: "utf8", cwd: __dirname }).trim();
  } catch {
    return "unknown";
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  fs.mkdirSync(opts.outDir, { recursive: true });
  await verifyServers(opts);

  const apiOrigin = `http://127.0.0.1:${opts.apiPort}`;
  const sha = getGitSha();
  ensureWritableXdg();
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({
    executablePath: chromiumPath(),
    args: ["--disable-gpu", "--num-raster-threads=1"],
  });

  const manifest = {
    sha,
    generatedAt: new Date().toISOString(),
    prodUrl: opts.prodUrl,
    devUrl: opts.devUrl,
    apiOrigin,
    viewports: VIEWPORTS,
    screenshots: [],
    skipped: [],
    errors: [],
  };

  // Pre-login reusable sample sessions against test API (rpn_tes_f01 only).
  const sessions = {};
  const loginSample = async (key, email, password = SAMPLE_PASSWORD) => {
    sessions[key] = await apiLogin(apiOrigin, email, password);
  };
  await loginSample("jalan", "contoh_jalan@contoh.test");
  await loginSample("tes_ulang", "contoh_tes_ulang@contoh.test");
  await loginSample("lulus", "contoh_lulus@contoh.test");
  await loginSample("siap_proyek", "contoh_siap_proyek@contoh.test");
  await loginSample("admin", ADMIN_EMAIL, ADMIN_PASSWORD);

  // Create one account without username for #/kenalan screenshot (only in rpn_tes_f01).
  let kenalanSession = null;
  const kenalanEmail = "f01kenalan@contoh.test";
  try {
    const res = await apiJson(apiOrigin, "", "POST", "/api/signup", { email: kenalanEmail, password: SAMPLE_PASSWORD });
    if (res.status === 200 || res.status === 201) {
      const setCookie = res.headers.getSetCookie?.() ?? [res.headers.get("set-cookie")].filter(Boolean);
      const cookies = setCookie.map((raw) => {
        const pair = raw.split(";")[0];
        const eq = pair.indexOf("=");
        return { name: pair.slice(0, eq), value: pair.slice(eq + 1) };
      });
      kenalanSession = { cookies, email: kenalanEmail };
    } else if (res.status === 409) {
      const auth = await apiLogin(apiOrigin, kenalanEmail, SAMPLE_PASSWORD);
      kenalanSession = { cookies: auth.cookies, email: kenalanEmail };
    } else {
      manifest.skipped.push({ screen: "kenalan", reason: `Signup test API returned HTTP ${res.status}` });
    }
  } catch (err) {
    manifest.skipped.push({ screen: "kenalan", reason: String(err.message || err) });
  }

  const runScreen = async (spec) => {
    if (opts.only && !opts.only.has(spec.id)) return;
    if (spec.skip) {
      manifest.skipped.push({ screen: spec.id, route: spec.route, reason: spec.skip });
      return;
    }
    const baseUrl = spec.source === "dev" ? opts.devUrl : opts.prodUrl;
    await Promise.all(VIEWPORTS.map(async (vp) => {
      const { context, page, errors } = await newCtx(browser, {
        viewport: vp,
        settings: spec.settings,
        journal: spec.journal,
        places: spec.places,
        blockApi: spec.blockApi,
      });
      try {
        if (spec.session) await applyAuth(context, opts.prodUrl, spec.session.cookies);
        await page.goto(`${baseUrl}${spec.route}`, { waitUntil: "domcontentloaded" });
        await waitReady(page, spec.waitMs ?? 300);
        if (spec.setup) {
          await spec.setup(page, vp);
          await waitReady(page, spec.afterMs ?? 250);
        }
        const metrics = await measure(page);
        // A picture of the wrong state is worse than none.
        if (metrics.hasDialog !== !!spec.dialog) throw new Error(`Expected dialog open: ${!!spec.dialog}, got ${metrics.hasDialog}`);
        if (spec.expect) await page.getByText(spec.expect).filter({ visible: true }).first().waitFor();
        const file = `${spec.id}__${vp.id}.png`;
        await page.screenshot({ path: path.join(opts.outDir, file), fullPage: spec.fullPage ?? false, animations: "allow" });
        manifest.screenshots.push({
          file,
          sha,
          capturedAt: new Date().toISOString(),
          screen: spec.id,
          group: spec.group,
          source: spec.source,
          devOnly: spec.source === "dev",
          viewport: vp.id,
          route: spec.route,
          account: spec.account,
          dataState: spec.dataState,
          settings: spec.settings ?? { texture: "full", motion: "on", size: "normal" },
          overflowX: metrics.overflowX,
          scrollW: metrics.scrollW,
          clientW: metrics.clientW,
          h1: metrics.h1,
          hasDialog: metrics.hasDialog,
          reproduce: spec.reproduce,
        });
        if (errors.length) manifest.errors.push({ file, errors });
      } catch (err) {
        manifest.errors.push({ screen: spec.id, viewport: vp.id, error: String(err.stack || err.message || err) });
      } finally {
        await context.close();
      }
    }));
  };

  const DEFAULT_SETTINGS = { texture: "full", motion: "on", size: "normal" };
  const CALM_BIG = { texture: "off", motion: "off", size: "big" };
  const nowIso = new Date().toISOString();

  // Phase 1: static, guest, sample-account & ready project screens
  const phase1 = [
    // Menu
    { id: "menu-baru", group: "menu", source: "prod", route: "/", account: "tamu", dataState: "segar (localStorage kosong)", reproduce: "Buka / dengan localStorage kosong." },
    { id: "menu-jalan", group: "menu", source: "prod", route: "/", account: "contoh_jalan", session: sessions.jalan, dataState: "2 lulus, alamat bagian 4, 1 tebakan salah", reproduce: "Masuk contoh_jalan, buka /." },
    { id: "menu-tes-ulang", group: "menu", source: "prod", route: "/", account: "contoh_tes_ulang", session: sessions.tes_ulang, dataState: "perlu tes ulang", reproduce: "Masuk contoh_tes_ulang, buka /." },
    { id: "menu-lulus", group: "menu", source: "prod", route: "/", account: "contoh_lulus", session: sessions.lulus, dataState: "9 materi lulus, siap ujian", reproduce: "Masuk contoh_lulus, buka /." },
    { id: "menu-siap-proyek", group: "menu", source: "prod", route: "/", account: "contoh_siap_proyek", session: sessions.siap_proyek, dataState: "ujian lulus, siap kirim proyek", reproduce: "Masuk contoh_siap_proyek, buka /." },
    { id: "menu-calm-big", group: "menu", source: "prod", route: "/", account: "contoh_jalan", session: sessions.jalan, settings: CALM_BIG, dataState: "Tekstur Mati, Gerak Mati, Huruf Besar", reproduce: "Masuk contoh_jalan, atur Tekstur=Mati, Gerak=Mati, Ukuran huruf=Besar, buka /." },

    // Pengaturan dialog
    {
      id: "pengaturan-dialog", group: "dialog", source: "prod", route: "/", account: "tamu", dataState: "dialog Pengaturan terbuka", dialog: true,
      setup: async (page) => { await page.getByRole("button", { name: "Pengaturan tampilan" }).click(); },
      reproduce: "Buka /, klik tombol Pengaturan tampilan (ikon slider di header).",
    },

    // Skill tree
    { id: "skill-baru", group: "skill-tree", source: "prod", route: "/#/skill", account: "tamu", dataState: "segar (localStorage kosong)", waitMs: 500, reproduce: "Buka /#/skill dengan localStorage kosong." },
    { id: "skill-jalan", group: "skill-tree", source: "prod", route: "/#/skill", account: "contoh_jalan", session: sessions.jalan, dataState: "2 lulus (isi, struktur), alamat berjalan", waitMs: 500, setup: secondVisit, afterMs: 500, reproduce: "Masuk contoh_jalan, buka /#/skill, muat ulang." },
    { id: "skill-lulus", group: "skill-tree", source: "prod", route: "/#/skill", account: "contoh_lulus", session: sessions.lulus, dataState: "9 materi lulus, ujian siap", waitMs: 500, setup: secondVisit, afterMs: 500, reproduce: "Masuk contoh_lulus, buka /#/skill, muat ulang." },
    { id: "skill-pertama", group: "skill-tree", source: "prod", route: "/#/skill", account: "contoh_lulus", session: sessions.lulus, dataState: "browser baru, progres tiba setelah pohon tampil", waitMs: 500, reproduce: "Masuk contoh_lulus di browser baru, buka /#/skill, jangan muat ulang." },
    {
      id: "skill-teks", group: "skill-tree", source: "prod", route: "/#/skill", account: "contoh_jalan", session: sessions.jalan, dataState: "mode Versi teks", waitMs: 400,
      setup: async (page) => { await page.getByRole("button", { name: "Versi teks" }).click(); },
      reproduce: "Masuk contoh_jalan, buka /#/skill, klik Versi teks.",
    },
    { id: "skill-calm-big", group: "skill-tree", source: "prod", route: "/#/skill", account: "contoh_jalan", session: sessions.jalan, settings: CALM_BIG, dataState: "Tekstur Mati, Gerak Mati, Huruf Besar", waitMs: 500, setup: secondVisit, afterMs: 500, reproduce: "Masuk contoh_jalan, atur Tekstur=Mati, Gerak=Mati, Ukuran huruf=Besar, buka /#/skill, muat ulang." },

    // Materi pembelajaran (web standar, manga penjawab, manga ramai, teori, brief, tamat, terkunci)
    { id: "materi-isi-tebak", group: "materi", source: "prod", route: "/#/isi", account: "tamu", journal: mkPassed(["penjawab"]), dataState: "scene 0 (Tebak dulu), penjawab lulus", setup: dismissBrief, reproduce: "Siapkan penjawab lulus di localStorage tamu, buka /#/isi, tutup dialog Cara main." },
    { id: "materi-isi-teori", group: "materi", source: "prod", route: "/#/isi", account: "tamu", journal: mkPassed(["penjawab"]), places: [{ lesson: "isi", at: 1, changed: nowIso }], dataState: "scene 1 (Teori)", reproduce: "Siapkan penjawab lulus dan place isi=1 di localStorage tamu, buka /#/isi." },
    {
      id: "materi-isi-brief", group: "materi", source: "prod", route: "/#/isi", account: "tamu", journal: mkPassed(["penjawab"]), dataState: "dialog Cara main terbuka", dialog: true,
      setup: openBrief,
      reproduce: "Siapkan penjawab lulus di localStorage tamu, buka /#/isi (dialog Cara main terbuka otomatis atau via tombol Cara main).",
    },
    { id: "materi-isi-tamat", group: "materi", source: "prod", route: "/#/isi", account: "tamu", journal: mkPassed(["penjawab"]), places: [{ lesson: "isi", at: 6, changed: nowIso }], dataState: "poster tamat isi, bagian terakhir dimainkan", setup: finishIsi, expect: "Bisa. Hari ini.", reproduce: "Siapkan penjawab lulus dan place isi=6 di localStorage tamu, buka /#/isi, jawab lima soal Ingat lagi, pencet Selesai." },
    { id: "materi-layar-tebak", group: "materi", source: "prod", route: "/#/layar", account: "tamu", journal: mkPassed(["penjawab", "isi", "jarak"]), dataState: "scene 0 (layar drag handle)", setup: dismissBrief, reproduce: "Siapkan penjawab, isi, jarak lulus di localStorage tamu, buka /#/layar, tutup dialog Cara main." },
    { id: "materi-penjawab", group: "materi", source: "prod", route: "/#/penjawab", account: "tamu", dataState: "manga scene 0 (Kejadian)", waitMs: 450, reproduce: "Buka /#/penjawab dengan localStorage kosong." },
    { id: "materi-ramai", group: "materi", source: "prod", route: "/#/ramai", account: "contoh_lulus", session: sessions.lulus, dataState: "manga scene 0 (Kejadian), penjawab lulus", waitMs: 450, reproduce: "Masuk contoh_lulus, buka /#/ramai." },
    { id: "materi-terkunci", group: "materi", source: "prod", route: "/#/bengkel", account: "tamu", dataState: "terkunci (syarat belum terpenuhi)", reproduce: "Buka /#/bengkel dengan localStorage kosong." },
    { id: "materi-isi-calm-big", group: "materi", source: "prod", route: "/#/isi", account: "tamu", journal: mkPassed(["penjawab"]), settings: CALM_BIG, dataState: "Tekstur Mati, Gerak Mati, Huruf Besar", setup: dismissBrief, reproduce: "Atur Tekstur=Mati, Gerak=Mati, Huruf Besar, buka /#/isi, tutup dialog Cara main." },

    // Ujian
    { id: "ujian-door", group: "ujian", source: "prod", route: "/#/ujian-isi-halaman", account: "contoh_lulus", session: sessions.lulus, dataState: "pintu ujian sebelum mulai", reproduce: "Masuk contoh_lulus, buka /#/ujian-isi-halaman." },
    {
      id: "ujian-soal", group: "ujian", source: "prod", route: "/#/ujian-isi-halaman", account: "contoh_lulus", session: sessions.lulus, dataState: "kasus 1 dari 6 (editor + preview)",
      setup: async (page) => { await page.getByRole("button", { name: "Mulai ujian" }).click(); await page.waitForSelector("textarea, .sheet", { timeout: 6000 }); },
      reproduce: "Masuk contoh_lulus, buka /#/ujian-isi-halaman, klik Mulai ujian.",
    },
    {
      id: "ujian-hasil", group: "ujian", source: "prod", route: "/#/ujian-isi-halaman", account: "tamu", journal: mkPassed(["penjawab", "isi", "struktur", "alamat"]), dataState: "hasil ujian (belum lulus) di konteks tamu",
      setup: async (page) => {
        await page.getByRole("button", { name: "Mulai ujian" }).click();
        for (let i = 0; i < 6; i++) {
          const btn = page.getByRole("button", { name: i === 5 ? "Kumpulkan" : "Kunci jawaban" });
          await btn.waitFor({ state: "visible" });
          await btn.click();
          await page.waitForTimeout(200);
        }
        await page.getByRole("heading", { name: /Belum lulus|Lulus ujian/ }).waitFor({ state: "visible" });
      },
      reproduce: "Konteks tamu, buka /#/ujian-isi-halaman, Mulai ujian, lalu kunci/kumpulkan 6 kasus tanpa mengubah kode.",
    },

    // Proyek (before mutation)
    { id: "proyek-early", group: "proyek", source: "prod", route: "/#/proyek/frontend", account: "contoh_lulus", session: sessions.lulus, dataState: "belum bisa dikirim (early)", reproduce: "Masuk contoh_lulus, buka /#/proyek/frontend." },
    { id: "proyek-ready", group: "proyek", source: "prod", route: "/#/proyek/frontend", account: "contoh_siap_proyek", session: sessions.siap_proyek, dataState: "siap dikirim (ready)", reproduce: "Masuk contoh_siap_proyek, buka /#/proyek/frontend." },

    // Akun / auth / catatan
    { id: "masuk", group: "akun", source: "prod", route: "/#/masuk", account: "tamu", dataState: "form masuk kosong", reproduce: "Buka /#/masuk sebagai tamu." },
    { id: "daftar", group: "akun", source: "prod", route: "/#/daftar", account: "tamu", dataState: "form daftar kosong", reproduce: "Buka /#/daftar sebagai tamu." },
    { id: "lupa", group: "akun", source: "prod", route: "/#/lupa", account: "tamu", dataState: "form lupa kata sandi", reproduce: "Buka /#/lupa sebagai tamu." },
    { id: "atur-ulang", group: "akun", source: "prod", route: "/#/atur-ulang/contoh-token", account: "tamu", dataState: "form kata sandi baru (token contoh)", reproduce: "Buka /#/atur-ulang/contoh-token sebagai tamu." },
    kenalanSession
      ? { id: "kenalan", group: "akun", source: "prod", route: "/#/kenalan", account: kenalanEmail, session: kenalanSession, dataState: "akun baru tanpa username", reproduce: "Daftar akun baru di rpn_tes_f01 tanpa mengisi username, buka /#/kenalan." }
      : { id: "kenalan", group: "akun", source: "prod", route: "/#/kenalan", skip: "Gagal menyiapkan akun tanpa username di rpn_tes_f01." },
    { id: "akun", group: "akun", source: "prod", route: "/#/akun", account: "contoh_jalan", session: sessions.jalan, dataState: "profil dan status sinkronisasi", reproduce: "Masuk contoh_jalan, buka /#/akun." },
    { id: "akun-off", group: "akun", source: "prod", route: "/#/masuk", account: "tamu", blockApi: true, dataState: "API diblokir di browser (status off)", reproduce: "Blokir **/api/** di browser, buka /#/masuk." },
    { id: "admin-kosong", group: "admin", source: "prod", route: "/#/admin", account: ADMIN_EMAIL, session: sessions.admin, dataState: "antrean admin kosong", reproduce: "Masuk admin@admin.com, buka /#/admin." },
    { id: "catatan-kosong", group: "catatan", source: "prod", route: "/#/catatan", account: "tamu", dataState: "belum ada tebakan meleset", reproduce: "Buka /#/catatan dengan localStorage kosong." },
    { id: "catatan-isi", group: "catatan", source: "prod", route: "/#/catatan", account: "contoh_jalan", session: sessions.jalan, dataState: "1 tebakan meleset", reproduce: "Masuk contoh_jalan, buka /#/catatan." },

    // Dev-only gallery (#/gaya)
    { id: "gaya-menu", group: "dev-gallery", source: "dev", route: "/#/gaya", account: "dev", dataState: "Menu / Baru (dev-only)", reproduce: "Jalankan vite dev, buka /#/gaya (default Menu/Baru)." },
    {
      id: "gaya-formulir", group: "dev-gallery", source: "dev", route: "/#/gaya", account: "dev", dataState: "Formulir / Salah (dev-only)",
      setup: async (page) => {
        await page.getByLabel("Contoh").selectOption("Formulir");
        await page.getByLabel("Keadaan").selectOption("Salah");
      },
      reproduce: "Jalankan vite dev, buka /#/gaya, pilih Contoh=Formulir dan Keadaan=Salah.",
    },
    {
      id: "gaya-progres", group: "dev-gallery", source: "dev", route: "/#/gaya", account: "dev", dataState: "Progres / Setengah jalan (dev-only)",
      setup: async (page) => {
        await page.getByLabel("Contoh").selectOption("Progres");
        await page.getByLabel("Keadaan").selectOption("Setengah jalan");
      },
      reproduce: "Jalankan vite dev, buka /#/gaya, pilih Contoh=Progres dan Keadaan=Setengah jalan.",
    },
    { id: "gaya-komik", group: "dev-gallery", source: "dev", route: "/?komik=penjawab#/gaya", account: "dev", dataState: "pratinjau komik penjawab (dev-only)", waitMs: 450, reproduce: "Jalankan vite dev, buka /?komik=penjawab#/gaya." },
    { id: "gaya-karakter", group: "dev-gallery", source: "dev", route: "/?komik=karakter#/gaya", account: "dev", dataState: "lembar karakter Raka & Dini (dev-only)", waitMs: 450, reproduce: "Jalankan vite dev, buka /?komik=karakter#/gaya." },
  ];

  for (const spec of phase1) await runScreen(spec);

  // Phase 2: project lifecycle screens on rpn_tes_f01 ONLY (contoh_siap_proyek + admin).
  // Submit -> capture waiting + admin queue -> return with remark -> capture returned.
  const wantLifecycle = !opts.only || ["proyek-waiting", "admin-antrean", "proyek-returned"].some((id) => opts.only.has(id));
  if (wantLifecycle) {
    const existing = await apiJson(apiOrigin, sessions.siap_proyek.cookieHeader, "GET", "/api/projects");
    const list = Array.isArray(existing.json) ? existing.json : [];
    const frontendProj = list.find((p) => p.trunk === "frontend");
    if (frontendProj && frontendProj.status === "accepted") {
      for (const id of ["proyek-waiting", "admin-antrean", "proyek-returned"]) {
        manifest.skipped.push({ screen: id, reason: "contoh_siap_proyek sudah accepted di rpn_tes_f01; nyalakan ulang api.sh." });
      }
    } else {
      let sent = frontendProj && frontendProj.status === "waiting" ? frontendProj : null;
      if (!sent) {
        const res = await apiJson(apiOrigin, sessions.siap_proyek.cookieHeader, "POST", "/api/projects", {
          trunk: "frontend",
          live_url: "https://f01-audit.contoh.test",
          code_url: "https://github.com/contoh/f01-audit",
          story: "Contoh kiriman proyek untuk audit visual F01 di database rpn_tes_f01.",
        });
        if (res.status === 200 || res.status === 201) {
          const reload = await apiJson(apiOrigin, sessions.siap_proyek.cookieHeader, "GET", "/api/projects");
          sent = (Array.isArray(reload.json) ? reload.json : []).find((p) => p.trunk === "frontend" && p.status === "waiting") ?? null;
        } else manifest.errors.push({ step: "submit-project", status: res.status, text: res.text });
      }
      if (sent) {
        await runScreen({ id: "proyek-waiting", group: "proyek", source: "prod", route: "/#/proyek/frontend", account: "contoh_siap_proyek", session: sessions.siap_proyek, dataState: "lagi diperiksa (waiting) di rpn_tes_f01", expect: "Batalkan kiriman", reproduce: "Kirim proyek pada contoh_siap_proyek di rpn_tes_f01, buka /#/proyek/frontend." });
        await runScreen({ id: "admin-antrean", group: "admin", source: "prod", route: "/#/admin", account: ADMIN_EMAIL, session: sessions.admin, dataState: "1 kiriman menunggu dari contoh_siap_proyek", expect: "contoh_siap_proyek", reproduce: "Masuk admin@admin.com saat ada kiriman menunggu di rpn_tes_f01, buka /#/admin." });
        const verdict = await apiJson(apiOrigin, sessions.admin.cookieHeader, "POST", `/api/admin/projects/${sent.id}`, {
          accept: false,
          remark: "Tambahkan alt text yang jelas di foto utama lalu kirim ulang.",
        });
        if (verdict.status === 200 || verdict.status === 204) {
          await runScreen({ id: "proyek-returned", group: "proyek", source: "prod", route: "/#/proyek/frontend", account: "contoh_siap_proyek", session: sessions.siap_proyek, dataState: "perlu diperbaiki (returned) dengan catatan admin", expect: "Tambahkan alt text yang jelas", reproduce: "Admin meminta perbaikan pada kiriman contoh_siap_proyek di rpn_tes_f01, buka /#/proyek/frontend." });
        } else {
          manifest.skipped.push({ screen: "proyek-returned", reason: `Gagal mengembalikan proyek tes: HTTP ${verdict.status}` });
        }
      }
    }
  }

  // Logout created sessions cleanly.
  await browser.close();
  const indexPath = path.join(opts.outDir, "index.json");
  if (opts.only && fs.existsSync(indexPath)) {
    const prev = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    const keptShots = (prev.screenshots || []).filter((s) => !opts.only.has(s.screen));
    const keptSkipped = (prev.skipped || []).filter((s) => !opts.only.has(s.screen));
    manifest.screenshots = [...keptShots, ...manifest.screenshots].sort((a, b) => a.file.localeCompare(b.file));
    manifest.skipped = [...keptSkipped, ...manifest.skipped];
  }
  manifest.screenshots.sort((a, b) => a.file.localeCompare(b.file));
  fs.writeFileSync(indexPath, JSON.stringify(manifest, null, 2));

  const overflows = manifest.screenshots.filter((s) => s.overflowX > 0.5);
  console.log(`Captured ${manifest.screenshots.length} screenshots into ${opts.outDir}`);
  console.log(`Skipped: ${manifest.skipped.length}, Errors: ${manifest.errors.length}, Horizontal overflows (>0.5px): ${overflows.length}`);
  if (overflows.length) {
    console.log("Overflows:");
    for (const o of overflows) console.log(`  - ${o.file} (+${o.overflowX}px, scrollW=${o.scrollW}, clientW=${o.clientW})`);
  }
  if (manifest.errors.length) {
    console.error("Errors:", JSON.stringify(manifest.errors, null, 2));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
