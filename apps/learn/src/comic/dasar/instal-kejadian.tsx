import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { home, list } from "./aplikasi-kejadian";

const names = ["Unduh", "Periksa", "Taruh", "Daftar"];
const signs = [
  <path key="0" d="M35 8v34M20 28l15 16 15-16M12 58h46" fill="none" strokeWidth="7" />,
  <g key="1" fill="none"><circle cx="30" cy="28" r="18" strokeWidth="6" /><path d="M44 42l16 18" strokeWidth="8" /></g>,
  <g key="2"><path d="M14 4h28l14 14v44H14z" strokeWidth="4" fill="var(--signal)" /><path d="M24 30h22M24 44h22" strokeWidth="5" fill="none" /></g>,
  <g key="3"><rect x="8" y="6" width="54" height="54" rx="12" strokeWidth="4" fill="var(--signal)" /><path d="M22 34l10 10 18-22" strokeWidth="6" fill="none" /></g>,
];
/** The four steps of putting an app on the phone, from left to right. `done` counts those that are over, and `stuck` marks the next one as failed. */
export function steps(done: number, app: string, whose = "Dini", stuck = false): Display {
  return { ...picture(<>
    {names.map((name, i) => <g key={name} transform={`translate(${2 + i*106} 8)`}>
      <rect width="92" height="164" rx="6" strokeWidth={i === done ? 5 : 3} strokeDasharray={i < done || i === done && stuck ? undefined : "8 7"} fill={i < done ? "var(--accent)" : i === done && stuck ? "var(--tone-wrong)" : "var(--text)"} />
      <text x="46" y="32" fontSize="26" fontWeight="bold" stroke="none" textAnchor="middle">{i+1}</text>
      <g transform="translate(11 48)">{signs[i]}</g>
      <text x="46" y="146" fontSize="22" fontWeight="bold" stroke="none" textAnchor="middle">{name}</text>
      {i < 3 && <path d="M95 82l8 8-8 8" fill="none" strokeWidth="4" />}
    </g>)}
  </>, `Memasang ${app}, empat langkah: ${names.map((name, i) => `${name.toLowerCase()} ${i < done ? "selesai" : i === done && stuck ? "gagal" : "belum"}`).join(", ")}.`), legend: [`Memasang ${app} di HP ${whose}`] };
}

const fetched = (): Experiment => ({
  ask: "Dini menekan Pasang untuk Piano di toko aplikasi.", more: "HP latihan ini berhenti di tiap langkah, supaya semuanya kelihatan.", task: "Mulai dengan mengunduh Piano.",
  display: home(["Kamera", "Lagu", null]), says: "Mau main Piano!",
  moves: [{ label: "Unduh Piano", next: () => ({
    feedback: "seen", mood: "Bingung", ask: "Unduhan selesai 100%. Ikon Piano belum ada di layar utama.", more: "Yang diunduh namanya file pemasang.", task: "Cek juga daftar aplikasinya.",
    display: home(["Kamera", "Lagu", null]), says: "Mana Pianoku?",
    moves: [{ label: "Buka daftar aplikasi", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Di daftar aplikasi pun Piano belum ada.", more: "Mengunduh baru langkah pertama. Masih ada langkah lain sebelum Piano terpasang.",
      display: list(["Kamera", "Lagu"], ""), says: "Belum selesai, toh.", complete: true, go: "Lihat langkahnya",
    }) }],
  }) }],
});

export const InstalKejadian = trials("kejadian", null, fetched);
