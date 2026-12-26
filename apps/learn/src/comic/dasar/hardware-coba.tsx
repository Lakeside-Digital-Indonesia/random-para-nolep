import { trials } from "../../lessons/dasar";
import type { Experiment } from "../../lessons/Experiment";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { inside, names, type Piece, wire } from "./hardware-kejadian";

const near = ["Bagian HP dikenali dari letaknya.", "Letak bagian berbeda di tiap HP. Kenali dari apa yang dikerjakannya."] as const;
const mouth = ["Mikrofon dan speaker mengerjakan hal yang sama.", "Mikrofon menangkap suara dari luar. Speaker mengeluarkan bunyi dari HP."] as const;
const still = ["Asal ada listrik, speaker pasti berbunyi.", "Speaker berbunyi kalau corongnya maju mundur. Listrik yang tetap membuatnya diam di satu tempat."] as const;
const none = ["Tanpa listrik pun corong speaker bisa bergerak.", "Corong hanya terdorong saat ada listrik di jalurnya."] as const;
const swap = ["Kalau satu aplikasi bermasalah, bagian HP-nya yang rusak.", "Kalau aplikasi lain berjalan dengan bagian yang sama, bagian itu masih bekerja."] as const;
const fresh = ["Mengganti aplikasi bisa membetulkan bagian HP yang rusak.", "Kalau gejalanya sama di semua aplikasi, yang perlu diperiksa bagian HP-nya."] as const;
const far = ["Semua gejala datang dari bagian yang paling terlihat.", "Cari bagian yang dipakai oleh semua aplikasi yang bermasalah."] as const;

/* 1/4. The pieces, by what they do. */

const tour: [Piece, string, string, string][] = [
  ["L", "Layar sentuh merasakan jari Dini, lalu mengirim sinyal listrik ke chip.", "Ikuti sinyalnya ke chip.", "Terus ke chip"],
  ["C", "Chip menjalankan instruksi aplikasi piano. Aplikasinya sendiri tidak ada di gambar, karena ia tidak bisa dipegang.", "Ikuti listriknya ke speaker.", "Terus ke speaker"],
  ["S", "Chip mengirim listrik ke speaker. Speaker bergetar, dan getaran itu yang terdengar sebagai bunyi.", "Tiga bagian lain belum disebut. Kenali dari apa yang dikerjakannya.", "Kenali yang lain"],
];
const does = (ask: string, says: string, lit: Piece, choices: Round["choices"], found: string): Round =>
  ({ ask, task: "Pilih bagiannya.", says, before: inside(), after: inside([lit]), choices, found });
const others = [
  does("Semua bagian butuh listrik supaya bisa bekerja.", "Listriknya dari mana?", "B", [wrong("Kamera", "Kamera menangkap cahaya untuk foto. Ia sendiri butuh listrik.", near), right("Baterai"), wrong("Mikrofon", "Mikrofon menangkap suara. Ia sendiri butuh listrik.", near)], "Baterai menyimpan listrik dan membaginya ke semua bagian lain."),
  does("Dini merekam suaranya.", "Tes, tes.", "M", [wrong("Kamera", "Kamera menangkap cahaya, bukan suara.", near), wrong("Baterai", "Baterai hanya menyimpan listrik.", near), right("Mikrofon")], "Mikrofon menangkap suara dari luar, lalu mengirimnya ke chip sebagai sinyal listrik."),
  does("Dini memotret.", "Senyum!", "K", [right("Kamera"), wrong("Baterai", "Baterai hanya menyimpan listrik.", near), wrong("Mikrofon", "Mikrofon menangkap suara, bukan cahaya.", mouth)], "Kamera menangkap cahaya, lalu mengirimnya ke chip sebagai sinyal listrik."),
];
function walk(at: number): Experiment {
  if (at < 0) return {
    ask: "Ini gambar potongan HP: layar sentuh (L), kamera (K), chip (C), baterai (B), speaker (S) dan mikrofon (M).",
    task: "Telusuri sentuhan Dini. Letak bagian berbeda di tiap HP, jadi HP-mu tidak perlu dibongkar.",
    display: inside(), says: "Isinya begini, ya.", moves: [{ label: "Telusuri sentuhan", next: () => walk(0) }],
  };
  const [piece, ask, task, label] = tour[at]!;
  return {
    feedback: null, ask, task, display: inside([piece]), says: names[piece] + ".",
    moves: [{ label, next: () => at < tour.length - 1 ? walk(at + 1)
      : quiz(others, "Tanya dulu: bagian ini menangkap sesuatu dari luar, mengeluarkan sesuatu, atau menyimpan listrik?", now => ({
        ask: now.found, task: "Keenam bagian ini bisa dipegang. Semuanya disebut [hardware]. Aplikasi tidak bisa dipegang.",
        display: now.after, says: "Yang bisa dipegang.", complete: true,
      })) }],
  };
}

