/**
 * The one list of technical words. A learner sees the thing first, then its real name, and from then on only that name.
 * In a script, [queue] becomes "queue/antrean" that can be pressed for its meaning. Write it like that the first time in
 * each part, and just queue after that. istilah.test.ts and the playthroughs hold everyone to it.
 */
export type Term = {
  /** Everyday words for it, shown after the slash. Without it the sentence itself explains. */
  plain?: string;
  means: string;
  /** Where it gets its name: a part of a comic, as in `parts`, or the id of a web lesson. */
  from: string;
  /** Words it replaces from then on. */
  instead: string[];
};
export const terms: Record<string, Term> = {
  server: { means: "Komputer yang selalu nyala, menunggu diminta, lalu membalas.", from: "penjawab/namanya", instead: ["penjaga", "penjaganya"] },
  request: { plain: "permintaan", means: "Pesan yang dikirim HP-mu ke server waktu kamu membuka sesuatu.", from: "penjawab/namanya", instead: ["permintaan", "permintaannya", "pertanyaan", "pertanyaannya", "bertanya"] },
  response: { plain: "balasan", means: "Yang dikirim balik oleh server, misalnya halamannya.", from: "penjawab/namanya", instead: ["balasan", "balasannya", "jawaban", "jawabannya", "menjawab"] },
  hosting: { plain: "tempat titip", means: "Tempat menaruh halaman di server, supaya bisa dibuka kapan saja.", from: "penjawab/namanya", instead: ["dititip", "dititipkan", "titipkan", "titipan", "kutitip"] },
  upload: { plain: "unggah", means: "Mengirim file dari HP atau laptopmu ke server.", from: "penjawab/kejadian-lain", instead: ["unggah", "mengunggah", "diunggah"] },
  queue: { plain: "antrean", means: "Barisan request yang menunggu giliran dibalas.", from: "ramai/namanya", instead: ["antre", "antrean", "antreannya", "mengantre", "antri", "antrian"] },
  latency: { plain: "waktu tunggu", means: "Lamanya dari request dikirim sampai response datang.", from: "ramai/namanya", instead: ["waktu tunggu"] },
  load: { plain: "beban", means: "Banyaknya request yang harus dikerjakan server di waktu yang sama.", from: "ramai/namanya", instead: ["beban", "bebannya"] },
  scaling: { plain: "menambah server", means: "Mengubah jumlah server supaya pas dengan load-nya.", from: "ramai/namanya", instead: [] },
  refresh: { plain: "muat ulang", means: "Membuka halaman yang sama sekali lagi. Tiap kali, request baru dikirim.", from: "ramai/kejadian-lain", instead: ["muat ulang", "memuat ulang"] },

  tag: { plain: "penanda", means: "Tanda pembuka dan penutup yang memberi tahu isinya itu apa, misalnya judul.", from: "isi", instead: ["penanda", "penandanya"] },
  browser: { plain: "aplikasi pembuka web", means: "Aplikasi yang membaca kode lalu menggambar halamannya, misalnya Chrome atau Safari.", from: "isi", instead: ["peramban"] },
  html: { plain: "bahasa isi halaman", means: "Bahasa untuk menulis isi halaman: judul, kalimat, foto, dan link.", from: "isi", instead: [] },
  file: { means: "Satu foto, tulisan, atau kode yang disimpan dengan nama. Akhirannya memberi tahu jenisnya, misalnya .png untuk foto.", from: "isi", instead: ["berkas"] },
  folder: { means: "Tempat mengumpulkan file. Isinya boleh folder lain juga.", from: "alamat", instead: ["map"] },
  css: { plain: "bahasa tampilan", means: "Bahasa untuk mengatur rupa halaman: jarak, ukuran, warna, dan susunan.", from: "jarak", instead: [] },
  px: { plain: "piksel", means: "Titik kecil di layar, dipakai sebagai ukuran. Makin besar angkanya, makin besar jaraknya.", from: "jarak", instead: ["piksel"] },
  flex: { plain: "berjajar", means: "Cara bungkus menyusun isinya berjajar ke samping.", from: "layar", instead: [] },
  domain: { plain: "nama web", means: "Nama yang gampang diingat untuk sebuah server, misalnya kopi-raka.contoh.", from: "online", instead: ["nama panggilan"] },
  dns: { plain: "buku alamat", means: "Yang mencarikan nomor server dari nama domain-nya.", from: "online", instead: ["buku alamat"] },
};

/** The parts in the order they are played, and the file with their words. A new comic adds its parts here. */
export const parts: { id: string; file: string }[] = [
  { id: "penjawab/kejadian", file: "Comic.tsx" }, { id: "penjawab/coba-sendiri", file: "KeepOpen.tsx" }, { id: "penjawab/namanya", file: "Server.tsx" },
  { id: "penjawab/kejadian-lain", file: "Elsewhere.tsx" }, { id: "penjawab/kesimpulan", file: "Told.tsx" },
  { id: "ramai/kejadian", file: "ramai/Viral.tsx" }, { id: "ramai/coba-sendiri", file: "ramai/Serve.tsx" }, { id: "ramai/namanya", file: "ramai/Named.tsx" },
  { id: "ramai/kejadian-lain", file: "ramai/Busy.tsx" }, { id: "ramai/kesimpulan", file: "ramai/Sum.tsx" },
];

export const MARK = /\[([a-z]{2,})\]/gi;
/** A script without its marks, for buttons, notes and tight captions. */
export const plainOf = (script: string) => script.replace(MARK, "$1");
