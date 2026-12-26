/** Follows the tables in docs/skill-tree.md. Run with `bun test`. */
import { beforeAll, expect, test } from "bun:test";
import type { Entry } from "./journal";

const DAY = 86_400_000;
let rules: typeof import("./progress"), tree: typeof import("./tree"), bank: typeof import("../lessons/kasus-ujian"), book: typeof import("../lessons");
beforeAll(async () => {
  // The lessons draw themselves for a browser; only their rules matter here.
  const none = () => {};
  Object.assign(globalThis, { location: { origin: "http://tes" }, addEventListener: none, document: { addEventListener: none, visibilityState: "hidden", documentElement: { dataset: {} } } });
  [rules, tree, bank, book] = await Promise.all([import("./progress"), import("./tree"), import("../lessons/kasus-ujian"), import("../lessons")]);
});
let n = 0;
const entry = (lesson: string, kind: Entry["kind"], more: Partial<Entry> = {}, days = 0): Entry => ({ id: `${n++}`, v: 1, at: new Date(Date.now() - days * DAY + n).toISOString(), lesson, scene: "x", kind, ...more });
const pass = (lesson: string, days = 0) => entry(lesson, "passed", {}, days);
const stateOf = (all: Entry[], id: string) => rules.progressOf(all).skills.find((skill) => skill.lesson.id === id)!.state;
const partOf = (all: Entry[], id: string) => tree.treeOf(all).flatMap((trunk) => trunk.subs).find((sub) => sub.id === id)!;

test("someone on the beginner route goes on with the computer lessons before the web ones", () => {
  const codes = (from: string) => book.lessons.filter(({ code }) => code.startsWith(from)).map(({ id }) => id), nol = codes("NOL-"), kom = codes("KOM-");
  const after = (...ids: string[]) => rules.progressOf(ids.map((id) => pass(id))).next?.id;
  expect(after(...nol, "penjawab", "ramai")).toBe("io");
  // One at a time in the order of their codes, whatever else is open by then.
  for (let i = 1; i < kom.length; i++) expect(after(...nol, "penjawab", "ramai", ...kom.slice(0, i))).toBe(kom[i]!);
  expect(after(...nol, "penjawab", "ramai", ...kom)).toBe("isi");
  // Who never chose the route is not sent there.
  expect(after("penjawab", "ramai")).toBe("isi");
});

test("two skills are joined once, so a link that became a need is no longer optional", () => {
  const ends = tree.connections(tree.treeOf([]).flatMap((trunk) => trunk.subs).flatMap((sub) => sub.skills)).map(({ from, to }) => [from.key, to.key].sort().join(" "));
  expect(ends.filter((one, i) => ends.indexOf(one) !== i)).toEqual([]);
});