/* 2/4. Two states of electricity on one path, written as 0 and 1. */

const cone = ["Maju mundur: bunyi", "Diam di depan: senyap", "Diam di belakang: senyap"];
const pattern = (ask: string, says: string, flow: "0" | "1" | "1010", picks: Round["choices"], found: string): Round =>
  ({ ask, task: "Pilih yang dilakukan corong speaker.", says, before: wire(flow, true), after: wire(flow), choices: picks, found });
const patterns = [
  pattern("Chip mengirim 1, 0, 1, 0, terus bergantian dengan cepat.", "Cepat sekali.", "1010", [right(cone[0]!), wrong(cone[1]!, "Corong hanya di depan selama jalurnya 1. Begitu 0, ia kembali.", still), wrong(cone[2]!, "Corong terdorong tiap kali jalurnya 1.", none)], "Corong maju saat 1 dan kembali saat 0. Maju mundur yang cepat itu terdengar sebagai bunyi."),
  pattern("Chip mengirim 1 terus, tanpa berganti.", "Satu terus.", "1", [wrong(cone[0]!, "Listriknya tidak berganti, jadi corong tidak pernah kembali.", still), right(cone[1]!), wrong(cone[2]!, "Selama jalurnya 1, corong terdorong ke depan.", none)], "Corong terdorong ke depan dan diam di sana. Tidak ada getaran, jadi senyap."),
  pattern("Chip mengirim 0 terus, tanpa berganti.", "Nol terus.", "0", [wrong(cone[0]!, "Tanpa listrik tidak ada yang mendorong corong.", none), wrong(cone[1]!, "Corong hanya terdorong saat jalurnya 1.", none), right(cone[2]!)], "Tidak ada listrik, jadi corong diam di belakang. Senyap."),
];
const flows: [Parameters<typeof wire>[0], string, string, string, string][] = [
  ["0", "Dari chip ke speaker ada satu jalur listrik. Sekarang di jalur itu tidak ada listrik.", "Alirkan listrik ke jalur itu, lalu lihat corong speakernya.", "Corongnya diam.", "Alirkan listrik"],
  ["1", "Di jalur itu sekarang ada listrik. Corong speaker terdorong ke depan.", "Hentikan listriknya.", "Maju!", "Hentikan listrik"],
  ["0", "Tidak ada listrik lagi, dan corong kembali ke belakang. Dua keadaan ini ditulis dengan angka: ada listrik 1, tidak ada 0.", "Jawab satu soal tentang 1 dan 0 di jalur ini.", "Satu, lalu nol.", "Lanjut ke soal"],
];
function flip(at: number): Experiment {
  const [flow, ask, task, says, label] = flows[at]!;
  return {
    feedback: at ? "seen" : null, ask, task, says, display: wire(flow),
    moves: [{ label, next: () => at < flows.length - 1 ? flip(at + 1)
      : quiz(patterns, "Corong maju saat jalurnya 1 dan kembali saat 0. Bunyi hanya ada kalau corong terus bergerak.", now => ({
        ask: now.found, task: "Ini penyederhanaan. Di HP sungguhan listriknya juga naik turun dengan halus, dan jalurnya sangat banyak.",
        display: now.after, says: "Bunyi itu getaran.", complete: true,
      })) }],
  };
}

