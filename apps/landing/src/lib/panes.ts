import { topics } from "./topics";

/** The visitor's window: 6 by 5 panes, one character each. "." is dark. */
export const COLUMNS = 6, ROWS = 5;
export const COLORS = {
  c: { name: "Cyan", hex: "#47ffff" },
  p: { name: "Pink", hex: "#ff56e0" },
  w: { name: "Putih", hex: "#eef1ff" },
  k: { name: "Kuning lampu", hex: "#ffc46b" },
} as const;
export type Color = keyof typeof COLORS;

const SOLVED = "rpn.demo.v1", PAINTED = "rpn.window.v1";
const DARK = ".".repeat(COLUMNS * ROWS);

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
/** Returns false when the browser refuses storage, so the page can say so. */
export function write(key: string, value: string) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}

export function loadSolved() {
  const saved = read(SOLVED)?.split(",") ?? [];
  return new Set(topics.map((topic) => topic.id).filter((id) => saved.includes(id)));
}
export const saveSolved = (solved: Set<string>) => write(SOLVED, [...solved].join(","));

export function loadPanes(): string {
  const saved = read(PAINTED);
  if (saved?.length === DARK.length && /^[.cpwk]+$/.test(saved)) return saved;
  // Until it is painted, the middle row carries one lit pane per solved question.
  const solved = loadSolved();
  const row = topics.map((topic) => (solved.has(topic.id) ? "c" : ".")).join("");
  const middle = COLUMNS * 2;
  const lit = row.includes("c") ? row : "..c...";
  return DARK.slice(0, middle) + lit + DARK.slice(middle + COLUMNS);
}
export const savePanes = (panes: string) => write(PAINTED, panes);
export const isPainted = () => read(PAINTED) !== null;