test("a locked skill opens when all it leans on is mastered, not before", () => {
  expect(stateOf([], "penjawab")).toBe("now");
  expect(stateOf([], "isi")).toBe("locked");
  expect(stateOf([pass("penjawab")], "isi")).not.toBe("locked");
  expect(stateOf([], "alamat")).toBe("locked");
  expect(stateOf([pass("isi")], "alamat")).toBe("open");
  expect(stateOf([pass("isi"), pass("struktur")], "periksa-ai")).toBe("locked");
  expect(stateOf([pass("isi"), pass("struktur"), pass("jarak"), pass("layar")], "periksa-ai")).not.toBe("locked");
});
test("an exam opens the skills of its part and what leans on them", () => {
  const all = [pass("ujian-tampilan")];
  expect(stateOf(all, "layar")).toBe("open");
  expect(stateOf(all, "alamat")).toBe("locked");
  expect(stateOf([pass("ujian-isi-halaman")], "online")).toBe("open");
});
test("what was played before the locks stays open", () => {
  expect(stateOf([entry("alamat", "guess")], "alamat")).not.toBe("locked");
  // Whoever started the web path before it asked for the first lesson keeps going.
  expect(stateOf([entry("isi", "guess")], "isi")).not.toBe("locked");
  expect(stateOf([pass("isi")], "struktur")).toBe("open");
});
test("passed, then due for another try, then staying", () => {
  expect(stateOf([pass("isi", 0)], "isi")).toBe("done");
  expect(stateOf([pass("isi", 1)], "isi")).toBe("again");
  expect(stateOf([pass("isi", 8)], "isi")).toBe("again");
  expect(stateOf([pass("isi", 8), pass("isi", 0)], "isi")).toBe("firm");
});
test("a passed lesson left halfway does not stand in front of a new lesson", async () => {
  const { place } = await import("./place"), at = (lesson: string) => place.adopt([{ lesson, at: 2, changed: new Date().toISOString() }]);
  try {
    at("isi");
    for (const played of [[pass("isi", 1)], [pass("isi")], [pass("isi", 8), pass("isi")]]) expect(rules.progressOf([pass("penjawab"), ...played]).next?.id).toBe("ramai");
    expect(rules.progressOf([pass("penjawab"), entry("isi", "guess")]).next?.id).toBe("isi");
  } finally { place.forget(); }
});
test("a day asks for three reviews at most, and tomorrow keeps its word", () => {
  const ids = ["nurut", "data-digital", "prosesor", "simpan", "memori", "misi-hp", "penjawab", "ramai"], old = ids.map((id) => pass(id, 5));
  const played = (id: string, ok = true) => entry(id, "passed", { ok, value: Number(new Date().toLocaleDateString("sv").replaceAll("-", "")) });
  const plan = (all: Entry[]) => { const { skills, behind } = rules.progressOf(all); return { today: skills.filter((one) => one.state === "again").map((one) => one.lesson.id), tomorrow: skills.filter((one) => one.state === "done" && one.due).map((one) => one.lesson.id), behind }; };
  const first = plan(old);
  expect(first.today).toHaveLength(3);
  expect(first).toMatchObject({ tomorrow: [], behind: 5 });
  // One done, with help or without: two are left, no other takes its place.
  for (const ok of [true, false]) expect(plan([...old, played(first.today[0]!, ok)])).toEqual({ today: first.today.slice(1), tomorrow: [first.today[0]!], behind: 5 });
  expect(plan([...old, ...first.today.map((id) => played(id))])).toEqual({ today: [], tomorrow: first.today, behind: 5 });
  // What was started yesterday goes before what has waited longer.
  expect(plan([...old, pass("isi", 1)]).today).toContain("isi");
});
test("a part waits for its exam and is whole only after it", () => {
  const learned = ["isi", "struktur", "alamat"].map((id) => pass(id));
  expect(partOf([pass("isi")], "isi-halaman").state).toBe("learning");
  expect(partOf(learned, "isi-halaman").state).toBe("ready");
  expect(partOf(learned, "isi-halaman").mastery).toBeLessThan(1);
  expect(partOf([...learned, entry("ujian-isi-halaman", "record", { value: 3 })], "isi-halaman").state).toBe("ready");
  expect(partOf([...learned, pass("ujian-isi-halaman")], "isi-halaman").state).toBe("whole");
  expect(partOf([pass("ujian-isi-halaman")], "isi-halaman").mastery).toBe(1);
});
test("failing after passing takes nothing away", () => {
  expect(partOf([pass("ujian-tampilan"), entry("ujian-tampilan", "record", { value: 1 })], "tampilan").state).toBe("whole");
});
test("the advice: first lesson, then the waiting exam, then what comes after", () => {
  expect(rules.progressOf([]).next?.id).toBe("penjawab");
  expect(rules.progressOf([pass("penjawab")]).next?.id).toBe("ramai");
  const learned = ["penjawab", "ramai", "isi", "struktur", "alamat"].map((id) => pass(id));
  expect(rules.progressOf(learned).next?.id).toBe("ujian-isi-halaman");
  expect(rules.progressOf([...learned, pass("ujian-isi-halaman")]).next?.id).toBe("jarak");
  expect(rules.progressOf([pass("penjawab"), pass("ramai"), pass("ujian-isi-halaman"), pass("ujian-tampilan")]).next?.id).toBe("periksa-ai");
});
test("the advice is never something locked, whatever was passed", () => {
  // Every set of the web lessons and the exams, where the rules branch. All sets of all lessons would double with each new one,
  // so the lessons about the computer join as none, all, and mixed draws from few to many. The draws are the same every time.
  const web = [...book.lessons.filter((lesson) => !book.isComputer(lesson)).map((lesson) => lesson.id), ...Object.keys(bank.exams).map(bank.examId)];
  const computer = book.lessons.filter(book.isComputer).map((lesson) => lesson.id);
  let seed = 20261226;
  const chance = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
  const mixed = () => { const share = chance(); return computer.filter(() => chance() < share); };
  const check = (ids: string[]) => {
    const all = ids.map((id) => pass(id)), { next, known } = rules.progressOf(all);
    if (next?.kind === "lesson" && !rules.isOpen(next.lesson, all)) throw new Error(`locked advice ${next.id} after ${ids}`);
    for (const lesson of book.lessons) if (!rules.isOpen(rules.firstStep(lesson, all, known), all, known)) throw new Error(`no way into ${lesson.id} after ${ids}`);
  };
  for (let mask = 0; mask < 2 ** web.length; mask++) {
    const some = web.filter((_, i) => mask & (1 << i));
    for (const more of [[], computer, mixed(), mixed(), mixed()]) check([...some, ...more]);
  }
}, 30000);
test("only the last attempt says what is weak", () => {
  const miss = (scene: string) => entry("ujian-isi-halaman", "guess", { ok: false, scene });
  const all = [miss("isi"), miss("alamat"), entry("ujian-isi-halaman", "record", { value: 4 }), miss("struktur"), miss("struktur"), entry("ujian-isi-halaman", "record", { value: 4 })];
  expect(rules.examResult(all, "isi-halaman")).toEqual({ passed: false, right: 4, weak: ["struktur"] });
  expect(rules.examResult([], "tampilan")).toBeNull();
});
test("a draw asks every skill equally and avoids the last cases", () => {
  for (const part of Object.keys(bank.exams)) {
    const first = bank.draw(part), second = bank.draw(part, first.map((one) => one.id));
    expect(first).toHaveLength(bank.ASKED);
    expect(new Set(first.map((one) => one.id)).size).toBe(bank.ASKED);
    for (const skill of bank.exams[part]!.skills) expect(first.filter((one) => one.skill === skill)).toHaveLength(bank.ASKED / bank.exams[part]!.skills.length);
    if (part === "isi-halaman") expect(second.some((one) => first.includes(one))).toBe(false);
  }
  expect([bank.isEnough(6), bank.isEnough(5), bank.isEnough(4)]).toEqual([true, true, false]);
});
test("every exam covers exactly the skills of its part", () => {
  for (const [part, { skills }] of Object.entries(bank.exams)) expect(partOf([], part).skills.map((skill) => skill.lesson?.id)).toEqual(skills);
});

