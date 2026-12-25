import { account } from "./lib/account";

/**
 * What an admin wrote about a project and has not sent, by project. When the session ends the admin screen goes away
 * with everything on it, and only these words wait for the same account. In memory only: closing the tab forgets them.
 */
let notes = new Map<string, string>(), owner: string | undefined;
account.subscribe(() => { const now = account.user()?.id; if (now && now !== owner) notes.clear(); });

export const drafts = {
  any: () => notes.size > 0,
  read: (project: string) => notes.get(project) ?? "",
  write(project: string, text: string) {
    // Clearing one can come from an answer that arrives after the session ended, so it says nothing about whose the rest are.
    if (!text.trim()) return void notes.delete(project);
    owner = account.user()?.id;
    notes.set(project, text);
  },
  /** Drops the words about projects that no longer wait. */
  keep(waiting: string[]) { for (const project of notes.keys()) if (!waiting.includes(project)) notes.delete(project); },
  /** For someone who signs out on purpose. Gives back a way to undo it, unless someone else signed in meanwhile. */
  forget() {
    const before = notes, whose = owner;
    notes = new Map();
    return () => { const now = account.user()?.id; if (!now || now === whose) { notes = before; owner = whose; } };
  },
};
