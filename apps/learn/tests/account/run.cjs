#!/usr/bin/env node
/**
 * Q04 end-to-end account, photo isolation, project lifecycle, sync, and account-switching suite.
 * Runs against a real isolated test API started with `tests/api.sh <name> <api port> <app port>`.
 * Never included in `bun test` or production bundles.
 *
 * Usage:
 * --api-port is required: before anything is written, the run proves that the app talks to that API and not to 4600.
 *   node apps/learn/tests/account/run.cjs --url http://127.0.0.1:4720 --api-port 4721 [--mailpit http://127.0.0.1:8025] [--only list] [--out dir] [--json]
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const zlib = require("node:zlib");
const { safeUrl, loadPlaywright, chromiumPath } = require("../browser.cjs");

const SAMPLE_PASSWORD = "kucing suka ngoding";
const ADMIN_EMAIL = "admin@admin.com";
const ADMIN_PASSWORD = "admin123";
const TEST_PASSWORD = "q04 tes kucing aman";
const ALL_STAGES = ["guest", "signup", "photo", "switch", "lulus", "project", "device2-accepted"];
const DEFAULT_STAGES = ["guest", "signup", "photo", "switch", "lulus", "project"];

function ensureWritableXdg() {
  const xdgBase = path.join(os.tmpdir(), "rpn-q04-xdg");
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

function parseCli(argv = process.argv.slice(2)) {
  const out = {
    url: "http://127.0.0.1:4720",
    apiPort: null,
    mailpit: "http://127.0.0.1:8025",
    only: null,
    outDir: null,
    json: false,
    skipMailpit: false,
    allowExistingReturned: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--url" && argv[i + 1]) out.url = argv[++i];
    else if (a === "--api-port" && argv[i + 1]) out.apiPort = argv[++i];
    else if (a === "--mailpit" && argv[i + 1]) out.mailpit = argv[++i];
    else if (a === "--only" && argv[i + 1]) out.only = new Set(argv[++i].split(",").map((s) => s.trim()).filter(Boolean));
    else if (a === "--out" && argv[i + 1]) out.outDir = argv[++i];
    else if (a === "--json") out.json = true;
    else if (a === "--skip-mailpit") out.skipMailpit = true;
    else if (a === "--allow-existing-returned") out.allowExistingReturned = true;
  }
  out.url = safeUrl(out.url).replace(/\/$/, "");
  if (out.apiPort === null) throw new Error("--api-port is required, so the run can prove it is not on Bryan's accounts");
  safeUrl(`http://127.0.0.1:${out.apiPort}`);
  out.mailpit = safeUrl(out.mailpit).replace(/\/$/, "");
  if (out.only) {
    for (const s of out.only) {
      if (!ALL_STAGES.includes(s)) throw new Error(`Unknown stage "${s}". Valid: ${ALL_STAGES.join(", ")}`);
    }
  }
  return out;
}

// Pure-Node PNG encoder for a deterministic 256x256 RGB image (no external fixture files).
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}
function makeTestPng(width = 256, height = 256) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const i = row + 1 + x * 3;
      const stripe = ((x >> 4) + (y >> 4)) % 2 === 0;
      raw[i] = stripe ? 71 : 13;
      raw[i + 1] = stripe ? 255 : 12;
      raw[i + 2] = stripe ? 255 : 42;
    }
  }
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", zlib.deflateSync(raw)), pngChunk("IEND", Buffer.alloc(0))]);
}

async function launchChromium() {
  ensureWritableXdg();
  const { chromium } = loadPlaywright();
  return chromium.launch({
    executablePath: chromiumPath(),
    args: ["--disable-gpu", "--num-raster-threads=1"],
  });
}

async function newContext(browser, origin, { width = 1280, height = 720, label = "ctx" } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    serviceWorkers: "block",
  });
  const errors = [];
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (err) => errors.push(`[${label}] pageerror: ${err.message}`));
  return { context, page, errors };
}

/** Names what was missing, so a selftest cannot mistake another timeout for the fault it planted. */
const must = (promise, what) => promise.catch((error) => { throw new Error(`MISSING ${what}: ${error.message.split("\n")[0]}`); });

async function shot(page, outDir, name) {
  if (!outDir) return null;
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  return file;
}

async function getJournal(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1") || "[]"));
}

async function getPlaces(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.place.v1") || "[]"));
}

async function getSyncState(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.sync.v1") || "null"));
}

async function apiGet(page, apiPath, fetchOpts = {}) {
  return page.evaluate(async ([p, opts]) => {
    const r = await fetch(p, { credentials: "same-origin", ...opts });
    const ct = r.headers.get("content-type") || "";
    const cc = r.headers.get("cache-control") || "";
    const nosniff = r.headers.get("x-content-type-options") || "";
    const buf = new Uint8Array(await r.arrayBuffer());
    let json = null;
    if (ct.includes("application/json")) {
      try { json = JSON.parse(new TextDecoder().decode(buf)); } catch {}
    }
    return { status: r.status, contentType: ct, cacheControl: cc, nosniff, byteLength: buf.length, head: Array.from(buf.slice(0, 4)), json };
  }, [apiPath, fetchOpts]);
}