test("a parent waits for its project and is whole only once it is accepted", async () => {
  const { tasks } = await import("../lessons/proyek");
  const exams = tasks.frontend!.parts.map((part) => pass(bank.examId(part))), learned = book.lessons.map((lesson) => pass(lesson.id));
  const trunk = (all: Entry[]) => tree.treeOf(all).find((one) => one.id === "frontend")!;
  expect(trunk(exams.slice(1)).ready).toBe(false);
  expect(trunk(exams).ready).toBe(true);
  expect(trunk(exams).mastery).toBeLessThan(1);
  expect(rules.progressOf([...learned, ...exams]).next?.id).toBe("proyek/frontend");
  const done = [...learned, ...exams, pass("proyek-frontend")];
  expect([trunk(done).ready, trunk(done).mastery]).toEqual([false, 1]);
  expect(rules.progressOf(done).next?.kind).not.toBe("project");
});
test("the task, the tree and the server agree on which exams a project needs", async () => {
  const { tasks } = await import("../lessons/proyek"), server = await Bun.file(`${import.meta.dir}/../../../api/src/project.rs`).text();
  for (const [id, { name, parts }] of Object.entries(tasks)) {
    expect(tree.treeOf([]).find((trunk) => trunk.id === id)!.subs.map((sub) => sub.id)).toEqual(parts);
    expect(server).toContain(`("${id}", "${name}", &[${parts.map((part) => `"${bank.examId(part)}"`).join(", ")}])`);
  }
  expect(server.match(/\("[a-z]+", "[A-Z]\w+", &\[/g)).toHaveLength(Object.keys(tasks).length);
});
test("every skill in the tree has its own key, and the unmade ones say what they will answer", () => {
  const skills = tree.treeOf([]).flatMap((trunk) => trunk.subs).flatMap((sub) => sub.skills);
  expect(new Set(skills.map((skill) => skill.key)).size).toBe(skills.length);
  for (const skill of skills) if (!skill.lesson) expect(skill.ask).toMatch(/\?$/);
});

test("every link of the NOL route says why it is there, in words the learner already has", () => {
  const route = ["nurut", "data-digital", "prosesor", "simpan", "memori", "misi-hp"], said = (all: Entry[]) => tree.connections(tree.treeOf(all).flatMap((trunk) => trunk.subs).flatMap((sub) => sub.skills))
    .filter(({ from, to }) => [from, to].some((one) => route.includes(one.lesson?.id ?? ""))).map(({ from, to, reason }) => ({ link: `${from.key} ${to.key}`, text: reason ? `${reason.why} ${reason.change}` : "" }));
  const early = said([]), late = said(route.map((id) => pass(id)));
  expect(early.filter(({ text }) => !text || /[{}]/.test(text)).map(({ link }) => link)).toEqual([]);
  // These get their name in a lesson, or have none yet.
  for (const { link, text } of early) expect([link, text.match(/\b(cpu|ram|bit|cache|database|server|file|folder)\b/i)?.[0]]).toEqual([link, undefined]);
  expect(late.find(({ link }) => link === "skill/prosesor skill/memori")!.text).toStartWith("CPU mengambil angka yang mau dihitung dari RAM");
  expect(late.filter(({ text }) => /pemroses|memori sementara|dua tanda/i.test(text))).toEqual([]);
});

/** The version that went live first (e0be1f1) let anyone start at "isi". These are the entries it really wrote. */
test("someone halfway through isi from before penjawab came first can carry on", async () => {
  const { place } = await import("./place"), isi = book.lessons.find((lesson) => lesson.id === "isi")!;
  const wrote: Record<string, Entry[]> = {
    "two parts further": [entry("isi", "guess", { scene: "cari-judul", ok: true }), entry("isi", "solved", { scene: "cari-judul" }), entry("isi", "solved", { scene: "teori-1" })],
    "one wrong guess": [entry("isi", "guess", { scene: "cari-judul", ok: false, thought: "Baris cerita bikin tulisan besar", truth: "Baris itu bikin ceritanya" })],
    "one hint": [entry("isi", "hint", { scene: "cari-judul" })],
  };
  expect(isi.needs).toEqual(["penjawab"]);
  for (const all of Object.values(wrote)) {
    expect(rules.isOpen(isi, all)).toBe(true);
    expect(stateOf(all, "isi")).toBe("open");
    // Only what they had started: the next lessons still wait for isi itself.
    expect(stateOf(all, "struktur")).toBe("locked");
  }
  place.adopt([{ lesson: "isi", at: 2, changed: new Date().toISOString() }]);
  try {
    expect(rules.resumeAt(isi)).toBe(2);
    expect(rules.progressOf(wrote["two parts further"]!).next?.id).toBe("isi");
  } finally { place.forget(); }
});
test("someone who only opened isi and touched nothing starts at penjawab, with nothing to lose", () => {
  const isi = book.lessons.find((lesson) => lesson.id === "isi")!;
  expect(rules.isOpen(isi, [])).toBe(false);
  expect(rules.firstStep(isi, []).id).toBe("penjawab");
  expect(rules.progressOf([]).next?.id).toBe("penjawab");
});

test("a skill an exam covered is never offered as new, also when its lesson was left halfway", async () => {
  const [{ place }, { lookAt }] = await Promise.all([import("./place"), import("../Sign")]);
  const all = [pass("penjawab"), pass(bank.examId("isi-halaman"))], look = () => { const trunks = tree.treeOf(all); return lookAt(partOf(all, "isi-halaman").skills.find((skill) => skill.lesson?.id === "struktur")!, trunks); };
  expect(look()).toBe("proven");
  place.adopt([{ lesson: "struktur", at: 2, changed: new Date().toISOString() }]);
  try {
    expect(stateOf(all, "struktur")).toBe("now");
    expect(look()).toBe("proven");
  } finally { place.forget(); }
  expect(lookAt(partOf([], "server-itu").skills[0]!, tree.treeOf([]))).toBe("now");
});

test("reviews use local dates, take one result per day, and keep the first success across gaps", async () => {
  const { statusOf } = await import("./journal");
  const day = (d: number) => new Date(2026, 2, d);
  const review = (d: number, ok: boolean) => entry("isi", "passed", {
    at: new Date(2026, 2, d, 10).toISOString(), value: 20260300 + d, ok,
  });
  const start = entry("isi", "passed", { at: new Date(2026, 2, 7, 23, 55).toISOString(), value: 20260307 });
  const result = (...events: Entry[]) => statusOf([...events, start], "isi");
  expect(result().due).toEqual(day(8));
  const one = review(8, true), two = review(9, true);
  expect(result(one, one, review(8,true))).toMatchObject({reviews: 1, due: day(9)});
  expect(result(two, one)).toEqual({ passed: true, reviews: 2, due: null, firm: true });
  const assisted = review(8, false);
  expect(result(assisted)).toMatchObject({ reviews: 0, due: day(9) });
  expect(result(two, assisted, review(10,false))).toMatchObject({ reviews: 1, due: day(11) });
  expect(result(two, assisted, review(12,true)).firm).toBe(true);
  expect(result(entry("isi","passed", { at: day(17).toISOString(), value: 20260317 })).firm).toBe(false);
});
