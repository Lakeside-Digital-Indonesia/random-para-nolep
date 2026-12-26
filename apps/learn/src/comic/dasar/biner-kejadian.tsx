import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { codeOf, Lamp } from "./data-digital-kejadian";

/** What each lamp stands for, from left to right. */
export const worth = (size: number) => Array.from({ length: size }, (_, i) => 2 ** (size-1-i));
/** The lamps that are lit, added up: "4 + 1 = 5". */
export function sumOf(value: number, size = 4) {
  const lit = worth(size).filter(one => value & one);
  return lit.length > 1 ? lit.join(" + ") + " = " + value : String(value);
}

type Look = { size?: number; /** What is counted. */ of?: string; /** In place of the sum, while it is still to be guessed. */ line?: string; /** Every lamp stands for one. */ plain?: boolean; legend?: string[] };
/** The lamps, what each stands for, and what they come to. */
export function lamps(value: number, { size = 4, of = "kue", line, plain, legend }: Look = {}): Display {
  const gap = 400/size, code = codeOf(value, size);
  return { ...picture(<>
    {worth(size).map((one, i) => <g key={one}>
      <Lamp x={10 + gap*(i+.5)} y={42} on={!!(value & one)} scale={size > 4 ? .78 : .98} />
      <text x={10 + gap*(i+.5)} y="108" fontSize="31" fontWeight="bold" stroke="none" textAnchor="middle">{plain ? 1 : one}</text>
    </g>)}
    <path d="M14 122H406" strokeWidth="3" />
    <text x="210" y="162" fontSize="34" fontWeight="bold" stroke="none" textAnchor="middle">{line ?? `${sumOf(value, size)} ${of}`}</text>
  </>, `Papan ${code}. Lampu dari kiri berarti ${worth(size).map(one => plain ? 1 : one).join(", ")} ${of}. ${line ?? `Jumlahnya ${sumOf(value, size)} ${of}`}.`), legend: legend ?? [`Papan ${code}`] };
}

/** One lamp for one cake runs out at four, which is why the lamps get a meaning of their own next. */
const three = (): Experiment => ({
  ask: "Dini membuat kue di dapur. Raka menjualnya di toko. Papan dengan empat lampu memberi tahu Raka jumlah kuenya.",
  task: "Satu lampu nyala berarti 1 kue. Sekarang ada 3 kue.",
  display: lamps(7, { plain: true, line: "3 kue" }), says: "Kuenya baru matang.",
  moves: [{ label: "Tambah 2 kue", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Sekarang ada 5 kue. Lampunya cuma empat, jadi Raka mengira ada 4 kue.",
    task: "Papannya tetap empat lampu. Supaya bisa menulis 5, arti tiap lampunya yang diganti.",
    display: lamps(15, { plain: true, line: "Ada 5, terbaca 4" }), says: "Yang satu nggak kelihatan.", complete: true, go: "Ganti arti lampunya",
  }) }],
});

export const BinerKejadian = trials("kejadian", null, three);
