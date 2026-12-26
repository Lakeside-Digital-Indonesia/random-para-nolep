import { trials } from "../../lessons/dasar";
import type { Display, Experiment } from "../../lessons/Experiment";

export type Step = "R" | "D";
/** One line of a program: a step, or the same step a number of times. */
export type Token = Step | { times: number; step: Step };
/** The squares are numbered along the rows, from 1. Whoever moves starts on one, and the things to take lie on others. */
export type World = { cols: number; rows: number; start: number; things: number[]; who?: "Moci" | "Robot"; thing?: string };
export type Run = { at: number; trail: number[]; got: number[]; bumps: number };

export const said = { R: "ke kanan", D: "ke bawah" };
export const steps = (lines: Token[]): Step[] => lines.flatMap(token => typeof token === "string" ? [token] : Array.from({ length: token.times }, () => token.step));
export const told = (lines: Token[]) => lines.map(token => typeof token === "string" ? said[token] : "ulangi " + token.times + " kali " + said[token.step]).join(", ");

/** Runs the first `count` steps. A step into the edge leaves everything as it was. A thing is taken by standing on it. */
export function run({ cols, rows, start, things }: World, all: Step[], count = all.length): Run {
  const now: Run = { at: start, trail: [start], got: [], bumps: 0 };
  for (const step of all.slice(0, count)) {
    const next = step === "R" ? (now.at % cols ? now.at + 1 : now.at) : now.at <= cols*(rows - 1) ? now.at + cols : now.at;
    if (next === now.at) now.bumps++;
    else now.trail.push(now.at = next);
    if (things.includes(next) && !now.got.includes(next)) now.got.push(next);
  }
  return now;
}
export const done = (world: World, now: Run) => now.got.length === world.things.length;
export const trace = (now: Run) => now.trail.join(", ");

const CELL = 56;
const arrow = { R: "M-9-11 10 0-9 11Z", D: "M-11-9 0 10 11-9Z" };

/** The squares alone, for a drawing that has no room for words. */
export function squares(world: World, now: Run) {
  const { cols, rows, things, who = "Moci" } = world;
  return <>{Array.from({ length: cols*rows }, (_, i) => {
    const n = i + 1, here = now.at === n, been = now.trail.includes(n), left = things.includes(n) && !now.got.includes(n);
    return <g key={n} transform={`translate(${6 + i%cols*CELL} ${6 + Math.floor(i/cols)*CELL})`}>
      <rect width={CELL - 4} height={CELL - 4} rx="5" strokeWidth="3" fill={here ? "var(--accent)" : been ? "var(--muted)" : "var(--text)"} />
      <text x="5" y="16" fontSize="15" fontWeight="bold" stroke="none">{n}</text>
      {left && <path d="M12 31q14-15 26 0q-12 15-26 0ZM38 31l9-8v16Z" fill="var(--signal)" strokeWidth="2" />}
      {here && (who === "Moci" ? <image href="/foto/moci.png" x="9" y="12" width="36" height="36" />
        : <path d="M13 18h26v24H13ZM20 26h4M30 26h4M20 35h14M26 18v-7" fill="var(--text)" strokeWidth="3" />)}
    </g>;
  })}</>;
}

/**
 * The squares, where Moci is and what was taken, and under that the program with the line that just ran.
 * `ran` counts steps, so a line that repeats stays lit while its rounds go by.
 */
export function board(world: World, lines: Token[] = [], ran = 0, open = false): Display {
  const { cols, things, who = "Moci", thing = "Ikan" } = world, all = steps(lines), now = run(world, all, ran), x = 20 + cols*CELL;
  let before = 0;
  const tiles = lines.map(token => {
    const size = typeof token === "string" ? 1 : token.times, from = before;
    before += size;
    return { token, lit: ran > from && ran <= from + size, past: ran > from + size, wide: typeof token === "string" ? 38 : 78 };
  });
  let left = x;
  return {
    art: <>
      {squares(world, now)}
      <text x={x} y="36" fontSize="30" fontWeight="bold" stroke="none">Petak {now.at}</text>
      {things.length > 0 && <text x={x} y="68" fontSize="23" stroke="none">{thing} {now.got.length} dari {things.length}</text>}
      {tiles.map(({ token, lit, past, wide }, i) => {
        const at = left, step = typeof token === "string" ? token : token.step;
        left += wide + 4;
        return <g key={i} transform={`translate(${at} 122)`}>
          <rect width={wide} height="42" rx="5" strokeWidth={lit ? 5 : 3} fill={lit ? "var(--accent)" : past ? "var(--muted)" : "var(--text)"} />
          {typeof token !== "string" && <text x="24" y="31" fontSize="25" fontWeight="bold" stroke="none" textAnchor="middle">{token.times}×</text>}
          <path d={arrow[step]} transform={`translate(${wide - 19} 21)`} strokeWidth="2" />
        </g>;
      })}
      {open && <text x={left + 4} y="153" fontSize="30" fontWeight="bold" stroke="none">?</text>}
    </>,
    label: `Kisi ${world.cols*world.rows} petak, ${world.cols} ke samping. ${who} di petak ${now.at}. ` +
      (things.length ? `${thing} di petak ${things.join(", ")}. ${thing} terambil ${now.got.length} dari ${things.length}. ` : "") +
      (lines.length ? `Instruksinya: ${told(lines)}. Sudah dijalankan ${ran} dari ${all.length} langkah. ` : "Belum ada instruksi. ") + `Jejak: ${trace(now)}.`,
    legend: ["Jejak " + now.trail.join(" "), things.length ? `${thing} ${now.got.length}` : "Petak " + now.at],
  };
}

export const first: World = { cols: 4, rows: 2, start: 1, things: [7] };
export const given: Token[] = ["R", "R", "D"];

/** Three instructions, one a press. Each screen says the instruction that ran and what it changed. */
function scene(ran: number): Experiment {
  const all = steps(given), now = run(first, all, ran), last = ran === all.length, before = run(first, all, Math.max(0, ran - 1)).at;
  return {
    feedback: ran ? "seen" : null, mood: last ? "Senang" : "Biasa",
    ask: !ran ? "Moci adalah tokoh di game Dini. Ia di petak 1, dan ikannya di petak 7."
      : `Instruksi ${ran}: ${said[all[ran - 1]!]}. Moci pindah dari petak ${before} ke petak ${now.at}` + (last ? " dan mengambil ikannya." : "."),
    ...(!ran ? { more: "Game sudah menulis tiga instruksi untuk Moci.", task: "Jalankan yang pertama." }
      : last ? { more: "Satu instruksi saja tidak cukup.", task: "Lanjut untuk mencoba urutan lain." } : { task: "Jalankan instruksi berikutnya." }),
    says: !ran ? "Ikan!" : last ? "Dapat!" : "Terus, Moci.", display: board(first, given, ran),
    ...(last ? { complete: true } : { moves: [{ label: "Jalankan instruksi " + (ran + 1), next: () => scene(ran + 1) }] }),
  };
}

export const KodeKejadian = trials("kejadian", null, () => scene(0));
