import type { Place } from "./api/Place";

/**
 * Where the learner stopped inside each unfinished lesson. Kept apart from the
 * journal because it is a bookmark that gets overwritten, not something that happened.
 * Part 0 means finished or started over; it stays, so other devices hear about it.
 */
const KEY = "rpn.learn.place.v1";
/** Everyone who shows bookmarks, and those who only care about changes made here. */
const watchers = new Set<() => void>(), listeners = new Set<() => void>();
let places = read() ?? [], kept = true;

/** Null when it cannot be read, which is not the same as empty. */
function read(): Place[] | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    // Bookmarks from before accounts carry no time, so anything newer wins over them.
    return Array.isArray(saved) ? saved.filter((one: Place) => typeof one?.lesson === "string" && Number.isInteger(one.at) && one.at >= 0).map((one: Place) => ({ lesson: one.lesson, at: one.at, changed: one.changed ?? new Date(0).toISOString() })) : [];
  } catch {
    return null;
  }
}
function commit(next: Place[]) {
  places = next.sort((a, b) => Date.parse(b.changed) - Date.parse(a.changed));
  // Without storage the bookmark lasts until the tab closes.
  try { localStorage.setItem(KEY, JSON.stringify(places)); kept = true; } catch { kept = false; }
  watchers.forEach((watcher) => watcher());
}
/** Another tab may have written since. True when it did. */
function catchUp(others = false) {
  const now = kept || others ? read() : null;
  if (!now) return false;
  kept = true;
  if (JSON.stringify(now) === JSON.stringify(places)) return false;
  places = now;
  return true;
}
const put = (lesson: string, at: number) => {
  catchUp();
  commit([{ lesson, at, changed: new Date().toISOString() }, ...places.filter((one) => one.lesson !== lesson)]);
  listeners.forEach((listener) => listener());
};

export const place = {
  /** Newest first, without the finished ones. */
  all: () => places.filter((one) => one.at > 0),
  of: (lesson: string) => places.find((one) => one.lesson === lesson)?.at ?? 0,
  keep: put,
  clear: (lesson: string) => { place.refresh(); if (places.some((one) => one.lesson === lesson && one.at > 0)) put(lesson, 0); },
  /** For syncing: everything, and taking over what is newer elsewhere. */
  raw: () => places,
  refresh(others = false) { if (catchUp(others)) watchers.forEach((watcher) => watcher()); },
  adopt(theirs: Place[]) {
    catchUp();
    commit([...theirs.filter((one) => !places.some((mine) => mine.lesson === one.lesson && Date.parse(mine.changed) >= Date.parse(one.changed))), ...places.filter((mine) => !theirs.some((one) => one.lesson === mine.lesson && Date.parse(one.changed) > Date.parse(mine.changed)))]);
  },
  forget: () => commit([]),
  subscribe(watcher: () => void) { watchers.add(watcher); return () => watchers.delete(watcher); },
  onChange(listener: () => void) { listeners.add(listener); return () => listeners.delete(listener); },
};
