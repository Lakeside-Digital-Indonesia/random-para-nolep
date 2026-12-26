#!/usr/bin/env node
/**
 * Runs the checks that the changed files call for, and says what it left out.
 *   bun run cek               what changed since this branch left main, commits and loose files together
 *   bun run cek --rencana     only show the plan
 *   bun run cek --dari <ref>  compare with something else
 *   bun run cek --tanpa-performa  while another session is working, says that it was left out
 *   bun run cek --semua       everything, for the merged result
 *   bun run cek --ulang       run again what already passed on this very build and these very tests
 *   bun run cek --terus       go on after the first failure, to see everything that fails
 */
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), net = require("node:net"), http = require("node:http"), crypto = require("node:crypto"), zlib = require("node:zlib");
const { chromiumPath } = require("./browser.cjs");
const { TOOLS: PROVED } = require("./selftest.cjs");
const { TOOLS: PROVED_LESSONS } = require("./lessons/selftest.cjs");
const { spawn, execFileSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");

const LEARN = path.resolve(__dirname, ".."), REPO = path.resolve(LEARN, "../.."), SRC = "apps/learn/src/", TESTS = "apps/learn/tests/";
const git = (...args) => execFileSync("git", args, { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const lines = (text) => text.split("\n").filter(Boolean);
/** What one check takes at its peak, measured: three side by side reached 4,009 MB. */
const EACH_MB = 1350;
/** Left for whatever else is open. On the day all sessions were killed three times, the tests had taken this too. */
const SPARE_MB = 2560;
/**
 * How much may run side by side: as much as the memory that is free right now can hold, never more than five. A check
 * counts for one, and one that opens many pages by itself for two. `limitMB` is what a memory limit on this run still allows.
 */
function roomFor({ availableMB, limitMB = Infinity }) {
  return Math.max(1, Math.min(5, Math.floor(Math.min(availableMB - SPARE_MB, limitMB - 300) / EACH_MB)));
}
/** Free memory, and what is left under a limit set on this run or on a group around it (systemd-run -p MemoryMax). */
function memoryNow() {
  const availableMB = Number(fs.readFileSync("/proc/meminfo", "utf8").match(/MemAvailable:\s+(\d+)/)?.[1] ?? 0) / 1024;
  let limitMB = Infinity;
  try {
    for (let group = fs.readFileSync("/proc/self/cgroup", "utf8").match(/^0::(.*)$/m)[1]; group && group !== "/"; group = path.posix.dirname(group)) {
      const most = fs.readFileSync(`/sys/fs/cgroup${group}/memory.max`, "utf8").trim();
      if (most !== "max") limitMB = Math.min(limitMB, (Number(most) - Number(fs.readFileSync(`/sys/fs/cgroup${group}/memory.current`, "utf8"))) / 1048576);
    }
  } catch {}
  return { availableMB, limitMB };
}
/** The exercise frame is tried on these lessons, so it only needs another look when one of them is touched. */
const FRAME_ON = ["isi", "online"];
const SCREENS = ["menu", "tree", "notes", "gate", "gallery"];
/** Reachable from every screen, so nothing narrower than everything is safe. */
const EVERYWHERE = /^(apps\/learn\/(index\.html|vite\.config\.ts|tsconfig\.json|package\.json|public\/.*)|package\.json|bun\.lock|packages\/.*|apps\/landing\/(public\/fonts|src\/assets)\/.*)$/;
const MOVES = /^apps\/learn\/src\/(lib\/(glitch|motion)\.ts|SkillTree\.tsx|comic\/(draw\.ts|Portrait\.tsx))$/;

/** What reads the theme for a canvas. */
/** Which rule wins can change with any stylesheet, and with the file that puts them in order. */
const CASCADES = /^(packages\/.*\.css|apps\/learn\/src\/(.*\.css|main\.tsx|styles\/index\.ts))$/;
/** What the cascade check runs on. A change to one of these makes the old build's recording stale. */
const CASCADE_TOOL = ["src/styles/check/cascade.cjs", "src/styles/check/winners.cjs", "src/styles/check/states.cjs", "tests/lessons/main.cjs", "tests/lessons/gerak.cjs", "tests/lessons/common.cjs", "tests/browser.cjs", "src/lessons/index.ts",
  ...fs.readdirSync(path.join(__dirname, "lessons/kunci")).sort().map((name) => `tests/lessons/kunci/${name}`)];

/** Files of the app that a test tool opens by itself, besides what the browser gets from the build. */
const READS = ["apps/learn/src/lessons/index.ts", "apps/learn/src/lib/istilah.ts", "apps/learn/public/foto/moci.png", "apps/learn/public/kucing.png"];
/** A pass older than this is checked again, in case something outside the files it was sealed with has changed. */
const REMEMBERED = 14 * 86400000;

const PAINTS = /^(packages\/design\/.*|apps\/learn\/(tests\/palet\.cjs|src\/(lib\/(palette|glitch)\.ts|SkillTree\.tsx|comic\/(draw\.ts|Portrait\.tsx|ramai\/Crowd\.tsx))))$/;

/** The cases of a review. They are fetched with their lesson, and played by the test of the reviews. */
const REVIEWS = /^apps\/learn\/src\/comic\/dasar\/[\w-]+-ulang\.tsx$/;

/** What each source file imports. `read` lets the tests of this tool use made-up files. */
function graphOf(files, read) {
  const known = new Set(files), graph = new Map();
  for (const file of files) {
    const to = new Set();
    for (const [, , spec] of read(file).matchAll(/(from\s*|import\s*\(?\s*|url\(\s*|@import\s*)["']?(\.[^"')\s]+)/g)) {
      const base = path.posix.join(path.posix.dirname(file), spec);
      const hit = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((one) => known.has(one));
      if (hit) to.add(hit);
    }
    graph.set(file, to);
  }
  return graph;
}
/** Everything a file leans on. The list of lessons knows them all, so the walk stops there. */
function reach(graph, starts, stop) {
  const seen = new Set(), queue = [...starts];
  for (let file; (file = queue.pop());) {
    if (seen.has(file)) continue;
    seen.add(file);
    if (file !== stop) queue.push(...(graph.get(file) ?? []));
  }
  return seen;
}
/** Which files make up each lesson, read from the list itself. */
function lessonsOf(graph, index, text) {
  const from = new Map();
  for (const [, names, spec] of text.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+"(\.[^"]+)"/g)) for (const name of names.split(",")) from.set(name.replace(/^\s*type\s+/, "").trim(), spec);
  const lessons = new Map();
  for (const part of text.split(/(?=\{\s*id:\s*")/).slice(1)) {
    const id = part.match(/id:\s*"([^"]+)"/)[1], used = [...(part.match(/scenes:\s*\[([^\]]*)\]/)?.[1] ?? "").split(","), part.match(/theory:\s*(\w+)/)?.[1] ?? ""], own = part.match(/load:\s*\(\)\s*=>\s*import\("([^"]+)"\)/)?.[1];
    const starts = [own, ...used.map((name) => from.get(name.trim()))].filter(Boolean).map((spec) => { const base = path.posix.join(path.posix.dirname(index), spec); return [`${base}.tsx`, `${base}.ts`].find((one) => graph.has(one)); }).filter(Boolean);
    lessons.set(id, reach(graph, starts, index));
  }
  return lessons;
}

/** Turns changed files into checks. Pure, so it can be tested without a browser. */
function planFor(changed, { graph, indexText, all = false, owned = () => false, reorders = () => false }) {
  const index = `${SRC}lessons/index.ts`, lessons = lessonsOf(graph, index, indexText);
  const root = (name) => reach(graph, [`${SRC}${name}`], index);
  const pages = { menu: root("Menu.tsx"), tree: root("SkillTree.tsx"), notes: root("Notes.tsx"), gate: root("Gate.tsx"), gallery: root("dev/Gallery.tsx") }, app = root("App.tsx"), styles = root("styles/index.ts"), exam = root("lessons/Ujian.tsx"), review = reach(graph, [`${SRC}ReviewRound.tsx`, ...[...graph.keys()].filter((file) => REVIEWS.test(file))], index);
  const plan = { code: all, screens: new Set(), lessons: new Set(), layers: all, tools: all, moves: all, palette: all, account: all, tabs: all, exam: all, review: all, looks: all, cascade: false, docs: [], landing: all, api: all, why: [] };
  const everything = (why) => { SCREENS.forEach((one) => plan.screens.add(one)); lessons.forEach((_, id) => plan.lessons.add(id)); plan.exam = plan.review = true; plan.why.push(why); };
  if (all) everything("--semua");
  for (const file of changed) {
    if (file.endsWith(".md")) { plan.docs.push(file); continue; }
    if (PAINTS.test(file)) plan.palette = true;
    // The order in which components import their stylesheets is the order of the rules.
    if (CASCADES.test(file) || reorders(file)) plan.cascade = true;
    if (file.startsWith("docs/") || file.startsWith("assets-src/") || file === ".gitignore") continue;
    if (file.startsWith("apps/api/")) { plan.api = plan.account = true; continue; }
    if (EVERYWHERE.test(file)) { plan.code = true; if (file.startsWith("packages/") || file.startsWith("apps/landing/")) plan.landing = true; if (/\.css$/.test(file)) plan.layers = plan.looks = true; everything(file); continue; }
    if (file.startsWith("apps/landing/")) { plan.landing = true; continue; }
    if (file.startsWith(TESTS)) {
      const name = file.slice(TESTS.length), own = name.match(/^(?:lessons\/kunci\/)?([\w-]+)\.cjs$/)?.[1];
      plan.code = true;
      // A test of the tools themselves runs without a browser, in bun test.
      if (["cek.cjs", "palet.cjs"].includes(name) || name.endsWith(".test.ts")) continue;
      if (name === "ujian.cjs") plan.exam = true;
      else if (["ulang.cjs", "kembali.cjs", "muat.cjs"].includes(name)) plan.review = true;
      else if (name === "dua-tab.cjs") plan.tabs = true;
      else if (lessons.has(own)) plan.lessons.add(own);
      else if (name.startsWith("lessons/")) lessons.forEach((_, id) => plan.lessons.add(id));
      else if (name.startsWith("account/") || name === "api.sh") plan.account = true;
      else if (name.startsWith("performance/")) plan.moves = true;
      else if (name === "texture-headings.cjs") plan.layers = true;
      else { plan.tools = true; everything(file); }
      continue;
    }
    if (!file.startsWith(SRC)) { plan.code = true; everything(file); continue; }
    plan.code = true;
    if (MOVES.test(file)) plan.moves = true;
    if (file.startsWith(`${SRC}styles/check/`)) { plan.layers = true; continue; }
    if (/\.test\.ts$|\.cjs$/.test(file)) continue;
    if (styles.has(file) || file.startsWith(`${SRC}styles/`) || file === `${SRC}main.tsx`) { plan.layers = plan.looks = true; everything(file); continue; }
    if (file === index) { everything(file); continue; }
    let found = false;
    if (!REVIEWS.test(file)) lessons.forEach((files, id) => { if (files.has(file)) { plan.lessons.add(id); found = true; } });
    for (const [name, files] of Object.entries(pages)) if (files.has(file)) { plan.screens.add(name); found = true; }
    if (pages.gate.has(file) && !pages.menu.has(file) || /\/lib\/(account|sync|place|projects)\.ts$/.test(file)) plan.account = true;
    if (/\/lib\/(account|sync|place|journal)\.ts$/.test(file)) plan.tabs = true;
    if (exam.has(file)) plan.exam = true;
    if (review.has(file)) plan.review = found = true;
    // Used by the app but by no single screen, or by nothing this tool can see.
    if (!found || file === `${SRC}App.tsx`) everything(`${file}${app.has(file) ? "" : " (nggak ketemu dipakai di mana)"}`);
  }
  plan.untested = [...plan.lessons].filter((id) => !owned(id));
  // Global styles reach every state. A module reaches the screens and lessons that were found to use it.
  plan.cascadeGroups = plan.looks ? null : [...plan.screens, ...[...plan.lessons].map((id) => `lesson:${id}`), ...(plan.exam ? ["exam"] : [])];
  return plan;
}

const context = () => {
  const files = [...new Set(lines(git("ls-files", "-co", "--exclude-standard", "apps/learn/src")))].filter((file) => fs.existsSync(path.join(REPO, file)));
  const read = (file) => (/\.(tsx?|css)$/.test(file) ? fs.readFileSync(path.join(REPO, file), "utf8") : "");
  return { graph: graphOf(files, read), indexText: read(`${SRC}lessons/index.ts`) };
};
/** A web lesson has an answer key in lessons/kunci/, a comic has a file of its own that takes its port from the environment. */
const testOf = (id) => {
  if (fs.existsSync(path.join(__dirname, "lessons/kunci", `${id}.cjs`))) return "web";
  const own = path.join(__dirname, `${id}.cjs`);
  return fs.existsSync(own) ? fs.readFileSync(own, "utf8").match(/process\.env\.(\w+_PORT)/)?.[1] ?? null : null;
};

/** Whether a change to a component adds, drops or moves the import of a stylesheet. */
const importsStyle = (from) => (file) => /\.tsx?$/.test(file) && (() => { try { return /^[+-]\s*import\b[^\n]*\.css["']/m.test(git("diff", "-U0", from, "--", file)); } catch { return false; } })();

function changedSince(ref) {
  const base = ref ?? ["main", "desain-codex"].find((one) => { try { git("rev-parse", "--verify", one); return true; } catch { return false; } });
  const from = git("merge-base", base, "HEAD");
  return { base, from, files: [...new Set([...lines(git("diff", "--name-only", "--no-renames", from)), ...lines(git("ls-files", "-o", "--exclude-standard"))])] };
}

function brokenLinks(files) {
  const bad = [];
  for (const file of files) {
    const full = path.join(REPO, file);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, "utf8").replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "code");
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const clean = decodeURIComponent(target.split("#")[0]);
      if (/^(file:|\/)/.test(clean) || !fs.existsSync(path.resolve(path.dirname(full), clean))) bad.push(`${file}: ${target}`);
    }
  }
  return bad;
}

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (error) { return error.code === "EPERM"; } };
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
/** One at a time over all worktrees: browsers side by side slow each other down until tests fail for no reason. */
async function takeTurn() {
  const lock = path.join(path.resolve(REPO, git("rev-parse", "--git-common-dir")), "rpn-cek.lock");
  for (let told = false; ;) {
    try {
      fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, where: REPO }), { flag: "wx" });
      const free = () => { try { if (JSON.parse(fs.readFileSync(lock, "utf8")).pid === process.pid) fs.unlinkSync(lock); } catch {} };
      process.on("exit", free);
      return;
    } catch (error) { if (error.code !== "EEXIST") throw error; }
    let holder = null;
    try { holder = JSON.parse(fs.readFileSync(lock, "utf8")); } catch {}
    if (holder && !alive(holder.pid)) { try { fs.unlinkSync(lock); } catch {} continue; }
    if (!told) { console.log(`Menunggu giliran. Tes lain lagi jalan di ${holder?.where ?? "worktree lain"}.`); told = true; }
    await sleep(1000);
  }
}
const isFree = (port) => new Promise((done) => { const probe = net.createServer().once("error", () => done(false)).once("listening", () => probe.close(() => done(true))).listen(port, "127.0.0.1"); });
/**
 * The order to run checks in. While working, what failed last time comes first and then the quickest, so a fault
 * shows as early as it can. When everything is run anyway, the longest go first, or they would be all that is left at the end.
 */
function inOrder(checks, { failed = [], seconds = {}, whole = false } = {}) {
  const lasts = (one) => seconds[one.name] ?? 30;
  return [...checks].sort((a, b) => (whole ? lasts(b) - lasts(a) : failed.includes(b.name) - failed.includes(a.name) || lasts(a) - lasts(b)));
}
/**
 * Runs checks side by side while there is room, in the order given. One that waits on the clock (`timed`) is never
 * put beside a heavy one, which would slow it into failing. `halted` is asked before each start, so that nothing
 * begins after a failure. Returns what was never started.
 */
async function sideBySide(checks, room, run, halted = () => false) {
  const waiting = [...checks], active = new Map(), heavy = (one) => (one.weight ?? 1) > 1;
  let used = 0;
  while (waiting.length || active.size) {
    for (let i = 0; i < waiting.length && !halted();) {
      const one = waiting[i], weight = Math.min(one.weight ?? 1, room), beside = [...active.values()];
      if (used + weight > room || (one.timed && beside.some(heavy)) || (heavy(one) && beside.some((other) => other.timed))) { i++; continue; }
      waiting.splice(i, 1); used += weight;
      const going = Promise.resolve(run(one)).finally(() => { used -= weight; active.delete(going); });
      active.set(going, one);
    }
    if (!active.size) break;
    await Promise.race(active.keys());
  }
  return waiting;
}

/**
 * The tools whose proof has to be looked at again: all of them when the proof itself or something unknown changed,
 * otherwise those that load one of the changed files. What did not change is then taken from the store.
 * `dir` is the folder under tests/ that holds the tools and their selftest.cjs.
 */
function provedAgain(changed, tools, read, all = false, dir = "") {
  return tools.filter((tool) => all || changed.some((file) => file === `${TESTS}${dir}selftest.cjs` || toolFiles(`${TESTS}${dir}${tool}`, read).includes(file)));
}

const sha = (text) => crypto.createHash("sha256").update(text).digest("hex");
/** One seal for a set of files: their names and what is in them. */
const sealOf = (files, read) => sha([...files].sort().map((file) => `${file}\0${sha(read(file))}`).join("\n"));
/** Every file of this repo that a tool loads, itself included. `read` lets the tests of this tool use made-up files. */
function toolFiles(entry, read, list = (dir) => fs.readdirSync(path.join(REPO, dir))) {
  const seen = new Set(), queue = [entry];
  for (let file; (file = queue.pop());) {
    if (seen.has(file)) continue;
    seen.add(file);
    const text = String(read(file)), from = (spec) => path.posix.join(path.posix.dirname(file), spec);
    for (const [, spec] of text.matchAll(/require\(\s*["'](\.{1,2}\/[^"']+)["']\s*\)/g)) queue.push(from(spec));
    // One file out of a folder, picked by name while running, as with the answer keys: then the whole folder counts.
    for (const [, dir] of text.matchAll(/require\(\s*`(\.{1,2}\/[^`$]*\/)\$\{\w+\}\.cjs`\s*\)/g)) for (const name of list(from(dir))) if (name.endsWith(".cjs")) queue.push(path.posix.join(from(dir), name));
  }
  return [...seen].sort();
}
/**
 * What a stored pass stands for: the check as it is run, the build or source it looks at, the tool with everything it
 * loads, the browser and the packages. `plain` takes out what differs per run, such as ports and temporary folders.
 */
// cek.cjs itself is left out on purpose: the command and settings of every check are in the key already, so its text
// would only make each small change to this runner play everything again.
function passKey(one, { dist, source, browser, packages, reads, tools, plain, around = "" }) {
  const run = one.run.map(plain).filter((arg, i, all) => !["--base-url", "--list"].includes(arg) && !["--base-url", "--list"].includes(all[i - 1]));
  return sha(JSON.stringify([run, Object.entries(one.env ?? {}).map(([name, value]) => [name, plain(value)]), one.uses === "source" ? source : dist, tools, reads, browser, packages, around])).slice(0, 32);
}
/** Passes are kept beside the repository, one small file each, so worktrees can use each other's. */
function passStore(dir, now = Date.now()) {
  const file = (key, kind = "json") => path.join(dir, `${key}.${kind}`), read = (name) => { try { const past = JSON.parse(fs.readFileSync(name, "utf8")); return now - past.at < REMEMBERED ? past : null; } catch { return null; } };
  const write = (name, what) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${name}.${process.pid}`, JSON.stringify({ ...what, at: now })); fs.renameSync(`${name}.${process.pid}`, name);
    for (const one of fs.readdirSync(dir)) { const old = path.join(dir, one); try { if (now - fs.statSync(old).mtimeMs > REMEMBERED) fs.rmSync(old, { force: true }); } catch {} }
  };
  return {
    recall: (key) => read(file(key)),
    remember: (key, pass) => write(file(key), pass),
    /** A check that failed on exactly this build and tool. If it passes later with nothing changed, it passes only sometimes. */
    failedBefore: (key) => read(file(key, "gagal")),
    fail: (key, what) => write(file(key, "gagal"), what),
  };
}

/**
 * Why a pass is not kept, or nothing. A pass is only worth keeping if it is not luck, and if it says something about
 * files that are still what they were when the check was sealed.
 */
function doubtOf(store, key, readBefore, readNow) {
  if (store.failedBefore(key)) return ", tapi tadi gagal di build dan tes yang sama. Nggak disimpan, supaya dijalankan lagi";
  return readNow === readBefore ? "" : ". Berkasnya berubah selama dites, jadi nggak disimpan";
}

/**
 * Builds the app in a process of its own, because a build switches a process to production, where the gallery is gone.
 * Gives back what went wrong, or nothing.
 */
function buildIn(root, outDir, env) {
  const vite = pathToFileURL(path.join(LEARN, "node_modules/vite/dist/node/index.js")), options = { root, configFile: path.join(root, "vite.config.ts"), logLevel: "error", build: { outDir, emptyOutDir: true } };
  return new Promise((done) => {
    // Outside the queue, so at the lowest priority: other sessions may be measuring.
    const child = spawn("nice", ["-n", "19", process.execPath, "-e", `import(${JSON.stringify(String(vite))}).then((vite) => vite.build(${JSON.stringify(options)})).catch((error) => { console.error(error); process.exit(1); })`], { cwd: root, env }); let all = "";
    for (const pipe of [child.stdout, child.stderr]) pipe.on("data", (part) => (all += part));
    child.on("close", (exit) => done(exit === 0 ? "" : all || "build gagal"));
  });
}
/** The app as it stood at a commit, built beside the current one. Returns the folder of the build, or throws with the reason. */
async function buildAt(ref, into, env) {
  if (lines(git("diff", "--name-only", ref, "--", "bun.lock")).length) throw new Error("paketnya berubah sejak itu");
  const paths = ["apps/learn", "packages", "apps/landing/public/fonts", "apps/landing/src/assets", "package.json"].filter((one) => { try { git("cat-file", "-e", `${ref}:${one}`); return true; } catch { return false; } });
  fs.mkdirSync(into, { recursive: true });
  execFileSync("tar", ["-x", "-C", into], { input: execFileSync("git", ["archive", ref, "--", ...paths], { cwd: REPO, maxBuffer: 1 << 30 }) });
  for (const one of ["node_modules", "apps/learn/node_modules"]) if (fs.existsSync(path.join(REPO, one))) fs.symlinkSync(path.join(REPO, one), path.join(into, one));
  const failed = await buildIn(path.join(into, "apps/learn"), path.join(into, "dist"), env);
  if (failed) throw new Error(lines(failed)[0] ?? "build gagal");
  return path.join(into, "dist");
}
/** The seal of a built folder. */
const sealOfBuild = (dir) => { const walk = (at) => fs.readdirSync(at, { withFileTypes: true }).flatMap((one) => (one.isDirectory() ? walk(path.join(at, one.name)) : [path.join(at, one.name)])); return sealOf(walk(dir).map((file) => path.relative(dir, file)), (file) => fs.readFileSync(path.join(dir, file))); };
/** Serves a built folder. An unknown path gives the page itself, as `vite preview` does. */
function serveFolder(root, port) {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".json": "application/json" };
  const server = http.createServer((asked, answer) => {
    let file = path.join(root, decodeURIComponent(new URL(asked.url, "http://x").pathname));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, "index.html");
    answer.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(file).pipe(answer);
  });
  return new Promise((done, fail) => server.once("error", fail).listen(port, "127.0.0.1", () => done(server)));
}

/** 4740 to 4759 belong to this tool. */
async function freePorts(count) {
  const ports = [];
  for (let port = 4740; port < 4760 && ports.length < count; port++) if (await isFree(port)) ports.push(port);
  if (ports.length < count) throw new Error("Port 4740-4759 penuh");
  return ports;
}

async function main() {
  const args = process.argv.slice(2), has = (name) => args.includes(name), all = has("--semua");
  const unknown = args.find((one, i) => one.startsWith("--") ? !["--semua", "--rencana", "--dari", "--tanpa-performa", "--pindah", "--ulang", "--terus"].includes(one) : args[i - 1] !== "--dari");
  if (unknown) throw new Error(`Nggak kenal ${unknown}. Pilihannya --rencana, --semua, --tanpa-performa, --pindah, --ulang, --terus, --dari <ref>.`);
  const { base, from, files } = changedSince(has("--dari") ? args[args.indexOf("--dari") + 1] : undefined);
  const plan = planFor(files, { ...context(), all, owned: testOf, reorders: importsStyle(from) });
  const later = plan.moves && has("--tanpa-performa");
  if (later) plan.moves = false;
  const web = [...plan.lessons].filter((id) => testOf(id) === "web"), comics = [...plan.lessons].filter((id) => testOf(id) && testOf(id) !== "web");
  const presets = ["menu", "tree", "notes", "gallery"].filter((one) => plan.screens.has(one)), routes = plan.screens.has("gate") ? ["/#/masuk"] : [];
  if (comics.includes("penjawab")) presets.push("lesson");
  const hashes = { menu: "#/", tree: "#/skill", notes: "#/catatan", lesson: "#/penjawab" }, pages = [...presets.map((one) => hashes[one]).filter(Boolean), ...(routes.length ? ["#/masuk"] : [])];
  // Nothing to hold against when no state shows the change, as with a module only the gallery uses.
  const cascade = plan.cascade && (!plan.cascadeGroups || plan.cascadeGroups.some((one) => one !== "gallery"));
  const looksAt = presets.length || routes.length, browser = cascade || looksAt || plan.lessons.size || plan.exam || plan.review || plan.tabs || plan.layers || plan.tools || plan.moves || plan.palette;

  const out = path.join(os.tmpdir(), `rpn-cek-${process.pid}`), [devPort, prodPort, basePort, ...spare] = browser ? await freePorts(5) : [];
  const dev = `http://127.0.0.1:${devPort}`, prod = `http://127.0.0.1:${prodPort}`, tool = (name) => path.join(__dirname, name), node = process.execPath;
  const quick = [], shown = [], alone = [];
  if (plan.docs.length || all) quick.push({ name: `tautan di ${all ? "semua" : plan.docs.length} dokumen`, check: () => brokenLinks(all ? lines(git("ls-files", "*.md")) : plan.docs) });
  if (plan.code) quick.push({ name: "tsc", run: ["bunx", "tsc", "--noEmit"] }, { name: "bun test", run: ["bun", "test"] });
  if (plan.landing) quick.push({ name: "build landing", run: ["bun", "run", "--cwd", "../landing", "build"] });
  if (looksAt) {
    shown.push({ name: `tata letak: ${[...presets, ...(routes.length ? ["masuk"] : [])].join(", ")}`, uses: "source", run: [node, tool("responsive/run.cjs"), "--dev-port", devPort, "--prod-port", prodPort, "--no-screenshots", "--out", `${out}/responsive`, ...(presets.length ? ["--screens", presets.join(",")] : []), ...(routes.length ? ["--routes", routes.join(",")] : [])] });
    shown.push({ name: `aksesibilitas: ${pages.length ? pages.join(", ") : "galeri"}`, uses: "source", run: [node, tool("accessibility/run.cjs"), "--url", dev, "--screen", pages.length ? pages.join(",") : "none", "--out", `${out}/accessibility`] });
  }
  if (web.length) shown.push({ name: `main materi: ${web.join(", ")}`, run: [node, tool("lessons/run.cjs"), "--url", prod, "--only", [...web, "kunci"].join(",")] });
  const everyWeb = all || [...context().indexText.matchAll(/\{ id: "([\w-]+)", code: "WEB-/g)].every((match) => web.includes(match[1]));
  if (web.length) shown.push({ name: `instruksi di atas jawaban${everyWeb ? "" : `: ${web.join(", ")}`}`, run: [node, tool("lessons/susunan.cjs"), "--url", prod, ...(everyWeb ? [] : ["--only", [...web, ...(plan.exam ? ["ujian"] : [])].join(",")])] });
  for (const id of comics) shown.push({ name: `main materi: ${id}`, run: [node, tool(`${id}.cjs`)], env: { [testOf(id)]: String(prodPort) } });
  // These run after the others, so they do not add one more browser when memory is tightest.
  if (web.length) alone.push({ name: "papan latihan: terjangkau, terbaca, axe", weight: 2, run: [node, tool("lessons/papan.cjs"), "--url", prod, ...(all ? [] : ["--board", web.join(",")])] });
  if (FRAME_ON.some((id) => web.includes(id))) alone.push({ name: "keadaan latihan", run: [node, tool("lessons/keadaan.cjs"), "--url", prod] });
  if (["menu", "gate", "notes"].some((one) => plan.screens.has(one)) || plan.exam || plan.layers) alone.push({ name: "semua layar: rebah, zoom, 280 px, huruf browser, keyboard, warna paksa", run: [node, tool("semua-layar.cjs"), "--url", prod] });
  if (plan.exam) alone.push({ name: "main ujian", uses: "source", run: [node, tool("ujian.cjs"), "--url", prod] });
  if (plan.layers) shown.push({ name: "urutan CSS", uses: "source", run: [node, path.join(LEARN, "src/styles/check/layers.cjs"), "--ports", spare.join(",")] }, { name: "judul di tiap tekstur", run: [node, tool("texture-headings.cjs")], env: { RPN_DIST: `${out}/dist` } });
  if (plan.screens.has("tree")) shown.push({ name: "skill tree: progres telat datang, isi panel muat", run: [node, tool("pohon.cjs"), "--url", prod] });
  if (plan.screens.has("gate") || plan.exam) shown.push({ name: "poster akun, terkunci, tamat, ujian dan proyek", run: [node, tool("poster.cjs"), "--url", prod] });
  if (plan.screens.has("gate") || plan.screens.has("notes")) shown.push({ name: "akun, admin, catatan dan pengaturan", timed: true, run: [node, tool("akun.cjs"), "--url", prod] });
  if (plan.screens.has("tree") || plan.screens.has("gate")) shown.push({ name: "cacat audit visual", run: [node, tool("visual-defects.cjs"), "--url", prod] });
  if (plan.screens.has("gate")) shown.push({ name: "formulir akun", run: [node, tool("formulir.cjs"), "--url", prod] });
  if (plan.review) shown.push({ name: "materi diunduh saat dibuka", run: [node, tool("muat.cjs"), "--url", prod] });
  if (plan.review || plan.exam) shown.push({ name: "tombol kembali di tengah materi, tes ulang dan ujian", run: [node, tool("kembali.cjs"), "--url", prod] });
  if (plan.review) shown.push({ name: "tes ulang pendek: dihitung, dibantu, ditinggal", run: [node, tool("ulang.cjs"), "--url", prod] });
  if (plan.tabs) shown.push({ name: "dua tab: progres nggak tertukar dan nggak hilang", timed: true, run: [node, tool("dua-tab.cjs"), "--url", prod] });
  if (plan.palette) shown.push({ name: "ganti tema saat dipakai", run: [node, tool("palet.cjs"), "--url", prod] });
  // Recorded once per old build and tool, and shared by every worktree.
  const commons = path.resolve(REPO, git("rev-parse", "--git-common-dir")), kept = path.join(commons, "rpn-kaskade"), head = git("rev-parse", "--short", "HEAD");
  let version = null;
  const chromium = () => (version ??= (() => { try { return execFileSync(chromiumPath(), ["--version"], { encoding: "utf8" }).trim(); } catch { return "?"; } })());
  // A recording belongs to one build, one version of the tool with its list of screens, and one browser. It is named
  // after what is in the build, so two commits that build the same share it.
  const recordingOf = (seal) => path.join(kept, `${sha([seal, ...CASCADE_TOOL.map((one) => fs.readFileSync(path.join(LEARN, one), "utf8"))].join("\0")).slice(0, 16)}-${sha(chromium()).slice(0, 6)}.json.gz`);
  /** Why the old build has to be played again, or nothing when its recording will do. The old build is not tested, only read. */
  const whyRecord = (file) => {
    try { const gaps = JSON.parse(zlib.gunzipSync(fs.readFileSync(file))).failed.length; return gaps ? `rekamannya belum lengkap, ${gaps} layar belum terbuka` : ""; } catch {}
    const other = fs.existsSync(kept) && fs.readdirSync(kept).some((name) => name.startsWith(path.basename(file).slice(0, 17)));
    return other ? `versi Chromium berganti jadi ${chromium()}` : "belum ada rekamannya";
  };
  const differs = { name: `aturan CSS yang menang, dibanding ${from.slice(0, 7)}`, weight: 2, mayDiffer: true, show: /^ {2}/, run: [node, path.join(LEARN, "src/styles/check/cascade.cjs"), "check", "--url", prod, "--base", "", "--base-url", `http://127.0.0.1:${basePort}`, "--list", path.join(kept, `beda-${head}.txt`), ...(plan.cascadeGroups ? ["--groups", plan.cascadeGroups.join(",")] : [])] };
  if (cascade) alone.push(differs);
  // That a tool can still fail is proved per tool, so a change to one tool does not play the faults of all the others.
  const proofs = provedAgain(files, PROVED, (file) => fs.readFileSync(path.join(REPO, file)), plan.tools)
    .map((file) => ({ name: `alatnya masih bisa gagal: ${file.replace(/(\/run)?\.cjs$/, "")}`, uses: "source", solo: true, proves: `${TESTS}${file}`, run: [node, tool("selftest.cjs"), "--url", dev, "--alat", file] }));
  // All of them in one go, four side by side, when none has passed before. Its pass counts for each tool.
  const wholeProof = { name: "alatnya masih bisa gagal", uses: "source", everyTool: true, solo: true, run: [node, tool("selftest.cjs"), "--url", dev] };
  alone.push(...proofs);
  // The proof for the lesson tools takes minutes, so it only runs for a tool whose own files changed, never for everything.
  // A new answer key is no change to a tool. It only makes the stored proof stale, and that is said at the end.
  const inTree = (file) => fs.readFileSync(path.join(REPO, file)), isKey = (file) => file.startsWith(`${TESTS}lessons/kunci/`);
  const lessonProofs = provedAgain(files.filter((file) => !isKey(file)), PROVED_LESSONS, inTree, false, "lessons/");
  alone.push(...lessonProofs.map((file) => ({ name: `tes materi masih bisa gagal: ${file.replace(/\.cjs$/, "")}`, uses: "source", solo: true, kind: "lesson", proves: `${TESTS}lessons/${file}`, run: [node, tool("lessons/selftest.cjs"), "--url", dev, "--alat", file] })));
  const staleProofs = files.some(isKey) ? PROVED_LESSONS.filter((file) => !lessonProofs.includes(file) && toolFiles(`${TESTS}lessons/${file}`, inTree).some(isKey)) : [];
  const full = plan.moves && !all;
  // Dragging, zooming and opening the tree over and over. Without a limit to miss they are played for errors only, so they need no quiet.
  if (plan.screens.has("tree") && !full) shown.push({ name: "skill tree digeser, dizoom, dibuka-tutup", run: [node, tool("performance/run.cjs"), "--url", prod, "--scenario", "rest", "--runs", "1"] });
  // When movement itself changed all eight are measured, and their numbers shown.
  if (plan.moves) alone.push({ name: full ? "performa lengkap, sendirian" : "performa, sendirian", measures: true, solo: true, show: full ? /^ {2}\[/ : undefined, run: [node, tool("performance/run.cjs"), "--url", prod, "--scenario", full ? "all" : "goals", "--strict", "--out", `${out}/performance.json`] });

  const left = [];
  if (later) left.push("Performa, tunggu sampai nggak ada sesi lain yang jalan: bun run cek");
  if (cascade) left.push("Tata letak hasil akhirnya (teks turun baris, overflow, ukuran container): buka layar yang CSS-nya kamu ubah. Caranya di src/styles/README.md");
  for (const file of staleProofs) left.push(`Bukti bahwa ${file} masih bisa gagal, belum diulang sejak kunci jawaban berubah: node tests/lessons/selftest.cjs --url <server dev> --alat ${file}`);
  if (plan.account) left.push("Alur akun, butuh API tes: tests/account/README.md");
  if (plan.api) left.push("Tes API: bun run api:tes");
  if (plan.untested.length) left.push(`Materi tanpa tes main: ${plan.untested.join(", ")}`);
  if (!all) left.push("Paket lengkap setelah digabung: bun run cek --semua");

  console.log(all ? `Semua tes, di ${git("rev-parse", "--short", "HEAD")}.` : `${files.length} berkas berubah sejak ${base} (${from.slice(0, 7)}).`);
  if (!all && plan.why.length) console.log(`Semua layar ikut dicek karena ${plan.why[0]}${plan.why.length > 1 ? ` dan ${plan.why.length - 1} berkas lain` : ""}.`);
  if (has("--rencana")) {
    for (const one of [...quick, ...shown, ...alone]) console.log(`  - ${one.name}`);
    if (![...quick, ...shown, ...alone].length) console.log("  Nggak ada yang perlu dites.");
    console.log("Nggak ikut dijalankan:"); left.forEach((one) => console.log(`  - ${one}`));
    return;
  }

  const store = passStore(path.join(commons, "rpn-cek-lolos")), dirty = !!git("status", "--porcelain");
  let waited = 0, spared = 0, recalled = 0, readsNow = () => "";
  // What failed last time in this worktree and how long each check took, to put the next run in a useful order.
  const terus = all || has("--terus"), notes = path.join(commons, "rpn-cek-lolos", `catatan-${sha(REPO).slice(0, 8)}.json`), past = (() => { try { return JSON.parse(fs.readFileSync(notes, "utf8")); } catch { return { failed: [], seconds: {} }; } })();
  const unrun = [], failing = [], passing = [];
  let halted = null;
  const running = new Set(), results = [], changed = [], started = Date.now(), env = { ...process.env, RPN_API: "http://127.0.0.1:4699" };
  let closing = async () => {};
  const stop = () => { for (const child of running) child.kill(); process.exit(130); };
  process.on("SIGINT", stop); process.on("SIGTERM", stop);
  let builds = true;
  const go = async (one) => {
    const at = Date.now();
    let code = 0, text = "";
    if (one.check) { const bad = one.check(); code = bad.length ? 1 : 0; text = bad.join("\n"); }
    else [code, text] = await new Promise((done) => {
      const child = spawn(one.run[0], one.run.slice(1).map(String), { cwd: LEARN, env: { ...env, ...one.env } }); let all = "";
      running.add(child);
      for (const pipe of [child.stdout, child.stderr]) pipe.on("data", (part) => (all += part));
      child.on("error", (error) => { running.delete(child); done([1, String(error)]); });
      child.on("close", (exit) => { running.delete(child); done([exit ?? 1, all]); });
    });
    // A change in what wins may be meant, so it is shown and left for a person to judge.
    // With --pindah the ticket only moves CSS, and then any change is a fault.
    const differ = code === 2 && one.mayDiffer && !has("--pindah");
    if (differ) { code = 0; changed.push(one.name); }
    // Stopped by the failure of another check, so it says nothing about this one.
    if (halted && halted !== one && code !== 0) { unrun.push(one.name); return; }
    if (one.run) past.seconds[one.name] = Math.round((Date.now() - at) / 1000);
    (code === 0 ? passing : failing).push(one.name);
    if (code !== 0 && one.pooled && !terus && !halted) { halted = one; for (const child of running) child.kill(); }
    results.push(code === 0);
    const told = code === 0 && one.show ? lines(text).filter((line) => one.show.test(line)) : [], sure = `${head}${dirty ? "+" : ""}`;
    let doubt = "";
    if (one.key && code !== 0) store.fail(one.key, { name: one.name, sha: sure });
    if (one.key && code === 0 && !differ) {
      doubt = doubtOf(store, one.key, one.read, readsNow(one));
      if (!doubt) store.remember(one.key, { name: one.name, sha: sure, seconds: Math.round((Date.now() - at) / 1000), lines: told });
      for (const each of doubt ? [] : one.stands ?? []) if (!doubtOf(store, each.key, each.read, readsNow(each))) store.remember(each.key, { name: each.name, sha: sure, seconds: Math.round((Date.now() - at) / 1000 / one.stands.length), lines: [] });
    }
    if (code !== 0 && one.run) builds = false;
    console.log(`${differ ? "BEDA " : code === 0 ? "LOLOS" : "GAGAL"} ${one.name} (${((Date.now() - at) / 1000).toFixed(1)} dtk)${doubt}`);
    if (told.length) console.log(told.join("\n"));
    if (code !== 0) {
      fs.mkdirSync(out, { recursive: true });
      const log = path.join(out, `${one.name.replace(/[^\w]+/g, "-").slice(0, 40)}.log`), told = lines(text), points = told.filter((line) => /fail|error|✗|->|GAGAL|\]\(|\.md:/i.test(line));
      fs.writeFileSync(log, text);
      console.log((points.length ? points : told).slice(0, 12).map((line) => `    ${line.slice(0, 220)}`).join("\n") + `\n    Lengkapnya: ${log}`);
    }
  };
  const inBrowser = async () => {
      Object.assign(process.env, env);
      const vite = pathToFileURL(path.join(LEARN, "node_modules/vite/dist/node/index.js")), shared = { root: LEARN, configFile: path.join(LEARN, "vite.config.ts"), logLevel: "error" }, dist = { outDir: `${out}/dist`, emptyOutDir: true };
      // Built before the queue: what is in the build decides which checks have to run at all.
      const built = await buildIn(LEARN, dist.outDir, env);
      if (built) { results.push(false); console.log(`GAGAL build\n${lines(built).slice(0, 12).map((line) => `    ${line.slice(0, 220)}`).join("\n")}`); return; }
      const inRepo = (file) => fs.readFileSync(path.join(REPO, file)), tracked = (...where) => lines(git("ls-files", "-co", "--exclude-standard", "--", ...where)).filter((file) => fs.existsSync(path.join(REPO, file)));
      const roles = [[devPort, "DEV"], [prodPort, "PROD"], [basePort, "LAMA"], ...spare.map((port, i) => [port, `LAIN${i}`])];
      const every = () => tracked("apps/learn/tests", "apps/learn/src/styles/check").filter((file) => !file.endsWith(".md")), entryOf = (one) => path.relative(REPO, one.run[1]).split(path.sep).join("/");
      // What a running check reads from the checkout: its own files, what it opens of the app, and for the dev server the source.
      // Sealed again once the check is done, because a file may be saved while it waits or runs.
      const source = () => sealOf(tracked("apps/learn", "packages", "apps/landing/public/fonts", "apps/landing/src/assets").filter((file) => !/^apps\/learn\/tests\/|\.md$|\.test\.ts$|^apps\/learn\/src\/.*\.cjs$/.test(file)), inRepo);
      readsNow = (one) => [sealOf(one.everyTool ? every() : [...new Set([...toolFiles(entryOf(one), inRepo), ...(one.proves ? toolFiles(one.proves, inRepo) : [])])], inRepo), sealOf(READS.filter((file) => fs.existsSync(path.join(REPO, file))), inRepo), one.uses === "source" ? source() : ""].join("|");
      const bun = (() => { try { return execFileSync("bun", ["--version"], { encoding: "utf8" }).trim(); } catch { return "?"; } })();
      const facts = {
        dist: sealOfBuild(dist.outDir), browser: chromium(),
        packages: sealOf(["bun.lock", "package.json", "apps/learn/package.json", "apps/learn/vite.config.ts"].filter((file) => fs.existsSync(path.join(REPO, file))), inRepo),
        // The programs that run the tools, and the settings they are handed.
        around: JSON.stringify([process.version, bun, Object.entries(env).filter(([name]) => /^(RPN_|CHROMIUM)/.test(name)).sort()]),
        plain: (value) => roles.reduce((text, [port, role]) => text.replace(new RegExp(`\\b${port}\\b`, "g"), role), String(value).replaceAll(out, "OUT").replaceAll(commons, "GIT").replaceAll(REPO, "REPO").replaceAll(node, "node").replace(/beda-[0-9a-f]+\.txt/, "beda.txt")),
      };
      let old = null;
      if (cascade) {
        try {
          // Which build a commit gives is written down, so the old build is not even made once its recording is whole.
          const known = path.join(kept, `asal-${git("rev-parse", `${from}^{tree}`).slice(0, 16)}.txt`);
          let seal = fs.existsSync(known) ? fs.readFileSync(known, "utf8").trim() : "";
          if (!seal || whyRecord(recordingOf(seal))) { old = await buildAt(from, `${out}/lama`, env); seal = sealOfBuild(old); fs.mkdirSync(kept, { recursive: true }); fs.writeFileSync(known, seal); }
          differs.run[differs.run.indexOf("--base") + 1] = recordingOf(seal);
          // Every screen of this build gets recorded anyway. Kept under its own name, it is the old build of the next branch.
          if (!plan.cascadeGroups) differs.run.push("--save", recordingOf(facts.dist));
        } catch (error) { alone.splice(alone.indexOf(differs), 1); left.unshift(`Aturan CSS yang menang nggak dibandingkan, build ${from.slice(0, 7)} nggak jadi: ${String(error.message).split("\n")[0]}`); }
      }
      for (const one of [...shown, ...alone]) {
        // A measurement says something about this moment on this laptop, so it is never taken from before.
        // Without the browser's version nothing says which browser a pass was for.
        if (one.measures || facts.browser === "?") continue;
        one.read = readsNow(one);
        const [tools, reads, sources] = one.read.split("|");
        one.key = passKey(one, { ...facts, tools, reads, source: sources });
      }
      const due = (list) => list.filter((one) => {
        const past = one.key && !has("--ulang") ? store.recall(one.key) : null;
        if (!past) return true;
        results.push(true); recalled++; spared += past.seconds;
        console.log(`LOLOS ${one.name} (sudah lolos di ${past.sha}, ${past.seconds} dtk nggak diulang)`);
        if (past.lines?.length) console.log(past.lines.join("\n"));
        return false;
      });
      const todo = due(shown), last = due(alone), unproved = last.filter((one) => one.proves && one.kind !== "lesson");
      if (unproved.length === PROVED.length) {
        wholeProof.read = readsNow(wholeProof);
        const [tools, reads, sources] = wholeProof.read.split("|");
        Object.assign(wholeProof, { key: passKey(wholeProof, { ...facts, tools, reads, source: sources }), stands: unproved });
        last.splice(last.indexOf(unproved[0]), 0, wholeProof);
        for (const one of unproved) last.splice(last.indexOf(one), 1);
      }
      if (!todo.length && !last.length) return;
      const asked = Date.now();
      await takeTurn();
      waited = Date.now() - asked;
      const { createServer, preview } = await import(vite);
      // Its own folder, so a server that is already showing dist keeps what it has.
      const servers = [await createServer({ ...shared, cacheDir: path.join(LEARN, "node_modules/.cache/cek"), server: { host: "127.0.0.1", port: devPort, strictPort: true, hmr: false, watch: null } })];
      closing = () => Promise.all(servers.map((one) => one.close()));
      await servers[0].listen();
      servers.push(await preview({ ...shared, build: dist, preview: { host: "127.0.0.1", port: prodPort, strictPort: true } }));
      if (last.includes(differs)) {
        const why = whyRecord(differs.run[differs.run.indexOf("--base") + 1]);
        if (why) { console.log(`Build lama (${from.slice(0, 7)}) dimainkan sekali untuk direkam: ${why}.`); servers.push(await serveFolder(old, basePort)); }
        else differs.run.splice(differs.run.indexOf("--base-url"), 2);
        fs.mkdirSync(kept, { recursive: true });
        // Recordings nobody asked for in two weeks.
        for (const name of fs.readdirSync(kept)) { const file = path.join(kept, name); if (Date.now() - fs.statSync(file).mtimeMs > 14 * 86400000) fs.rmSync(file, { force: true }); }
      }
      // Each opens a browser of its own. All at once filled the memory, and the system then closed everything on screen.
      // The longest go first, or they would be all that is left at the end.
      const pool = inOrder([...todo, ...last.filter((one) => !one.solo)], { ...past, whole: terus });
      for (const one of pool) one.pooled = true;
      const memory = memoryNow(), room = roomFor(memory), gb = (mb) => (mb / 1024).toFixed(1).replace(".", ",");
      console.log(`Sampai ${room} pemeriksaan browser sekaligus: memori tersedia ${gb(memory.availableMB)} GB${memory.limitMB < Infinity ? `, batas putaran ini masih ${gb(memory.limitMB)} GB` : ""}, ${gb(SPARE_MB)} GB disisakan untuk yang lain.`);
      unrun.push(...(await sideBySide(pool, room, go, () => !!halted)).map((one) => one.name));
      // These measure, or start several browsers themselves, so they get the laptop to themselves.
      for (const one of last.filter((one) => one.solo)) { if (halted) unrun.push(one.name); else await go(one); }
  };
  try {
    await Promise.all(quick.map(go));
    // No use looking at a page that does not compile.
    if (browser && builds) await inBrowser();
    else if (browser) console.log("Tes di browser dilewati sampai yang di atas lolos.");
  } finally { await closing(); }
  try { fs.mkdirSync(path.dirname(notes), { recursive: true }); fs.writeFileSync(notes, JSON.stringify({ failed: [...new Set([...failing, ...past.failed.filter((name) => !passing.includes(name))])], seconds: past.seconds })); } catch {}
  const failed = results.filter((ok) => !ok).length;
  console.log(`\n${failed ? `${failed} GAGAL` : changed.length ? `Lolos, ${changed.length} BEDA harus dijelaskan` : "Semua lolos"}, ${results.length} pemeriksaan dalam ${Math.round((Date.now() - started) / 1000)} detik di ${head}${dirty ? " ditambah perubahan yang belum di-commit" : ""}.`);
  // Said apart, so it shows whether the time went to waiting for a turn or to the tests themselves.
  if (waited >= 1000 || recalled) console.log([waited >= 1000 ? `Dari itu ${Math.round(waited / 1000)} detik antre giliran.` : "", recalled ? `${recalled} pemeriksaan sudah lolos untuk build dan tes yang sama persis, jadi ${spared} detik nggak diulang. Paksa dengan --ulang.` : ""].filter(Boolean).join(" "));
  if (unrun.length) console.log(`Berhenti di kegagalan pertama, supaya cepat ketahuan. Belum dijalankan: ${unrun.join("; ")}. Yang sudah lolos nggak diulang. Semuanya sekaligus: --terus.`);
  if (changed.length) console.log("Aturan CSS yang menang berubah. Cocokkan daftar di atas dengan yang memang kamu niatkan, lalu salin ke tiket.");
  console.log("Belum dijalankan:"); left.forEach((one) => console.log(`  - ${one}`));
  if (!failed) fs.rmSync(out, { recursive: true, force: true });
  process.exit(failed ? 1 : 0);
}

module.exports = { graphOf, planFor, brokenLinks, context, testOf, toolFiles, sealOf, passKey, passStore, doubtOf, READS, inOrder, sideBySide, roomFor, provedAgain };
if (require.main === module) main().catch((error) => { console.error(`GAGAL ${error.message}`); process.exit(1); });
