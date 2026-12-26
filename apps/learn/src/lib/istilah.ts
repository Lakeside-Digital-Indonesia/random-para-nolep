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
  instruksi: { means: "Satu langkah yang harus dijalankan komputer, misalnya menaikkan suara satu tingkat.", from: "nurut/coba", instead: [] },
  bit: { means: "Satu tanda yang nilainya bisa 0 atau 1.", from: "data-digital/coba", instead: [] },
  cpu: { plain: "pemroses", means: "Bagian komputer yang menjalankan instruksi dan mengolah data.", from: "prosesor/coba", instead: [] },
  ram: { plain: "memori sementara", means: "Tempat menampung data yang sedang dipakai dan kehilangan isinya saat listrik mati.", from: "memori/coba", instead: [] },
  dram: { means: "Jenis RAM yang dipakai kebanyakan HP. Tiap petaknya menyimpan satu bit sebagai muatan listrik yang harus terus diisi ulang.", from: "memori/coba", instead: [] },
  input: { plain: "masukan", means: "Apa pun yang masuk ke komputer dari luar, misalnya sentuhan di layar atau suara ke mikrofon.", from: "io/coba", instead: ["masukan"] },
  hardware: { plain: "perangkat keras", means: "Bagian komputer yang bisa dipegang, misalnya layar, baterai dan speaker.", from: "hardware/coba", instead: ["perangkat keras"] },
  output: { plain: "keluaran", means: "Apa pun yang dikeluarkan komputer, misalnya bunyi dari speaker atau gambar di layar.", from: "io/coba", instead: ["keluaran"] },
  biner: { means: "Cara menulis bilangan yang hanya memakai angka 0 dan 1.", from: "biner/coba", instead: [] },
  byte: { means: "Delapan bit yang dibaca bersama sebagai satu kelompok.", from: "byte/coba", instead: [] },
  "utf-8": { means: "Aturan menulis nomor tiap huruf dan emoji sebagai satu sampai empat byte.", from: "teks/coba", instead: [] },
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
  { id: "nurut/kejadian", file: "dasar/nurut-kejadian.tsx" },
  { id: "nurut/coba", file: "dasar/nurut-coba.tsx" },
  { id: "nurut/kesimpulan", file: "dasar/nurut-kesimpulan.tsx" },
  { id: "nurut/ulang", file: "dasar/nurut-ulang.tsx" },
  { id: "data-digital/kejadian", file: "dasar/data-digital-kejadian.tsx" },
  { id: "data-digital/coba", file: "dasar/data-digital-coba.tsx" },
  { id: "data-digital/kesimpulan", file: "dasar/data-digital-kesimpulan.tsx" },
  { id: "data-digital/ulang", file: "dasar/data-digital-ulang.tsx" },
  { id: "prosesor/kejadian", file: "dasar/prosesor-kejadian.tsx" },
  { id: "prosesor/coba", file: "dasar/prosesor-coba.tsx" },
  { id: "prosesor/kesimpulan", file: "dasar/prosesor-kesimpulan.tsx" },
  { id: "prosesor/ulang", file: "dasar/prosesor-ulang.tsx" },
  { id: "simpan/kejadian", file: "dasar/simpan-kejadian.tsx" },
  { id: "simpan/coba", file: "dasar/simpan-coba.tsx" },
  { id: "simpan/kesimpulan", file: "dasar/simpan-kesimpulan.tsx" },
  { id: "simpan/ulang", file: "dasar/simpan-ulang.tsx" },
  { id: "memori/kejadian", file: "dasar/memori-kejadian.tsx" },
  { id: "memori/coba", file: "dasar/memori-coba.tsx" },
  { id: "memori/kesimpulan", file: "dasar/memori-kesimpulan.tsx" },
  { id: "memori/ulang", file: "dasar/memori-ulang.tsx" },
  { id: "misi-hp/kejadian", file: "dasar/misi-hp-kejadian.tsx" },
  { id: "misi-hp/coba", file: "dasar/misi-hp-coba.tsx" },
  { id: "misi-hp/kesimpulan", file: "dasar/misi-hp-kesimpulan.tsx" },
  { id: "misi-hp/ulang", file: "dasar/misi-hp-ulang.tsx" },
  { id: "misi-hp/lab", file: "dasar/misi-hp-lab.tsx" },
  { id: "io/kejadian", file: "dasar/io-kejadian.tsx" },
  { id: "io/coba", file: "dasar/io-coba.tsx" },
  { id: "io/kesimpulan", file: "dasar/io-kesimpulan.tsx" },
  { id: "io/ulang", file: "dasar/io-ulang.tsx" },
  { id: "hardware/kejadian", file: "dasar/hardware-kejadian.tsx" },
  { id: "hardware/coba", file: "dasar/hardware-coba.tsx" },
  { id: "hardware/kesimpulan", file: "dasar/hardware-kesimpulan.tsx" },
  { id: "hardware/ulang", file: "dasar/hardware-ulang.tsx" },
  { id: "biner/kejadian", file: "dasar/biner-kejadian.tsx" },
  { id: "biner/coba", file: "dasar/biner-coba.tsx" },
  { id: "biner/kesimpulan", file: "dasar/biner-kesimpulan.tsx" },
  { id: "biner/ulang", file: "dasar/biner-ulang.tsx" },
  { id: "byte/kejadian", file: "dasar/byte-kejadian.tsx" },
  { id: "byte/coba", file: "dasar/byte-coba.tsx" },
  { id: "byte/kesimpulan", file: "dasar/byte-kesimpulan.tsx" },
  { id: "byte/ulang", file: "dasar/byte-ulang.tsx" },
  { id: "teks/kejadian", file: "dasar/teks-kejadian.tsx" },
  { id: "teks/coba", file: "dasar/teks-coba.tsx" },
  { id: "teks/kesimpulan", file: "dasar/teks-kesimpulan.tsx" },
  { id: "teks/ulang", file: "dasar/teks-ulang.tsx" },
];

export const MARK = /\[([a-z]{2,}|utf-8)\]/gi;
/** A script without its marks, for buttons, notes and tight captions. */
export const plainOf = (script: string) => script.replace(MARK, "$1");
