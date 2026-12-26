import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { turns } from "./ganda-kejadian";

const other = ["Semua kotak giliran milik satu aplikasi.", "Tiap kotak dipakai satu proses. Hitung kotak dengan huruf yang ditanyakan."] as const;
const together = ["Satu inti bisa mengerjakan beberapa proses sekaligus.", "Satu inti mengerjakan satu proses dalam satu waktu. Beberapa proses harus bergantian."] as const;
const padded = ["Tiap proses mendapat giliran sama banyak, walau pekerjaannya sudah selesai.", "Proses yang sudah selesai tidak perlu giliran lagi."] as const;
const halved = ["Dua inti selalu membagi satu pekerjaan jadi setengahnya.", "Di latihan ini satu proses memakai satu inti. Proses yang terpanjang menentukan kapan semuanya selesai."] as const;
const summed = ["Dua inti tetap bergantian seperti satu inti.", "Dua inti bisa mengerjakan dua proses pada giliran yang sama."] as const;
const full = ["Aplikasi yang diam pasti kekurangan RAM.", "Bandingkan sisa RAM dengan yang diperlukan. Kalau cukup, cari sebab lain."] as const;
const net = ["Aplikasi yang diam pasti menunggu internet.", "Cek apakah datanya sudah datang. Kalau sudah, cari sebab lain."] as const;
const busy = ["Aplikasi yang diam pasti karena CPU sibuk.", "Lihat apa yang dikerjakan CPU. Kalau CPU menganggur, cari sebab lain."] as const;
const feed = ["Proses yang menunggu akan selesai kalau diberi giliran.", "Giliran tidak mendatangkan datanya. Berikan kepada proses yang siap."] as const;
const waste = ["Giliran lebih baik dikosongkan saat ada proses yang menunggu.", "Selama ada proses lain yang siap, gilirannya bisa dipakai."] as const;

const one = (order: string, size: number, look: number[] = []) => turns([{ title: "Inti", order }], size, look);
const two = (a: string, b: string, size: number, look: number[] = []) => turns([{ title: "Inti 1", order: a }, { title: "Inti 2", order: b }], size, look);
/** Turn by turn, until one of them is done and the other has the rest. */
const mixed = (a: string, many: number, b: string, more: number) => Array.from({ length: Math.max(many, more) }, (_, i) => (i < many ? a : "") + (i < more ? b : "")).join("");

/* 1. The learner hands out the turns. */

const names = { G: "Game", L: "Lagu" };
function share(done: string): Experiment {
  const last = done.at(-1) as "G" | "L", before = last === "G" ? "Game" : "Lagu", at = done.length + 1;
  return {
    feedback: done.length > 1 ? "seen" : null,
    ask: at === 2 ? "Giliran 1 sudah dipakai Game. Selama itu Lagu menunggu." : `Giliran ${at-1} dipakai ${before}.`,
    more: `Jangan ada yang menunggu dua kali berturut-turut.`, task: `Giliran ${at} untuk siapa?`,
    display: turns([{ title: "CPU", order: done }], 4), says: at === 2 ? "Aku yang bagi!" : "Terus?",
    moves: (["G", "L"] as const).map(app => ({ label: names[app], next: () => app === last ? twice(done, app) : at < 4 ? share(done + app) : shared(done + app) })),
  };
}
const twice = (done: string, app: "G" | "L", whose = names[app]): Experiment => ({
  feedback: "seen", mood: "Bingung", ask: `${whose} mendapat giliran ${done.length} dan ${done.length+1}. ${app === "G" ? "Lagu" : "Game"} menunggu dua giliran berturut-turut.`, task: "Ulangi giliran terakhir.",
  display: turns([{ title: "CPU", order: done + app }], 4, [done.length, done.length+1]), says: app === "G" ? "Lagunya putus lagi." : "Game-nya diam lagi.", moves: [{ label: "Ulangi", next: () => share(done) }],
});
const shared = (order: string): Experiment => ({
  feedback: "seen", mood: "Senang", ask: "Game dan Lagu bergantian. Tidak ada yang menunggu dua kali berturut-turut.", more: "Bagian [CPU] yang mengerjakan satu proses dalam satu waktu disebut [inti]. Di sini baru ada satu inti.",
  display: one(order, 4), says: "Dua-duanya jalan!", moves: [{ label: "Baca giliran lain", next: () => quiz(counts, "Cari huruf L saja, lalu hitung kotaknya.", countRight) }],
});
function count(order: string, says: string, picks: number[]): Round {
  const all = order.length, mine = [...order].filter(app => app === "L").length;
  return { ask: `Satu inti membagi ${all} giliran untuk Game dan Lagu.`, task: "Berapa giliran yang didapat Lagu?", says, before: one(order, all), after: one(order, all, [...order].flatMap((app, i) => app === "L" ? [i+1] : [])), found: `Lagu mendapat ${mine} giliran.`,
    choices: picks.map(pick => pick === mine ? right(`${pick} giliran`) : wrong(`${pick} giliran`, pick === all ? "Itu semua giliran. Sebagian dipakai Game." : "Itu giliran untuk Game, hurufnya G.", other)) };
}
const counts = [count("GLGLG", "Yang L lagu.", [5, 2, 3]), count("LGLGL", "Kalau ini?", [2, 5, 3]), count("LGLGLGL", "Makin panjang.", [4, 7, 3])];
const countRight = (now: Round): Experiment => ({ ask: now.found, more: "Tiap kotak hanya berisi satu proses, karena satu inti mengerjakan satu proses dalam satu waktu.", display: now.after, says: "Bergantian!", complete: true });

