import type { ComponentType } from "react";
import { AiRecall, AskAgain, CheckTheClaims, InTheSun, OnYourOwn } from "./ai";
import { AddressRecall, AddressTogether, BeTheBrowser, SayThePhoto, TypeTheAddress, WhichAddress } from "./alamat";
import { CloseIt, FindTitle, FirstRecall, FirstTogether, MakeItYours, MissingCat } from "./isi";
import { firstCards } from "./teori-isi";
import { InsideOrOutside, PullApart, SpaceRecall, SpaceTogether } from "./jarak";
import { CatQueue } from "./kucing";
import { FindTheWide, HowWide, LetThemWrap, ScreenRecall, ScreenTogether, TypeTheWidth } from "./layar";
import { DotsOrNumbers, EnterTrap, NameTheParts, Remember, Together, TypeTheTags } from "./struktur";
import { Workshop } from "./bengkel";
import { OnlineRecall, RequestTogether, TraceAlone, TraceIt, TypeTheViewport, WhichLink } from "./online";
import { CallItServer, KeepItUp, NoAnswer, OtherTimes, WhatHappened } from "./penjawab";
import { BusyTimes, CallItQueue, ServeThemAll, WhatHelped, WhySlow } from "./ramai";
import { onlineCards } from "./teori-online";
import type { Cases } from "./kasus-ulang";
import type { SceneProps } from "./Scene";
import { type Card, ReadTheory } from "./Teori";
import { aiCards } from "./teori-ai";
import { addressCards } from "./teori-alamat";
import { spaceCards } from "./teori-jarak";
import { screenCards } from "./teori-layar";
import { structureCards } from "./teori-struktur";

export type Scenes = ComponentType<SceneProps>[];
/** What is fetched when a computer lesson is opened: its scenes, and the two cases of its review. */
export type Book = { scenes: Scenes; cases: Cases };
export type Lesson = {
  id: string; code: string; name: string; about: string;
  theory?: Card[];
  /** The question this one leaves open, told at the end. */
  tease?: string;
  /** Finishes "Kamu bisa ...", for a lesson without a briefing. */
  can?: string;
  /** Two or three characters for the map. */
  mark: string;
  /** What has to be mastered before this one opens. The rules are in docs/skill-tree.md. */
  needs: string[];
} & (
  /** What each scene is for, shown next to the progress. */
  | { scenes: Scenes; stages?: string[]; load?: undefined }
  /** One file for each lesson, so a visitor downloads the one that is opened and not all of them. */
  | { load: () => Promise<Book>; stages: string[] }
);
/** How many scenes there are, also before they are fetched. */
export const sizeOf = (lesson: Lesson) => lesson.load ? lesson.stages.length : lesson.scenes.length;

/** Guess first, read, work one case together, three quizzes, then recall. */
const full = ["Tebak dulu", "Teori", "Kisi-kisi", "Quiz", "Quiz", "Quiz", "Ingat lagi"];
const short = ["Tebak dulu", "Teori", "Kisi-kisi", "Quiz", "Quiz", "Ingat lagi"];

/** The comics: something happens, try it, name it, meet it elsewhere, sum it up. */
const story = ["Kejadian", "Coba sendiri", "Namanya", "Kejadian lain", "Kesimpulan"];

