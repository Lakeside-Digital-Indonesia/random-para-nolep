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
  /** For a record: the number that was beaten. For a lesson pass: local date as YYYYMMDD. */
  value?: number;
  /** For a guess: whether it was right. For a daily review: completed independently. */
  ok?: boolean;
  /** For a wrong guess: what the learner thought, and what turned out. */
  thought?: string;
  truth?: string;
};

const KEY = "rpn.learn.journal.v1";
type Action = Omit<Entry, "id" | "v" | "at">;
const localActions = new Set<(action: Action) => void>();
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
  add(entry: Action) {
    catchUp();
    localActions.forEach(listener => listener(entry));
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

/** Guesses that missed and say why, newest first. A saved file can hold one twice, or a thought that is not text. */
export function wrongGuesses(all: Entry[]) {
  const had = new Set<string>();
  return all.filter((entry) => entry.kind === "guess" && !entry.ok && typeof entry.thought === "string" && !!entry.thought.trim() && !had.has(entry.id) && !!had.add(entry.id)).reverse();
}

// Store the calendar day of play so syncing from another time zone cannot split a day in two.
export function localDay(date: Date) {
  return date.getFullYear()*10000 + (date.getMonth()+1)*100 + date.getDate();
}

function midnight(day: number) {
  return new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100);
}

function hasDay(entry: Entry): entry is Entry & { value: number } {
  return typeof entry.value === "number" && localDay(midnight(entry.value)) === entry.value;
}

/** How many separate days a review has to succeed before the reminder stops. */
export const ENOUGH = 2;
/** How many reviews one day asks for. The others follow. */
export const PER_DAY = 3;

export function statusOf(all: Entry[], lesson: string) {
  const passes = all.filter(entry => entry.lesson === lesson && entry.kind === "passed").sort((a,b) =>
    byTime(a,b) || a.id.localeCompare(b.id));
  const first = passes[0];
  if (!first) return { passed: false, due: null, firm: false, reviews: 0 };
  // Only old clients wrote unmarked passes. Never combine one of those with a new pass.
  const old = passes.filter(entry => entry.value === undefined);
  if (old.length > 1 && byTime(old.at(-1)!, old[0]!) >= 7*86400000) {
    return { passed: true, due: null, firm: true, reviews: ENOUGH };
  }
  let last = hasDay(first) ? first.value : localDay(new Date(first.at));
  let reviews = 0;
  for (const entry of passes) {
    if (!hasDay(entry) || entry.value <= last || typeof entry.ok !== "boolean") continue;
    last = entry.value;
    if (entry.ok) reviews++;
    if (reviews === ENOUGH) return { passed: true, due: null, firm: true, reviews };
  }
  const due = midnight(last);
  due.setDate(due.getDate()+1);
  return { passed: true, due, firm: false, reviews };
}

/** One run from the first scene. Abandoning it writes no review. Only this tab's actions count. */
export function startLesson(lesson: string, at: number) {
  const { due } = statusOf(entries, lesson);
  const review = at === 0 && due !== null && due.getTime() <= Date.now();
  let evidence = false, helped = false;
  function observe(action: Action) {
    if (action.lesson !== lesson) return;
    if (action.kind === "hint" || (action.kind === "guess" && !action.ok)) helped = true;
    if (action.kind === "solved" || (action.kind === "guess" && action.ok)) evidence = true;
  }
  return {
    /** Whether finishing this run can count as a day. */
    review,
    listen() {
      if (review) localActions.add(observe);
      return () => { localActions.delete(observe); };
    },
    help() { helped = true; },
    finish() {
      journal.refresh();
      const now = new Date();
      const pending = statusOf(entries, lesson).due;
      const count = review && pending && pending <= now && (evidence || helped);
      journal.add({ lesson, scene: "akhir", kind: "passed", value: localDay(now),
        ...(count ? { ok: evidence && !helped } : {}) });
    },
  };
}
