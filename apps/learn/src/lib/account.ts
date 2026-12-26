import { useSyncExternalStore } from "react";

import type { Session } from "./api/Session";
import type { User } from "./api/User";

export type { User };
/** "off" means no server answers. Everything about accounts then stays out of sight, and playing goes on. */
type State = { status: "loading" | "off" | "ready"; user: User | null; google: boolean };

let state: State = { status: "loading", user: null, google: false };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((listener) => listener()); };

/** The status code, or 0 when the server could not be reached. */
export class Refused extends Error {
  constructor(readonly code: number) { super(`refused ${code}`); }
}
export async function call(method: string, path: string, body?: Blob | object): Promise<unknown> {
  let answer: Response;
  try {
    const raw = body instanceof Blob;
    answer = await fetch(`/api/${path}`, { method, signal: AbortSignal.timeout(15_000), ...(body && { body: raw ? body : JSON.stringify(body), headers: { "content-type": raw ? body.type : "application/json" } }) });
  } catch {
    throw new Refused(0);
  }
  if (!answer.ok) throw new Refused(answer.status);
  if (answer.status === 204) return null;
  try { return await answer.json(); } catch { throw new Refused(0); }
}
/** Counts what this tab itself did about who is signed in. */
let moves = 0;
/** Which question about the session was asked last, and the newest one answered so far. */
let asked = 0, heard = 0;
const enter = async (answer: Promise<unknown>) => { const user = (await answer) as User; moves++; set({ user }); };

export const account = {
  user: () => state.user,
  isOff: () => state.status === "off",
  subscribe: (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); },
  async load() {
    const before = moves, mine = ++asked;
    /** Not when a later question was answered before this one, or this tab signed in or out meanwhile. */
    const fresh = () => { if (mine < heard) return false; heard = mine; return before === moves; };
    try {
      const { user, google } = (await call("GET", "session")) as Session;
      set({ status: "ready", google, ...(fresh() && { user }) });
    } catch {
      if (fresh()) set({ status: "off" }); else if (state.status === "loading") set({ status: "ready" });
    }
  },
  signup: (email: string, password: string) => enter(call("POST", "signup", { email, password })),
  login: (email: string, password: string) => enter(call("POST", "login", { email, password })),
  /** Whose account waits to be joined to the Google account this browser just came back with. */
  waiting: () => call("GET", "google/join") as Promise<{ email: string }>,
  join: (password: string) => enter(call("POST", "google/join", { password })),
  async logout() { await call("POST", "logout"); moves++; set({ user: null }); },
  username: (username: string) => enter(call("POST", "username", { username })),
  photo: (photo: Blob | null) => enter(photo ? call("PUT", "photo", photo) : call("DELETE", "photo")),
  forgot: (email: string) => call("POST", "forgot", { email }),
  reset: (token: string, password: string) => call("POST", "reset", { token, password }),
};

export const useAccount = () => useSyncExternalStore(account.subscribe, () => state);
