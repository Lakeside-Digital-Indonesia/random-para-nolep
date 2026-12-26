import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { Icon } from "./aplikasi-kejadian";

const Note = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}>
  <path d="M10 44V6l24-6v38" fill="none" strokeWidth="6" /><circle cx="3" cy="44" r="8" stroke="none" /><circle cx="27" cy="38" r="8" stroke="none" />
</g>;
/** What the owner of the phone notices: the screen, and what can be heard. */
function outside(app: string | null, legend: string): Display {
  return { ...picture(<>
    <rect x="6" y="6" width="270" height="168" rx="18" strokeWidth="5" fill="var(--text)" />
    {app ? <><Icon x={95} y={16} app={app} /><text x="141" y="152" fontSize="34" fontWeight="bold" stroke="none" textAnchor="middle">{app}</text></>
      : ["Kamera", "Lagu", "Piano"].map((one, i) => <Icon key={one} x={22 + i*84} y={55} app={one} size={.76} />)}
    <Note x={306} y={30} /><Note x={364} y={76} /><Note x={310} y={116} />
  </>, `${app ? `${app} tampil di layar` : "Layar utama tampil"}. Lagunya bunyi.`), legend: [legend, "Lagu bunyi"] };
}

const playing = (): Experiment => ({
  ask: "Aplikasi Lagu terbuka di layar HP Dini. Lagunya sedang bunyi.", more: "Dini mau kembali ke layar utama.", task: "Tutup tampilan Lagu.",
  display: outside("Lagu", "Layar HP Dini"), says: "Lagu kesukaanku!",
  moves: [{ label: "Tutup tampilan Lagu", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Layar utama muncul. Lagunya masih bunyi.", more: "Mungkin karena belum ada aplikasi lain.", task: "Coba buka Kamera.",
    display: outside(null, "Layar HP Dini"), says: "Kok nggak berhenti?",
    moves: [{ label: "Buka Kamera", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Sekarang Kamera memenuhi layar. Lagunya tetap bunyi.", more: "Lagu tidak terlihat, tapi masih bekerja.", task: "Lihat apa yang ada di dalam HP.",
      display: outside("Kamera", "Layar HP Dini"), says: "Lagunya di mana?", complete: true, go: "Lihat ke dalam HP",
    }) }],
  }) }],
});

export const ProsesKejadian = trials("kejadian", null, playing);
