import { type Display, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { sheet } from "../../lessons/kasus-ulang";
import { type Mission, mission } from "./misi-video-kejadian";

/** What a game played together depends on. Distance and routers in milliseconds, the line at home and the downloads on it in Mbps. */
export type Play = { far: number; routers: number; line: number; others: number; /** Pictures the phone draws in a second. */ drawn: number };
/** What the server sends back for the game waits behind the download once that takes almost the whole line. */
const full = ({ line, others }: Play) => others >= line*.9;
export const queueOf = (now: Play) => full(now) ? 180 : 0;
export const latencyOf = (now: Play) => now.far + now.routers + queueOf(now);
const LATE = 100, SMOOTH = 30;
export const smooth = (now: Play) => latencyOf(now) <= LATE && now.drawn >= SMOOTH;

export function scene(solved: boolean, whose: string): Display {
  const x = solved ? 250 : 196, y = solved ? 52 : 106;
  return { ...picture(<>
    <path d="M20 148h380" strokeWidth="5" fill="none" />
    <path d="M228 148l14-38 34-8 24 46Z" strokeWidth="5" fill="var(--signal)" />
    {solved ? <path d="M96 140q60-130 124-92" fill="none" strokeWidth="5" strokeDasharray="4 13" /> : [70, 112, 154].map(at => <path key={at} d={`M${at} 126v-26l9 7h10l9-7v26z`} fill="none" strokeWidth="4" strokeDasharray="5 7" />)}
    <path d={`M${x-26} ${y+30}V${y-24}l16 13h20l16-13v54z`} strokeWidth="5" fill="var(--accent)" /><circle cx={x-9} cy={y+6} r="4" stroke="none" fill="currentColor" /><circle cx={x+9} cy={y+6} r="4" stroke="none" fill="currentColor" />
  </>, solved ? "Moci melompati batu dengan mulus." : "Moci tersendat, lalu menabrak batu."), legend: [`Game di ${whose}`, solved ? "Mulus" : "Tersendat"] };
}
/** One second of the game, a box for each picture. Thirty are needed, so an empty box is one that is missed. */
function second(drawn: number, whose: string): Display {
  return { ...picture(<>
    {Array.from({ length: SMOOTH }, (_, i) => <rect key={i} x={8 + (i%10)*41} y={6 + Math.floor(i/10)*43} width="34" height="36" rx="4" strokeWidth="3" strokeDasharray={i < drawn ? undefined : "6 5"} fill={i < drawn ? "var(--accent)" : "var(--text)"} />)}
    <text x="210" y="168" fontSize="28" fontWeight="bold" stroke="none" textAnchor="middle">{drawn} gambar tiap detik</text>
  </>, `HP menggambar ${drawn} gambar tiap detik. Yang diperlukan ${SMOOTH}.`), legend: [`Satu detik di ${whose}`] };
}

export const gameClues = (whose: string): Mission<Play>["clues"] => [
  { label: "Ukur latency", row: now => ["Latency", `${latencyOf(now)} milidetik`],
    show: now => ({ ask: `Jarak, router dan [queue] dijumlahkan. Supaya enak, paling besar ${LATE}.`, display: sheet([["Jarak", String(now.far)], ["Banyaknya router", String(now.routers)], ["Queue di router", String(queueOf(now))], ["Latency", String(latencyOf(now))]], [], ["Dalam milidetik"]) }) },
  { label: "Cek jalurnya", row: now => ["Sisa jalur rumah", `${now.line - now.others} Mbps`],
    show: now => ({ ask: "Game ini cuma perlu 1 [Mbps].", display: sheet([["Internet rumah", `${now.line} Mbps`], ["Unduhan lain", now.others ? `${now.others} Mbps` : "tidak ada"], ["Sisanya", `${now.line - now.others} Mbps`]], [], [`Jalur ke ${whose}`]) }) },
  { label: "Hitung gambarnya", row: now => ["Gambar tiap detik", String(now.drawn)],
    show: now => ({ ask: `Supaya mulus, HP perlu menggambar ${SMOOTH} gambar tiap detik.`, display: second(now.drawn, whose) }) },
];
export const gameCauses: Mission<Play>["causes"] = [
  { label: "Server-nya jauh", holds: now => now.far > LATE,
    reply: now => now.far > LATE ? `Jaraknya saja sudah ${now.far} milidetik, jadi tanggapannya selalu telat.` : `Jaraknya cuma ${now.far} milidetik. Server-nya dekat.`,
    thought: "Game tersendat pasti karena server-nya jauh.", truth: "Baca jaraknya di dalam latency. Kalau kecil, cari sebab lain." },
  { label: "Jalurnya penuh unduhan", holds: full,
    reply: now => full(now) ? "Unduhan lain hampir memenuhi jalur, jadi hasil dari server ikut menunggu di router." : now.others ? "Unduhan lain masih menyisakan banyak ruang di jalurnya." : "Tidak ada unduhan lain, dan jalurnya longgar.",
    thought: "Game tersendat pasti karena ada yang mengunduh.", truth: "Cek sisa jalurnya dan queue di router. Kalau longgar, cari sebab lain." },
  { label: "HP lambat menggambar", holds: now => now.drawn < SMOOTH,
    reply: now => now.drawn < SMOOTH ? `HP cuma sempat menggambar ${now.drawn} dari ${SMOOTH} gambar yang diperlukan.` : `HP menggambar ${now.drawn} gambar tiap detik. Itu sudah cukup.`,
    thought: "Game tersendat pasti karena HP-nya lambat.", truth: "Hitung gambar tiap detiknya. Kalau cukup, sebabnya bukan di HP." },
];
export const gameHint = "Latency besar? Lihat bagian terbesarnya: jarak, atau queue. Latency kecil tapi tersendat? Hitung gambarnya.";
export const where = "Bisa [latency], jalurnya, atau HP-nya.";
/** What each action comes to when it is not the one that helps. */
export const other = {
  near: { label: "Pilih server dekat", ask: "Tidak ada server yang lebih dekat dari ini. Gamenya masih tersendat.", more: "Jaraknya memang sudah kecil. Pilihan server-nya dikembalikan." },
  pause: { label: "Jeda unduhan lain", ask: "Tidak ada unduhan lain yang bisa dijeda. Gamenya masih tersendat.", more: "Jalurnya dari tadi longgar." },
  plain: { label: "Kurangi hiasan game", ask: "Hiasannya hilang, tapi gamenya masih tersendat.", more: "Gambar tiap detiknya memang sudah cukup. Hiasannya dikembalikan." },
};

const film: Mission<Play> = {
  start: { far: 30, routers: 20, line: 20, others: 19, drawn: 60 },
  ask: "Game di HP Dini tersendat, padahal unduhannya cepat.", more: where, says: "Moci nabrak terus!",
  view: (_, solved) => scene(solved, "HP Dini"), clues: gameClues("HP Dini"), legend: "HP Dini", causes: gameCauses,
  goal: "Raka mengunduh film di laptop. Filmnya boleh dilanjutkan sesudah Dini selesai main.",
  acts: [other.near, { ...other.pause, next: now => ({ ...now, others: 0 }) }, other.plain],
  solved: smooth, hint: gameHint, done: { ask: "Film Raka dijeda. Latency-nya turun dari 230 jadi 50 milidetik.", more: "Unduhan itu cepat karena memakai hampir seluruh jalur. Hasil lompatan Dini jadi ikut menunggu di router.", says: "Lompat tepat waktu!" },
};
const hot: Mission<Play> = {
  start: { far: 30, routers: 20, line: 20, others: 0, drawn: 12 },
  ask: "Game di HP Raka tersendat, padahal unduhannya cepat.", more: where, says: "Gejalanya sama, lho.",
  view: (_, solved) => scene(solved, "HP Raka"), clues: gameClues("HP Raka"), legend: "HP Raka", causes: gameCauses,
  goal: "HP Raka panas sesudah main dua jam. Raka masih mau main satu babak lagi.",
  acts: [other.pause, other.near, { ...other.plain, next: now => ({ ...now, drawn: 40 }) }],
  solved: smooth, hint: gameHint, done: { ask: "Hiasannya dikurangi. HP Raka sekarang menggambar 40 gambar tiap detik.", more: "Latency-nya dari tadi cuma 50 milidetik, jadi internetnya tidak bersalah.", says: "Internetnya nggak salah." },
};

export const MisiGameKejadian = trials("kejadian", 1, mission(film), mission(hot));
