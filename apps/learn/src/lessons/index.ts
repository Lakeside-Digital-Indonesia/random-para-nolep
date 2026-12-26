import { NurutKejadian } from "../comic/dasar/nurut-kejadian";
import { NurutCoba } from "../comic/dasar/nurut-coba";
import { NurutKesimpulan } from "../comic/dasar/nurut-kesimpulan";
import { DataDigitalKejadian } from "../comic/dasar/data-digital-kejadian";
import { DataDigitalCoba } from "../comic/dasar/data-digital-coba";
import { DataDigitalKesimpulan } from "../comic/dasar/data-digital-kesimpulan";
import { ProsesorKejadian } from "../comic/dasar/prosesor-kejadian";
import { ProsesorCoba } from "../comic/dasar/prosesor-coba";
import { ProsesorKesimpulan } from "../comic/dasar/prosesor-kesimpulan";
import { SimpanKejadian } from "../comic/dasar/simpan-kejadian";
import { SimpanCoba } from "../comic/dasar/simpan-coba";
import { SimpanKesimpulan } from "../comic/dasar/simpan-kesimpulan";
import { MemoriKejadian } from "../comic/dasar/memori-kejadian";
import { trials } from "./dasar";
import { memoryPractice } from "../comic/dasar/memori-coba";
import { MemoriKesimpulan } from "../comic/dasar/memori-kesimpulan";
import { MisiHpKejadian } from "../comic/dasar/misi-hp-kejadian";
import { MisiHpCoba } from "../comic/dasar/misi-hp-coba";
import { MisiHpKesimpulan } from "../comic/dasar/misi-hp-kesimpulan";
import { IoKejadian } from "../comic/dasar/io-kejadian";
import { IoCoba } from "../comic/dasar/io-coba";
import { IoKesimpulan } from "../comic/dasar/io-kesimpulan";
import { HardwareKejadian } from "../comic/dasar/hardware-kejadian";
import { HardwareCoba } from "../comic/dasar/hardware-coba";
import { HardwareKesimpulan } from "../comic/dasar/hardware-kesimpulan";
import { BinerKejadian } from "../comic/dasar/biner-kejadian";
import { BinerCoba } from "../comic/dasar/biner-coba";
import { BinerKesimpulan } from "../comic/dasar/biner-kesimpulan";
import { ByteKejadian } from "../comic/dasar/byte-kejadian";
import { ByteCoba } from "../comic/dasar/byte-coba";
import { ByteKesimpulan } from "../comic/dasar/byte-kesimpulan";
import { TeksKejadian } from "../comic/dasar/teks-kejadian";
import { TeksCoba } from "../comic/dasar/teks-coba";
import { TeksKesimpulan } from "../comic/dasar/teks-kesimpulan";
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
import type { SceneProps } from "./Scene";
import { type Card, ReadTheory } from "./Teori";
import { aiCards } from "./teori-ai";
import { addressCards } from "./teori-alamat";
import { spaceCards } from "./teori-jarak";
import { screenCards } from "./teori-layar";
import { structureCards } from "./teori-struktur";

const MemoriCoba = trials(...memoryPractice);

export type Lesson = {
  id: string; code: string; name: string; about: string; scenes: ComponentType<SceneProps>[];
  /** What each scene is for, shown next to the progress. */
  stages?: string[];
  theory?: Card[];
  /** The question this one leaves open, told at the end. */
  tease?: string;
  /** Finishes "Kamu bisa ...", for a lesson without a briefing. */
  can?: string;
  /** Two or three characters for the map. */
  mark: string;
  /** What has to be mastered before this one opens. The rules are in docs/skill-tree.md. */
  needs: string[];
};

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
    can: "menjelaskan kenapa tombol yang sama bisa menghasilkan dua tindakan berbeda.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [NurutKejadian, NurutCoba, NurutKesimpulan] },
  { id: "data-digital", code: "NOL-02", mark: "01", needs: ["nurut"], name: "Pesan dua lampu", about: "Atur dua lampu untuk menggerakkan Moci.",
    can: "mengirim empat pesan berbeda dengan dua bit.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [DataDigitalKejadian, DataDigitalCoba, DataDigitalKesimpulan] },
  { id: "prosesor", code: "NOL-03", mark: "+", needs: ["nurut"], name: "Siapa yang menghitung?", about: "Ikuti perjalanan poin dari catatan sampai ke layar.",
    can: "menjelaskan tugas CPU saat menjalankan instruksi.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [ProsesorKejadian, ProsesorCoba, ProsesorKesimpulan] },
  { id: "simpan", code: "NOL-04", mark: "▣", needs: ["data-digital"], name: "Foto setelah HP mati", about: "Tempel bintang di foto Moci. Apakah besok masih ada?",
    can: "menjelaskan kenapa foto tersimpan tetap ada tanpa listrik.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [SimpanKejadian, SimpanCoba, SimpanKesimpulan] },
  { id: "memori", code: "NOL-05", mark: "▤", needs: ["prosesor", "simpan"], name: "Meja kerja di dalam HP", about: "Beri kamera ruang tanpa menghapus foto.",
    can: "membedakan RAM dan penyimpanan saat aplikasi dibuka.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [MemoriKejadian, MemoriCoba, MemoriKesimpulan] },
  { id: "misi-hp", code: "NOL-06", mark: "★", needs: ["memori", "simpan"], name: "Misi · HP Dini penuh", about: "Selidiki dua gejala yang kelihatannya sama.",
    can: "memilih tindakan sesuai jenis ruang yang habis.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [MisiHpKejadian, MisiHpCoba, MisiHpKesimpulan] },
  { id: "io", code: "KOM-01", mark: "↔", needs: ["nurut"], name: "Tuts yang tidak bunyi", about: "Ikuti sentuhan Dini dari layar sampai speaker.",
    can: "mencari bagian yang putus saat sentuhan tidak menjadi bunyi.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [IoKejadian, IoCoba, IoKesimpulan] },
  { id: "hardware", code: "KOM-02", mark: "IC", needs: ["io"], name: "Yang bisa dipegang", about: "Lihat potongan HP, lalu cari bagian yang rusak tanpa membongkarnya.",
    can: "membedakan kerusakan hardware dari masalah aplikasi lewat gejalanya.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [HardwareKejadian, HardwareCoba, HardwareKesimpulan] },
  { id: "biner", code: "KOM-03", mark: "10", needs: ["data-digital"], name: "Lima kue, empat lampu", about: "Tulis jumlah kue hanya dengan 0 dan 1.",
    can: "membaca dan menulis bilangan dengan 0 dan 1.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [BinerKejadian, BinerCoba, BinerKesimpulan] },
  { id: "byte", code: "KOM-04", mark: "8", needs: ["biner"], name: "Delapan bit sekaligus", about: "Cari tahu kenapa 255 ditambah 1 bisa jadi 0.",
    can: "menjelaskan apa itu satu byte dan bilangan terbesar yang muat di dalamnya.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [ByteKejadian, ByteCoba, ByteKesimpulan] },
  { id: "teks", code: "KOM-05", mark: "Aa", needs: ["byte"], name: "Café jadi aneh", about: "Cari tahu kenapa huruf é bisa berubah jadi dua huruf lain.",
    can: "menjelaskan kenapa tulisan bisa jadi aneh padahal datanya utuh.", stages: ["Kejadian", "Coba sendiri", "Kesimpulan"], scenes: [TeksKejadian, TeksCoba, TeksKesimpulan] },
];