// Read-only pull from server: sends empty events/places so nothing from the browser is pushed during verification.
async function apiPullAll(page) {
  return page.evaluate(async () => {
    const r = await fetch("/api/sync", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ since: 0, events: [], places: [] }),
    });
    const json = r.ok ? await r.json() : null;
    return { status: r.status, json };
  });
}

async function clickButton(page, name, exact = true) {
  const btn = page.getByRole("button", { name, exact });
  await btn.waitFor({ state: "visible" });
  await btn.click();
}

async function dismissBriefIfOpen(page) {
  const dialog = page.locator('dialog.guide[aria-label="Cara main"]');
  if (await dialog.count()) {
    await dialog.waitFor({ state: "visible" });
    await clickButton(page, "Paham");
    await dialog.waitFor({ state: "detached" }).catch(() => {});
  }
}

async function completeLessonIsiAsGuest(page, origin) {
  // The first lesson opens this one. It is prepared, so that what counts here is still earned by playing.
  await page.goto(origin);
  await page.evaluate(() => localStorage.setItem("rpn.learn.journal.v1", JSON.stringify([{ id: crypto.randomUUID(), v: 1, at: new Date(Date.now() - 60000).toISOString(), lesson: "penjawab", scene: "akhir", kind: "passed" }])));
  await page.goto(`${origin}/#/isi`);
  await page.reload();
  await page.locator(".scene h1").waitFor({ state: "visible" });
  await page.evaluate(() => document.fonts.ready);
  await dismissBriefIfOpen(page);

  // 1. FindTitle
  await page.locator(".code button.line").nth(1).click();
  await clickButton(page, "Lanjut");

  // 2. ReadTheory (4 cards)
  for (let i = 0; i < 4; i++) {
    const choices = page.locator(".try .choices button");
    const count = await choices.count();
    await (count > 1 ? choices.nth(1) : choices.nth(0)).click();
    await clickButton(page, i < 3 ? "Kartu berikutnya" : "Kerjain bareng");
  }

  // 3. FirstTogether
  for (const tag of ["<h1>", "<p>", "<p>", "<p>"]) {
    await page.locator(".choice button", { hasText: tag }).first().click();
  }
  await clickButton(page, "Mulai quiz");

  // 4. MakeItYours
  await page.locator('input[aria-label="Judul di halaman"]').fill("Moci");
  await page.locator('textarea[aria-label="Cerita di halaman"]').fill("Suka tidur di keyboard.");
  await page.locator('button[aria-label^="Ganti foto."]').click();
  await clickButton(page, "Ini punyaku");

  // 5. CloseIt
  await page.locator('button[aria-label="taruh sini, setelah baris 1"]').click();
  await clickButton(page, "Lanjut");

  // 6. MissingCat
  const rows = page.locator(".code .line");
  await rows.nth(0).locator("button", { hasText: "<p>" }).click();
  await rows.nth(1).locator("button", { hasText: "<h1>" }).click();
  await rows.nth(2).locator("button", { hasText: "<p>" }).click();
  await clickButton(page, "Lanjut");

  // 7. FirstRecall
  const qa = [
    { askFragment: "judul utama", answer: "h1" },
    { askFragment: "cuma ada di penutup", answer: "/" },
    { askFragment: "Tag untuk foto", answer: "img" },
    { askFragment: "kalimat biasa", answer: "p" },
    { askFragment: "Nama file foto", answer: "src" },
  ];
  for (let t = 0; t < qa.length + 3; t++) {
    const selesai = page.getByRole("button", { name: "Selesai", exact: true });
    if ((await selesai.isVisible()) && (await selesai.isEnabled())) break;
    const labelText = (await page.locator('label[for="ingat"]').textContent()).trim();
    const match = qa.find((q) => labelText.includes(q.askFragment));
    assert.ok(match, `No recall answer mapped for "${labelText}"`);
    await page.locator("#ingat").fill(match.answer);
    await clickButton(page, "Cek");
  }
  await clickButton(page, "Selesai");

  await page.locator("h1").waitFor({ state: "visible" });
  const heading = (await page.locator("h1").textContent()).trim();
  assert.ok(heading === "Bisa. Hari ini." || heading === "Ini udah nempel.", `Unexpected Tamat heading: ${heading}`);

  const journal = await getJournal(page);
  const passed = journal.filter((e) => e.lesson === "isi" && e.kind === "passed");
  assert.equal(passed.length, 1, `Expected 1 guest passed entry for isi, got ${passed.length}`);
  const session = await apiGet(page, "/api/session");
  assert.equal(session.status, 200, `Expected /api/session 200, got ${session.status}`);
  assert.equal(session.json?.user, null, "Guest session must have user=null");
  return { guestPassedId: passed[0].id, guestEntries: journal.length, heading };
}

async function loginUI(page, origin, email, password) {
  await page.goto(`${origin}/#/masuk`);
  await page.locator('input[name="email"]').waitFor({ state: "visible" });
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await clickButton(page, "Masuk");
  await page.waitForFunction(() => !location.hash.startsWith("#/masuk"), null, { timeout: 15000 });
}

