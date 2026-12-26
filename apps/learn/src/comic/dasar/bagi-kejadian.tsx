import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

const apps: Record<string, string> = { C: "Catatan", G: "Game", L: "Lagu", P: "Peta", K: "Lukis", V: "Video" };
const named = (letter: string) => apps[letter] ?? "kosong";
/** Neighbours never share a colour. */
const tones: Record<string, string> = { C: "var(--accent)", G: "var(--signal)", L: "var(--muted)", P: "var(--muted)", K: "var(--signal)", V: "var(--accent)" };

/**
 * Eight boxes of RAM. `owners` says whose each is, one letter a box, and `holds` what is written there. Room that lies
 * apart gets its name twice, since that is what a learner has to see. Without owners nobody has divided anything.
 */
export function rooms(owners: string, holds: string, look: number[] = [], whose = "HP Dini"): Display {
  const groups = [...owners.matchAll(/(.)\1*/g)].map(match => ({ owner: match[0][0]!, from: match.index, size: match[0].length })), free = !owners.trim();
  return { ...picture(<>
    {[...owners].map((owner, i) => <g key={i} transform={`translate(${6 + i*51} 0)`}>
      <text x="25" y="26" fontSize="22" stroke="none" textAnchor="middle" fontWeight={look.includes(i+1) ? "bold" : undefined}>{i+1}</text>
      <rect x="1" y="36" width="48" height="66" rx="4" strokeWidth={look.includes(i+1) ? 6 : 3} strokeDasharray={owner === " " ? "7 6" : undefined} fill={look.includes(i+1) ? "var(--tone-hint)" : tones[owner] ?? "var(--text)"} />
      <text x="25" y="83" fontSize="36" fontWeight="bold" stroke="none" textAnchor="middle">{holds[i]?.trim()}</text>
    </g>)}
    {!free && groups.map(({ owner, from, size }) => owner !== " " && <g key={from} transform={`translate(${6 + from*51} 0)`}>
      <path d={`M4 112v10h${size*51-9}v-10`} fill="none" strokeWidth="4" />
      <text x={size*51/2} y="152" fontSize="25" fontWeight="bold" stroke="none" textAnchor="middle">{named(owner)}</text>
    </g>)}
  </>, `RAM ${whose}, kotak 1 sampai 8. ` + (free ? "Belum dibagi. " : groups.map(({ owner, from, size }) => `Kotak ${from+1}${size > 1 ? ` sampai ${from+size}` : ""} ${owner === " " ? "kosong" : `ruang ${named(owner)}`}.`).join(" ") + " ") + (holds.trim() ? `Isinya ${[...holds].map((one, i) => one.trim() && `${i+1} ${one}`).filter(Boolean).join(", ")}.` : "Belum ada isinya.")), legend: [`RAM ${whose}`, ...(free ? ["Belum dibagi"] : [])] };
}

const loose = "        ";
const clash = (): Experiment => ({
  ask: "Dini menulis MOCI di aplikasi Catatan. Isinya ada di [RAM], kotak 1 sampai 4.", more: "HP latihan ini sengaja dibuat tanpa pembagi ruang.", task: "Buka juga Game.",
  display: rooms(loose, "MOCI    "), says: "Tulis nama Moci.",
  moves: [{ label: "Buka Game", next: () => ({
    feedback: "seen", ask: "Game menulis skor 70 di kotak 3 dan 4.", more: "Game tidak tahu dua kotak itu sedang dipakai Catatan.", task: "Lihat lagi catatan Dini.",
    display: rooms(loose, "MO70    ", [3, 4]), says: "Skorku 70!",
    moves: [{ label: "Lihat catatan", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Catatannya berubah jadi MO70.", more: "Tidak ada yang berniat merusak. Dua aplikasi menulis di kotak yang sama, jadi isinya tertimpa.",
      display: rooms(loose, "MO70    ", [1, 2, 3, 4]), says: "Moci jadi MO70?!", complete: true, go: "Bagi ruangnya",
    }) }],
  }) }],
});

export const BagiKejadian = trials("kejadian", null, clash);
