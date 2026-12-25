import { useSyncExternalStore } from "react";
import { account, call, Refused } from "./account";
import type { Pull } from "./api/Pull";
import type { Push } from "./api/Push";
import type { Session } from "./api/Session";
import { type Entry, journal } from "./journal";
import { place } from "./place";

/**
 * Keeps this browser and the account the same. Playing writes here first; this
 * sends it afterwards and fetches what other devices did. Sending twice is
 * harmless, so when in doubt it sends again. Sending to the wrong account is not:
 * all tabs share one login, and any of them can change it.
 */
type Known = { account: string | null; seq: number; /** Entries the account already has. */ sent: string[] };
export type SyncState = "idle" | "busy" | "waiting";

const MOST = 300, NOBODY: Known = { account: null, seq: 0, sent: [] };
let state: SyncState = "idle", running: Promise<void> | null = null, again = false, timer = 0;
const listeners = new Set<() => void>();
const say = (next: SyncState) => { state = next; listeners.forEach((listener) => listener()); };

/** Read again every time, because other tabs write it too. Without storage it lasts until the tab closes. */
function stored<T>(key: string, blank: T, fits: (saved: T) => boolean) {
  let value = blank, kept = true;
  return {
    get(): T {
      if (!kept) return value;
      try {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null") as T | null;
        return (value = saved && fits(saved) ? saved : blank);
      } catch { return value; }
    },
    set(next: T) {
      value = next;
      try { localStorage.setItem(key, JSON.stringify(next)); kept = true; } catch { kept = false; }
    },
    /** Another tab could write, so what is saved is newer than what could not be saved here. */
    reread() { kept = true; },
  };
}
const SYNC = "rpn.learn.sync.v1", known = stored<Known>(SYNC, NOBODY, (saved) => Array.isArray(saved.sent) && Number.isInteger(saved.seq));
/** What an account had not sent when its session ended, by account. It waits here until that account is back. */
const left = stored<Record<string, Entry[]>>("rpn.learn.left.v1", {}, (saved) => typeof saved === "object" && Object.values(saved).every(Array.isArray));

/** Whose progress the browser held when this tab last looked. */
let owner = known.get().account;
/** False when someone may have signed in elsewhere since the server last said who this is. */
let sure = false, leaving = false;
const own = (next: Known) => { owner = next.account; known.set(next); };
/** Takes in what other tabs did. True when the progress in this browser became someone else's. */
function refresh() {
  const now = known.get().account, moved = now !== owner;
  owner = now;
  journal.refresh(moved); place.refresh(moved);
  return moved;
}
const unsent = () => { const sent = new Set(known.get().sent); return journal.all().filter((entry) => !sent.has(entry.id)); };

/** The first time counts: what is played after the session ended is a guest's. */
const setAside = (who: string) => { refresh(); if (!left.get()[who]) left.set({ ...left.get(), [who]: unsent() }); };
const release = (who: string) => { const { [who]: _, ...rest } = left.get(); left.set(rest); };

/** Takes `who`'s progress out of the browser. What a guest played since stays. */
function evict(who: string) {
  setAside(who);
  const theirs = left.get()[who]!;
  // This tab may hold on to what it could not save, over what came after it.
  journal.refresh(true); place.refresh(true);
  journal.drop(new Set([...known.get().sent, ...theirs.map((entry) => entry.id)]));
  place.forget();
  if (!theirs.length) release(who);
}

/** Has the server say whether this is still `user`, and only then makes the browser theirs: a guest's progress comes along, another account's does not. */
async function ask(user: string) {
  const before = known.get().account;
  const { user: now } = (await call("GET", "session")) as Session;
  // A phone can put this tab to sleep here, and wake it when the browser is someone else's.
  if (now?.id !== user || account.user()?.id !== user || ![before, user].includes(known.get().account)) throw new Refused(401);
  sure = true;
  refresh();
  const { account: had } = known.get();
  if (had !== user) {
    if (had) evict(had);
    own({ account: user, seq: 0, sent: [] });
  }
  const mine = left.get()[user];
  if (mine) { journal.merge(mine); release(user); }
}
async function exchange(user: string) {
  refresh();
  // Something set aside means a tab saw this session end.
  if (!sure || known.get().account !== user || left.get()[user]) await ask(user);
  for (;;) {
    const events = unsent().slice(0, MOST);
    const answer = (await call("POST", "sync", { since: known.get().seq, account: user, events, places: place.raw() } satisfies Push)) as Pull;
    // Signed out, or someone else signed in, while this was under way.
    if (account.user()?.id !== user) return;
    if (known.get().account !== user) throw new Refused(401);
    refresh();
    place.adopt(answer.places);
    journal.merge(answer.events as Entry[]);
    own({ account: user, seq: answer.seq, sent: [...new Set([...known.get().sent, ...[...events, ...answer.events].map((entry) => entry.id)])] });
    if (!answer.more && events.length < MOST) return;
  }
}