async function signupAndPickUsername(page, origin, email, password, username) {
  await page.goto(`${origin}/#/daftar`);
  await page.locator('input[name="email"]').waitFor({ state: "visible" });
  const heading = (await page.locator("h1").textContent()).trim();
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await clickButton(page, "Bikin akun");
  await page.waitForFunction(() => location.hash.startsWith("#/kenalan"), null, { timeout: 15000 });
  await page.locator('input[name="username"]').fill(username);
  await clickButton(page, "Pakai ini");
  await page.waitForFunction(() => !location.hash.startsWith("#/kenalan"), null, { timeout: 15000 });
  return { signupHeading: heading };
}

async function waitForServerEvent(page, predicate, label, timeoutMs = 6000) {
  const deadline = Date.now() + timeoutMs;
  let last = null;
  while (Date.now() < deadline) {
    last = await apiPullAll(page);
    if (last.status === 200 && Array.isArray(last.json?.events) && last.json.events.some(predicate)) {
      return last.json;
    }
    await page.waitForTimeout(300);
  }
  assert.fail(`${label}: event never appeared on server via /api/sync (status=${last?.status}, count=${last?.json?.events?.length ?? "none"})`);
}

async function uploadPhotoUI(page, origin) {
  await page.goto(`${origin}/#/akun`);
  await page.locator("[data-picker] input[type=file]").waitFor({ state: "attached" });
  await page.locator("[data-picker] input[type=file]").setInputFiles({
    name: "q04-avatar.png",
    mimeType: "image/png",
    buffer: makeTestPng(256, 256),
  });
  await page.locator("dialog[aria-labelledby=crop]").waitFor({ state: "visible" });
  await clickButton(page, "Pakai foto ini");
  await page.locator("dialog[aria-labelledby=crop]").waitFor({ state: "detached" });
  await page.locator('img[alt="Fotomu sekarang"]').waitFor({ state: "visible" });
  const imgInfo = await page.evaluate(() => {
    const img = document.querySelector('img[alt="Fotomu sekarang"]');
    return img ? { src: img.getAttribute("src"), complete: img.complete, naturalWidth: img.naturalWidth } : null;
  });
  assert.ok(imgInfo && /^\/api\/photo\/[0-9a-f-]+$/i.test(imgInfo.src || ""), `Unexpected uploaded photo src: ${JSON.stringify(imgInfo)}`);
  // Ensure image finishes loading
  await page.waitForFunction(() => {
    const img = document.querySelector('img[alt="Fotomu sekarang"]');
    return img && img.complete && img.naturalWidth > 0;
  });
  return imgInfo.src;
}

