import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { win } from "./pembuka-kejadian";

/** One part of an address. The name stands on a line of its own above it, so nobody has to guess where it ends. */
export type Part = { name: string; text: string };
/**
 * The lines break between two parts and never inside one, or the break would read as a border. A part is as wide as the
 * longer of its text and its name, so the names never run into each other.
 */
export function address(lines: Part[][], legend: string[], { look, named = true }: { look?: string; named?: boolean } = {}): Display {
  const width = ({ name, text }: Part) => Math.max(text.length*15 + 10, named ? name.length*11.5 + 12 : 0);
  const fit = Math.min(1, 408/Math.max(...lines.map(line => line.reduce((all, part) => all + width(part), 0)))), tall = 84, top = (180 - lines.length*tall)/2;
  return { ...picture(<>{lines.map((line, down) => { let at = 6; return <g key={down} transform={`translate(0 ${top + down*tall})`}>
    {line.map(part => { const { name, text } = part, from = at, over = width(part)*fit; at += over; return <g key={name + text} transform={`translate(${from} 0)`}>
      {named && <><text x={over/2} y="21" fontSize={22*fit} stroke="none" textAnchor="middle">{name}</text><path d={`M4 40v-10h${over-8}v10`} fill="none" strokeWidth="4" /></>}
      <rect x="1" y="42" width={over-2} height="36" rx="4" strokeWidth={look === text ? 5 : 2} fill={look === text ? "var(--tone-hint)" : "var(--text)"} />
      <text x={over/2} y="68" fontSize={24*fit} fontFamily="var(--mono)" fontWeight="bold" stroke="none" textAnchor="middle">{text}</text>
    </g>; })}
  </g>; })}</>, lines.flat().map(({ name, text }) => named ? `${name}: ${text}.` : text).join(named ? " " : "") + (look ? ` Yang ditandai ${look}.` : "")), legend };
}

const sent = (): Experiment => ({
  ask: "Raka mengirim alamat foto Moci melompat: klub-⁠moci.contoh/lompat.", more: "Dini malas mengetik panjang-panjang.", task: "Ketik bagian depannya saja.",
  display: win("", {}, ["Layar HP Dini"]), says: "Depannya saja, ah.",
  moves: [{ label: "Buka klub-moci.contoh", next: () => ({
    feedback: "seen", mood: "Bingung", ask: "Yang terbuka halaman depan Klub Moci. Foto lompatnya tidak ada.", more: "Situsnya benar, tapi halamannya lain.", task: "Ketik alamatnya sampai habis.",
    display: win("klub-moci.contoh", { text: true, style: true }, ["Layar HP Dini"]), says: "Fotonya mana?",
    moves: [{ label: "Tambahkan /lompat", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Sekarang foto lompatnya terbuka.", more: "Jadi bagian belakang alamat ada gunanya.",
      display: win("klub-moci.contoh/lompat", { text: true, style: true, photo: "there" }, ["Layar HP Dini"], "", "Moci Lompat"), says: "Lompatnya tinggi!", complete: true, go: "Baca bagian-bagiannya",
    }) }],
  }) }],
});

export const UrlKejadian = trials("kejadian", null, sent);
