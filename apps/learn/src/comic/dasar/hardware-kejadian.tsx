import { trials } from "../../lessons/dasar";
import type { Told } from "../../lessons/Experiment";
import type { Display, Experiment } from "../../lessons/Experiment";
import { path } from "./io-kejadian";

export const names = { L: "Layar sentuh", K: "Kamera", C: "Chip", B: "Baterai", S: "Speaker", M: "Mikrofon" };
export type Piece = keyof typeof names;

/** Where each piece lies in this drawing. A real phone puts them elsewhere, and the lesson says so. */
const spots: Record<Piece, [x: number, y: number, wide: number, high: number]> = {
  K: [22, 26, 64, 64], C: [102, 26, 70, 64], B: [188, 26, 206, 64],
  L: [22, 104, 206, 50], M: [244, 104, 50, 50], S: [310, 104, 84, 50],
};

/**
 * A phone cut open, as six blocks with a letter each. The letters are large because on a small phone the whole drawing
 * is about 70 px high: the name of the piece that is lit stands in the strip under it, as words.
 */
export function inside(lit: Piece[] = [], look = false): Display {
  return {
    art: <>
      <rect x="6" y="10" width="408" height="160" rx="20" strokeWidth="5" fill="var(--muted)" />
      {(Object.keys(spots) as Piece[]).map(piece => {
        const [x, y, wide, high] = spots[piece], on = lit.includes(piece);
        return <g key={piece} transform={`translate(${x} ${y})`}>
          <rect width={wide} height={high} rx={piece === "K" ? 32 : 6} strokeWidth={on ? 5 : 3} fill={on ? look ? "var(--tone-hint)" : "var(--accent)" : "var(--text)"} />
          <text x={wide/2} y={high/2 + 12} fontSize="34" fontWeight="bold" stroke="none" textAnchor="middle">{piece}</text>
        </g>;
      })}
    </>,
    label: "Potongan HP dengan enam bagian: " + Object.values(names).join(", ").toLowerCase() + "." + (lit.length ? " Yang ditandai: " + lit.map(piece => names[piece].toLowerCase()).join(", ") + "." : ""),
    legend: lit.length ? lit.map(piece => piece + " " + names[piece]) : ["Potongan HP"],
  };
}

/** How the cone of the speaker stands, and what is on the path to it. */
export type Flow = "0" | "1" | "1010";
const cones = { "0": "Corong diam di belakang", "1": "Corong diam di depan", "1010": "Corong maju mundur" };

/** The path from the chip to the speaker. `asked` covers the cone, for a question about what it does. */
export function wire(flow: Flow, asked = false): Display {
  const on = flow !== "0", out = flow === "1" ? 16 : 0;
  return {
    art: <>
      <rect x="10" y="50" width="96" height="96" rx="6" strokeWidth="4" fill="var(--text)" />
      <text x="58" y="110" fontSize="30" fontWeight="bold" stroke="none" textAnchor="middle">Chip</text>
      <path d="M106 98h150" fill="none" strokeWidth="12" />
      <path d="M106 98h150" fill="none" strokeWidth="6" stroke={on ? "var(--accent)" : "var(--text)"} />
      <text x="181" y="72" fontSize={flow === "1010" ? 40 : 58} fontWeight="bold" stroke="none" textAnchor="middle">{flow === "1010" ? "1 0 1 0" : flow}</text>
      {asked ? <text x="330" y="124" fontSize="80" fontWeight="bold" stroke="none" textAnchor="middle">?</text> : <g transform={`translate(${262 + out} 98)`}>
        <path d="M0-16h18l34-34v100l-34-34H0Z" fill="var(--text)" strokeWidth="4" />
        {flow === "1010" && [0, 1, 2].map(i => <path key={i} d={`M${66+i*16} ${-16-i*10}q${14+i*8} ${16+i*10} 0 ${32+i*20}`} fill="none" strokeWidth="5" />)}
      </g>}
    </>,
    label: (flow === "1010" ? "Di jalur dari chip ke speaker listrik ada dan tidak ada bergantian: 1, 0, 1, 0. " : on ? "Di jalur dari chip ke speaker ada listrik: 1. " : "Di jalur dari chip ke speaker tidak ada listrik: 0. ") +
      (asked ? "Corong speaker belum diperlihatkan." : cones[flow] + (flow === "1010" ? ", jadi berbunyi." : ", jadi senyap.")),
    legend: [flow === "1010" ? "Bergantian: 1 0 1 0" : on ? "Ada listrik: 1" : "Tidak ada: 0", ...(asked ? [] : [flow === "1010" ? "Bunyi" : "Senyap"])],
  };
}

const tried = (app: string, does: string) => path([{ name: "Layar sentuh", found: "terasa", live: true }, { name: app, found: does, live: true }, { name: "Speaker", found: "senyap" }]);

const scenes: [Display, boolean, string, Told, string, string][] = [
  [tried("Piano", "bunyikan do"), false, "HP Dini tidak dibisukan. Ia menyentuh tuts piano: tuts menyala, tapi senyap.", { task: "Buka aplikasi lagu, lalu coba di sana." }, "Padahal nggak bisu.", "Buka aplikasi lagu"],
  [tried("Lagu", "putar lagu"), true, "Aplikasi lagu memutar lagunya. Tetap senyap.", { task: "Coba satu lagi: buka aplikasi video." }, "Lagunya jalan, lho.", "Buka aplikasi video"],
  [tried("Video", "putar video"), true, "Videonya jalan dan gambarnya bergerak. Tetap senyap.", { more: "Tiga aplikasi sudah dicoba, semuanya senyap.", task: "Lanjut untuk melihat ke dalam HP." }, "Semuanya sepi.", ""],
];

/** Three apps that do their part, and one silence. Nothing is asked yet. */
function scene(i: number): Experiment {
  const [display, seen, ask, told, says, label] = scenes[i]!, last = i === scenes.length - 1;
  return {
    feedback: seen ? "seen" : null, mood: last ? "Bingung" : "Biasa", ask, ...told, says, display,
    ...(last ? { complete: true } : { moves: [{ label, next: () => scene(i + 1) }] }),
  };
}

export const HardwareKejadian = trials("kejadian", null, () => scene(0));