async function waitForMail(mailpit, recipient, subjectPart, bodyPart, timeoutMs = 8000) {
  const target = recipient.toLowerCase();
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const listRes = await fetch(`${mailpit}/api/v1/messages?limit=50`);
    assert.equal(listRes.status, 200, `Mailpit list returned ${listRes.status}`);
    const data = await listRes.json();
    const matches = (data.messages || []).filter((m) =>
      (m.To || []).some((to) => String(to.Address || "").toLowerCase() === target) &&
      String(m.Subject || "").includes(subjectPart)
    );
    for (const msg of matches) {
      const detailRes = await fetch(`${mailpit}/api/v1/message/${msg.ID}`);
      if (!detailRes.ok) continue;
      const detail = await detailRes.json();
      const text = `${detail.Text || ""}\n${detail.HTML || ""}`;
      if (!bodyPart || text.includes(bodyPart)) {
        return { id: msg.ID, to: target, subject: msg.Subject, created: msg.Created };
      }
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  assert.fail(`Mailpit message not found for ${recipient} matching subject="${subjectPart}" body="${bodyPart || ""}"`);
}

async function submitProjectForm(page, { liveUrl, codeUrl, story }) {
  await page.locator('input[name="live_url"]').waitFor({ state: "visible" });
  await page.locator('input[name="live_url"]').fill(liveUrl);
  await page.locator('input[name="code_url"]').fill(codeUrl);
  await page.locator('textarea[name="story"]').fill(story);
  const submit = page.locator("form button.go");
  await submit.click();
  await page.locator("main h2", { hasText: "Lagi diperiksa" }).filter({ visible: true }).first().waitFor({ state: "visible" });
}

async function run() {
  const opts = parseCli();
  const stages = opts.only || new Set(DEFAULT_STAGES);
  const runId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const testEmail = `q04-${runId}@contoh.test`;
  const testUsername = `q04_${runId.slice(-8)}`;

  const checks = [];
  const skipped = [];
  const screenshots = [];
  const allErrors = [];

  const record = (name, status, detail) => {
    checks.push({ name, status, detail });
    if (!opts.json) console.log(`${status} ${name}: ${detail}`);
  };
  const skip = (name, reason) => {
    skipped.push({ name, status: "SKIP", reason });
    if (!opts.json) console.log(`SKIP ${name}: ${reason}`);
  };

  // Check Mailpit reachability up front unless skipped.
  if (!opts.skipMailpit) {
    const mp = await fetch(`${opts.mailpit}/api/v1/messages?limit=1`);
    assert.equal(mp.status, 200, `Mailpit unreachable at ${opts.mailpit} (HTTP ${mp.status})`);
  }

  const browser = await launchChromium();
  try {
    let createdUser = null;
    let guestPassedId = null;
    let uploadedPhotoPath = null;

    // Physical phone is explicitly not covered by Playwright contexts.
    skip("physical-device", "Pengujian ini memakai browser context Playwright terpisah (simulasi perangkat kedua), bukan HP fisik.");
    if (stages.has("signup")) {
      skip("signup-email-verification", "Backend apps/api tidak mengirim email verifikasi saat daftar akun (tidak ada alur verifikasi email pendaftaran). Email yang diuji adalah reset kata sandi dan keputusan proyek di Mailpit.");
    }

    // Before anything is written: prove the Vite proxy routes to the isolated API, not 4600.
    {
      const apiOrigin = `http://127.0.0.1:${opts.apiPort}`;
      const loginRes = await fetch(`${apiOrigin}/api/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "contoh_lulus@contoh.test", password: SAMPLE_PASSWORD }),
      });
      assert.equal(loginRes.status, 200, `Direct login to ${apiOrigin} failed (${loginRes.status})`);
      const setCookie = loginRes.headers.get("set-cookie") || "";
      const pair = setCookie.split(";")[0];
      assert.ok(pair.startsWith("rpn_sesi="), "Missing rpn_sesi cookie from test API");
      const proxyRes = await fetch(`${opts.url}/api/session`, { headers: { cookie: pair } });
      assert.equal(proxyRes.status, 200, `Proxy /api/session failed (${proxyRes.status})`);
      const proxyJson = await proxyRes.json();
      assert.equal(proxyJson?.user?.username, "contoh_lulus", `Proxy did not see session created on ${apiOrigin}: ${JSON.stringify(proxyJson)}`);
      await fetch(`${opts.url}/api/logout`, { method: "POST", headers: { cookie: pair } });
      record("proxy-target-isolation", "PASS", `Session created on :${opts.apiPort} was recognized via ${opts.url}/api/session and logged out (token redacted).`);
    }

    // 1. Guest lesson -> signup -> merge check -> photo upload -> photo isolation -> device 2 -> switch account
    if (stages.has("guest") || stages.has("signup") || stages.has("photo") || stages.has("switch")) {
      const d1 = await newContext(browser, opts.url, { label: "device1" });
      try {
        // Guest completes real lesson `isi` through UI.
        const guest = await completeLessonIsiAsGuest(d1.page, opts.url);
        guestPassedId = guest.guestPassedId;
        const sGuest = await shot(d1.page, opts.outDir, "01-guest-tamat-isi");
        if (sGuest) screenshots.push(sGuest);
        record("guest-complete-lesson", "PASS", `Tamu menamatkan materi isi (${guest.heading}), passed event id=${guestPassedId.slice(0, 8)}..., total guest entries=${guest.guestEntries}.`);

        // Signup and merge guest progress.
        if (stages.has("signup") || stages.has("photo") || stages.has("switch")) {
          const { signupHeading } = await signupAndPickUsername(d1.page, opts.url, testEmail, TEST_PASSWORD, testUsername);
          assert.equal(signupHeading, "Simpan progresmu", `Expected signup heading "Simpan progresmu" when guest has progress, got "${signupHeading}"`);
          createdUser = { email: testEmail, username: testUsername, password: TEST_PASSWORD };

          await d1.page.goto(`${opts.url}/#/akun`);
          await d1.page.locator("h1", { hasText: testUsername }).waitFor({ state: "visible" });
          await d1.page.locator('p[role="status"]', { hasText: "Progresmu sudah tersimpan di akun." }).waitFor({ state: "visible", timeout: 10000 });

          const localAfterSignup = await getJournal(d1.page);
          assert.ok(localAfterSignup.some((e) => e.id === guestPassedId && e.lesson === "isi" && e.kind === "passed"),
            "Guest passed event disappeared from localStorage after signup");

          const serverData = await waitForServerEvent(
            d1.page,
            (e) => e.id === guestPassedId && e.lesson === "isi" && e.kind === "passed",
            "guest-progress-merged-on-server"
          );
          record("signup-merge-guest-progress", "PASS", `Akun ${testUsername} dibuat; event lulus tamu ${guestPassedId.slice(0, 8)}... tersimpan di localStorage dan server (total server events=${serverData.events.length}).`);

          // Verify forgot-password email reaches Mailpit strictly for this newly created test email.
          if (!opts.skipMailpit && stages.has("signup")) {
            const forgotRes = await d1.page.evaluate(async (email) => {
              const r = await fetch("/api/forgot", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ email }),
              });
              return r.status;
            }, testEmail);
            assert.equal(forgotRes, 204, `Expected /api/forgot 204, got ${forgotRes}`);
            const mail = await waitForMail(opts.mailpit, testEmail, "Atur ulang kata sandi", "/#/atur-ulang/");
            record("mailpit-forgot-email", "PASS", `Mailpit menerima email reset untuk ${testEmail} (id=${mail.id}, subject="${mail.subject}", token disembunyikan).`);
          }
        }

        // Photo upload + ownership isolation.
        if (stages.has("photo") || stages.has("switch")) {
          uploadedPhotoPath = await uploadPhotoUI(d1.page, opts.url);
          const sAkun = await shot(d1.page, opts.outDir, "02-account-photo");
          if (sAkun) screenshots.push(sAkun);

          // Owner can read own photo.
          const ownerPhoto = await apiGet(d1.page, uploadedPhotoPath);
          assert.equal(ownerPhoto.status, 200, `Owner photo fetch failed: HTTP ${ownerPhoto.status}`);
          assert.ok(ownerPhoto.contentType.includes("image/jpeg"), `Expected image/jpeg, got ${ownerPhoto.contentType}`);
          assert.equal(ownerPhoto.nosniff.toLowerCase(), "nosniff", `Missing nosniff header: ${ownerPhoto.nosniff}`);
          assert.ok(ownerPhoto.cacheControl.includes("private"), `Expected private cache-control, got ${ownerPhoto.cacheControl}`);
          assert.ok(ownerPhoto.head[0] === 0xff && ownerPhoto.head[1] === 0xd8, "Owner photo is not JPEG bytes");

          // Guest cannot read owner's photo.
          const guestCtx = await newContext(browser, opts.url, { label: "photo-guest" });
          try {
            await guestCtx.page.goto(`${opts.url}/#/`);
            const gRes = await apiGet(guestCtx.page, uploadedPhotoPath);
            assert.ok(gRes.status !== 200 && gRes.byteLength < 200, `SECURITY: Guest could open owner photo! status=${gRes.status}, bytes=${gRes.byteLength}`);
            record("photo-isolation-guest", "PASS", `Tamu ditolak membuka ${uploadedPhotoPath} (HTTP ${gRes.status}).`);
          } finally {
            await guestCtx.context.close();
          }

          // Another authenticated user (contoh_lulus) cannot read owner's photo.
          const otherCtx = await newContext(browser, opts.url, { label: "photo-other-user" });
          try {
            await loginUI(otherCtx.page, opts.url, "contoh_lulus@contoh.test", SAMPLE_PASSWORD);
            const oRes = await apiGet(otherCtx.page, uploadedPhotoPath);
            assert.ok(oRes.status !== 200 && !oRes.contentType.includes("image/"), `SECURITY: Another user (contoh_lulus) could open ${testUsername}'s photo! status=${oRes.status}, ct=${oRes.contentType}`);
            record("photo-isolation-other-user", "PASS", `Akun lain (contoh_lulus) ditolak membuka ${uploadedPhotoPath} (HTTP ${oRes.status}).`);
          } finally {
            await otherCtx.context.close();
          }

          record("photo-upload-owner", "PASS", `Foto diunggah (${uploadedPhotoPath}), owner HTTP 200 image/jpeg (${ownerPhoto.byteLength} B), private + nosniff.`);
        }

        // Device 2 simulated context verifies guest progress AND photo synced for new user.
        if (stages.has("signup") || stages.has("photo")) {
          const d2 = await newContext(browser, opts.url, { label: "device2-newuser" });
          try {
            await loginUI(d2.page, opts.url, testEmail, TEST_PASSWORD);
            await d2.page.goto(`${opts.url}/#/akun`);
            await d2.page.locator("h1", { hasText: testUsername }).waitFor({ state: "visible" });
            await d2.page.waitForFunction((id) => {
              try {
                const list = JSON.parse(localStorage.getItem("rpn.learn.journal.v1") || "[]");
                return list.some((e) => e.id === id && e.lesson === "isi" && e.kind === "passed");
              } catch { return false; }
            }, guestPassedId, { timeout: 10000 });
            if (uploadedPhotoPath) {
              await d2.page.locator('img[alt="Fotomu sekarang"]').waitFor({ state: "visible" });
              const d2Src = await d2.page.locator('img[alt="Fotomu sekarang"]').getAttribute("src");
              assert.equal(d2Src, uploadedPhotoPath, `Device 2 photo src mismatch: ${d2Src} vs ${uploadedPhotoPath}`);
            }
            record("device2-guest-progress-sync", "PASS", `Konteks browser kedua (simulasi) melihat progres tamu ${guestPassedId.slice(0, 8)}...${uploadedPhotoPath ? " dan foto" : ""} sesudah masuk.`);
          } finally {
            allErrors.push(...d2.errors);
            await d2.context.close();
          }
        }

        // Logout & two people switching in one browser.
        if (stages.has("switch")) {
          await d1.page.goto(`${opts.url}/#/akun`);
          await d1.page.locator("h1", { hasText: testUsername }).waitFor({ state: "visible" });
          await clickButton(d1.page, "Keluar dari akun");
          await d1.page.waitForFunction(() => location.hash.startsWith("#/masuk") || location.hash === "#/" || location.hash === "", null, { timeout: 15000 });
          // Wait briefly for post-logout cleanup
          await d1.page.waitForTimeout(400);

          const sessAfter = await apiGet(d1.page, "/api/session");
          assert.equal(sessAfter.json?.user, null, `Session leaked after logout: ${JSON.stringify(sessAfter.json?.user)}`);
          const journalAfter = await getJournal(d1.page);
          assert.equal(journalAfter.length, 0, `Journal leaked after logout: ${journalAfter.length} entries remained`);
          const placesAfter = await getPlaces(d1.page);
          assert.equal(placesAfter.length, 0, `Places leaked after logout: ${placesAfter.length} entries remained`);
          const syncAfter = await getSyncState(d1.page);
          assert.equal(syncAfter?.account ?? null, null, `Sync account leaked after logout: ${JSON.stringify(syncAfter)}`);

          if (uploadedPhotoPath) {
            const photoServerAfterLogout = await apiGet(d1.page, uploadedPhotoPath, { cache: "no-store" });
            assert.ok(photoServerAfterLogout.status !== 200, `Previous photo still accessible from server after logout: HTTP ${photoServerAfterLogout.status}`);
            // force-cache takes any stored copy, however old, so this proves the browser kept none.
            const photoCachedAfterLogout = await apiGet(d1.page, uploadedPhotoPath, { cache: "force-cache" });
            assert.ok(photoCachedAfterLogout.status !== 200, `Previous photo still in the browser cache after logout (Cache-Control: "${photoCachedAfterLogout.cacheControl}")`);
            record("photo-browser-cache-after-logout", "PASS", `Browser tidak menyimpan foto lama setelah keluar (HTTP ${photoCachedAfterLogout.status}).`);
          }

          // Person 2 (contoh_baru: 0 passed, no photo) logs in on the EXACT same browser context.
          await loginUI(d1.page, opts.url, "contoh_baru@contoh.test", SAMPLE_PASSWORD);
          await d1.page.goto(`${opts.url}/#/akun`);
          await d1.page.locator("h1", { hasText: "contoh_baru" }).waitFor({ state: "visible" });
          await d1.page.waitForTimeout(600);
          const p2Journal = await getJournal(d1.page);
          assert.ok(!p2Journal.some((e) => e.id === guestPassedId), `Person 1 passed event leaked into contoh_baru journal!`);
          assert.equal(p2Journal.filter((e) => e.kind === "passed").length, 0, `contoh_baru should have 0 passed lessons, got ${p2Journal.filter((e) => e.kind === "passed").length}`);
          const p2ImgSrc = await d1.page.locator("[data-picker] img").getAttribute("src");
          assert.equal(p2ImgSrc, "/kucing.png", `Person 1 photo leaked into contoh_baru! src=${p2ImgSrc}`);
          if (uploadedPhotoPath) {
            const p2PhotoServer = await apiGet(d1.page, uploadedPhotoPath, { cache: "no-store" });
            assert.ok(p2PhotoServer.status !== 200, `contoh_baru could open Person 1 photo from server after browser switch! HTTP ${p2PhotoServer.status}`);
          }
          const sSwitch = await shot(d1.page, opts.outDir, "03-switch-user-contoh-baru");
          if (sSwitch) screenshots.push(sSwitch);
          record("logout-and-account-switch", "PASS", `Setelah keluar & ganti ke contoh_baru di browser yang sama: sesi, localStorage, progres, dan foto ${testUsername} bersih (0 bocor).`);
        }
      } finally {
        allErrors.push(...d1.errors);
        await d1.context.close();
      }
    }

    // 2. Sample account `contoh_lulus` check: all 9 lessons passed, exams ready, project still locked (`early`).
    if (stages.has("lulus")) {
      const lCtx = await newContext(browser, opts.url, { label: "contoh_lulus" });
      try {
        await loginUI(lCtx.page, opts.url, "contoh_lulus@contoh.test", SAMPLE_PASSWORD);
        await lCtx.page.goto(`${opts.url}/#/akun`);
        await lCtx.page.locator("h1", { hasText: "contoh_lulus" }).waitFor({ state: "visible" });
        await lCtx.page.waitForFunction(() => {
          const list = JSON.parse(localStorage.getItem("rpn.learn.journal.v1") || "[]");
          return list.filter((e) => e.kind === "passed").length >= 9;
        }, null, { timeout: 10000 });
        await lCtx.page.goto(`${opts.url}/#/proyek/frontend`);
        await lCtx.page.locator("main h2", { hasText: "Belum bisa dikirim" }).filter({ visible: true }).first().waitFor({ state: "visible" });
        record("sample-contoh-lulus", "PASS", "contoh_lulus punya 9 materi lulus dan halaman #/proyek/frontend masih terkunci (Belum bisa dikirim) karena ujian belum lulus.");
      } finally {
        allErrors.push(...lCtx.errors);
        await lCtx.context.close();
      }
    }

    // 3. Project lifecycle on `contoh_siap_proyek`: withdraw -> admin return -> resubmit -> admin accept -> device 2 sync.
    if (stages.has("project")) {
      const p1 = await newContext(browser, opts.url, { label: "project-device1" });
      const admin = await newContext(browser, opts.url, { label: "admin" });
      const d2 = await newContext(browser, opts.url, { label: "project-device2" });
      try {
        await loginUI(p1.page, opts.url, "contoh_siap_proyek@contoh.test", SAMPLE_PASSWORD);
        await p1.page.goto(`${opts.url}/#/proyek/frontend`);
        await p1.page.locator("h1", { hasText: "Proyek Frontend" }).waitFor({ state: "visible" });
        await p1.page.waitForFunction(() => {
          const list = JSON.parse(localStorage.getItem("rpn.learn.journal.v1") || "[]");
          return list.some((e) => e.lesson === "ujian-cara-kerja" && e.kind === "passed");
        }, null, { timeout: 10000 });
        if (opts.allowExistingReturned) {
          await p1.page.locator("main h2", { hasText: /^(Siap dikirim|Perlu diperbaiki)$/ }).filter({ visible: true }).first().waitFor({ state: "visible" });
        } else {
          await p1.page.locator("main h2", { hasText: "Siap dikirim" }).filter({ visible: true }).first().waitFor({ state: "visible" });
        }

        // Non-admin must NOT be able to access admin queue.
        const nonAdminRes = await apiGet(p1.page, "/api/admin/projects");
        assert.equal(nonAdminRes.status, 404, `Non-admin should get 404 on /api/admin/projects, got ${nonAdminRes.status}`);

        // Kiriman 1: Submit then withdraw (pembatalan).
        await submitProjectForm(p1.page, {
          liveUrl: `https://q04-batal-${runId}.contoh.test`,
          codeUrl: `https://github.com/contoh/q04-batal-${runId}`,
          story: `Kiriman uji pembatalan ${runId}.`,
        });
        await clickButton(p1.page, "Batalkan kiriman");
        await clickButton(p1.page, "Ya, batalkan");
        if (opts.allowExistingReturned) {
          await p1.page.locator("main h2", { hasText: /^(Siap dikirim|Perlu diperbaiki)$/ }).filter({ visible: true }).first().waitFor({ state: "visible" });
        } else {
          await p1.page.locator("main h2", { hasText: "Siap dikirim" }).filter({ visible: true }).first().waitFor({ state: "visible" });
        }
        record("project-withdraw", "PASS", "Kiriman 1 berhasil dikirim lalu dibatalkan; status kembali ke Siap dikirim.");

        // Kiriman 2: Submit -> admin requests revision (perbaikan).
        const returnRemark = `Tambahkan kontras tombol dan cek layar 360px [${runId}].`;
        await submitProjectForm(p1.page, {
          liveUrl: `https://q04-revisi-${runId}.contoh.test`,
          codeUrl: `https://github.com/contoh/q04-revisi-${runId}`,
          story: `Kiriman uji minta perbaikan ${runId}.`,
        });
        const sWait = await shot(p1.page, opts.outDir, "04-project-waiting");
        if (sWait) screenshots.push(sWait);

        await loginUI(admin.page, opts.url, ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.page.goto(`${opts.url}/#/admin`);
        const reviewItem = admin.page.locator("[data-queue] > li", { hasText: `q04-revisi-${runId}` });
        await reviewItem.waitFor({ state: "visible" });
        const sAdmin = await shot(admin.page, opts.outDir, "05-admin-review");
        if (sAdmin) screenshots.push(sAdmin);
        await reviewItem.locator("textarea").fill(returnRemark);
        await reviewItem.getByRole("button", { name: "Minta perbaikan", exact: true }).click();
        await admin.page.locator("[data-decided] li", { hasText: "contoh_siap_proyek" }).filter({ hasText: "perlu diperbaiki" }).first().waitFor({ state: "visible" });

        if (!opts.skipMailpit) {
          const retMail = await waitForMail(opts.mailpit, "contoh_siap_proyek@contoh.test", "perlu diperbaiki", returnRemark);
          record("mailpit-project-returned", "PASS", `Mailpit menerima email perbaikan proyek untuk contoh_siap_proyek (id=${retMail.id}).`);
        }

        await p1.page.reload();
        await p1.page.locator("h1", { hasText: "Proyek Frontend" }).waitFor({ state: "visible" });
        await must(p1.page.locator("main h2", { hasText: "Perlu diperbaiki" }).filter({ visible: true }).first().waitFor({ state: "visible", timeout: 10000 }), "returned status");
        await p1.page.locator(".remark p", { hasText: returnRemark }).waitFor({ state: "visible" });
        const sRet = await shot(p1.page, opts.outDir, "06-project-returned");
        if (sRet) screenshots.push(sRet);
        record("project-return-revision", "PASS", "Admin meminta perbaikan dengan catatan; UI pelajar menampilkan Perlu diperbaiki dan catatan admin.");

        // Kiriman 3: Resubmit -> admin accepts.
        const acceptRemark = `Bagus, kontras dan layout HP sudah rapi [${runId}].`;
        await submitProjectForm(p1.page, {
          liveUrl: `https://q04-final-${runId}.contoh.test`,
          codeUrl: `https://github.com/contoh/q04-final-${runId}`,
          story: `Sudah diperbaiki kontras dan layar kecil [${runId}].`,
        });

        await admin.page.reload();
        const finalItem = admin.page.locator("[data-queue] > li", { hasText: `q04-final-${runId}` });
        await finalItem.waitFor({ state: "visible" });
        await finalItem.locator("textarea").fill(acceptRemark);
        await finalItem.getByRole("button", { name: "Terima", exact: true }).click();
        await finalItem.getByRole("button", { name: "Ya, terima" }).click();
        await admin.page.locator("[data-decided] li", { hasText: "contoh_siap_proyek" }).filter({ hasText: "diterima" }).first().waitFor({ state: "visible" });

        if (!opts.skipMailpit) {
          const accMail = await waitForMail(opts.mailpit, "contoh_siap_proyek@contoh.test", "diterima", acceptRemark);
          record("mailpit-project-accepted", "PASS", `Mailpit menerima email diterima proyek untuk contoh_siap_proyek (id=${accMail.id}).`);
        }

        // Device 1 sees accepted after sync/reload.
        await p1.page.reload();
        await p1.page.locator("main h2", { hasText: "Diterima" }).filter({ visible: true }).first().waitFor({ state: "visible", timeout: 10000 });
        await p1.page.locator(".remark p", { hasText: acceptRemark }).waitFor({ state: "visible" });
        record("project-accept-device1", "PASS", "Admin menerima kiriman 3; perangkat 1 menampilkan Diterima dan catatan admin.");

        // Device 2 (fresh isolated browser context) logs in and sees accepted state synced from server.
        await loginUI(d2.page, opts.url, "contoh_siap_proyek@contoh.test", SAMPLE_PASSWORD);
        await d2.page.waitForFunction(() => {
          try {
            const list = JSON.parse(localStorage.getItem("rpn.learn.journal.v1") || "[]");
            return list.some((e) => e.lesson === "proyek-frontend" && e.kind === "passed");
          } catch { return false; }
        }, null, { timeout: 10000 });
        await d2.page.goto(`${opts.url}/#/proyek/frontend`);
        await d2.page.locator("main h2", { hasText: "Diterima" }).filter({ visible: true }).first().waitFor({ state: "visible", timeout: 10000 });
        await d2.page.locator(".remark p", { hasText: acceptRemark }).waitFor({ state: "visible" });
        const sD2 = await shot(d2.page, opts.outDir, "07-device2-project-accepted");
        if (sD2) screenshots.push(sD2);
        record("device2-project-accepted-sync", "PASS", "Konteks browser kedua (simulasi) menerima event proyek-frontend via sync dan menampilkan status Diterima.");
      } finally {
        allErrors.push(...p1.errors, ...admin.errors, ...d2.errors);
        await p1.context.close();
        await admin.context.close();
        await d2.context.close();
      }
    }

    // Standalone check for selftest when contoh_siap_proyek already has an accepted project.
    if (stages.has("device2-accepted")) {
      const d2 = await newContext(browser, opts.url, { label: "device2-accepted-only" });
      try {
        await loginUI(d2.page, opts.url, "contoh_siap_proyek@contoh.test", SAMPLE_PASSWORD);
        await must(d2.page.waitForFunction(() => {
          try {
            const list = JSON.parse(localStorage.getItem("rpn.learn.journal.v1") || "[]");
            return list.some((e) => e.lesson === "proyek-frontend" && e.kind === "passed");
          } catch { return false; }
        }, null, { timeout: 6000 }), "accepted event on device 2");
        await d2.page.goto(`${opts.url}/#/proyek/frontend`);
        await d2.page.locator("main h2", { hasText: "Diterima" }).filter({ visible: true }).first().waitFor({ state: "visible", timeout: 6000 });
        record("device2-project-accepted-sync", "PASS", "Konteks browser kedua menerima event proyek-frontend dan menampilkan Diterima.");
      } finally {
        allErrors.push(...d2.errors);
        await d2.context.close();
      }
    }

    assert.deepEqual(allErrors, [], `Unhandled browser page errors: ${allErrors.join("; ")}`);

    const summary = {
      url: opts.url,
      apiPort: opts.apiPort,
      mailpit: opts.mailpit,
      runId,
      stages: [...stages],
      createdTestAccount: createdUser ? { username: createdUser.username, email: createdUser.email } : null,
      checks,
      skipped,
      screenshots,
    };
    if (opts.outDir) {
      fs.mkdirSync(opts.outDir, { recursive: true });
      fs.writeFileSync(path.join(opts.outDir, "account-report.json"), JSON.stringify(summary, null, 2));
    }
    if (checks.some((c) => c.status === "FAIL")) process.exitCode = 1;
    if (opts.json) console.log(JSON.stringify(summary, null, 2));
    else {
      const passedCount = checks.filter((c) => c.status === "PASS").length;
      const failedCount = checks.filter((c) => c.status === "FAIL").length;
      console.log(`DONE ${passedCount} PASS, ${failedCount} FAIL, ${skipped.length} SKIP`);
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("FAIL", err.message || err);
  process.exitCode = 1;
});
