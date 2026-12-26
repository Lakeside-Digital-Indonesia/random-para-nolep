import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

export const WIDE = 8, ALL = 32, MORE = 50;
/** Any brightness that still has room for more. */
const before = (i: number) => 20 + (i*37 + Math.floor(i/WIDE)*53) % 160;
/** The background of the game, one number a pixel. The first `done` are finished, and `last` of them just now. */
export function field(done: number, turns: number, last: number, legend: string): Display {
  return { ...picture(<>
    {Array.from({ length: ALL }, (_, i) => <g key={i} transform={`translate(${6 + i%WIDE*38} ${14 + Math.floor(i/WIDE)*39})`}>
      <rect width="35" height="36" rx="3" strokeWidth={i < done && i >= done-last ? 4 : 2} fill={i >= done ? "var(--text)" : i >= done-last ? "var(--tone-hint)" : "var(--accent)"} />
      <text x="17.5" y="25" fontSize="18" fontWeight="bold" stroke="none" textAnchor="middle">{i < done ? before(i) + MORE : before(i)}</text>
    </g>)}
    <text x="366" y="92" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{turns}</text>
    <text x="366" y="124" fontSize="25" stroke="none" textAnchor="middle">giliran</text>
  </>, `${done} dari ${ALL} piksel selesai dalam ${turns} giliran. Piksel pertama berisi ${done ? before(0) + MORE : before(0)}.`), legend: Array.of(legend) };
}

const night = (): Experiment => ({
  ask: `Latar game Dini terlalu gelap. Latarnya ${ALL} piksel, dan tiap bilangan harus ditambah ${MORE}.`, task: "[CPU] mengerjakannya satu piksel tiap giliran.",
  display: field(0, 0, 0, "Belum dikerjakan"), says: "Gelap banget.",
  moves: [{ label: "Kerjakan 1 piksel", next: () => ({
    feedback: "seen", ask: `Piksel pertama dari ${before(0)} jadi ${before(0) + MORE}. Itu satu giliran.`, task: "Piksel lain belum berubah.",
    display: field(1, 1, 1, "1 piksel selesai"), says: "Baru satu.",
    moves: [{ label: "Kerjakan 7 lagi", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Sudah 8 giliran, dan baru 8 piksel yang selesai.", task: `Masih ada ${ALL-8} piksel. Kalau satu per satu, semuanya perlu ${ALL} giliran.`,
      display: field(8, 8, 7, "8 piksel selesai"), says: "Lama, dong.", complete: true, go: "Cari bantuan",
    }) }],
  }) }],
});

export const GrafisKejadian = trials("kejadian", null, night);
