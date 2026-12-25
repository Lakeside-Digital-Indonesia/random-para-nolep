/**
 * Records how every screen looks, so two builds can be held against each other.
 * node src/styles/check/looks.cjs record --url http://127.0.0.1:4701 --out <folder> [--pictures] [--only menu,isi-1] [--sizes 360x740]
 * node src/styles/check/looks.cjs compare <folder> <folder>
 * Saved progress and the account are made up inside the test browser. Nothing is written and no API is reached.
 */
const fs = require("node:fs"), path = require("node:path"), zlib = require("node:zlib"), crypto = require("node:crypto");
const { safeUrl, loadPlaywright, chromiumPath } = require("../../../tests/browser.cjs");

/** How many parts each lesson has. A wrong number shows up as a repeated or missing heading. */
const PARTS = { penjawab: 4, isi: 7, struktur: 7, alamat: 7, jarak: 6, layar: 7, "periksa-ai": 6, online: 7, bengkel: 1 };
const AT = "2026-12-01T03:00:00.000Z", NOW = Date.parse("2026-12-03T03:00:00.000Z");
const entry = (lesson, scene, kind, more) => ({ id: `${lesson}-${scene}-${kind}`, v: 1, at: AT, lesson, scene, kind, ...more });
const passed = Object.keys(PARTS).map((lesson) => entry(lesson, "akhir", "passed"));
const wrong = [entry("isi", "judul", "guess", { ok: false, thought: "Judul itu yang paling besar", truth: "Judul itu yang ditandai h1" })];
const exams = ["isi-halaman", "tampilan"].map((part) => entry(`ujian-${part}`, "akhir", "passed"));
const user = { id: "u1", username: "contoh", email: "contoh@example.test", photo: null, admin: true };
const project = { id: "p1", trunk: "frontend", code_url: "https://example.test/kode", live_url: "https://example.test", story: "Halaman tentang kucing.", status: "waiting", remark: null, sent_at: AT, username: "contoh" };

const SCREENS = [
  { id: "menu", route: "" }, { id: "menu-progress", route: "", saved: passed }, { id: "menu-account", route: "", saved: passed, user },
  { id: "notes", route: "catatan" }, { id: "notes-wrong", route: "catatan", saved: wrong },
  { id: "tree", route: "skill" }, { id: "tree-progress", route: "skill", saved: [...passed, ...exams] },
  { id: "tree-list", route: "skill", press: /Versi teks/ },
  { id: "settings", route: "", press: /Pengaturan tampilan/ },
  { id: "locked", route: "layar" }, { id: "guide", route: "isi", saved: passed },
  { id: "exam-1", route: "ujian-isi-halaman", saved: passed }, { id: "exam-2", route: "ujian-tampilan", saved: passed }, { id: "exam-locked", route: "ujian-tampilan" },
  ...["masuk", "daftar", "lupa", "atur-ulang"].map((route) => ({ id: route, route, ready: true })),
  ...["akun", "admin", "proyek/frontend"].map((route) => ({ id: route.replace("/", "-"), route, saved: [...passed, ...exams], user })),
  ...Object.entries(PARTS).flatMap(([lesson, parts]) => Array.from({ length: parts }, (_, at) => ({ id: `${lesson}-${at + 1}`, route: lesson, saved: passed, at, lesson }))),
];
const VIEWPORTS = [[1395, 700], [942, 472], [360, 740], [320, 568]];
const LOOKS = [
  { texture: "full", size: "normal", motion: "on" }, { texture: "full", size: "big", motion: "off" },
  { texture: "light", size: "normal", motion: "off" }, { texture: "off", size: "big", motion: "off" },
];

