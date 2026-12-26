import type { ReactNode } from "react";
import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

const signs: Record<string, ReactNode> = {
  Piano: <><rect x="18" y="24" width="56" height="44" fill="var(--text)" strokeWidth="4" /><path d="M37 24v44M55 24v44" strokeWidth="4" /><path d="M31 24h12v24h-12zM49 24h12v24h-12z" stroke="none" fill="currentColor" /></>,
  Kamera: <><rect x="16" y="28" width="60" height="42" rx="6" fill="var(--text)" strokeWidth="4" /><circle cx="46" cy="49" r="12" fill="currentColor" stroke="none" /></>,
  Lagu: <><path d="M38 64V26l28-6v38" fill="none" strokeWidth="6" /><circle cx="31" cy="64" r="8" fill="currentColor" stroke="none" /><circle cx="59" cy="58" r="8" fill="currentColor" stroke="none" /></>,
};
/** An icon, 92 by 92. An app without a sign of its own gets its first letter. */
export const Icon = ({ x, y, app, size = 1 }: { x: number; y: number; app: string; size?: number }) => <g transform={`translate(${x} ${y}) scale(${size})`}>
  <rect width="92" height="92" rx="20" strokeWidth="5" fill="var(--accent)" />
  {signs[app] ?? <text x="46" y="68" fontSize="62" fontWeight="bold" stroke="none" textAnchor="middle">{app[0]}</text>}
</g>;

/** The home screen, with an empty place where an icon was taken away. */
export function home(apps: (string | null)[], whose = "Dini"): Display {
  return { ...picture(<>
    <rect x="6" y="6" width="408" height="168" rx="18" strokeWidth="5" fill="var(--text)" />
    {apps.map((app, i) => { const x = 210 + (i - (apps.length-1)/2)*130; return app
      ? <g key={i}><Icon x={x-46} y={20} app={app} /><text x={x} y="150" fontSize="28" fontWeight="bold" stroke="none" textAnchor="middle">{app}</text></g>
      : <rect key={i} x={x-46} y="20" width="92" height="92" rx="20" strokeWidth="4" strokeDasharray="10 9" fill="none" />; })}
  </>, `Ikon di layar utama HP ${whose}: ${apps.filter(Boolean).join(", ")}.${apps.includes(null) ? " Satu tempat kosong." : ""}`), legend: [`Layar utama HP ${whose}`] };
}

/** Every app that is installed, as rows. */
export function list(apps: string[], look: string, whose = "Dini"): Display {
  const top = (180 - apps.length*56)/2;
  return { ...picture(<>{apps.map((app, i) => <g key={app} transform={`translate(6 ${top + i*56})`}>
    <rect width="408" height="50" rx="5" strokeWidth="3" fill={app === look ? "var(--tone-hint)" : "var(--text)"} />
    <Icon x={10} y={6} app={app} size={.41} /><text x="66" y="36" fontSize="30" fontWeight="bold" stroke="none">{app}</text>
  </g>)}</>, `Daftar aplikasi di HP ${whose}: ${apps.join(", ")}.`), legend: [`Daftar aplikasi HP ${whose}`] };
}

/** What an app consists of for someone who uses it: something to tap, what is kept, and what is open now. */
export type State = { icon: boolean; file: boolean; open: boolean };
export type Part = keyof State;
const columns: [Part, string, string, string][] = [["icon", "Ikon", "ada", "tidak ada"], ["file", "File", "ada", "tidak ada"], ["open", "Terbuka", "ya", "tidak"]];
export function things(app: string, state: State, look: Part[] = [], legend = [`${app} di HP Dini`]): Display {
  return { ...picture(<>{columns.map(([part, title, yes, no], i) => { const on = state[part], dash = on ? undefined : "9 8"; return <g key={part} transform={`translate(${4 + i*139} 4)`}>
    <rect width="134" height="172" rx="6" strokeWidth="3" fill={look.includes(part) ? "var(--tone-hint)" : "var(--text)"} />
    <text x="67" y="30" fontSize="27" fontWeight="bold" stroke="none" textAnchor="middle">{title}</text>
    {part === "icon" && (on ? <Icon x={25} y={43} app={app} size={.92} /> : <rect x="25" y="43" width="85" height="85" rx="18" strokeWidth="4" strokeDasharray={dash} fill="none" />)}
    {part === "file" && <><path d="M34 43h46l22 22v63H34Z" strokeWidth="4" strokeDasharray={dash} fill={on ? "var(--signal)" : "none"} />{on && <path d="M48 78h38M48 94h38M48 110h24" strokeWidth="5" fill="none" />}</>}
    {part === "open" && <><rect x="12" y="50" width="110" height="70" rx="9" strokeWidth="4" strokeDasharray={dash} fill={on ? "var(--accent)" : "none"} />{on && <Icon x={42} y={60} app={app} size={.54} />}</>}
    <text x="67" y="160" fontSize="26" stroke="none" textAnchor="middle">{on ? yes : no}</text>
  </g>; })}</>, `Ikon ${app} ${state.icon ? "ada" : "tidak ada"}. File ${app} ${state.file ? "ada" : "tidak ada"}. ${app} ${state.open ? "sedang terbuka" : "tidak terbuka"}.`), legend };
}

const lost = (): Experiment => ({
  ask: "Layar utama HP Dini punya tiga ikon: Kamera, Lagu dan Piano. Raka meminjam HP itu.",
  more: "Raka menekan lama ikon Piano, lalu memilih “Hapus dari layar utama”.",
  display: home(["Kamera", "Lagu", "Piano"]), says: "Mau diapakan, tuh?",
  moves: [{ label: "Hapus ikon Piano", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Sekarang tinggal ikon Kamera dan Lagu. Ikon Piano hilang.", more: "Dini mengira aplikasi Piano ikut terhapus.", task: "Cek di daftar aplikasi, tempat semua aplikasi di HP ditulis.",
    display: home(["Kamera", "Lagu", null]), says: "Pianoku dihapus?!",
    moves: [{ label: "Buka daftar aplikasi", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Di daftar aplikasi, Piano masih ada.", more: "Jadi ada yang hilang dan ada yang tidak.", task: "Cari tahu apa saja bagiannya.",
      display: list(["Kamera", "Lagu", "Piano"], "Piano"), says: "Lho, masih ada.", complete: true, go: "Lihat bagiannya",
    }) }],
  }) }],
});

export const AplikasiKejadian = trials("kejadian", null, lost);
