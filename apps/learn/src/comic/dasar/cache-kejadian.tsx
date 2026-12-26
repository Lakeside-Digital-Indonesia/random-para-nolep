import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** Steps in this simulation only. They say which way is shorter, not how much faster a phone is. */
export const NEAR = 1, FAR = 5;

const FIRST = 40, RAM = [5, 3, 8, 4, 1, 6];
/** What is close by on top: its name, and the addresses it has a copy of, or null for a place still free. */
type Near = { name: string; copies: (number | null)[]; numbered?: boolean };
/** Close by above, RAM below, and the steps so far. `look` are the addresses that were read, in the row they came from. */
export function desk(steps: number, { name, copies, numbered = true }: Near, from: "near" | "far" | null, look: number[], legend: string): Display {
  const box = (key: number, x: number, value: number | "", address: number | "", lit: boolean) => <g key={key} transform={`translate(${x} 0)`}>
    <rect width="50" height="48" rx="5" strokeWidth={lit ? 5 : 3} strokeDasharray={value === "" ? "7 6" : undefined} fill={lit ? "var(--tone-hint)" : "var(--text)"} />
    <text x="25" y="36" fontSize="34" fontWeight="bold" stroke="none" textAnchor="middle">{value}</text>
    <text x="25" y="73" fontSize="25" stroke="none" textAnchor="middle">{address}</text>
  </g>;
  return { ...picture(<>
    <g transform="translate(0 6)">
      <text x="2" y="34" fontSize="25" fontWeight="bold" stroke="none">{name}</text>
      {copies.map((address, i) => address === null ? box(i, 82 + i*56, "", "", false) : box(i, 82 + i*56, RAM[address-FIRST]!, numbered ? address : "", from === "near" && look.includes(address)))}
      <text x="414" y="36" fontSize="38" fontWeight="bold" stroke="none" textAnchor="end">{steps}</text>
      <text x="414" y="66" fontSize="25" stroke="none" textAnchor="end">langkah</text>
    </g>
    <g transform="translate(0 98)">
      <text x="2" y="34" fontSize="25" fontWeight="bold" stroke="none">RAM</text>
      {RAM.map((value, i) => box(i, 82 + i*56, value, FIRST+i, from === "far" && look.includes(FIRST+i)))}
    </g>
  </>, `${name}: ${copies.map(address => address === null ? "kosong" : numbered ? `salinan ${address}` : RAM[address-FIRST]).join(", ")}. RAM alamat 40 sampai 45. ${steps} langkah.`), legend: Array.of(legend) };
}
const screen = (steps: number) => desk(steps, { name: "Layar", copies: [steps ? 43 : null], numbered: false }, steps ? "far" : null, [43], steps ? "Diambil dari RAM" : "Belum ada yang diambil");

const again = (): Experiment => ({
  ask: "Koin Dini 4, disimpan di alamat 43. Game menampilkannya di layar.",
  more: "[CPU] mengambil angkanya dari [RAM]. Di simulasi ini, sekali ambil dihitung 5 langkah.",
  display: screen(0), says: "Koinku berapa?",
  moves: [{ label: "Tampilkan koin", next: () => ({
    feedback: "seen", ask: "CPU mengambil angka 4 dari RAM. Totalnya 5 langkah.",
    more: "Layar game digambar terus, jadi koinnya diambil lagi dan lagi walau tidak berubah.",
    display: screen(FAR), says: "Empat!",
    moves: [{ label: "Tampilkan 3 kali lagi", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Sudah 20 langkah, padahal angkanya 4 terus.",
      more: "Data yang sama diambil dari RAM empat kali.", task: "Bagaimana kalau salinannya ditaruh di dekat CPU?",
      display: screen(4*FAR), says: "Bolak-balik terus.", complete: true, go: "Taruh salinannya",
    }) }],
  }) }],
});

export const CacheKejadian = trials("kejadian", null, again);