/* 3/4. The same symptom in every app points at a piece of the phone, not at an app. */

const apps = (piano: string, song: string, video: string, look: number[] = []) => sheet([["Piano", piano], ["Lagu", song], ["Video", video]], look, ["Hasil tiap aplikasi"]);
const checks = ["Aplikasi piano", "Speaker", "Layar sentuh"];
const symptom = (ask: string, says: string, rows: [string, string, string], look: number[], picks: Round["choices"], found: string): Round =>
  ({ ask, task: "Pilih yang perlu diperiksa lebih dulu.", says, before: apps(...rows), after: apps(...rows, look), choices: picks, found });
const symptoms = [
  symptom("HP tidak dibisukan. Layar merasakan jari di tiga aplikasi, tapi ketiganya senyap.", "Semuanya sepi.", ["senyap", "senyap", "senyap"], [0, 1, 2],
    [wrong(checks[0]!, "Lagu dan video juga senyap. Mengganti aplikasi piano tidak mengubah dua yang lain.", fresh), right(checks[1]!), wrong(checks[2]!, "Layar merasakan jari di ketiga aplikasi. Yang hilang bunyinya.", far)],
    "Ketiga aplikasi memakai speaker yang sama, dan ketiganya senyap."),
  symptom("HP tidak dibisukan. Layar merasakan jari di tiga aplikasi. Hanya piano yang senyap.", "Cuma piano.", ["senyap", "berbunyi", "berbunyi"], [0],
    [right(checks[0]!), wrong(checks[1]!, "Lagu dan video berbunyi lewat speaker yang sama. Speakernya bekerja.", swap), wrong(checks[2]!, "Layar merasakan jari di ketiga aplikasi.", far)],
    "Speaker berbunyi untuk lagu dan video. Yang bermasalah hanya aplikasi piano."),
  symptom("HP tidak dibisukan. Di tiga aplikasi, layar tidak merasakan jari Dini.", "Layarnya diam.", ["tak terasa", "tak terasa", "tak terasa"], [0, 1, 2],
    [wrong(checks[0]!, "Lagu dan video juga tidak merasakan jari. Itu bukan soal satu aplikasi.", fresh), wrong(checks[1]!, "Sentuhannya saja belum terasa, jadi belum ada yang sampai ke speaker.", far), right(checks[2]!)],
    "Ketiga aplikasi memakai layar sentuh yang sama, dan ketiganya tidak merasakan jari."),
];
/** In the second round the app is at fault, so it ends on the other half of the rule. */
const sorted = (now: Round): Experiment => ({
  ask: now.found, display: now.after, complete: true,
  ...(now === symptoms[1] ? { task: "Gejala di satu aplikasi saja menunjuk ke aplikasi itu. Kalau semua aplikasi sama, baru periksa hardware.", says: "Speakernya baik-baik saja." }
    : { task: "Gejala yang sama di semua aplikasi menunjuk ke hardware. Mengganti aplikasi tidak akan membetulkannya.", says: "Bukan salah aplikasinya." }),
});

/* 4/4. Two tries that need no screwdriver tell the app, the speaker and the chip apart. */

type Fault = "speaker" | "app" | "chip";
const faults: Fault[] = ["speaker", "app", "chip"];
const claims: Record<Fault, string> = { app: "Aplikasi piano", speaker: "Speaker", chip: "Chip" };
const song = (fault: Fault) => fault === "app" ? "berbunyi" : "senyap";
const plug = (fault: Fault) => fault === "speaker" ? "berbunyi" : "senyap";
const board = (fault: Fault, tried: string[], look: number[] = []) => sheet([["Piano di speaker", "senyap"],
  ["Lagu di speaker", tried.includes("lagu") ? song(fault) : "?"], ["Piano di earphone", tried.includes("earphone") ? plug(fault) : "?"]], look, ["Hasil percobaan"]);
