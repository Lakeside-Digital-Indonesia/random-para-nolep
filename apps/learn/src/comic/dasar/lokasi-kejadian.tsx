import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

type Shelf = {
  /** The number of the first box. Without it the boxes have none. */
  first?: number;
  /** What the first boxes hold, for the learner only. The phone keeps no names. */
  names?: string[];
  /** Boxes to look at, by their place. */
  look?: number[];
};
/** Boxes of RAM from close by: what is in them, and the address below. The two never look alike. */
export function shelf(cells: number[], legend: string[], { first, names = [], look = [] }: Shelf = {}): Display {
  const step = Math.min(120, 412/cells.length), wide = step - 8, left = (420 - step*cells.length)/2 + 4;
  const at = (i: number) => first === undefined ? "" : `alamat ${first+i} `;
  return { ...picture(<>{cells.map((value, i) => <g key={i} transform={`translate(${left + i*step} 0)`}>
    {names[i] && <text x={wide/2} y="30" fontSize="25" fontWeight="bold" stroke="none" textAnchor="middle">{names[i]}</text>}
    <rect y="42" width={wide} height="78" rx="6" strokeWidth={look.includes(i) ? 6 : 3} fill={look.includes(i) ? "var(--tone-hint)" : "var(--text)"} />
    <text x={wide/2} y="97" fontSize="44" fontWeight="bold" stroke="none" textAnchor="middle">{value}</text>
    {first !== undefined && <><path d={`M${wide/2} 120v12`} strokeWidth="4" /><text x={wide/2} y="162" fontSize="30" stroke="none" textAnchor="middle">{first+i}</text></>}
  </g>)}</>, cells.map((value, i) => `${names[i] ? names[i] + ", " : ""}${at(i)}isi ${value}.`).join(" ")), legend };
}

/** Lives and coins hold the same number, so what is inside cannot say which box is meant. */
const names = ["", "Nyawa", "", "Koin"];
const same = (): Experiment => ({
  ask: "Dini membuka game. Koin Dini 3. Nyawa Moci, tokoh di gamenya, juga 3.",
  task: "Ini [RAM] dilihat dari dekat. Satu kotak menyimpan satu angka.",
  display: shelf([5, 3, 8, 3, 1, 6], ["Isi RAM"], { names }), says: "Koinku baru tiga.",
  moves: [{ label: "Dapat 1 koin", next: () => ({
    feedback: "seen", ask: "Koin harus jadi 4. Tapi RAM cuma menyimpan angkanya, tanpa tulisan Koin.",
    task: "Andaikan HP mencari kotak yang isinya 3. Yang cocok ada dua.",
    display: shelf([5, 3, 8, 3, 1, 6], ["Kotak berisi 3"], { look: [1, 3] }), says: "Yang mana, ya?",
    moves: [{ label: "Ubah yang pertama", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Nyawa Moci jadi 4. Koin Dini tetap 3.",
      task: "Isinya bisa sama, jadi tidak cukup untuk mencari. HP perlu cara menyebut satu kotak tertentu.",
      display: shelf([5, 4, 8, 3, 1, 6], ["Yang berubah"], { names, look: [1] }), says: "Lho, koinku mana?", complete: true, go: "Beri nomor kotaknya",
    }) }],
  }) }],
});

export const LokasiKejadian = trials("kejadian", null, same);
