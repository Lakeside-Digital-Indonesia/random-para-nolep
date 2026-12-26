import { trials } from "../../lessons/dasar";
import { gameCauses, gameClues, gameHint, other, type Play, scene, smooth, where } from "./misi-game-kejadian";
import { type Mission, mission } from "./misi-video-kejadian";

/** The claim on the first screen would cost money and change nothing. */
const abroad: Mission<Play> = {
  start: { far: 220, routers: 30, line: 50, others: 5, drawn: 60 },
  ask: "Game di tablet Kakak juga tersendat.", more: "Kata AI, internetnya kurang besar. Atau [latency]-nya?", says: "AI-nya yakin lagi.",
  view: (_, solved) => scene(solved, "tablet Kakak"), clues: gameClues("tablet Kakak"), legend: "Tablet Kakak", causes: gameCauses,
  goal: "Kakak main di server yang ada di benua lain. Teman-temannya mau pindah server bareng.",
  acts: [{ ...other.near, next: now => ({ ...now, far: 20 }) }, other.plain, { ...other.pause, ask: "Unduhan lain dijeda, tapi gamenya masih tersendat.", more: "Sisa jalurnya memang sudah banyak. Unduhannya dilanjutkan lagi." }],
  solved: smooth, hint: gameHint, done: { ask: "Pindah ke server dekat. Latency-nya turun dari 250 jadi 50 milidetik.", more: "Sisa jalurnya 45 [Mbps], padahal game cuma perlu 1. Internet yang lebih besar tidak memendekkan jarak.", says: "Hemat, nggak usah bayar." },
};
/** Both parts of the latency are large. Pausing helps, and is not enough. */
const race: Mission<Play> = {
  start: { far: 150, routers: 20, line: 20, others: 19, drawn: 60 },
  ask: "Game balapan di HP Paman tersendat, padahal unduhannya cepat.", more: where, says: "Paman kalah melulu.",
  view: (_, solved) => scene(solved, "HP Paman"), clues: gameClues("HP Paman"), legend: "HP Paman", causes: gameCauses,
  goal: "Paman boleh pindah server, dan unduhan Tante boleh menunggu.",
  acts: [
    other.plain,
    { ...other.near, next: now => ({ ...now, far: 20 }), ask: "Server-nya sekarang dekat, tapi gamenya masih tersendat.", more: "Latency-nya turun, tapi masih di atas 100. Server dekatnya tetap dipakai." },
    { ...other.pause, next: now => ({ ...now, others: 0 }), ask: "Unduhan Tante dijeda, tapi gamenya masih tersendat.", more: "Latency-nya turun, tapi masih di atas 100. Unduhannya tetap dijeda." },
  ],
  solved: smooth, hint: `${gameHint} Bisa dua bagian.`, done: { ask: "Latency-nya turun dari 350 jadi 40 milidetik.", more: "Jaraknya jauh dan [queue]-nya panjang. Dua-duanya perlu dibetulkan, dan itu baru terlihat sesudah diukur lagi.", says: "Paman menang!" },
};

export const MisiGameCoba = trials("coba", 3, mission(abroad), mission(race));
