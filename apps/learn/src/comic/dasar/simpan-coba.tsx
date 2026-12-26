import { type Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { type Choice, history, judge, type Moment, quiz, type Round } from "./simpan-kejadian";

/** The app saves by itself at fixed times. Whether the star is in depends on which came first. */
function timed(starAt: string, savedAt: string, offAt: string): { kept: boolean; moments: Moment[] } {
  const kept = starAt < savedAt;
  const star: Moment = { did: "Bintang", at: starAt, screen: "bintang", saved: "asli" };
  const save: Moment = { did: "Simpan", at: savedAt, screen: kept ? "bintang" : "asli", saved: kept ? "bintang" : "asli" };
  return { kept, moments: [...(kept ? [star, save] : [save, star]), { did: "Mati", at: offAt, screen: "mati", saved: save.saved }] };
}

function wait(): Experiment {
  const { moments } = timed("08.12", "08.10", "08.13");
  return {
    ask: "Simpan otomatis aktif, tiap 5 menit. Terakhir selesai 08.10.",
    more: "Bintang ditempel 08.12.", task: "Pilih kapan HP mati.",
    display: history(moments.slice(0, 2)), says: "Otomatis, pasti aman?",
    moves: [["08.13", "08.10"], ["08.16", "08.15"]].map(([offAt, savedAt]) => ({ label: "Mati " + offAt, next: () => {
      const { kept, moments } = timed("08.12", savedAt!, offAt!);
      return {
        feedback: "seen" as const,
        ask: kept ? "HP mati 08.16. Bintangnya masih ada." : "HP mati 08.13. Bintangnya hilang.",
        task: "Bandingkan jam Bintang dan jam Simpan.",
        display: history(moments), says: kept ? "Bintangnya ada!" : "Padahal otomatis…",
        moves: [{ label: "Coba waktu lain", next: wait }, { label: "Tebak kejadian baru", next: () => quiz(auto) }],
      };
    } })),
  };
}

const auto: Parameters<typeof quiz>[0] = {
  need: 2, hint: ["Cari jam terakhir penyimpanan selesai.", "Apakah bintang ditempel sebelum atau sesudah jam itu?"],
  rounds: ([[5, "08.43", "08.40", "08.44", "08.45"], [5, "08.51", "08.55", "08.56", ""], [10, "09.16", "09.10", "09.19", "09.20"], [10, "09.27", "09.30", "09.31", ""]] as const).map(([every, starAt, savedAt, offAt, nextAt]): Round => {
    const { kept, moments } = timed(starAt, savedAt, offAt);
    return {
      ask: `Otomatis tiap ${every} menit, terakhir selesai ${savedAt}.`,
      more: `Bintang ditempel ${starAt}, HP mati ${offAt}.`, task: `Foto mana yang muncul?`,
      says: "Aman nggak, ya?", before: history(moments, false), after: history(moments),
      choices: kept ? [["Foto berbintang"], ["Foto asli", `Bintang sudah ada di foto saat aplikasi menyimpan ${savedAt}, jadi ikut tersimpan.`, "terlambat"]]
        : [["Foto berbintang", `Aktif berarti aplikasi akan menyimpan lagi ${nextAt}. HP sudah mati sebelum itu.`, "otomatis"], ["Foto asli"]],
      found: kept ? "Foto berbintang muncul lagi." : "Yang muncul foto asli.",
      why: kept ? `Penyimpanan ${savedAt} selesai sesudah bintang ditempel.` : `Bintang ditempel sesudah penyimpanan ${savedAt}, dan HP mati sebelum ${nextAt}.`,
    };
  }),
  done: turn => ({
    ask: "“Aktif” artinya aplikasi akan menyimpan sendiri. “Selesai disimpan” artinya sudah.",
    more: "Tiap aplikasi punya waktunya sendiri. Sebelum mematikan HP, cari tanda selesainya.",
    display: auto.rounds[turn % auto.rounds.length]!.after, says: "Tunggu selesai dulu.", complete: true,
  }),
};

type Note = Round & { moments: Moment[]; reasons: Choice[]; proof: string };
const asked = { task: "Baterai habis, jadi besok apa isinya?" };
const notes: Note[] = [
  {
    ask: "Susu disimpan 19.00. Roti ditulis 19.05.", ...asked,
    ...both([{ did: "Simpan", at: "19.00", screen: ["susu"], saved: ["susu"] }, { did: "Tulis", at: "19.05", screen: ["susu", "roti"], saved: ["susu"] }, { did: "Mati", at: "19.06", screen: "mati", saved: ["susu"] }]),
    choices: [["Susu dan roti", "Roti ditulis sesudah 19.00. Sampai baterai habis, Simpan tidak ditekan lagi.", "layar"], ["Susu saja"], ["Kosong", "Susu sudah selesai disimpan 19.00. Baterai habis tidak menghapusnya.", "mati"]],
    found: "Yang muncul susu saja.", why: "Sekarang cari buktinya di riwayat.",
    reasons: [["Kata pertama pasti aman", "Urutan kata tidak menentukan. Kalau Simpan ditekan lagi sesudah 19.05, roti juga ada.", "pertama"], ["Simpan selesai 19.00"], ["Baterai habis 19.06", "Baterai habis membuat layar gelap. Isi penyimpanan tidak berubah sejak 19.00.", "habis"]],
    proof: "Penyimpanan terakhir selesai 19.00, sebelum roti ditulis.",
  },
  {
    ask: "Sikat ditulis 20.12. Simpan selesai 20.14.", ...asked,
    ...both([{ did: "Tulis", at: "20.12", screen: ["sabun", "sikat"], saved: "kosong" }, { did: "Simpan", at: "20.14", screen: ["sabun", "sikat"], saved: ["sabun", "sikat"] }, { did: "Mati", at: "20.15", screen: "mati", saved: ["sabun", "sikat"] }]),
    choices: [["Sabun dan sikat"], ["Sabun saja", "Sikat ditulis sebelum 20.14, jadi ikut tersimpan.", "pertama"], ["Kosong", "Simpan sudah selesai satu menit sebelum baterai habis.", "mati"]],
    found: "Yang muncul sabun dan sikat.", why: "Sekarang cari buktinya di riwayat.",
    reasons: [["Sikat ditulis terakhir", "Yang ditulis paling akhir justru bisa hilang kalau belum disimpan.", "terakhir"], ["Baterai habis 20.15", "Baterai habis tidak menyimpan apa pun. Isi baris bawah sudah ada sejak 20.14.", "habis"], ["Simpan selesai 20.14"]],
    proof: "Penyimpanan terakhir selesai 20.14, sesudah kedua kata ditulis.",
  },
  {
    ask: "Beras ditulis 21.30, telur 21.32.", ...asked,
    ...both([{ did: "Tulis", at: "21.30", screen: ["beras"], saved: "kosong" }, { did: "Tulis", at: "21.32", screen: ["beras", "telur"], saved: "kosong" }, { did: "Mati", at: "21.33", screen: "mati", saved: "kosong" }]),
    choices: [["Beras dan telur", "Keduanya baru tampil di layar. Saat baterai habis, layar tidak menyisakan apa pun.", "layar"], ["Beras saja", "Kata yang lebih dulu ditulis pun tidak tersimpan sendiri di aplikasi ini.", "pertama"], ["Kosong"]],
    found: "Catatannya kosong.", why: "Sekarang cari buktinya di riwayat.",
    reasons: [["Belum pernah disimpan"], ["Catatannya masih baru", "Catatan baru pun bertahan kalau sudah disimpan.", "baru"], ["Baterai cepat habis", "Menunggu lebih lama tidak menolong. Aplikasi ini hanya menyimpan saat diminta.", "cepat"]],
    proof: "Baris bawah kosong dari awal sampai akhir.",
  },
];
function both(moments: Moment[]) {
  return { moments, before: history(moments, false), after: history(moments), says: "Belanjaanku!" };
}

const list: Parameters<typeof quiz>[0] = {
  rounds: notes, hint: ["Cari jam terakhir Simpan selesai.", "Kata mana yang sudah ditulis pada jam itu? Kalau tidak ada Simpan, apa yang masuk?"],
  done: (turn, misses) => {
    const note = notes[turn % notes.length]!;
    return {
      feedback: "guess", ask: note.found, task: "Apa yang menentukan isinya?", display: note.after, says: "Buktinya mana?",
      moves: note.reasons.map(([label, wrong, belief]) => ({
        label, assessment: judge(belief),
        next: (): Experiment => wrong ? { ask: "Isinya tepat, sebabnya belum.", more: wrong, display: note.after, says: "Bukan itu.", moves: [{ label: "Coba catatan lain", next: () => quiz(list, turn+1, misses+1) }] }
          : { ask: note.proof, more: "Penyimpanan mempertahankan pola [bit] walau tanpa listrik.", display: note.after, says: "Ketemu!", complete: true },
      })),
    };
  },
};

const shop = (): Experiment => ({
  ask: "Dini membuka aplikasi catatan. Yang ini hanya menyimpan saat diminta.", task: "Baca riwayatnya, lalu tebak isi catatan besok.",
  display: history(notes[0]!.moments.slice(0, 1)), says: "Aku mau belanja.", moves: [{ label: "Tulis catatan", next: () => quiz(list) }],
});

export const SimpanCoba = trials("coba", 3, wait, shop);