/* 2. Taking turns makes nothing shorter. */

const jobs = (): Experiment => ({
  ask: "HP Dini mengolah Foto dan Video. Tiap pekerjaan perlu 3 giliran, dan intinya cuma satu.", task: "Mulai dengan bergantian.",
  display: one("", 6), says: "Mana yang duluan?",
  moves: [{ label: "Kerjakan bergantian", next: () => ({
    feedback: "seen", ask: "Foto selesai di giliran 5, Video di giliran 6.", more: "Di HP sungguhan satu giliran singkat sekali, jadi keduanya terasa berjalan bersamaan.", task: "Sekarang coba satu per satu.",
    display: one("FVFVFV", 6, [5, 6]), says: "Sama-sama maju.",
    moves: [{ label: "Kerjakan satu per satu", next: () => ({
      feedback: "seen", ask: "Foto selesai di giliran 3, Video tetap di giliran 6.", more: "Urutannya berbeda, tapi pekerjaan terakhir selesai di giliran yang sama.",
      display: one("FFFVVV", 6, [3, 6]), says: "Fotonya duluan.",
      moves: [{ label: "Hitung yang lain", next: () => quiz(ends, "Satu kotak hanya untuk satu proses. Jumlahkan giliran yang diperlukan keduanya.", endRight) }],
    }) }],
  }) }],
});
function end(foto: number, video: number, says: string, picks: number[]): Round {
  const all = foto + video, long = Math.max(foto, video);
  return { ask: `Intinya satu. Foto perlu ${foto} giliran, Video perlu ${video} giliran.`, task: "Kalau bergantian, di giliran berapa semuanya selesai?", says, before: one("", 7), after: one(mixed("F", foto, "V", video), 7, Array.of(all)), found: `Semuanya selesai di giliran ${all}, karena ${foto} + ${video} = ${all}.`,
    choices: picks.map(pick => pick === all ? right(`Giliran ${pick}`) : pick === long ? wrong(`Giliran ${pick}`, `Itu baru cukup untuk ${foto > video ? "Foto" : "Video"}. Satu inti tidak bisa mengerjakan keduanya sekaligus.`, together) : wrong(`Giliran ${pick}`, "Yang sudah selesai tidak perlu giliran lagi.", padded)) };
}
const ends = [end(4, 2, "Hitung dulu.", [4, 8, 6]), end(2, 3, "Kalau begini?", [5, 3, 6]), end(1, 4, "Fotonya sedikit.", [4, 5, 8])];
const endRight = (now: Round): Experiment => ({ ask: now.found, more: "Bergantian tidak mengurangi pekerjaan. Sistem operasi yang membagi gilirannya, dan pembagian itu disebut [penjadwalan].", display: now.after, says: "Tetap segitu.", complete: true });