const verdicts: Record<Fault, [found: string, fix: string]> = {
  speaker: ["Di earphone piano berbunyi, jadi aplikasi dan chip bekerja. Yang rusak speaker HP.", "Speaker adalah hardware, jadi perlu dibetulkan tukang servis. Aplikasi baru tidak menolong."],
  app: ["Lagu berbunyi lewat speaker, jadi speaker dan chip bekerja. Yang bermasalah aplikasi piano.", "Aplikasi tidak perlu tukang servis. Cukup diperbarui atau dipasang ulang."],
  chip: ["Senyap di speaker dan di earphone, untuk piano dan lagu. Yang rusak ada sebelum keduanya: chip.", "Chip adalah hardware, jadi perlu dibetulkan tukang servis. Aplikasi baru tidak menolong."],
};
const slips: Record<Fault, Partial<Record<Fault, [miss: string, belief: readonly [string, string]]>>> = {
  speaker: { app: ["Lagu juga senyap. Mengganti aplikasi piano tidak mengubah itu.", fresh], chip: ["Di earphone piano berbunyi. Chip masih mengirim listriknya.", far] },
  app: { speaker: ["Lagu berbunyi lewat speaker yang sama. Speakernya bekerja.", swap], chip: ["Lagu berbunyi, jadi chip masih mengirim listrik ke speaker.", swap] },
  chip: { app: ["Lagu juga senyap. Itu bukan soal satu aplikasi.", fresh], speaker: ["Di earphone juga senyap, padahal earphone tidak memakai speaker HP.", far] },
};

function probe(misses: number, tried: string[] = [], hinted = false): Experiment {
  const fault = faults[misses % faults.length]!, last = tried.at(-1);
  const test = (name: string, label: string) => ({ label, next: () => probe(misses, [...tried, name], hinted) });
  const open = [["lagu", "Buka aplikasi lagu"], ["earphone", "Colok earphone"]].filter(([name]) => !tried.includes(name!));
  return {
    feedback: last ? "seen" : null,
    ask: last === "lagu" ? "Aplikasi lagu dibuka, masih lewat speaker HP: " + song(fault) + "."
      : last === "earphone" ? "Earphone dicolok, lalu tuts piano disentuh: di earphone " + plug(fault) + "."
      : (misses ? "Keadaan lain. " : "") + "HP Dini tidak dibisukan, tapi pianonya senyap. Ada dua percobaan yang tidak perlu membongkar HP.",
    task: open.length === 2 ? "Jalankan dua percobaan itu, satu per satu." : open.length ? "Jalankan percobaan yang satu lagi." : "Pilih yang bermasalah.",
    display: board(fault, tried), says: last ? "Hmm." : "Coba apa dulu?",
    moves: open.length ? [
      ...open.map(([name, label]) => test(name!, label!)),
      ...(misses >= 2 && !hinted && !tried.length ? [{ label: "Minta petunjuk", assessment: "hint" as const, next: (): Experiment => ({
        ask: "Lagu memakai speaker yang sama dengan piano. Earphone memakai chip yang sama, tapi bukan speaker HP.",
        task: "Kembali ke percobaan. Cari bagian yang dipakai di semua baris yang senyap.",
        display: board(fault, tried, [0]), says: "Yang dipakai bersama.", moves: [{ label: "Kembali ke percobaan", next: () => probe(misses, tried, true) }],
      }) }] : []),
    ] : (["app", "speaker", "chip"] as const).map(claim => {
      const miss = slips[fault][claim];
      if (!miss) return { label: claims[claim], assessment: "correct" as const, next: (): Experiment => ({
        ask: verdicts[fault][0], task: "Tekan “Kasus lain”. " + verdicts[fault][1],
        display: board(fault, tried, fault === "app" ? [1] : fault === "speaker" ? [2] : [1, 2]), says: "Ketemu!",
        moves: [{ label: "Kasus lain", next: () => quiz(calls, "Cari bagian yang dipakai di semua kejadian yang bermasalah.", called) }],
      }) };
      return { label: claims[claim], assessment: { thought: miss[1][0], truth: miss[1][1] }, next: (): Experiment => ({
        ask: miss[0], task: "Coba keadaan lain. Baca ketiga baris hasilnya sebelum memilih.",
        display: board(fault, tried), says: "Oh, bukan itu.", moves: [{ label: "Coba keadaan lain", next: () => probe(misses + 1, [], hinted) }],
      }) };
    }),
  };
}