/** One tab at a time, so nobody leaves the account while another tab is sending to it. */
async function alone(work: () => Promise<void>) {
  // Missing in old browsers and on plain http.
  const locks = navigator.locks as LockManager | undefined;
  if (!locks) return work();
  let mine = false;
  try { await locks.request("rpn.learn.sync", { signal: AbortSignal.timeout(20_000) }, () => { mine = true; return work(); }); }
  catch (error) {
    if (mine) throw error;
    // A phone can freeze the tab whose turn it is. Going ahead is safe once the server has said who this is.
    sure = false;
    await work();
  }
}
function run(work: () => Promise<void>) {
  say("busy");
  running = alone(work).then(() => say("idle"), (error: unknown) => {
    say("waiting");
    // 409 is the server saying that the cookie is someone else's by now. For whoever waits, that is signed out.
    if (error instanceof Refused && error.code === 409) error = new Refused(401);
    if (error instanceof Refused && error.code === 401) void account.load();
    throw error;
  }).finally(() => { running = null; if (again) { again = false; soon(); } });
  return running;
}

/** Brings both sides together. Runs one at a time; a call meanwhile runs once more after it. */
export function sync(): Promise<void> {
  const user = account.user();
  if (!user) return Promise.resolve();
  if (running) { again = true; return running; }
  return run(() => exchange(user.id));
}
/** A send already planned stays planned, or someone playing fast would keep pushing it back. */
const soon = () => { timer ||= window.setTimeout(() => { timer = 0; sync().catch(() => {}); }, 1200); };

/** Leaves the account once everything is safely in it, and hands the browser over empty. */
export async function leave() {
  const user = account.user()?.id;
  if (!user) return;
  while (running) await running.catch(() => {});
  await run(async () => {
    sure = false;
    await exchange(user);
    if (account.user()?.id !== user) throw new Refused(401);
    leaving = true;
    try { await account.logout(); } finally { leaving = false; }
    if (known.get().account !== user) throw new Refused(401);
    evict(user);
    own(NOBODY);
  });
}

let last: string | undefined;
account.subscribe(() => {
  const now = account.user()?.id, { account: before } = known.get();
  if (!now && before && !account.isOff() && !leaving) setAside(before);
  if (now === last) return;
  last = now;
  if (!now) return;
  sure = before === now;
  if (sure) return void sync().catch(() => {});
  // At once, or the new person's play would count as the last one's. Only a mark, since this answer may be old.
  if (before) setAside(before);
  say("busy");
  ask(now).catch(() => {}).then(() => (account.user() ? sync() : say("idle"))).catch(() => {});
});
journal.subscribe(() => { if (unsent().length) soon(); });
place.onChange(soon);

/** Another tab may have played, left the account or let someone else in. */
function look() {
  const user = account.user()?.id ?? null, moved = refresh();
  if (moved && known.get().account !== user || user && left.get()[user]) void account.load();
}
addEventListener("storage", ({ key }) => {
  if (key && !key.startsWith("rpn.learn.")) return;
  if (key === SYNC) known.reread();
  look();
});
addEventListener("online", () => { if (account.isOff()) void account.load(); else soon(); });
// Coming back to the tab is when another device may have moved on.
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { sure = false; look(); soon(); if (known.get().account && !account.user()) void account.load(); } else if (timer) { clearTimeout(timer); timer = 0; sync().catch(() => {}); } });

export const useSync = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => state);
const heard = (listener: () => void) => { const stop = account.subscribe(listener); listeners.add(listener); addEventListener("storage", listener); return () => { stop(); listeners.delete(listener); removeEventListener("storage", listener); }; };
/** Whether the session of whoever this progress belongs to ended without signing out. Something is set aside for them then, even when it is nothing. */
export const useEnded = () => useSyncExternalStore(heard, () => !account.user() && !!owner && !!left.get()[owner]);
