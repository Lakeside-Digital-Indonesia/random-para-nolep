import { trials } from "../../lessons/dasar";
import { type House, idle, type Mission, mission, player, plays, videoCauses, videoClues, videoHint } from "./misi-video-kejadian";

/** The claim on the first screen is wrong, and only the line shows it. */
const garden: Mission<House> = {
  start: { line: 40, site: 3, others: 0, need: 8, cores: ["V V V V ", "L   L   "] },
  ask: "Video berkebun di tablet Nenek macet terus.", more: "Kata AI, internetnya kurang besar. Atau [CPU]-nya?", says: "AI-nya yakin banget.",
  view: (_, solved) => player(solved, "tablet Nenek"), clues: videoClues("tablet Nenek"), legend: "Tablet Nenek", causes: videoCauses,
  goal: "Nenek cuma mau melihat bunganya. Gambar yang sedikit buram tidak apa-apa.",
  acts: [{ ...idle.blur, next: now => ({ ...now, need: 2 }) }, idle.close, idle.pause],
  solved: plays, hint: videoHint, done: { ask: "Dengan mutu rendah, videonya cuma perlu 2 [Mbps]. Yang datang 3 Mbps, jadi lancar.", more: "Internet Nenek 40 Mbps, jauh dari penuh. Menambahnya tidak akan menolong.", says: "Tebakan AI-nya keliru." },
};
/** Two things are short. Mending one shows that the other is still there. */
const lesson: Mission<House> = {
  start: { line: 24, site: 60, others: 2, need: 10, cores: ["TTVTTTVT", "GGGGGGGG"] },
  ask: "Video kelas di laptop Dini macet terus.", more: "Bisa datanya, jalurnya, atau [CPU].", says: "Aku ketinggalan pelajaran!",
  view: (_, solved) => player(solved, "laptop Dini"), clues: videoClues("laptop Dini"), legend: "Laptop Dini", causes: videoCauses,
  goal: "Tulisan guru di papan harus tetap terbaca.",
  acts: [
    { ...idle.pause, next: now => ({ ...now, others: 0 }), ask: "Unduhan lain dijeda, tapi videonya masih macet.", more: "Datanya sekarang cukup. Berarti ada yang lain. Unduhannya tetap dijeda." },
    { ...idle.blur, ask: "Mutunya turun, dan tulisan guru di papan jadi tidak terbaca.", more: "Mutu rendah perlu lebih sedikit data, tapi papannya harus terbaca. Mutunya dikembalikan." },
    { ...idle.close, next: now => ({ ...now, cores: ["V V V V ", "        "] }), ask: "Aplikasi lain ditutup, tapi videonya masih macet.", more: "Giliran CPU sekarang cukup. Berarti ada yang lain. Aplikasinya tetap ditutup." },
  ],
  solved: plays, hint: `${videoHint} Bisa dua-duanya.`, done: { ask: "Datanya cukup, giliran CPU-nya juga. Kelasnya lancar.", more: "Ada dua sebab sekaligus. Membetulkan satu belum cukup, jadi periksa lagi sesudah bertindak.", says: "Kelihatan papannya!" },
};

export const MisiVideoCoba = trials("coba", 3, mission(garden), mission(lesson));
