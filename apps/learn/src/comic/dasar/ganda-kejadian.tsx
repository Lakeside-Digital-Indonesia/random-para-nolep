import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

const apps: Record<string, string> = { G: "Game", L: "Lagu", F: "Foto", V: "Video", T: "Terjemah", R: "Rapikan" };
const named = (letter: string) => apps[letter] ?? "kosong";
/** Two apps never share a picture in the same colour. */
const second = "LVR";

/**
 * Who has which turn, one row for each that can work at the same time. A space is a turn nobody has, and the numbers
 * above are the turns. `size` keeps the empty turns after the last one in sight.
 */
export function turns(rows: { title: string; order: string }[], size: number, look: number[] = []): Display {
  const wide = Math.min(80, 326/size), tall = rows.length > 1 ? 58 : 82, used = [...new Set(rows.flatMap(({ order }) => [...order.replaceAll(" ", "")]))];
  return { ...picture(<>
    {Array.from({ length: size }, (_, i) => <text key={i} x={90 + (i+.5)*wide - 2} y="26" fontSize="24" stroke="none" textAnchor="middle" fontWeight={look.includes(i+1) ? "bold" : undefined}>{i+1}</text>)}
    {rows.map(({ title, order }, down) => <g key={title} transform={`translate(0 ${rows.length > 1 ? 38 + down*70 : 52})`}>
      <text x="4" y={tall/2 + 10} fontSize="27" fontWeight="bold" stroke="none">{title}</text>
      {[...order.padEnd(size)].map((app, i) => <g key={i} transform={`translate(${90 + i*wide} 0)`}>
        <rect width={wide-4} height={tall} rx="5" strokeWidth={look.includes(i+1) && app !== " " ? 6 : 3} strokeDasharray={app === " " ? "7 6" : undefined} fill={app === " " ? "var(--text)" : second.includes(app) ? "var(--signal)" : "var(--accent)"} />
        <text x={wide/2 - 2} y={tall/2 + 12} fontSize="34" fontWeight="bold" stroke="none" textAnchor="middle">{app}</text>
      </g>)}
    </g>)}
  </>, rows.map(({ title, order }) => `${title}: ${order.trim() ? [...order].map((app, i) => `giliran ${i+1} ${named(app)}`).join(", ") : "semua giliran kosong"}.`).join(" ")),
    legend: used.length ? used.map(app => `${app} ${named(app)}`) : ["Belum ada yang bekerja"] };
}
const alone = (order: string, look: number[] = []) => turns([{ title: "CPU", order }], 6, look);

const first = (): Experiment => ({
  ask: "Dini main Game sambil memutar Lagu. Satu kotak adalah satu giliran memakai [CPU].", more: "Tiap giliran hanya untuk satu aplikasi.", task: "Beri Game 3 giliran dulu, lalu Lagu.",
  display: alone(""), says: "Harus pilih satu?",
  moves: [{ label: "Game dulu", next: () => ({
    feedback: "seen", mood: "Bingung", ask: "Game jalan di giliran 1 sampai 3. Selama itu lagunya diam.", task: "Coba dibalik, Lagu dulu.",
    display: alone("GGGLLL", [1, 2, 3]), says: "Lagunya putus.",
    moves: [{ label: "Lagu dulu", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Sekarang lagunya bunyi, tapi Game diam di giliran 1 sampai 3.", more: "Dini mau dua-duanya jalan.", task: "Cari pembagian yang lebih baik.",
      display: alone("LLLGGG", [1, 2, 3]), says: "Game-ku berhenti!", complete: true, go: "Atur gilirannya",
    }) }],
  }) }],
});

export const GandaKejadian = trials("kejadian", null, first);
