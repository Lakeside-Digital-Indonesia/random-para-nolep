import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { type Display, spaces } from "../../lessons/Experiment";

const names = { P: "Perekam", G: "Game", M: "Musik", V: "Video", F: "Foto", R: "Rekaman", E: "Editor", U: "Unduhan", J: "Poster" };
type Code = keyof typeof names;
function phone(work: string, disk: string): Display {
  const count = (row: string, size: number) => [...([...new Set(row)] as Code[]).map(c => names[c] + " " + (row.split(c).length-1)), `Kosong ${size-row.length}`].join(", ");
  return { ...spaces(work, disk), label: `RAM ${count(work, 8)}. Penyimpanan ${count(disk, 8)}.`,
    legend: ([...new Set(work + disk)] as Code[]).map(c => c + " " + names[c]) };
}

const copy = ["Menyalin video ke laptop langsung mengosongkan HP.", "Sesudah disalin, video di HP masih ada sampai dihapus."] as const;
const app = ["Menutup aplikasi memberi ruang untuk menyimpan.", "Menutup aplikasi hanya melepas RAM. Penyimpanannya tetap."] as const;
const store = ["Mengosongkan penyimpanan membuat aplikasi bisa terbuka.", "Aplikasi yang belum terbuka perlu RAM. Penyimpanan ruang yang lain."] as const;
const blind = ["Salinan boleh dipercaya tanpa diputar.", "Putar dulu salinannya. Kalau rusak, videonya hilang saat yang di HP dihapus."] as const;
const more = ["Makin banyak yang ditutup atau dihapus, makin baik.", "Ubah hanya ruang yang kurang. Yang lain tidak perlu dikorbankan."] as const;
const one = ["RAM dan penyimpanan berbagi kotak yang sama.", "Keduanya ruang terpisah. Yang satu tidak menambah yang lain."] as const;
const half = ["Mengatur satu ruang sudah cukup kalau dua-duanya kurang.", "Tiap ruang yang kurang perlu diatur sendiri."] as const;

/** Editor needs four boxes of RAM, the poster two in the storage. Music has to go on. */
function poster(work: string, disk: string, says: string, own: Pick<Variant, "choices" | "found" | "why" | "reasons">, off: string): Variant {
  const clear = (row: string) => [...row].filter(code => !off.includes(code)).join("");
  return { ask: "Editor (E) butuh [RAM] kosong 4 kotak. Posternya (J) perlu 2 kotak penyimpanan. Musik harus tetap jalan.", task: "Apa yang perlu ditutup atau dihapus?", says,
    before: phone(work, disk), after: phone(clear(work) + "EEEE", clear(disk) + "JJ"), ...own };
}