/* 3. Two cores. */

const pair = (): Experiment => ({
  ask: "HP Raka punya CPU dengan dua inti. Foto dan Video tetap perlu 3 giliran masing-masing.", more: "Dengan satu inti tadi, semuanya selesai di giliran 6.", task: "Coba pakai dua inti.",
  display: two("", "", 6), says: "Ada dua baris!",
  moves: [{ label: "Pakai dua inti", next: () => ({
    feedback: "seen", mood: "Senang", ask: "Keduanya selesai di giliran 3. Di tiap giliran ada dua proses yang dikerjakan.", more: "Pekerjaannya tetap 6 kotak. Di latihan ini satu proses hanya memakai satu inti.",
    display: two("FFF", "VVV", 6, [3]), says: "Ini baru bersamaan.",
    moves: [{ label: "Coba pekerjaan lain", next: () => quiz(cores, "Beri tiap proses satu inti. Lihat proses mana yang selesai paling akhir.", coreRight) }],
  }) }],
});
function core(foto: number, video: number, says: string, picks: number[]): Round {
  const last = Math.max(foto, video), sum = foto + video;
  return { ask: video ? `Intinya dua. Foto perlu ${foto} giliran, Video perlu ${video} giliran.` : `Intinya dua. Sekarang hanya ada Foto, dan Foto perlu ${foto} giliran.`, task: "Paling awal, di giliran berapa semuanya selesai?", says,
    before: two("", "", 6), after: two("F".repeat(foto), "V".repeat(video), 6, Array.of(last)), found: video ? `Semuanya selesai di giliran ${last}, saat ${foto > video ? "Foto" : "Video"} selesai.` : `Foto selesai di giliran ${last}. Inti 2 tidak punya pekerjaan.`,
    choices: picks.map(pick => pick === last ? right(`Giliran ${pick}`) : pick === sum && video ? wrong(`Giliran ${pick}`, "Itu kalau satu inti bergantian. Di sini dua inti bekerja di giliran yang sama.", summed)
      : wrong(`Giliran ${pick}`, pick < last ? "Satu proses tidak bisa dibelah ke dua inti di latihan ini." : "Inti yang menganggur tidak menambah pekerjaan.", halved)) };
}
const cores = [core(4, 2, "Dibagi dua?", [3, 4, 6]), core(4, 0, "Cuma satu proses.", [4, 2, 8]), core(1, 5, "Videonya panjang.", [3, 6, 5])];
const coreRight = (now: Round): Experiment => ({ ask: now.found, more: "Tambahan inti berguna kalau ada proses lain yang siap. Proses yang terpanjang tetap perlu semua gilirannya.", display: now.after, says: "Oh, tergantung isinya.", complete: true });

/* 4. A new case: standing still for want of data, of room, or of a turn. */

