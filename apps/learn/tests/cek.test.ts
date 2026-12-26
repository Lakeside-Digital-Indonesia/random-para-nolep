/** What `bun run cek` picks for a change. Too little would let a fault through unseen. */
import { expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const { brokenLinks, context, planFor, testOf } = require("./cek.cjs");

const now = context();
const plan = (...files: string[]) => planFor(files.map((file) => (file.startsWith("/") ? file.slice(1) : `apps/learn/${file}`)), { ...now, owned: testOf });
const lessons = (...files: string[]) => [...plan(...files).lessons];
const every = lessons("src/lessons/index.ts");

test("the list of lessons is read whole, and each has a test that plays it", () => {
  const ids = [...now.indexText.matchAll(/\{ id: "([\w-]+)"/g)].map((match) => match[1]!);
  expect(every).toEqual(ids);
  expect(ids.length).toBeGreaterThan(8);
  expect(plan("src/lessons/index.ts").untested).toEqual([]);
});
test("a change in one lesson plays only that lesson", () => {
  expect(lessons("src/lessons/struktur.tsx")).toEqual(["struktur"]);
  expect(lessons("src/lessons/teori-layar.tsx")).toEqual(["layar"]);
  expect(lessons("src/lessons/kucing.tsx")).toEqual(["jarak"]);
  expect(plan("src/lessons/struktur.tsx").screens.size).toBe(0);
  expect(lessons("tests/lessons/kunci/isi.cjs")).toEqual(["isi"]);
  // The player and the moves are shared by every key.
  expect(lessons("tests/lessons/main.cjs")).toEqual(every);
  // The test of the keys themselves runs in bun test, so it plays nothing.
  expect(lessons("tests/lessons/kunci.test.ts")).toEqual([]);
});
test("what lessons share plays every lesson that uses it", () => {
  expect(lessons("src/lib/journal.ts")).toEqual(every);
  const editor = lessons("src/toys/Editor.tsx");
  expect(editor).toContain("bengkel");
  expect(editor).toContain("struktur");
  expect(editor).not.toContain("penjawab");
});
test("a screen brings only the screens that show it", () => {
  expect([...plan("src/Menu.module.css").screens]).toEqual(expect.arrayContaining(["menu"]));
  expect(plan("src/Menu.module.css").screens.has("tree")).toBe(false);
  expect(plan("src/Menu.tsx").lessons.size).toBe(0);
  // The profile borrows its hexagons from the tree, and the tree holds the panel.
  expect([...plan("src/Panel.tsx").screens]).toEqual(["tree", "gate"]);
  expect(plan("src/Gate.tsx").account).toBe(true);
  expect(plan("src/Menu.tsx").account).toBe(false);
  expect(plan("src/lib/journal.ts").tabs).toBe(true);
  expect(plan("src/lib/sync.ts").tabs).toBe(true);
  expect(plan("src/Menu.tsx").tabs).toBe(false);
});
test("global styles, tokens and settings bring everything", () => {
  for (const file of ["src/styles/shared/lesson.css", "src/styles/calm.css", "src/main.tsx", "vite.config.ts", "index.html", "/packages/design/tokens/base.css", "/bun.lock"]) {
    expect([...plan(file).lessons]).toEqual(every);
    expect(plan(file).screens.size).toBe(5);
  }
  expect(plan("src/styles/shared/art.css").layers && plan("src/styles/shared/art.css").looks).toBe(true);
});
test("something unknown brings everything rather than nothing", () => {
  expect(lessons("src/Baru.tsx")).toEqual(every);
  expect(lessons("src/App.tsx")).toEqual(every);
  expect(lessons("aneh.json")).toEqual(every);
});
test("the slow measurement only runs for what moves", () => {
  for (const file of ["src/lib/glitch.ts", "src/lib/motion.ts", "src/SkillTree.tsx"]) expect(plan(file).moves).toBe(true);
  for (const file of ["src/styles/shared/art.css", "src/lessons/isi.tsx", "src/Menu.tsx"]) expect(plan(file).moves).toBe(false);
});
test("what a canvas takes from the theme is tried with another theme", () => {
  for (const file of ["src/lib/palette.ts", "src/lib/glitch.ts", "src/comic/draw.ts", "src/comic/ramai/Crowd.tsx", "tests/palet.cjs", "/packages/design/themes/original.css"]) expect(plan(file).palette).toBe(true);
  for (const file of ["src/Menu.tsx", "src/lessons/isi.tsx"]) expect(plan(file).palette).toBe(false);
});
test("documents, the API and the landing page leave the browser alone", () => {
  const docs = plan("/docs/learn-plan.md", "/AGENTS.md");
  expect(docs.docs).toHaveLength(2);
  expect(docs.code || docs.screens.size > 0 || docs.lessons.size > 0).toBe(false);
  expect(plan("/apps/api/src/limit.rs")).toMatchObject({ api: true, account: true, code: false });
  expect(plan("/apps/landing/src/pages/index.astro")).toMatchObject({ landing: true, code: false });
});
test("a dead link is found, a link inside code is not one", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpn-tautan-")), file = path.join(dir, "a.md");
  fs.writeFileSync(file, "[ada](a.md#x) [hilang](b.md) [web](https://contoh.test) [laptop](file:///home/x)\n`[contoh](c.md)`\n```\n[contoh](d.md)\n```");
  const found = brokenLinks([path.relative(path.resolve(import.meta.dir, "../../.."), file)]);
  fs.rmSync(dir, { recursive: true });
  expect(found.map((one: string) => one.split(": ")[1])).toEqual(["b.md", "file:///home/x"]);
});
test("the exam is played when it, its cases or its frame change", () => {
  for (const file of ["src/lessons/Ujian.tsx", "src/lessons/kasus-ujian.ts", "src/lessons/Scene.tsx", "src/toys/at.ts", "src/styles/shared/lesson.css", "tests/ujian.cjs"]) expect([file, plan(file).exam]).toEqual([file, true]);
  expect(plan("src/lessons/struktur.tsx").exam).toBe(false);
  expect(plan("tests/ujian.cjs").lessons.size).toBe(0);
});
test("a review round is played when it, a case or its frame changes", () => {
  for (const file of ["src/ReviewRound.tsx", "src/lessons/kasus-ulang.tsx", "src/comic/dasar/memori-ulang.tsx", "src/lessons/Experiment.tsx", "src/lib/journal.ts", "tests/ulang.cjs"]) expect([file, plan(file).review]).toEqual([file, true]);
  // One case is no reason to play every lesson.
  expect([plan("src/comic/dasar/memori-ulang.tsx").lessons.size, plan("tests/ulang.cjs").lessons.size, plan("src/lessons/isi.tsx").review]).toEqual([0, 0, false]);
});
test("a stylesheet is held against the old build, on the states that can show it", () => {
  for (const file of ["src/styles/layout.css", "src/main.tsx", "src/styles/index.ts", "/packages/design/tokens/base.css"]) expect([file, plan(file).cascade, plan(file).cascadeGroups]).toEqual([file, true, null]);
  expect(plan("src/lessons/isi.module.css")).toMatchObject({ cascade: true, cascadeGroups: ["lesson:isi"] });
  expect(plan("src/lessons/Ujian.module.css").cascadeGroups).toContain("exam");
  expect(plan("src/learning/Board.module.css").cascadeGroups).toEqual(expect.arrayContaining(["lesson:isi", "lesson:bengkel"]));
  // Only the gallery shows it, and the gallery is not in the built app.
  expect(plan("src/dev/Gallery.module.css").cascadeGroups).toEqual(["gallery"]);
  for (const file of ["src/lessons/isi.tsx", "src/Menu.tsx", "tests/akun.cjs", "/docs/learn-plan.md"]) expect([file, plan(file).cascade]).toEqual([file, false]);
});
test("a component that moves the import of a stylesheet is held against the old build too", () => {
  const moved = planFor(["apps/learn/src/lessons/isi.tsx"], { ...now, owned: testOf, reorders: (file: string) => file.endsWith("isi.tsx") });
  expect([moved.cascade, moved.cascadeGroups]).toEqual([true, ["lesson:isi"]]);
  expect(planFor(["apps/learn/src/lessons/isi.tsx"], { ...now, owned: testOf }).cascade).toBe(false);
});

const { toolFiles, sealOf, passKey, passStore, doubtOf, READS } = require("./cek.cjs");
const repo = path.resolve(import.meta.dir, "../../.."), onDisk = (file: string) => fs.readFileSync(path.join(repo, file), "utf8");
const tools = () => [...new Bun.Glob("apps/learn/{tests,src/styles/check}/**/*.cjs").scanSync({ cwd: repo })].sort();

test("a tool is sealed with every file it loads", () => {
  const lessons = toolFiles("apps/learn/tests/lessons/run.cjs", onDisk);
  for (const file of ["lessons/run.cjs", "lessons/main.cjs", "lessons/gerak.cjs", "lessons/common.cjs", "browser.cjs"]) expect(lessons).toContain(`apps/learn/tests/${file}`);
  expect(lessons).not.toContain("apps/learn/tests/akun.cjs");
  // The cascade check plays the answers of the board test, three files away.
  // The play-through picks its answer key by the lesson's name, so every key in the folder is sealed with it.
  for (const file of ["lessons/kunci/isi.cjs", "lessons/kunci/bengkel.cjs"]) expect(lessons).toContain(`apps/learn/tests/${file}`);
  // The cascade check plays the same keys, three files away.
  expect(toolFiles("apps/learn/src/styles/check/cascade.cjs", onDisk)).toEqual(expect.arrayContaining(["apps/learn/src/styles/check/winners.cjs", "apps/learn/tests/lessons/main.cjs", "apps/learn/tests/lessons/kunci/layar.cjs", "apps/learn/tests/lessons/common.cjs"]));
});
test("no tool loads a file in a way the seal cannot follow", () => {
  for (const file of tools()) {
    const text = onDisk(file);
    // A path worked out while running would be a file the seal never saw.
    // One file out of a folder by name is followed: the whole folder is sealed.
    expect([file, [...text.matchAll(/\brequire\(\s*(?!["'])[^)]*\)/g)].map((match) => match[0]).filter((one) => !/^require\(`\.{1,2}\/[^`$]*\/\$\{\w+\}\.cjs`\)$/.test(one))]).toEqual([file, []]);
    // What a tool reads from the app itself has to be on the list that is sealed with every check.
    for (const [, spec] of text.matchAll(/["'`]((?:\.\.\/)+(?:src|public)\/[^"'`$]+\.[a-z]+)["'`]/g)) expect([file, READS]).toEqual([file, expect.arrayContaining([path.posix.join(path.posix.dirname(file), spec)])]);
  }
});
test("a stored pass holds for the same build, tool and browser, and for nothing else", () => {
  const files: Record<string, string> = { "t/run.cjs": 'require("./shared.cjs")', "t/shared.cjs": "one", "t/other.cjs": "x" };
  const read = (file: string) => files[file]!, plain = (value: unknown) => String(value).replace(/\b47\d\d\b/g, "PORT").replace(/\/tmp\/rpn-cek-\d+/, "OUT");
  const facts = (more = {}) => ({ dist: "d1", source: "s1", browser: "Chromium 1", packages: "p1", reads: "r1", plain, tools: sealOf(toolFiles("t/run.cjs", read), read), ...more });
  const check = (more = {}) => ({ name: "main", run: ["node", "t/run.cjs", "--url", "http://127.0.0.1:4741", "--out", "/tmp/rpn-cek-1/x"], ...more });
  const key = passKey(check(), facts());
  // Another port and another temporary folder are the same check.
  expect(passKey(check({ run: ["node", "t/run.cjs", "--url", "http://127.0.0.1:4750", "--out", "/tmp/rpn-cek-22/x"] }), facts())).toBe(key);
  expect(passKey(check({ name: "another name" }), facts())).toBe(key);
  for (const other of [facts({ dist: "d2" }), facts({ browser: "Chromium 2" }), facts({ packages: "p2" }), facts({ reads: "r2" }), facts({ around: "node 99" })]) expect(passKey(check(), other)).not.toBe(key);
  expect(passKey(check({ run: ["node", "t/run.cjs", "--only", "isi"] }), facts())).not.toBe(key);
  expect(passKey(check({ env: { RAMAI_PORT: "4741" } }), facts())).not.toBe(key);
  // A file the tool loads changed, and a file it does not load changed.
  files["t/shared.cjs"] = "two";
  expect(passKey(check(), facts())).not.toBe(key);
  files["t/shared.cjs"] = "one"; files["t/other.cjs"] = "y";
  expect(passKey(check(), facts())).toBe(key);
  // A check of the built app does not care about the source, and one of the dev server does not care about the build.
  expect(passKey(check(), facts({ source: "s2" }))).toBe(key);
  const dev = passKey(check({ uses: "source" }), facts());
  expect([passKey(check({ uses: "source" }), facts({ dist: "d2" })) === dev, passKey(check({ uses: "source" }), facts({ source: "s2" })) === dev]).toEqual([true, false]);
});
test("a pass is kept beside the repository and forgotten after two weeks", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpn-lolos-")), at = Date.parse("2026-12-25T10:00:00Z");
  passStore(dir, at).remember("k1", { name: "main", sha: "abc1234", seconds: 40 });
  expect(passStore(dir, at + 3600000).recall("k1")).toMatchObject({ name: "main", sha: "abc1234", seconds: 40 });
  expect(passStore(dir, at + 3600000).recall("k2")).toBe(null);
  expect(passStore(dir, at + 15 * 86400000).recall("k1")).toBe(null);
  fs.rmSync(dir, { recursive: true });
});

const { inOrder, sideBySide } = require("./cek.cjs");
test("while working, what failed last time comes first and then the quickest; a full run starts with the longest", () => {
  const checks = [{ name: "akun" }, { name: "formulir" }, { name: "baru" }, { name: "papan" }], seconds = { akun: 148, formulir: 9, papan: 100 };
  const names = (more: object) => inOrder(checks, { seconds, ...more }).map((one: { name: string }) => one.name);
  expect(names({})).toEqual(["formulir", "baru", "papan", "akun"]);
  expect(names({ failed: ["papan"] })).toEqual(["papan", "formulir", "baru", "akun"]);
  expect(names({ whole: true, failed: ["formulir"] })).toEqual(["akun", "papan", "baru", "formulir"]);
});
test("checks run side by side only while there is room, and nothing starts after a failure", async () => {
  const log: string[] = [];
  let busy = 0, most = 0, stop = false;
  const run = async (one: { name: string; weight?: number; fails?: boolean }) => {
    busy += one.weight ?? 1; most = Math.max(most, busy); log.push(one.name);
    await new Promise((done) => setTimeout(done, 5));
    busy -= one.weight ?? 1;
    if (one.fails) stop = true;
  };
  const checks = [{ name: "a" }, { name: "papan", weight: 2 }, { name: "b" }, { name: "c" }, { name: "kaskade", weight: 2 }];
  expect(await sideBySide(checks, 3, run)).toEqual([]);
  expect([most <= 3, log.length]).toEqual([true, 5]);
  // A heavy one that does not fit waits, and a light one behind it goes first.
  expect(log.slice(0, 2)).toEqual(["a", "papan"]);
  // A check that waits on the clock never has a heavy one beside it, whichever comes first.
  const pairs: string[] = [], now = new Set<string>();
  const watch = async (one: { name: string }) => { for (const other of now) pairs.push([other, one.name].sort().join("+")); now.add(one.name); await new Promise((done) => setTimeout(done, 5)); now.delete(one.name); };
  await sideBySide([{ name: "akun", timed: true }, { name: "papan", weight: 2 }, { name: "a" }, { name: "kaskade", weight: 2 }, { name: "dua-tab", timed: true }], 3, watch);
  for (const pair of ["akun+papan", "akun+kaskade", "dua-tab+papan", "dua-tab+kaskade"]) expect(pairs).not.toContain(pair);
  expect(pairs).toContain("a+akun");
  log.length = 0;
  const left = await sideBySide([{ name: "x", fails: true }, { name: "y" }, { name: "z" }, { name: "w" }, { name: "v" }], 3, run, () => stop);
  expect([log, left.map((one: { name: string }) => one.name)]).toEqual([["x", "y", "z"], ["w", "v"]]);
});
test("one lesson brings a look at its own tasks, and the exercise frame only when its lessons are touched", () => {
  expect([...plan("src/lessons/layar.tsx").lessons]).toEqual(["layar"]);
  const text = fs.readFileSync(path.join(import.meta.dir, "cek.cjs"), "utf8"), frame = text.match(/const FRAME_ON = (\[[^\]]+\])/)![1]!;
  // The frame check opens exactly these lessons. Another one there has to be named in cek.cjs too.
  const opened = [...new Set([...fs.readFileSync(path.join(import.meta.dir, "lessons/keadaan.cjs"), "utf8").matchAll(/await open\("([\w-]+)"/g)].map((match) => match[1]))].sort();
  expect(JSON.parse(frame).sort()).toEqual(opened);
});
test("a pass is not kept when a file changed while the check ran, or when the same check failed before", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpn-lolos-")), at = Date.parse("2026-12-25T10:00:00Z"), store = passStore(dir, at);
  expect(doubtOf(store, "k1", "tools|reads|", "tools|reads|")).toBe("");
  // Saved while the check was waiting for its turn: the pass is for the new file, the seal for the old one.
  expect(doubtOf(store, "k1", "tools|reads|", "tools2|reads|")).toContain("berubah selama dites");
  expect(doubtOf(store, "k1", "tools|reads|source", "tools|reads|source2")).toContain("berubah selama dites");
  // Failed and then passed with nothing changed: it passes only sometimes, and one lucky run must not hide that.
  store.fail("k2", { name: "main", sha: "abc1234" });
  expect(doubtOf(passStore(dir, at + 60000), "k2", "a", "a")).toContain("tadi gagal");
  expect(doubtOf(passStore(dir, at + 60000), "k1", "a", "a")).toBe("");
  // A failure is no pass, and it is forgotten with the rest after two weeks.
  expect(passStore(dir, at + 60000).recall("k2")).toBe(null);
  expect(passStore(dir, at + 15 * 86400000).failedBefore("k2")).toBe(null);
  fs.rmSync(dir, { recursive: true });
});

test("as many checks side by side as the free memory can hold, and never the memory other things need", () => {
  const { roomFor } = require("./cek.cjs"), gb = (n: number) => n * 1024;
  expect([5, 6.9, 8, 9.3, 15].map((free) => roomFor({ availableMB: gb(free) }))).toEqual([1, 3, 4, 5, 5]);
  // Tight memory is where the sessions were killed, so there it is one at a time and not the usual three.
  expect(roomFor({ availableMB: gb(3) })).toBe(1);
  // A limit on the run itself counts as well: under systemd-run -p MemoryMax=5G three is all that fits.
  expect(roomFor({ availableMB: gb(12), limitMB: gb(5) - 60 })).toBe(3);
  expect(roomFor({ availableMB: gb(12), limitMB: gb(8) })).toBe(5);
});

test("that a tool can still fail is proved again only for the tools a change reaches", () => {
  const { provedAgain } = require("./cek.cjs"), { TOOLS, CASES } = require("./selftest.cjs");
  const files: Record<string, string> = { "apps/learn/tests/poster.cjs": 'require("./browser.cjs")', "apps/learn/tests/lessons/run.cjs": 'require("./main.cjs")', "apps/learn/tests/lessons/main.cjs": 'require("../browser.cjs")', "apps/learn/tests/browser.cjs": "" };
  const again = (changed: string[], all = false) => provedAgain(changed, ["poster.cjs", "lessons/run.cjs"], (file: string) => files[file] ?? "", all);
  expect(again(["apps/learn/tests/lessons/main.cjs"])).toEqual(["lessons/run.cjs"]);
  expect(again(["apps/learn/tests/poster.cjs"])).toEqual(["poster.cjs"]);
  // A file both load, the proof itself, or something the planner does not know: every tool.
  for (const changed of [["apps/learn/tests/browser.cjs"], ["apps/learn/tests/selftest.cjs"]]) expect(again(changed)).toEqual(["poster.cjs", "lessons/run.cjs"]);
  expect(again(["apps/learn/src/Menu.tsx"], true)).toEqual(["poster.cjs", "lessons/run.cjs"]);
  expect(again(["apps/learn/src/Menu.tsx"])).toEqual([]);
  // The lesson tools have a proof of their own, in their own folder.
  const lesson = require("./lessons/selftest.cjs");
  expect(provedAgain(["apps/learn/tests/lessons/main.cjs"], ["run.cjs", "keadaan.cjs"], (file: string) => ({ "apps/learn/tests/lessons/run.cjs": 'require("./main.cjs")' } as Record<string, string>)[file] ?? "", false, "lessons/")).toEqual(["run.cjs"]);
  expect((lesson.TOOLS as string[]).sort()).toEqual(["keadaan.cjs", "papan.cjs", "run.cjs", "susunan.cjs"]);
  for (const tool of lesson.TOOLS as string[]) expect([tool, fs.existsSync(path.join(import.meta.dir, "lessons", tool))]).toEqual([tool, true]);
  // Every case belongs to a tool that can be asked for by itself, and every such tool is a file.
  for (const [name, , tool] of CASES as [string, string, string[]][]) expect([name, TOOLS.includes(tool[0])]).toEqual([name, true]);
  for (const tool of TOOLS as string[]) expect([tool, fs.existsSync(path.join(import.meta.dir, tool))]).toEqual([tool, true]);
});