export const misiHpCases: Cases = [
  {
    hint: "Hitung kotak kosong di tiap baris. Baris mana yang kurang untuk langkah yang gagal?",
    same: { ask: "Gejalanya mirip, sebabnya bisa berbeda.", task: "Cari dulu ruang yang kurang. Kalau video harus dipindah, periksa salinannya sebelum menghapus.",
      lesson: ["Foto gagal:", "simpanan", "penuh"], today: ["Rekam gagal:", "cek dua", "ruangnya"] },
    variants: [
      { ask: "Perekam (P) sudah terbuka. Rekaman perlu 3 kotak penyimpanan. Video (V) jangan sampai hilang.", task: "Apa yang kamu lakukan?", says: "Nggak mau tersimpan.", before: phone("PPPMM", "VVFFFFF"), after: phone("PPPMM", "FFFFFRRR"),
        choices: [wrong("Salin ke laptop saja", "Videonya masih ada di HP juga. Sisanya tetap 1 kotak.", copy, { found: "Rekaman belum bisa disimpan.", after: phone("PPPMM", "VVFFFFF") }), wrong("Hentikan musik", "Musik melepas RAM. Yang kurang penyimpanan.", app, { found: "Rekaman belum bisa disimpan.", after: phone("PPP", "VVFFFFF") }), right("Salin, putar, lalu hapus")],
        found: "Sisa penyimpanan dari 1 jadi 3. Rekaman tersimpan.", why: "Kenapa salinannya diputar dulu?",
        reasons: [wrong("Supaya ruangnya kosong", "Memutar tidak mengosongkan apa pun. Yang mengosongkan adalah menghapus.", copy), right("Memastikan videonya utuh"), wrong("Supaya RAM bertambah", "Memutar di laptop tidak mengubah RAM di HP.", one)] },
      { ask: "Perekam belum mau terbuka. Ia butuh [RAM] kosong 3 kotak. Rekamannya nanti perlu 3 kotak penyimpanan.", task: "Apa yang kamu lakukan?", says: "Sekarang nggak kebuka.", before: phone("GGGGGMM", "VVFF"), after: phone("PPPMM", "VVFF"),
        choices: [right("Tutup game"), wrong("Hapus video", "Penyimpanan sudah punya 4 kotak kosong. Yang kurang RAM.", store, { found: "Perekam belum terbuka, dan videonya hilang.", after: phone("GGGGGMM", "FF") }), wrong("Salin, putar, lalu hapus", "Videonya aman, tapi yang kurang RAM.", store, { found: "Perekam belum terbuka.", after: phone("GGGGGMM", "FF") })],
        found: "RAM kosong dari 1 jadi 6. Perekam terbuka.", why: "Apa buktinya RAM yang kurang?",
        reasons: [wrong("Game dibuka duluan", "Urutan membuka tidak menunjukkan ruang mana yang kurang.", more), wrong("Penyimpanan tinggal 4", "Rekaman perlu 3, jadi 4 kotak cukup.", one), right("Kosong 1, perlu 3")] },
      { ask: "Rekaman perlu 3 kotak penyimpanan. Video sudah disalin ke laptop, dan salinannya sudah diputar sampai habis.", task: "Apa langkah berikutnya?", says: "Masih penuh juga.", before: phone("PPPMM", "VVFFFFF"), after: phone("PPPMM", "FFFFFRRR"),
        choices: [wrong("Salin sekali lagi", "Salinan kedua tidak mengosongkan HP.", copy, { found: "Sisa penyimpanan tetap 1 kotak.", after: phone("PPPMM", "VVFFFFF") }), right("Hapus video di HP"), wrong("Hentikan musik", "Musik melepas RAM. Yang kurang penyimpanan.", app, { found: "Sisa penyimpanan tetap 1 kotak.", after: phone("PPP", "VVFFFFF") })],
        found: "Sisa penyimpanan jadi 3. Rekaman tersimpan.", why: "Kenapa sekarang aman dihapus?",
        reasons: [right("Salinannya sudah dicek"), wrong("Laptop bilang selesai", "Tulisan selesai belum membuktikan videonya utuh.", blind), wrong("Video lama nggak penting", "Dini ingin videonya tetap ada. Salinannya yang membuatnya aman.", more)] },
    ],
  },
  {
    hint: "Bandingkan kotak kosong di baris atas dengan 4, dan di baris bawah dengan 2.",
    same: { ask: "Tiap ruang dihitung sendiri.", task: "Atur hanya yang kurang, lalu cek lagi semua syaratnya.",
      lesson: ["Rekam Moci:", "dua ruang", "kurang"], today: ["Buat poster:", "hitung dua", "ruangnya"] },
    variants: [
      poster("GGGMMFF", "UFFFFFF", "Mau bikin poster.", {
        choices: [wrong("Game saja", "Editor terbuka, tapi posternya perlu 2 kotak penyimpanan. Sisanya baru 1.", half, { found: "Editor jalan. Posternya tidak bisa disimpan.", after: phone("MMFFEEEE", "UFFFFFF") }), wrong("Unduhan saja", "Penyimpanan cukup, tapi editor perlu 4 kotak RAM. Kosongnya baru 1.", half, { found: "Editor belum mau terbuka.", after: phone("GGGMMFF", "FFFFFF") }), right("Game dan unduhan")],
        found: "Editor terbuka dan posternya tersimpan. Musik jalan.", why: "Kenapa perlu dua tindakan?",
        reasons: [wrong("Kotaknya satu ruang", "Menghapus unduhan tidak menambah RAM.", one), wrong("Makin banyak makin lega", "Musik juga memakai RAM, tapi tidak perlu dihentikan.", more), right("Dua ruang sama-sama kurang")] }, "GU"),
      poster("GGGMMFF", "UFFFF", "Poster kedua.", {
        choices: [right("Game saja"), wrong("Unduhan saja", "Penyimpanan sudah cukup. Yang kurang RAM.", store, { found: "Editor belum mau terbuka.", after: phone("GGGMMFF", "FFFF") }), wrong("Game dan unduhan", "Bisa jalan, tapi unduhannya tidak perlu dikorbankan.", more, { found: "Posternya jadi. Unduhannya hilang percuma.", after: phone("MMFFEEEE", "FFFFJJ") })],
        found: "Editor terbuka dan posternya tersimpan. Musik jalan.", why: "Kenapa unduhannya tidak perlu dihapus?",
        reasons: [right("Kosong 3, perlu 2"), wrong("Unduhan memakai RAM", "Unduhan ada di baris Simpan.", one), wrong("Game sudah ditutup", "Menutup game tidak menambah ruang penyimpanan.", app)] }, "G"),
      poster("MMFF", "UFFFFFF", "Poster terakhir.", {
        choices: [wrong("Musik saja", "RAM sudah punya 4 kotak kosong. Musiknya harus tetap jalan.", app, { found: "Posternya tidak bisa disimpan. Lagunya berhenti.", after: phone("FFEEEE", "UFFFFFF") }), right("Unduhan saja"), wrong("Musik dan unduhan", "Bisa jalan, tapi musiknya harus tetap menyala.", more, { found: "Posternya jadi, tapi lagunya berhenti.", after: phone("FFEEEE", "FFFFFFJJ") })],
        found: "Editor terbuka dan posternya tersimpan. Musik jalan.", why: "Kenapa tidak ada aplikasi yang ditutup?",
        reasons: [wrong("Editor tidak butuh RAM", "Editor perlu 4 kotak RAM. Kebetulan sudah kosong 4.", one), right("RAM kosong 4, perlu 4"), wrong("Unduhan melepas RAM", "Menghapus unduhan hanya mengubah baris Simpan.", one)] }, "U"),
    ],
  },
];