async function record(browser, origin, out, pictures, screen, [width, height], look) {
  const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
  const page = await context.newPage(), errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (!url.pathname.startsWith("/api/")) return route.continue();
    if (!screen.user && !screen.ready) return route.abort();
    const answers = { "/api/session": { user: screen.user ?? null, google: true }, "/api/projects": [project], "/api/admin/projects": [project, { ...project, id: "p2", status: "accepted" }], "/api/sync": { seq: 1, events: [], places: [], more: false } };
    const answer = answers[url.pathname];
    return answer ? route.fulfill({ json: answer }) : route.fulfill({ status: 404, json: {} });
  });
  await context.addInitScript(({ saved, lesson, at, look, now }) => {
    const store = new Map([["rpn.learn.settings.v1", JSON.stringify(look)], ["rpn.learn.journal.v1", JSON.stringify(saved ?? [])]]);
    if (at) store.set("rpn.learn.place.v1", JSON.stringify([{ lesson, at, changed: new Date(now).toISOString() }]));
    Object.defineProperty(window, "localStorage", { value: { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, String(value)), removeItem: (key) => store.delete(key) } });
    // The same questions in the same order every time.
    let seed = 7;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const RealDate = Date;
    window.Date = class extends RealDate { constructor(...args) { super(...(args.length ? args : [now])); } static now() { return now; } };
  }, { saved: screen.saved, lesson: screen.lesson, at: screen.at, look, now: NOW });
  const name = [screen.id, `${width}x${height}`, look.texture, look.size, look.motion].join("_");
  // The queue of cats runs on a timer, so there the test holds the clock.
  const queue = screen.id === "jarak-5";
  if (queue) { await page.clock.install({ time: NOW - 60000 }); await page.clock.pauseAt(NOW); }
  try {
    await page.goto(`${origin}/#/${screen.route}`, { waitUntil: "load" });
    await page.waitForSelector("h1", { state: "attached", timeout: 15000 });
    if (screen.press) await page.getByRole("button", { name: screen.press }).first().click();
    if (screen.lesson && screen.at === 0 && await page.locator("dialog.guide[open]").count()) await page.keyboard.press("Escape");
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((image) => image.decode().catch(() => {}))); });
    if (queue) await page.clock.runFor(2000); else await page.waitForTimeout(500);
    const seen = await page.evaluate(() => {
      // An animation halfway would make every recording different; its name and timing are still in the styles.
      for (const one of document.getAnimations()) one.cancel();
      const styles = [], known = new Map(), nodes = [];
      const styleOf = (node, pseudo) => {
        const style = getComputedStyle(node, pseudo);
        if (pseudo && style.content === "none") return -1;
        let text = "";
        for (const name of style) text += `${name}:${style.getPropertyValue(name)};`;
        for (const name of ["--hue", "--grain", "--edge", "--fill", "--ink", "--line", "--accent", "--text"]) text += `${name}:${style.getPropertyValue(name)};`;
        text = text.replaceAll(location.origin, "").replace(/url\("[^"]*\/([^"/]+)"\)/g, (_, file) => `url(${file.replace(/-[\w-]{8}(\.\w+)$/, "$1")})`);
        if (!known.has(text)) { known.set(text, styles.length); styles.push(text); }
        return known.get(text);
      };
      for (const node of document.querySelectorAll("html,body,body *:not(script)")) nodes.push([`${node.localName}.${node.getAttribute("class") ?? ""}`, styleOf(node), styleOf(node, "::before"), styleOf(node, "::after"), ...(node.localName === "dialog" ? [styleOf(node, "::backdrop")] : [])]);
      return { heading: document.querySelector("h1").textContent, styles, nodes };
    });
    fs.writeFileSync(path.join(out, `${name}.json.gz`), zlib.gzipSync(JSON.stringify({ ...seen, errors })));
    if (pictures && look.motion === "off") await page.screenshot({ path: path.join(out, `${name}.png`), animations: "disabled" });
    return errors.length ? `${name}: ${errors[0]}` : null;
  } catch (error) { return `${name}: ${error.message.split("\n")[0]}`; } finally { await context.close(); }
}