const still = (): Experiment => ({
  ask: "Kasus baru. Video di HP Ibu berhenti di tengah. Ibu mengira HP-nya kurang [RAM].", more: "Aplikasi bisa diam karena beberapa sebab.", task: "Cek CPU, RAM dan data videonya.",
  display: sheet([["Video", "berhenti"], ["Sebab", "belum tahu"]], [], ["HP Ibu"]), says: "Kita cek dulu, Bu.", moves: [{ label: "Cek HP Ibu", next: () => quiz(faults, "Cocokkan satu per satu: datanya sudah datang? RAM-nya cukup? CPU sedang mengerjakan apa?", faultRight) }],
});
const causes = ["Menunggu giliran", "Menunggu data", "RAM kurang"];
function fault(at: 0 | 1 | 2, whose: string, ask: string, says: string, seen: [string, string, string], found: string, no: Round["choices"]): Round {
  const others = [...no], show = (look: number[]) => sheet([["CPU", seen[0]], ["RAM", seen[1]], ["Data video", seen[2]]], look, [`HP ${whose}`]);
  return { ask, task: "Apa sebabnya?", says, found, before: show([]), after: show([[0, 2, 1].at(at)!]), choices: causes.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const faults = [
  fault(1, "Ibu", "Video di HP Ibu berhenti di tengah.", "Ini hasilnya.", ["menganggur", "sisa 4, perlu 3", "belum datang"], "Data berikutnya belum datang, jadi Video menunggu.",
    [wrong(causes[0]!, "CPU sedang menganggur, jadi giliran selalu tersedia.", busy), wrong(causes[2]!, "Perlu 3 dan sisa 4, jadi RAM-nya cukup.", full)]),
  fault(2, "Raka", "Video di HP Raka tidak bisa dibuka.", "Kalau HP Raka?", ["menganggur", "sisa 1, perlu 3", "sudah datang"], "Video perlu 3 kotak RAM, sisanya cuma 1.",
    [wrong(causes[0]!, "CPU sedang menganggur, jadi giliran selalu tersedia.", busy), wrong(causes[1]!, "Datanya sudah datang.", net)]),
  fault(0, "Kakek", "Video di HP Kakek tersendat.", "HP Kakek juga.", ["dipakai Game terus", "sisa 4, perlu 3", "sudah datang"], "Game memakai hampir semua giliran, jadi Video menunggu giliran.",
    [wrong(causes[1]!, "Datanya sudah datang.", net), wrong(causes[2]!, "Perlu 3 dan sisa 4, jadi RAM-nya cukup.", full)]),
];
const faultRight = (now: Round): Experiment => ({ ask: now.found, more: "Sama-sama diam, sebabnya berbeda. Menutup aplikasi lain tidak mendatangkan data yang belum datang.", display: now.after, says: "Oh, itu sebabnya.",
  moves: [{ label: "Atur giliran berikutnya", next: () => quiz(nexts, "Cari proses yang siap. Yang sedang menunggu tidak bisa memakai gilirannya.", nextRight) }] });
const picks = ["Video", "Lagu", "Kosongkan dulu"];
function next(at: 0 | 1 | 2, ask: string, says: string, video: string, song: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Giliran 4 paling berguna untuk siapa?", says, found, before: sheet([["Video", video], ["Lagu", song], ["Giliran 4", "?"]], [], ["Satu inti"]), after: sheet([["Video", video], ["Lagu", song], ["Giliran 4", ["Video", "Lagu", "kosong"].at(at)!]], [2], ["Satu inti"]),
    choices: picks.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const nexts = [
  next(1, "Intinya satu. Video menunggu data, dan Lagu siap dikerjakan.", "Siapa, ya?", "menunggu data", "siap", "Giliran 4 dipakai Lagu, selagi Video menunggu datanya.",
    [wrong(picks[0]!, "Datanya belum ada, jadi tidak ada yang bisa dikerjakan.", feed), wrong(picks[2]!, "Lagu sudah siap. Gilirannya bisa dipakai.", waste)]),
  next(0, "Intinya satu. Data Video sudah datang, dan Lagu sedang dijeda.", "Sekarang?", "siap", "dijeda", "Giliran 4 dipakai Video, karena datanya sudah datang.",
    [wrong(picks[1]!, "Lagu sedang dijeda, jadi tidak ada yang perlu dikerjakan.", feed), wrong(picks[2]!, "Video sudah siap. Gilirannya bisa dipakai.", waste)]),
  next(2, "Intinya satu. Video menunggu data, dan Lagu sedang dijeda.", "Dua-duanya diam.", "menunggu data", "dijeda", "Giliran 4 kosong. Tidak ada proses yang siap.",
    [wrong(picks[0]!, "Datanya belum ada, jadi tidak ada yang bisa dikerjakan.", feed), wrong(picks[1]!, "Lagu sedang dijeda, jadi tidak ada yang perlu dikerjakan.", feed)]),
];
const nextRight = (now: Round): Experiment => ({ ask: now.found, more: "Giliran diberikan kepada proses yang siap. Yang masih menunggu dilewati dulu.", display: now.after, says: "Giliran nggak terbuang.", complete: true });

export const GandaCoba = trials("coba", 1, () => share("G"), jobs, pair, still);