/** How it all works comes first, without any code; then project 1 of the web path. */
/** The comics about the computer itself: NOL is the route for a beginner, KOM what can be picked after it. Both trace mistakes and have short reviews. */
export const isComputer = ({ code }: Lesson) => /^(NOL|KOM)-/.test(code);
export const lessons: Lesson[] = [
  { id: "penjawab", code: "DASAR-01", mark: "?", needs: [], name: "Siapa yang menjawab?", about: "Kenapa halaman bisa dibuka, dan kenapa kadang nggak", stages: story, scenes: [NoAnswer, KeepItUp, CallItServer, OtherTimes, WhatHappened],
    can: "menjelaskan kenapa sebuah halaman tetap bisa dibuka waktu pembuatnya tidur.",
    tease: "Kalau seribu orang mengirim request bareng, server-nya kuat nggak, ya?" },
  { id: "ramai", code: "DASAR-02", mark: "2", needs: ["penjawab"], name: "Seribu orang bareng", about: "Kenapa web lemot waktu semua orang membukanya", stages: story, scenes: [WhySlow, ServeThemAll, CallItQueue, BusyTimes, WhatHelped],
    can: "menjelaskan kenapa web lemot waktu banyak orang membukanya bareng.",
    tease: "Request-mu sampai ke server lewat mana, sih?" },
  { id: "isi", code: "WEB-01", mark: "h1", needs: ["penjawab"], name: "Rebut halamannya", about: "Isi halaman dan penandanya", theory: firstCards, stages: full, scenes: [FindTitle, ReadTheory, FirstTogether, MakeItYours, CloseIt, MissingCat, FirstRecall] },
  { id: "struktur", code: "WEB-02", mark: "ul", needs: ["isi"], name: "Pecah yang numpuk", about: "Judul, daftar, dan bagian", theory: structureCards, stages: full, scenes: [EnterTrap, ReadTheory, Together, NameTheParts, DotsOrNumbers, TypeTheTags, Remember] },
  { id: "alamat", code: "WEB-03", mark: "src", needs: ["isi"], name: "Foto yang hilang", about: "Alamat file dan link", theory: addressCards, stages: full, scenes: [WhichAddress, ReadTheory, AddressTogether, BeTheBrowser, SayThePhoto, TypeTheAddress, AddressRecall] },
  { id: "jarak", code: "WEB-04", mark: "px", needs: ["isi"], name: "Tarik sampai lega", about: "Jarak di dalam dan di luar", theory: spaceCards, stages: short, scenes: [InsideOrOutside, ReadTheory, SpaceTogether, PullApart, CatQueue, SpaceRecall] },
  { id: "layar", code: "WEB-05", mark: "100%", needs: ["jarak"], name: "Muat di HP teman", about: "Layar yang beda-beda", theory: screenCards, stages: full, scenes: [FindTheWide, ReadTheory, ScreenTogether, HowWide, LetThemWrap, TypeTheWidth, ScreenRecall] },
  { id: "periksa-ai", code: "WEB-06", mark: "AI", needs: ["struktur", "layar"], name: "AI-nya yakin banget", about: "Terima atau tolak hasil AI", theory: aiCards, stages: short, scenes: [InTheSun, ReadTheory, CheckTheClaims, AskAgain, OnYourOwn, AiRecall] },
  { id: "online", code: "WEB-07", mark: "404", needs: ["alamat"], name: "Link-nya kosong", about: "Server dan alamat web", theory: onlineCards, stages: full, scenes: [WhichLink, ReadTheory, RequestTogether, TraceIt, TypeTheViewport, TraceAlone, OnlineRecall] },
  { id: "bengkel", code: "WEB-08", mark: "!", needs: ["layar", "struktur", "alamat"], name: "Hari ujian", about: "Tiga kerusakan acak", scenes: [Workshop] },
  { id: "nurut", code: "NOL-01", mark: "→", needs: [], name: "HP juga komputer?", about: "Kenapa tombol + bisa mengeraskan lagu dan memotret Moci?",
    can: "menjelaskan kenapa tombol yang sama bisa menghasilkan dua tindakan berbeda.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/nurut") },
  { id: "data-digital", code: "NOL-02", mark: "01", needs: ["nurut"], name: "Pesan dua lampu", about: "Atur dua lampu untuk menggerakkan Moci.",
    can: "mengirim empat pesan berbeda dengan dua bit.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/data-digital") },
  { id: "prosesor", code: "NOL-03", mark: "+", needs: ["nurut"], name: "Siapa yang menghitung?", about: "Ikuti perjalanan poin dari catatan sampai ke layar.",
    can: "menjelaskan tugas CPU saat menjalankan instruksi.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/prosesor") },
  { id: "simpan", code: "NOL-04", mark: "▣", needs: ["data-digital"], name: "Foto setelah HP mati", about: "Tempel bintang di foto Moci. Apakah besok masih ada?",
    can: "menjelaskan kenapa foto tersimpan tetap ada tanpa listrik.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/simpan") },
  { id: "memori", code: "NOL-05", mark: "▤", needs: ["prosesor", "simpan"], name: "Meja kerja di dalam HP", about: "Beri kamera ruang tanpa menghapus foto.",
    can: "membedakan RAM dan penyimpanan saat aplikasi dibuka.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/memori") },
  { id: "misi-hp", code: "NOL-06", mark: "★", needs: ["memori", "simpan"], name: "Misi · HP Dini penuh", about: "Selidiki dua gejala yang kelihatannya sama.",
    can: "memilih tindakan sesuai jenis ruang yang habis.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/misi-hp") },
  { id: "io", code: "KOM-01", mark: "↔", needs: ["nurut"], name: "Tuts yang tidak bunyi", about: "Ikuti sentuhan Dini dari layar sampai speaker.",
    can: "mencari bagian yang putus saat sentuhan tidak menjadi bunyi.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/io") },
  { id: "hardware", code: "KOM-02", mark: "IC", needs: ["io"], name: "Yang bisa dipegang", about: "Lihat potongan HP, lalu cari bagian yang rusak tanpa membongkarnya.",
    can: "membedakan kerusakan hardware dari masalah aplikasi lewat gejalanya.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/hardware") },
  { id: "biner", code: "KOM-03", mark: "10", needs: ["data-digital"], name: "Lima kue, empat lampu", about: "Tulis jumlah kue hanya dengan 0 dan 1.",
    can: "membaca dan menulis bilangan dengan 0 dan 1.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/biner") },
  { id: "byte", code: "KOM-04", mark: "8", needs: ["biner"], name: "Delapan bit sekaligus", about: "Cari tahu kenapa 255 ditambah 1 bisa jadi 0.",
    can: "menjelaskan apa itu satu byte dan bilangan terbesar yang muat di dalamnya.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/byte") },
  { id: "teks", code: "KOM-05", mark: "Aa", needs: ["byte"], name: "Café jadi aneh", about: "Cari tahu kenapa huruf é bisa berubah jadi dua huruf lain.",
    can: "menjelaskan kenapa tulisan bisa jadi aneh padahal datanya utuh.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/teks") },
  { id: "simpan-foto", code: "KOM-06", mark: "▦", needs: ["byte", "simpan"], name: "Moci kotak-kotak", about: "Ubah satu bilangan, lalu lihat bagian mana dari Moci yang berubah.",
    can: "menjelaskan bagaimana gambar disimpan sebagai bilangan dan menghitung ukuran mentahnya.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/simpan-foto") },
  { id: "grafis", code: "KOM-07", mark: "GPU", needs: ["simpan-foto", "prosesor"], name: "Terangkan latarnya", about: "Tiga puluh dua piksel, dan CPU mengerjakannya satu per satu.",
    can: "menjelaskan kapan banyak piksel bisa dikerjakan bersamaan.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/grafis") },
  { id: "audio", code: "KOM-08", mark: "♪", needs: ["byte"], name: "Meong jadi bilangan", about: "Lihat bagaimana suara Moci dicatat, tanpa bunyi sama sekali.",
    can: "menjelaskan bagaimana HP mencatat suara sebagai deretan bilangan.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/audio") },
  { id: "ukuran", code: "KOM-09", mark: "KB", needs: ["audio"], name: "Sama lama, beda ukuran", about: "Hitung ukuran rekaman sampai ke byte terakhir.",
    can: "menghitung ukuran mentah rekaman dan memilih yang muat.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/ukuran") },
  { id: "lokasi", code: "KOM-10", mark: "@", needs: ["memori"], name: "Koin salah kotak", about: "Koin bertambah, tapi yang naik malah nyawa Moci.",
    can: "membaca dan menulis data di RAM lewat alamatnya.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/lokasi") },
  { id: "cache", code: "KOM-11", mark: "↻", needs: ["lokasi"], name: "Bolak-balik ke RAM", about: "Koinnya tetap 4, tapi HP mengambilnya berulang kali.",
    can: "menjelaskan kapan salinan di dekat CPU menghemat langkah.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/cache") },
  { id: "aplikasi", code: "KOM-12", mark: "App", needs: ["nurut"], name: "Ikonnya hilang", about: "Raka menghapus ikon Piano. Apakah aplikasinya ikut terhapus?",
    can: "membedakan ikon, file aplikasi dan aplikasi yang sedang terbuka.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/aplikasi") },
  { id: "proses", code: "KOM-13", mark: "▶", needs: ["aplikasi", "memori"], name: "Lagu yang tidak mau diam", about: "Tampilan Lagu sudah ditutup. Kenapa lagunya masih bunyi?",
    can: "membedakan menutup tampilan, menghentikan proses dan mencopot aplikasi.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/proses") },
  { id: "ganda", code: "KOM-14", mark: "×2", needs: ["proses"], name: "Main sambil dengar lagu", about: "Bagikan giliran supaya Game dan Lagu sama-sama jalan.",
    can: "membedakan bergantian di satu inti dan berjalan bersamaan di dua inti.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/ganda") },
  { id: "kode", code: "KOM-15", mark: "{}", needs: ["prosesor"], name: "Ikan untuk Moci", about: "Susun instruksi supaya Moci sampai ke ikannya.",
    can: "menyusun program pendek dan memeriksa di mana ia berhenti.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/kode") },
  { id: "pesan", code: "KOM-16", mark: "→", needs: ["byte"], name: "Moci dimakan ikan?", about: "Pesan Dini dipotong-potong, lalu sampai dengan urutan terbalik.",
    can: "menjelaskan bagaimana pesan dipotong jadi paket lalu disusun lagi.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/pesan") },
  { id: "nyasar", code: "KOM-17", mark: "IP", needs: ["pesan"], name: "Satu angka meleset", about: "Ajakan main untuk Raka malah sampai di laptop Ibu.",
    can: "menjelaskan bagaimana paket menemukan tujuannya, dan kenapa alamatnya bisa berganti.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/nyasar") },
  { id: "wifi", code: "KOM-18", mark: "Wi", needs: ["pesan"], name: "Sinyal penuh, pesan diam", about: "Garis sinyal Wi-Fi penuh, tapi pesan Dini tidak terkirim.",
    can: "mencari bagian mana yang putus walau garis sinyalnya penuh.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/wifi") },
  { id: "router", code: "KOM-19", mark: "↗", needs: ["nyasar", "wifi"], name: "Kabel putus, tetap sampai", about: "Satu kabel putus, tapi paket Dini menemukan jalan lain.",
    can: "menjelaskan bagaimana paket melewati banyak router, dan kenapa jalannya bisa berganti.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/router") },
  { id: "internet", code: "KOM-20", mark: "⇄", needs: ["router"], name: "Internet itu di mana?", about: "Ikuti pesan Dini ke pulau lain, lalu cari komputer raksasanya.",
    can: "menjelaskan apa itu internet, dan apa bedanya dengan web.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/internet") },
  { id: "bandwidth", code: "KOM-21", mark: "Mb", needs: ["pesan", "ukuran"], name: "Sepuluh dan sepuluh", about: "Video 10 MB, internet 10 Mb per detik. Kenapa bukan satu detik?",
    can: "menghitung waktu paling cepat untuk mengunduh, dan mencari bagian yang menahannya.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/bandwidth") },
  { id: "ngelag", code: "KOM-22", mark: "ms", needs: ["bandwidth", "ramai", "router"], name: "Moci telat melompat", about: "Unduhan cepat, sinyal penuh, tapi tombolnya terasa terlambat.",
    can: "menjelaskan kenapa game bisa terlambat walau unduhannya cepat.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/ngelag") },
  { id: "folder-hp", code: "KOM-23", mark: "/", needs: ["aplikasi", "simpan"], name: "Foto Moci pindah", about: "Foto Moci tidak ada di folder biasanya. Apakah terhapus?",
    can: "membaca letak file dan membedakan memindah dari menyalin.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/folder-hp") },
  { id: "instal", code: "KOM-24", mark: "↓", needs: ["aplikasi"], name: "100%, tapi belum ada", about: "Piano sudah selesai diunduh. Kenapa ikonnya belum muncul?",
    can: "menjelaskan langkah memasang, memperbarui dan mencopot aplikasi.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/instal") },
  { id: "izin", code: "KOM-25", mark: "✓", needs: ["aplikasi"], name: "Senter minta kontak", about: "Senter cuma menyalakan lampu. Untuk apa ia meminta kontak?",
    can: "menimbang izin yang diminta aplikasi dan mencabut yang tidak cocok.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/izin") },
  { id: "boot", code: "KOM-26", mark: "⏻", needs: ["proses", "hardware"], name: "Sebelum layar utama", about: "HP Dini baru dinyalakan. Siapa yang bekerja paling dulu?",
    can: "menjelaskan tahap dari HP dinyalakan sampai layar utama muncul.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/boot") },
  { id: "bagi", code: "KOM-27", mark: "÷", needs: ["proses", "misi-hp"], name: "Moci jadi MO70", about: "Dua aplikasi menulis di RAM. Siapa yang menjaga isinya?",
    can: "menjelaskan kenapa isi satu aplikasi di RAM tidak tertimpa aplikasi lain.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/bagi") },
  { id: "http", code: "KOM-28", mark: "://", needs: ["penjawab", "pesan"], name: "404 itu dari siapa?", about: "Halamannya tidak ada, tapi ada yang membalas.",
    can: "membaca kode dari server, dan membedakan 404 dari server yang mati.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/http") },
  { id: "nama-web", code: "KOM-29", mark: "DNS", needs: ["penjawab", "nyasar"], name: "Paket tak kenal nama", about: "Dini mengetik nama situs, tapi paket cuma mau angka.",
    can: "menjelaskan bagaimana nama situs berubah jadi IP, dan kenapa perubahannya tidak langsung terlihat.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/nama-web") },
  { id: "https", code: "KOM-30", mark: "S", needs: ["http"], name: "Rahasia di kartu pos", about: "Pesan Dini lewat Wi-Fi perpustakaan. Siapa yang bisa membacanya?",
    can: "menjelaskan arti gembok di dekat alamat, dan apa yang tidak dijaminnya.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/https") },
  { id: "kirim", code: "KOM-31", mark: "↑", needs: ["http", "ukuran"], name: "Berhenti di 80%", about: "Foto Moci hampir terkirim. Berarti sudah ada di situs?",
    can: "memastikan sebuah kiriman tersimpan, tanpa membuat dua salinan.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/kirim") },
  { id: "pembuka", code: "KOM-32", mark: "◉", needs: ["http"], name: "Aplikasinya hidup, kok", about: "Internetnya mati, tapi aplikasinya terbuka. Apa sebenarnya tugasnya?",
    can: "membedakan browser, mesin pencari dan internet, dan menjelaskan apa yang dikerjakan browser.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/pembuka") },
  { id: "url", code: "KOM-33", mark: "/?", needs: ["nama-web", "pembuka", "https"], name: "Situsnya benar, halamannya lain", about: "Dini mengetik bagian depan alamatnya saja, lalu tersesat.",
    can: "membaca bagian-bagian alamat web dan mengenali siapa pemilik situsnya.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/url") },
  { id: "tulisan", code: "KOM-34", mark: "▧", needs: ["pembuka"], name: "Tombolnya pindah!", about: "Dini menekan Simpan, yang kena malah Hapus. Siapa yang memindahkannya?",
    can: "menjelaskan kenapa halaman bisa bergeser, dan kapan browser meminta ulang.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/tulisan") },
  { id: "bereaksi", code: "KOM-35", mark: "↵", needs: ["tulisan", "kode"], name: "Tombolnya diam saja", about: "Suka sudah kelihatan, tapi ditekan dua kali pun tidak mau.",
    can: "menjelaskan kenapa tombol bisa diam, dan mana yang tetap jalan tanpa internet.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/bereaksi") },
  { id: "ingat", code: "KOM-36", mark: "+1", needs: ["pembuka", "simpan"], name: "Halo, siapa?", about: "Situs menyapa Dini di HP-nya, tapi lupa di HP Ibu.",
    can: "menjelaskan di mana sebuah situs mengingatmu, dan cara membuatnya lupa.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/ingat") },
  { id: "sesi", code: "KOM-37", mark: "ID", needs: ["ingat"], name: "Disuruh masuk lagi", about: "Kemarin Dini sudah masuk. Kenapa hari ini ditanya lagi?",
    can: "menjelaskan kenapa situs memintamu masuk lagi, dan apa yang dilakukan sesudah memakai HP pinjaman.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/sesi") },
  { id: "klik", code: "KOM-38", mark: "↖", needs: ["url", "router", "bereaksi"], name: "Setengah detik", about: "Satu ketukan, enam pekerjaan. Siapa saja yang sibuk?",
    can: "menceritakan apa yang terjadi dari ketukan sampai halaman tampil, dan mencari tahap yang rusak.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/klik") },
  { id: "pilih", code: "KOM-39", mark: "IT", needs: ["klik"], name: "Empat keluhan", about: "Aplikasi jadwal makan Moci rusak. Siapa yang dipanggil?",
    can: "mengenali enam macam tugas di balik aplikasi, dan mencari tugas yang membereskan satu keluhan.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/pilih") },
  { id: "misi-game", code: "KOM-40", mark: "★", needs: ["ngelag"], name: "Misi · Game tersendat", about: "Unduhannya cepat, tapi gamenya tersendat. Cari buktinya dulu.",
    can: "mencari sebab game tersendat dari buktinya, lalu memilih tindakan yang cocok.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/misi-game") },
  { id: "misi-foto", code: "KOM-41", mark: "★", needs: ["kirim", "wifi", "misi-hp"], name: "Misi · Foto gagal terkirim", about: "Tulisan gagalnya sama, sebabnya belum tentu. Cari buktinya dulu.",
    can: "mencari sebab foto gagal terkirim dari buktinya, lalu memilih tindakan yang cocok.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/misi-foto") },
  { id: "misi-video", code: "KOM-42", mark: "★", needs: ["bandwidth", "ganda"], name: "Misi · Video macet", about: "Videonya macet di tengah. Buka buktinya sebelum bertindak.",
    can: "mencari sebab video macet dari buktinya, lalu memilih tindakan yang cocok.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], load: () => import("../comic/dasar/misi-video") },
];