async function recordAll(args) {
  const option = (name) => args[args.indexOf(name) + 1], origin = new URL(safeUrl(option("--url"))).origin, out = option("--out");
  const pick = (name) => (args.includes(name) ? option(name).split(",") : null), only = pick("--only"), sizes = pick("--sizes");
  fs.mkdirSync(out, { recursive: true });
  const browser = await loadPlaywright().chromium.launch({ executablePath: chromiumPath(), args: ["--disable-gpu", "--num-raster-threads=1"] });
  const queue = SCREENS.filter((one) => !only || only.includes(one.id)).flatMap((screen) => VIEWPORTS.filter((size) => !sizes || sizes.includes(size.join("x"))).flatMap((size) => LOOKS.map((look) => [screen, size, look]))), total = queue.length, problems = [];
  await Promise.all(Array.from({ length: 12 }, async () => {
    for (let one; (one = queue.shift());) { const problem = await record(browser, origin, out, args.includes("--pictures"), ...one); if (problem) problems.push(problem); }
  }));
  console.log(`${total - problems.length}/${total} recorded with ${browser.version()}`);
  problems.forEach((one) => console.log("PROBLEM", one));
  await browser.close();
  process.exitCode = problems.length ? 1 : 0;
}

function compare(before, after) {
  const names = [...new Set([before, after].flatMap((dir) => fs.readdirSync(dir)))].sort();
  // The browser lists custom properties in a different order each time, and dev addresses hold the checkout's own folder.
  const read = (dir, name) => { const file = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir, name)))); file.styles = file.styles.map((style) => style.replace(/url\([^()]*\/([^()/]+)\)/g, "url($1)").split(";").sort().join(";")); return file; };
  // A token that only one side knows changes nothing by itself. It is named at the end; every other value still has to match.
  const own = (dir) => new Set(names.filter((name) => name.endsWith(".gz") && fs.existsSync(path.join(dir, name))).slice(0, 1).flatMap((name) => read(dir, name).styles.flatMap((style) => style.match(/(?<=^|;)--[\w-]+(?=:)/g) ?? [])));
  const [old, fresh] = [own(before), own(after)], added = [...fresh].filter((one) => !old.has(one)), gone = [...old].filter((one) => !fresh.has(one)), only = new Set([...added, ...gone]);
  const known = (style) => style.split(";").filter((one) => !only.has(one.split(":")[0]));
  let same = 0, samePictures = 0, elements = 0; const different = [], pictures = [], headings = new Set();
  for (const name of names) {
    if (![before, after].every((dir) => fs.existsSync(path.join(dir, name)))) { different.push(`${name}: only on one side`); continue; }
    if (name.endsWith(".png")) {
      const [a, b] = [before, after].map((dir) => crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, name))).digest("hex"));
      if (a === b) samePictures++; else pictures.push(name);
      continue;
    }
    const a = read(before, name), b = read(after, name), found = [];
    headings.add(a.heading); elements += a.nodes.length;
    if (a.nodes.length !== b.nodes.length) found.push(`${a.nodes.length} elements became ${b.nodes.length}`);
    else a.nodes.forEach((node, i) => { for (let part = 1; part < node.length; part++) {
      const [x, y] = [a.styles[node[part]] ?? "", b.styles[b.nodes[i][part]] ?? ""];
      if (x === y) continue;
      const was = known(x), now = known(y);
      if (was.join(";") === now.join(";")) continue;
      found.push(`${node[0]} ${["", "", "::before", "::after", "::backdrop"][part]} ${was.map((one, at) => one === now[at] ? "" : `${one} -> ${now[at]}`).filter(Boolean).slice(0, 4).join(" | ")}`);
    } });
    if (found.length) different.push(`${name}: ${found.length} differences\n    ${found.slice(0, 5).join("\n    ")}`); else same++;
  }
  console.log(`styles: ${same} the same, ${different.length} different, ${elements} elements, ${headings.size} headings`);
  different.forEach((one) => console.log("  " + one));
  if (only.size) console.log(`tokens on one side: ${[...added.map((one) => `+${one}`), ...gone.map((one) => `-${one}`)].join(" ")}`);
  console.log(`pictures: ${samePictures} byte for byte the same, ${pictures.length} different`);
  pictures.forEach((one) => console.log("  " + one));
  process.exitCode = different.length || pictures.length ? 1 : 0;
}

const [task, ...args] = process.argv.slice(2);
if (task === "compare") compare(args[0], args[1]); else if (task === "record") void recordAll(args); else { console.error("record or compare"); process.exitCode = 1; }
