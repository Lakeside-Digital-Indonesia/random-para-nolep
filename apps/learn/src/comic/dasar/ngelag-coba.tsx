import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { type Choice, right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { delay } from "./ngelag-kejadian";

const oneWay = ["Latency cukup dihitung perginya saja.", "Latency dihitung pulang pergi: ke server, lalu kembali."] as const;
const wide = ["Bandwidth yang lebih besar membuat semuanya lebih cepat.", "Bandwidth menambah banyaknya data tiap detik. Jarak dan queue-nya tetap."] as const;
const where = ["Semua latency punya sebab yang sama.", "Cari yang berubah: jarak, banyaknya router, atau queue."] as const;
const bars = ["Garis sinyal penuh berarti latency-nya kecil.", "Garis sinyal cuma soal HP ke router. Jarak dan queue sesudahnya tidak terlihat di situ."] as const;
const every = ["Semua kegiatan perlu bandwidth besar dan latency kecil.", "Lihat apa yang ditunggu: banyak data, atau tanggapan yang cepat."] as const;

/* 1. There and back again. */

const way = (go: string, back: string, sum: string, look: number[] = [], legend = "Tekanan tombol Dini") => sheet([["Pergi ke server", go], ["Kembali ke HP", back], ["Latency", sum]], look, Array.of(legend));
const round = (): Experiment => ({
  ask: "Di game bareng, server yang menentukan kapan Moci melompat.", more: "Tekanan tombol dikirim ke server dulu. Hasilnya dikirim kembali, baru terlihat di HP.", task: "Ikuti perginya.",
  display: way("?", "?", "?"), says: "Jauh juga jalannya.",
  moves: [{ label: "Ikuti ke server", next: () => ({
    feedback: "seen", ask: "Perginya 150 milidetik. Moci di HP Dini belum bergerak.", task: "Ikuti hasilnya kembali.",
    display: way("150 milidetik", "?", "?", [0]), says: "Baru separuh jalan.",
    moves: [{ label: "Ikuti kembali", next: () => ({
      feedback: "seen", ask: "Kembalinya 150 milidetik juga. 150 + 150 = 300, persis keterlambatan Moci.", more: "[Latency] adalah lamanya pulang pergi ini.",
      display: way("150 milidetik", "150 milidetik", "300 milidetik", [2]), says: "Pantas terlambat.", moves: [{ label: "Hitung yang lain", next: () => quiz(sums, "Latency adalah pergi ditambah kembali. Kalau yang dicari salah satunya, kurangkan.", sumRight) }],
    }) }],
  }) }],
});
const sums: Round[] = [
  { ask: "Pergi 40 milidetik, kembali 60 milidetik.", task: "Berapa latency-nya?", says: "Pulangnya lebih lama.", before: way("40 milidetik", "60 milidetik", "?"), after: way("40 milidetik", "60 milidetik", "100 milidetik", [2]), found: "40 + 60 = 100 milidetik.",
    choices: [wrong("40 milidetik", "Itu baru perginya. Hasilnya masih harus kembali.", oneWay), wrong("60 milidetik", "Itu baru kembalinya.", oneWay), right("100 milidetik")] },
  { ask: "Latency-nya 80 milidetik, dan perginya 30 milidetik.", task: "Berapa lama kembalinya?", says: "Dihitung mundur.", before: way("30 milidetik", "?", "80 milidetik"), after: way("30 milidetik", "50 milidetik", "80 milidetik", [1]), found: "80 − 30 = 50 milidetik.",
    choices: [right("50 milidetik"), wrong("30 milidetik", "Pulang dan pergi boleh berbeda. Jumlahnya harus 80.", oneWay), wrong("110 milidetik", "80 sudah termasuk perginya, jadi dikurangi.", oneWay)] },
  { ask: "Latency Raka 50 milidetik. Ia menekan tombol lompat.", task: "Kapan Raka melihat Moci melompat?", says: "Raka lebih cepat.", before: way("25 milidetik", "25 milidetik", "50 milidetik", [], "Tekanan tombol Raka"), after: delay(50, ["Tekanan tombol Raka"]), found: "50 milidetik sesudah menekan.",
    choices: [wrong("Langsung", "Hasilnya harus kembali dari server dulu.", oneWay), right("Sesudah 50 milidetik"), wrong("Sesudah 25 milidetik", "Itu baru sampai di server.", oneWay)] },
];
const sumRight = (now: Round): Experiment => ({ ask: now.found, more: "Hitungan ini belum memasukkan waktu server bekerja. Biasanya kecil kalau server-nya tidak sibuk.", display: now.after, says: "Pulang pergi, ya.", complete: true });

/* 2. Where the milliseconds go. */

type Cost = [far: number, routers: number, waiting: number];
const costs = ([far, routers, waiting]: Cost, look: number[] = [], legend = "Dalam milidetik") => sheet([["Jarak", String(far)], ["Banyaknya router", String(routers)], ["Queue di router", String(waiting)], ["Latency", String(far + routers + waiting)]], look, Array.of(legend));
const causes = (): Experiment => ({
  ask: "300 milidetik tadi datang dari tiga hal: jarak, banyaknya router, dan [queue].", more: "Queue itu paket yang menunggu giliran diteruskan router.", task: "Pindah ke server yang lebih dekat.",
  display: costs([100, 20, 180]), says: "Kita kurangi satu-satu.",
  moves: [{ label: "Pilih server dekat", next: () => ({
    feedback: "seen", ask: "Jaraknya turun dari 100 jadi 20. Latency-nya sekarang 220.", more: "Server yang lebih dekat memendekkan jalannya. Queue-nya belum berubah.", task: "Tunggu sampai jaringannya sepi.",
    display: costs([20, 20, 180], [0]), says: "Lumayan.",
    moves: [{ label: "Tunggu sampai sepi", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Queue-nya habis. Latency-nya tinggal 40 milidetik.", more: "Sisanya jarak dan router, yang selalu ada.",
      display: costs([20, 20, 0], [2]), says: "Sekarang terasa enak!", moves: [{ label: "Tebak sebabnya", next: () => quiz(sources, "Cari apa yang berubah dari ceritanya. Waktu ramai soal queue, server jauh soal jarak, jalan memutar soal router.", sourceRight) }],
    }) }],
  }) }],
});
const names = ["Jarak", "Banyaknya router", "Queue"];
function source(at: 0 | 1 | 2, ask: string, was: Cost, now: Cost, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], sum = (cost: Cost) => cost.reduce((all, one) => all + one, 0);
  return { ask, task: "Apa yang membuat latency-nya naik?", says, found, before: delay(sum(now), [`Tadinya ${sum(was)} milidetik`]), after: costs(now, Array.of(at)), choices: names.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const sources = [
  source(2, "Malam hari, satu kompleks menonton video bersamaan. Server-nya tetap yang tadi.", [20, 20, 0], [20, 20, 160], "Semua orang di rumah.", "Queue-nya naik jadi 160 milidetik.", [wrong(names.at(0)!, "Server-nya tetap di tempat yang sama.", where), wrong(names.at(1)!, "Jalannya sama. Yang bertambah paket yang menunggu.", where)]),
  source(0, "Siang yang sepi. Dini mencoba server di benua lain.", [20, 20, 0], [220, 40, 0], "Jauh banget.", "Jaraknya naik jadi 220 milidetik.", [wrong(names.at(1)!, "Router-nya memang bertambah, tapi cuma 20 dari 220 milidetik kenaikannya.", where), wrong(names.at(2)!, "Jaringannya sepi, jadi tidak ada yang menunggu.", where)]),
  source(1, "Jaringannya sepi, dan server-nya sama dekatnya. Satu kabel putus, jadi paketnya memutar lewat 40 router.", [20, 20, 0], [30, 160, 0], "Memutar ke mana-mana.", "Melewati banyak router sekarang memakan 160 milidetik.", [wrong(names.at(0)!, "Jaraknya cuma naik sedikit. Yang banyak bertambah router-nya.", where), wrong(names.at(2)!, "Jaringannya sepi, jadi tidak ada yang menunggu.", where)]),
];
const sourceRight = (now: Round): Experiment => ({ ask: now.found, more: "Garis sinyal di HP tidak menunjukkan ketiganya. Itu sebabnya sinyal penuh pun bisa terlambat.", display: now.after, says: "Bukan salah sinyalku.", complete: true });

/* 3. Wide is not the same as near. */

const both = (download: string, press: string, look: number[] = []) => sheet([["Mengunduh game", download], ["Menekan tombol", press]], look, ["Lamanya di HP Dini"]);
const wider = (): Experiment => ({
  ask: "Dini mau menaikkan [bandwidth] sepuluh kali.", more: "Sekarang mengunduh game perlu 80 detik, dan latency-nya 40 milidetik.", task: "Besarkan bandwidth-nya.",
  display: both("80 detik", "40 milidetik"), says: "Biar semuanya cepat.",
  moves: [{ label: "Besarkan bandwidth", next: () => ({
    feedback: "seen", ask: "Unduhannya jadi 8 detik. Tombolnya tetap 40 milidetik.", more: "Tekanan tombol cuma beberapa byte. Jalur yang lebih lebar tidak memendekkan jaraknya.",
    display: both("8 detik", "40 milidetik", [0]), says: "Lebar bukan berarti dekat.", moves: [{ label: "Pilih yang dibutuhkan", next: () => quiz(needs, "Datanya banyak? Berarti bandwidth. Harus cepat ditanggapi? Berarti latency. Datanya sedikit dan boleh menunggu? Sudah cukup.", needRight) }],
  }) }],
});
const wants = ["Bandwidth lebih besar", "Latency lebih kecil", "Yang sekarang cukup"];
function need(at: 0 | 1 | 2, ask: string, rows: [string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (look: number[] = []) => sheet([["Banyaknya data", rows[0]], ["Harus langsung", rows[1]]], look, ["Kegiatan ini"]);
  return { ask, task: "Apa yang paling menolong?", says, found, before: table(), after: table(at === 2 ? [0, 1] : Array.of(at)), choices: wants.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const needs = [
  need(1, "Kakak bermain musik bareng temannya lewat internet. Suaranya jelas, tapi selalu terlambat.", ["sedikit", "ya"], "Kompak, dong.", "Yang ditunggu tanggapannya, jadi latency.", [wrong(wants.at(0)!, "Suaranya sudah jelas. Jalur yang lebih lebar tidak memendekkan jaraknya.", wide), wrong(wants.at(2)!, "Musik yang terlambat susah dimainkan bareng.", every)]),
  need(0, "Raka mengunduh film besar untuk ditonton besok, dan harus selesai malam ini.", ["banyak sekali", "tidak"], "Filmnya panjang.", "Datanya banyak, jadi bandwidth.", [wrong(wants.at(1)!, "Terlambat 40 milidetik tidak terasa di unduhan berjam-jam.", every), wrong(wants.at(2)!, "Dengan jalur sekarang belum selesai malam ini.", every)]),
  need(2, "Dini mengirim pesan HALO ke Raka.", ["beberapa byte", "tidak"], "Cuma empat huruf.", "Datanya sedikit dan boleh menunggu sebentar.", [wrong(wants.at(0)!, "HALO cuma beberapa byte. Jalur sekecil apa pun cukup.", wide), wrong(wants.at(1)!, "Terlambat sepersekian detik tidak mengganggu pesan.", every)]),
];
const needRight = (now: Round): Experiment => ({ ask: now.found, more: "Panggilan suara bahkan membiarkan paket yang hilang. Menunggu kiriman ulangnya lebih mengganggu.", display: now.after, says: "Beda kebutuhan.", complete: true });

/* 4. A new case, with numbers from two times of the day. */

const lesson = (): Experiment => ({
  ask: "Kasus baru. Tante mengajar menari lewat panggilan video. Muridnya mengeluh ada yang tidak beres.", more: "Garis sinyal Tante penuh.", task: "Ukur di dua waktu yang berbeda.",
  display: sheet([["Latency siang", "?"], ["Latency malam", "?"], ["Jalur terpakai", "?"]], [], ["Panggilan Tante"]), says: "Diukur dulu, Tante.",
  moves: [{ label: "Lihat ukurannya", next: () => quiz(claims, "Naik cuma waktu ramai berarti queue. Selalu besar berarti jauh. Kecil terus tapi jalurnya penuh berarti bandwidth.", claimRight) }],
});
const kinds = ["Server-nya jauh", "Queue waktu ramai", "Bandwidth-nya kurang"];
type Seen = [noon: number, night: number, used: string];
const measured = ([noon, night, used]: Seen, look: number[] = []) => sheet([["Latency siang", `${noon} milidetik`], ["Latency malam", `${night} milidetik`], ["Jalur terpakai", used]], look, ["Panggilan Tante"]);
function claim(at: 0 | 1 | 2, now: Seen, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Apa sebabnya?", says, found, before: measured(now), after: measured(now, at === 2 ? [2] : [0, 1]), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const claims = [
  claim(1, [40, 260, "separuh"], "Siang lancar. Malam gerakannya terlambat.", "Malamnya saja?", "Latency-nya naik cuma waktu ramai, jadi queue.", [wrong(kinds.at(0)!, "Kalau server-nya jauh, siang pun latency-nya besar.", where), wrong(kinds.at(2)!, "Jalurnya baru terpakai separuh.", wide)]),
  claim(2, [40, 45, "penuh"], "Gambarnya buram dan sering berhenti, siang maupun malam.", "Tapi tidak terlambat.", "Latency-nya kecil, tapi jalurnya penuh. Berarti bandwidth.", [wrong(kinds.at(0)!, "Latency-nya cuma 40 milidetik, jadi server-nya dekat.", where), wrong(kinds.at(1)!, "Malam hampir sama dengan siang, jadi bukan karena ramai.", where)]),
  claim(0, [250, 255, "separuh"], "Gerakannya selalu terlambat, siang maupun malam.", "Selalu terlambat.", "Latency-nya besar terus, jadi jaraknya yang jauh.", [wrong(kinds.at(1)!, "Siang yang sepi pun sudah 250 milidetik.", where), wrong(kinds.at(2)!, "Jalurnya baru terpakai separuh. Melebarkannya tidak mendekatkan server.", wide)]),
];
const claimRight = (now: Round): Experiment => ({ ask: now.found, more: "Mengukur di dua waktu memisahkan jarak dari queue.", task: "Sekarang pilih tindakannya.", display: now.after, says: "Ketahuan!",
  moves: [{ label: "Bantu Tante", next: () => quiz(acts, "Cocokkan dengan sebabnya. Jauh: server dekat. Ramai: waktu sepi. Penuh: bandwidth atau gambar yang lebih kecil.", actRight) }] });
const does = ["Pilih server dekat", "Pindah ke jam sepi", "Besarkan bandwidth"];
function act(at: 0 | 1 | 2, now: Seen, then: Seen, ask: string, says: string, found: string, no: Choice[]): Round {
  const others = [...no];
  return { ask, task: "Tindakan mana yang menolong?", says, found, before: measured(now), after: measured(then, at === 2 ? [2] : [0, 1]), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const acts = [
  act(0, [250, 255, "separuh"], [30, 35, "separuh"], "Server panggilannya ada di benua lain. Ada server lain di kota Tante.", "Pindah, yuk.", "Jaraknya jadi dekat. Latency-nya tinggal 30 milidetik.", [wrong(does.at(1)!, "Siang yang sepi pun 250 milidetik.", where), wrong(does.at(2)!, "Jalurnya masih separuh kosong.", wide)]),
  act(2, [40, 45, "penuh"], [40, 45, "separuh"], "Jalur Tante penuh terus, dan gambarnya buram.", "Penuh sesak.", "Jalurnya longgar lagi, dan gambarnya jelas.", [wrong(does.at(0)!, "Server-nya sudah dekat, cuma 40 milidetik.", where), wrong(does.at(1)!, "Siang dan malam sama-sama penuh.", where)]),
  act(1, [40, 260, "separuh"], [40, 40, "separuh"], "Siang 40 milidetik, malam 260. Muridnya bisa siang atau malam.", "Siang saja?", "Dipindah ke siang, jadi queue-nya tidak ada.", [wrong(does.at(0)!, "Server-nya sudah dekat. Siang cuma 40 milidetik.", where), wrong(does.at(2)!, "Jalur Tante masih separuh kosong. Yang ramai di luar rumahnya.", wide)]),
];
const actRight = (now: Round): Experiment => ({ ask: now.found, more: "Kata internet lambat bisa berarti dua hal: sedikit yang lewat, atau lama sampainya.", display: now.after, says: "Menarinya kompak!", complete: true });

export const NgelagCoba = trials("coba", 1, round, causes, wider, lesson);
