import { useSyncExternalStore } from "react";
import { journal } from "./journal";
import { place } from "./place";
import { useProjects } from "./projects";

/** Also wakes for bookmarks and projects, which can change on their own when another device or an admin moved on. */
export const useJournal = () => {
  useSyncExternalStore(place.subscribe, place.raw);
  useProjects();
  return useSyncExternalStore(journal.subscribe, journal.all);
};
