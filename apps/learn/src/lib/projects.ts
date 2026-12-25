import { useSyncExternalStore } from "react";
import { account, call } from "./account";
import type { NewProject } from "./api/NewProject";
import type { Project } from "./api/Project";
import { sync } from "./sync";
import { waiting } from "./waiting";

/** What this person handed in, newest first. Kept in memory only; whether one was accepted also travels with the progress. */
let list: Project[] = [], last: string | undefined;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
const set = (next: Project[]) => {
  list = next;
  waiting.clear();
  for (const one of next) if (one.status === "waiting") waiting.add(one.trunk);
  listeners.forEach((listener) => listener());
};

export const projects = {
  of: (trunk: string) => list.find((one) => one.trunk === trunk),
  async load() { set((await call("GET", "projects")) as Project[]); },
  async send(project: NewProject) {
    // The server looks for the exams in the account, so they have to be there first.
    await sync();
    try { await call("POST", "projects", project); } finally { await projects.load().catch(() => {}); }
  },
  async withdraw(id: string) { try { await call("DELETE", `projects/${id}`); } finally { await projects.load().catch(() => {}); } },
};
account.subscribe(() => {
  const now = account.user()?.id;
  if (now === last) return;
  last = now;
  if (now) projects.load().catch(() => {}); else set([]);
});
document.addEventListener("visibilitychange", () => { if (last && document.visibilityState === "visible") projects.load().catch(() => {}); });

export const useProjects = () => useSyncExternalStore(subscribe, () => list);