/** The same reasoning with other pieces: the microphone, the speaker and one app. */
const phone = (call: string, record: string, play: string, look: number[] = []) => sheet([["Telepon", call], ["Rekam suara", record], ["Putar lagu", play]], look, ["Hasil tiap kejadian"]);
const parts = ["Aplikasi telepon", "Speaker", "Mikrofon"];
const call = (ask: string, says: string, rows: [string, string, string], look: number[], picks: Round["choices"], found: string): Round =>
  ({ ask, task: "Pilih yang perlu diperiksa lebih dulu.", says, before: phone(...rows), after: phone(...rows, look), choices: picks, found });
const calls = [
  call("Dini menelepon Raka, temannya. Raka tidak mendengar suara Dini. Rekaman suara Dini juga hening.", "Halo? Halo?", ["Dini tak terdengar", "hening", "berbunyi"], [0, 1],
    [wrong(parts[0]!, "Rekaman suara juga hening, padahal itu aplikasi lain.", fresh), wrong(parts[1]!, "Lagu berbunyi lewat speaker. Yang hilang suara Dini yang masuk.", mouth), right(parts[2]!)],
    "Telepon dan rekam suara sama-sama memakai mikrofon, dan suara Dini hilang di keduanya."),
  call("Dini menelepon Raka, temannya. Raka tidak mendengar suara Dini. Rekaman suara Dini terdengar jelas.", "Halo? Halo?", ["Dini tak terdengar", "jelas", "berbunyi"], [0],
    [right(parts[0]!), wrong(parts[1]!, "Lagu berbunyi lewat speaker. Speakernya bekerja.", swap), wrong(parts[2]!, "Rekaman suara Dini jelas, jadi mikrofonnya bekerja.", swap)],
    "Mikrofon bekerja saat merekam. Yang bermasalah hanya aplikasi telepon."),
  call("Dini menelepon Raka, temannya. Dini tidak mendengar suara Raka. Lagu juga senyap, tapi rekaman suara Dini jelas.", "Raka, ngomong dong.", ["Raka tak terdengar", "jelas", "senyap"], [0, 2],
    [wrong(parts[0]!, "Lagu juga senyap, padahal itu aplikasi lain.", fresh), right(parts[1]!), wrong(parts[2]!, "Rekaman suara Dini jelas, jadi mikrofonnya bekerja.", mouth)],
    "Telepon dan lagu sama-sama mengeluarkan bunyi lewat speaker, dan keduanya senyap."),
];
const called = (now: Round): Experiment => ({
  ask: now.found, task: "Caranya sama untuk bagian mana pun: bandingkan beberapa aplikasi, lalu cari bagian yang dipakai semua yang bermasalah.",
  display: now.after, says: "Tanpa obeng.", complete: true,
});

export const HardwareCoba = trials("coba", 1, () => walk(-1), () => flip(0), () => quiz(symptoms, "Lihat ketiga baris. Kalau semuanya bermasalah, cari bagian HP yang dipakai ketiganya.", sorted), () => probe(0));
