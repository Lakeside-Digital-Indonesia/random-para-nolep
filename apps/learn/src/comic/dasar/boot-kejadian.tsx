import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** What is on the screen and what each place holds. Only the last two keep it without electricity. */
export type Inside = { screen: string; ram: string[]; disk: string[]; chip: string[] };
export type Row = keyof Inside;
export const SYSTEM = "Sistem operasi", FIRST = "Program kecil", HOME = "Layar utama";
export function inside(state: Inside, look: Row[] = [], whose = "HP Dini"): Display {
  const rows: [Row, string, string[]][] = [["screen", "Layar", state.screen ? [state.screen] : []], ["ram", "RAM", state.ram], ["disk", "Simpan", state.disk], ["chip", "Chip", state.chip]];
  const empty = (row: Row) => row === "screen" ? "gelap" : "kosong";
  return { ...picture(<>{rows.map(([row, title, items], down) => { let at = 102; return <g key={row} transform={`translate(4 ${1 + down*45})`}>
    <rect width="412" height="42" rx="5" strokeWidth="3" fill={look.includes(row) ? "var(--tone-hint)" : "var(--text)"} />
    <text x="7" y="29" fontSize="24" fontWeight="bold" stroke="none">{title}</text>
    {items.map(item => { const wide = item.length*11 + (item.length < 9 ? 18 : 10), x = at; at += wide + 5; return <g key={item} transform={`translate(${x} 5)`}>
      <rect width={wide} height="32" rx="4" strokeWidth="3" fill={row === "disk" || row === "chip" ? "var(--signal)" : "var(--accent)"} />
      <text x={wide/2} y="24" fontSize="21" fontWeight="bold" stroke="none" textAnchor="middle">{item}</text>
    </g>; })}
    {!items.length && <text x="104" y="29" fontSize="24" stroke="none">{empty(row)}</text>}
  </g>; })}</>, rows.map(([row, title, items]) => `${title}: ${items.join(", ") || empty(row)}.`).join(" ")), legend: [`Di dalam ${whose}`] };
}
export const off: Inside = { screen: "", ram: [], disk: [SYSTEM, "Foto"], chip: [FIRST] };

const press = (): Experiment => ({
  ask: "HP Dini mati semalaman. Layarnya gelap dan [RAM] kosong.", more: "Baris Simpan adalah penyimpanan. Isinya tetap ada tanpa listrik.", task: "Tekan tombol daya.",
  display: inside(off), says: "Selamat pagi!",
  moves: [{ label: "Nyalakan HP", next: () => ({
    feedback: "seen", ask: "Logo muncul, tapi layar utama belum ada.", more: "HP latihan ini diperlambat, supaya tiap tahapnya kelihatan.", task: "Coba sentuh layarnya.",
    display: inside({ ...off, screen: "Logo" }, ["screen"]), says: "Ayo, cepat.",
    moves: [{ label: "Sentuh layar", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Tidak ada yang terjadi. RAM masih kosong.", more: "Sistem operasi ada di penyimpanan, tapi belum berjalan. Jadi belum ada yang menanggapi sentuhan.",
      display: inside({ ...off, screen: "Logo" }, ["ram"]), says: "Kok diam saja?", complete: true, go: "Lihat tahapnya",
    }) }],
  }) }],
});

export const BootKejadian = trials("kejadian", null, press);
