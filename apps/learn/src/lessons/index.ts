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
];
