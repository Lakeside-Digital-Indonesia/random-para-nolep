import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { home, Icon } from "./aplikasi-kejadian";

export type Way = "ask" | "open" | "shut";
const told = { ask: "belum dipilih", open: "diberikan", shut: "ditolak" };
const said = (way: Way) => told[way];

/** From an app to what it wants, always through the system. The second half of the way is what somebody chose. */
export function gate(app: string, thing: string, way: Way, whose = "Dini"): Display {
  return { ...picture(<>
    <Icon x={6} y={30} app={app} /><text x="52" y="154" fontSize={app.length > 6 ? 22 : 25} fontWeight="bold" stroke="none" textAnchor="middle">{app}</text>
    <path d="M106 76h34M130 64l12 12-12 12" fill="none" strokeWidth="6" />
    <rect x="150" y="14" width="120" height="124" rx="6" strokeWidth="5" fill={way === "open" ? "var(--accent)" : way === "ask" ? "var(--tone-hint)" : "var(--signal)"} />
    <text x="210" y="68" fontSize="28" fontWeight="bold" stroke="none" textAnchor="middle">Sistem</text><text x="210" y="102" fontSize="28" fontWeight="bold" stroke="none" textAnchor="middle">operasi</text>
    {way === "open" ? <path d="M276 76h28M294 64l12 12-12 12" fill="none" strokeWidth="6" /> : way === "shut" ? <path d="M280 62l26 28M306 62l-26 28" fill="none" strokeWidth="7" />
      : <text x="293" y="92" fontSize="44" fontWeight="bold" stroke="none" textAnchor="middle">?</text>}
    <rect x="316" y="30" width="98" height="92" rx="4" strokeWidth="4" strokeDasharray={way === "open" ? undefined : "9 8"} fill="var(--text)" />
    <path d="M334 58h62M334 76h62M334 94h38" fill="none" strokeWidth="6" />
    <text x="365" y="154" fontSize={thing.length > 7 ? 22 : 25} fontWeight="bold" stroke="none" textAnchor="middle">{thing}</text>
  </>, `${app} meminta ${thing.toLowerCase()} lewat sistem operasi. Hasilnya: ${said(way)}.`), legend: [`HP ${whose}`, `Izin ${said(way)}`] };
}

const lamp = (): Experiment => ({
  ask: "Dini baru memasang Senter, aplikasi untuk menyalakan lampu HP.", task: "Buka Senter.",
  display: home(["Kamera", "Lagu", "Senter"]), says: "Biar nggak gelap.",
  moves: [{ label: "Buka Senter", next: () => ({
    feedback: "seen", mood: "Bingung", ask: "Muncul pilihan: “Izinkan Senter membaca kontak?”", more: "Kontak berisi nama dan nomor telepon teman-teman Dini.", task: "Coba pilih Jangan izinkan.",
    display: gate("Senter", "Kontak", "ask"), says: "Buat apa, ya?",
    moves: [{ label: "Jangan izinkan", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Lampunya tetap menyala, walau Senter tidak bisa membaca kontak.", more: "Jadi kontak itu tidak diperlukan untuk menyalakan lampu.",
      display: gate("Senter", "Kontak", "shut"), says: "Terang juga, kok.", complete: true, go: "Lihat yang mengatur",
    }) }],
  }) }],
});

export const IzinKejadian = trials("kejadian", null, lamp);
