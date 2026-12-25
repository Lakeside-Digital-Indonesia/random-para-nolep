/**
 * The only door to saved progress. It writes to localStorage; `sync.ts` carries
 * it to the account afterwards, without any lesson knowing.
 *
 * What is stored is what happened, not a score, so new questions can be
 * answered from old entries.
 */
export type Entry = {
  id: string;
  v: 1;
  at: string;
  lesson: string;
  scene: string;
  kind: "guess" | "hint" | "solved" | "passed" | "record";
  /** For a record: the number that was beaten. */
  value?: number;
  /** For a guess: whether it was right. */
  ok?: boolean;
  /** For a wrong guess: what the learner thought, and what turned out. */
  thought?: string;
  truth?: string;
};

const KEY = "rpn.learn.journal.v1";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const listeners = new Set<() => void>();
let entries = read() ?? [];
/** What the skill tree has already shown. Anything beyond it is news. */
let seen = entries;

const byTime = (a: Entry, b: Entry) => Date.parse(a.at) - Date.parse(b.at);

/** Null when it cannot be read, which is not the same as empty. */
function read(): Entry[] | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(isEntry) : [];
  } catch {
    return null;
  }
}
function isEntry(value: unknown): value is Entry {
  const entry = value as Entry;
  return !!entry && entry.v === 1 && typeof entry.id === "string" && typeof entry.at === "string" && !Number.isNaN(Date.parse(entry.at)) &&
    typeof entry.lesson === "string" && typeof entry.scene === "string" && ["guess", "hint", "solved", "passed", "record"].includes(entry.kind);
}
/** False when the browser refuses storage; progress then lasts until the tab closes. */
let kept = true;
function commit(next: Entry[]) {
  entries = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
    kept = true;
  } catch {
    kept = false;
  }
  listeners.forEach((listener) => listener());
}

/** Every tab writes the same storage, so what another tab did comes in before anything here changes. True when there was something. */
function catchUp(others = false) {
  const now = kept || others ? read() : null;
  if (!now) return false;
  kept = true;
  if (now.length === entries.length && now.every((entry, i) => entry.id === entries[i]!.id)) return false;
  const had = new Set(entries.map((entry) => entry.id)), have = new Set(now.map((entry) => entry.id));
  seen = [...seen.filter((entry) => have.has(entry.id)), ...now.filter((entry) => !had.has(entry.id) && !isProject(entry))].sort(byTime);
  entries = now;
  return true;
}
/** An accepted project is always news, since it never happens in the browser itself. */
const isProject = (entry: Entry) => entry.lesson.startsWith("proyek-");

export const journal = {
  all: () => entries,
  /** Takes over what other tabs wrote. When it became someone else's progress, also over what could not be saved here. */
  refresh(others = false) { if (catchUp(others)) listeners.forEach((listener) => listener()); },
  isKept: () => kept,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  add(entry: Omit<Entry, "id" | "v" | "at">) {
    catchUp();
    commit([...entries, { ...entry, id: crypto.randomUUID(), v: 1, at: new Date().toISOString() }]);
  },
  seen: () => seen,
  markSeen: () => { seen = entries; },
  /** Takes in what other devices did. Not news here, so the tree does not celebrate it. */
  merge(theirs: Entry[]) {
    journal.refresh();
    const known = new Set(entries.map((entry) => entry.id)), fresh = theirs.filter(isEntry).filter((entry) => !known.has(entry.id));
    if (!fresh.length) return;
    seen = [...seen, ...fresh.filter((entry) => !isProject(entry))].sort(byTime);
    commit([...entries, ...fresh].sort(byTime));
  },
  drop(ids: Set<string>) {
    catchUp();
    seen = seen.filter((entry) => !ids.has(entry.id));
    commit(entries.filter((entry) => !ids.has(entry.id)));
  },
  export: () => JSON.stringify({ app: "rpn-learn", v: 1, entries }, null, 2),
  /** Adds entries from a saved file. Returns how many were new. */
  import(text: string) {
    const file: unknown = JSON.parse(text);
    const incoming = (file as { entries?: unknown }).entries;
    if (!Array.isArray(incoming)) throw new Error("not a progress file");
    catchUp();
    const known = new Set(entries.map((entry) => entry.id));
    const fresh = incoming.filter(isEntry).filter((entry) => !known.has(entry.id));
    commit([...entries, ...fresh].sort(byTime));
    return fresh.length;
  },
};

/** Guesses that missed and say why, newest first. */
export const wrongGuesses = (all: Entry[]) => all.filter((entry) => entry.kind === "guess" && !entry.ok && entry.thought).reverse();

export function statusOf(all: Entry[], lesson: string) {
  const passes = all.filter((entry) => entry.lesson === lesson && entry.kind === "passed");
  const last = passes.at(-1);
  if (!last) return { passed: false as const, due: null, firm: false };
  // Passing again a week or more after the first pass is what counts as staying.
  const firm = Date.parse(last.at) - Date.parse(passes[0]!.at) >= WEEK;
  return { passed: true as const, due: firm ? null : new Date(Date.parse(passes[0]!.at) + WEEK), firm };
}
