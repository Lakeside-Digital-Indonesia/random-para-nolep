import type { Display, Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { type Choice, right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { bytes, card, count, FIRST, kb, samples, SECOND, sizeOf, type Sound } from "./ukuran-kejadian";

const asBits = ["Ukuran dalam bit dan byte sama saja.", "Satu byte delapan bit, jadi jumlah bitnya dibagi 8."] as const;
const second = ["Ukuran rekaman cukup dihitung untuk satu detik.", "Kalikan dengan lamanya. Tiap detik punya sampelnya sendiri."] as const;
const sum = ["Lama, sampel dan bit dijumlahkan.", "Semuanya dikalikan, karena tiap detik berisi banyak sampel dan tiap sampel berisi beberapa bit."] as const;
const plus = ["Menaikkan satu angka hanya menambah ukurannya sedikit.", "Kalau satu angka jadi dua kali, ukurannya juga dua kali."] as const;
const free = ["Kanal tambahan tidak memakai ruang.", "Tiap kanal punya deretan sampelnya sendiri."] as const;
const twice = ["Satu angka boleh dihitung dua kali.", "Lama, sampel, bit dan kanal masing-masing dikalikan satu kali."] as const;
const loud = ["Suara yang lebih keras memakai ruang lebih banyak.", "Banyaknya sampel dan bit tidak berubah karena kerasnya suara."] as const;
const time = ["Rekaman yang lebih besar pasti lebih lama.", "Ukuran juga ditentukan sampel per detik, bit per sampel dan kanal."] as const;
const mistake = ["Kalau ukuran di HP berbeda dari hitungan, hitungannya salah.", "Hitungan itu ukuran mentah. HP biasanya menulisnya lebih ringkas."] as const;
const cut = ["Rekaman yang lebih kecil pasti ada bagian yang dibuang.", "Lamanya bisa tetap. Yang berubah cara menulis datanya."] as const;
const fits = ["Yang penting muat, syarat lainnya boleh dilewat.", "Pilih yang muat dan tetap memenuhi semua syarat."] as const;
const best = ["Pilih angka yang paling tinggi.", "Hitung dulu ukurannya. Angka tinggi belum tentu muat."] as const;

/* 1. One recording, counted to the last byte. */

const steps = (rows: [string, string][], legend: string, look = rows.length-1) => sheet(rows, [look], [legend]);
const counting = (): Experiment => ({
  ask: "Mulai dari rekaman pertama Moci. Lamanya 2 detik, dan tiap detik ada 8 sampel.", task: `Jadi ada 2 × 8 = ${samples(FIRST)} sampel.`, display: steps([["Lama × sampel", `2 × 8 = ${samples(FIRST)}`]], "Rekaman pertama"), says: "Hitung pelan-pelan.",
  moves: [{ label: "Hitung bitnya", next: () => ({
    feedback: "seen", ask: `Tiap sampel ditulis dengan 4 bit. ${samples(FIRST)} × 4 = ${samples(FIRST)*4} bit.`, task: "Tinggal diubah jadi byte.", display: steps([["Lama × sampel", `2 × 8 = ${samples(FIRST)}`], ["× bit", `${samples(FIRST)} × 4 = ${samples(FIRST)*4}`]], "Rekaman pertama"), says: "Lalu dibagi delapan?",
    moves: [{ label: "Jadikan byte", next: () => ({
      feedback: "seen", mood: "Senang", ask: `Satu byte delapan bit. ${samples(FIRST)*4} : 8 = ${sizeOf(FIRST)}.`, task: "Cocok dengan ukuran di HP Dini. Coba hitung rekaman lain.", display: steps([["Lama × sampel", `2 × 8 = ${samples(FIRST)}`], ["× bit", `${samples(FIRST)} × 4 = ${samples(FIRST)*4}`], [": 8", sizeOf(FIRST)]], "Rekaman pertama"), says: "Pas 8 byte!",
      moves: [{ label: "Hitung yang lain", next: () => quiz(counts, "Lama × sampel per detik × bit per sampel. Hasilnya bit, jadi bagi 8.", countRight) }],
    }) }],
  }) }],
});
const worked = (sound: Sound) => `${sound.long} × ${count(sound.per)} × ${sound.bits}${sound.channels > 1 ? ` × ${sound.channels}` : ""} : 8`;
const tally = (long: number, per: number, bits: number, says: string, choices: Choice[]): Round => {
  const sound = { long, per, bits, channels: 1 };
  return { ask: `Rekaman ini ${long} detik, ${per} sampel per detik, ${bits} bit per sampel.`, task: "Berapa ukurannya?", says, choices, before: card(sound, ["? byte"]), after: card(sound, [sizeOf(sound)]), found: `${worked(sound)} = ${sizeOf(sound)}.` };
};
const counts = [
  tally(4, 8, 4, "Lebih lama.", [right("16 byte"), wrong("32 byte", "32 itu banyaknya sampel. Tiap sampel cuma 4 bit.", asBits), wrong("128 byte", "128 itu masih dalam bit.", asBits)]),
  tally(3, 16, 4, "Lebih sering.", [wrong("8 byte", "Itu untuk satu detik. Rekamannya 3 detik.", second), right("24 byte"), wrong("192 byte", "192 itu masih dalam bit.", asBits)]),
  tally(2, 16, 8, "Lebih teliti.", [wrong("16 byte", "Itu untuk satu detik. Rekamannya 2 detik.", second), wrong("26 byte", "2 + 16 + 8 memang 26, tapi semuanya dikalikan.", sum), right("32 byte")]),
];
const countRight = (now: Round): Experiment => ({ ask: now.found, task: "Ini ukuran mentah, yaitu semua sampel ditulis apa adanya.", display: now.after, says: "Hitungannya pas!", complete: true });

/* 2. What makes it larger, one change at a time. */

function change(now: Partial<Sound>, ask: string, says: string, row: number, choices: Choice[]): Round {
  const sound = { ...FIRST, ...now };
  return { ask, task: `Tadinya ${sizeOf(FIRST)}. Sekarang berapa?`, says, choices, before: card(sound, ["Tadi 8 byte", "Kini ?"], Array.of(row)), after: card(sound, ["Tadi 8 byte", `Kini ${count(bytes(sound))}`], Array.of(row)), found: `${worked(sound)} = ${sizeOf(sound)}, yaitu ${bytes(sound)/bytes(FIRST)} kali semula.` };
}
const changes = [
  change({ channels: 2 }, "Rekaman pertama diganti jadi dua [kanal], kiri dan kanan. Yang lain tetap.", "Buat dua telinga.", 3, [wrong("8 byte", "Kanal kiri dan kanan disimpan sendiri-sendiri.", free), wrong("10 byte", "Bukan ditambah 2. Semua sampelnya jadi dua kali.", plus), right("16 byte")]),
  change({ long: 6 }, "Rekaman pertama diperpanjang dari 2 jadi 6 detik. Yang lain tetap.", "Mengeongnya lama.", 0, [wrong("12 byte", "Bukan ditambah 4. Lamanya jadi tiga kali.", plus), right("24 byte"), wrong("48 byte", "Lamanya tiga kali, bukan enam kali.", twice)]),
  change({ per: 32 }, "Rekaman pertama dicatat 32 sampel per detik, dulu 8. Yang lain tetap.", "Lebih sering lagi.", 1, [right("32 byte"), wrong("40 byte", "Bukan dijumlahkan. Sampelnya jadi empat kali.", plus), wrong("64 byte", "Sampelnya empat kali, bukan delapan kali.", twice)]),
];
const changeRight = (now: Round): Experiment => ({ ask: now.found, task: "Lama, sampel per detik, bit per sampel dan kanal semuanya dikalikan.", display: now.after, says: "Tepat!", moves: [{ label: "Kembali ke dua rekaman", next: () => why() }] });
const versus = (look: number[] = []): Display => sheet([["Lama", "2 dan 2 detik"], ["Sampel per detik", `${FIRST.per} dan ${SECOND.per}`], ["Bit per sampel", `${FIRST.bits} dan ${SECOND.bits}`], ["Kanal", `${FIRST.channels} dan ${SECOND.channels}`]], look, ["Rekaman pertama dan kedua"]);
function why(slip?: string): Experiment {
  const no = (label: string, miss: string, belief: readonly [string, string]) => ({ label, assessment: { thought: belief[0], truth: belief[1] }, next: () => why(miss) });
  return {
    feedback: slip ? "wrong" : "guess", ask: slip ?? `Rekaman pertama ${sizeOf(FIRST)}, rekaman kedua ${sizeOf(SECOND)}.`, task: "Apa yang membuat rekaman kedua empat kali lebih besar?", display: versus(), says: slip ? "Bukan itu." : "Cek satu-satu.",
    moves: [
      no("Moci lebih keras", "Suara keras atau pelan tetap ditulis dengan sampel dan bit yang sama banyak.", loud),
      { label: "Sampel dan kanalnya", assessment: "correct", next: () => ({
        ask: "Sampelnya dua kali dan kanalnya dua kali. 2 × 2 = 4 kali lebih besar.", task: "Lama dan bitnya sama, jadi tidak ikut membuatnya besar.", display: versus([1, 3]), says: "Ketemu sebabnya!", complete: true,
      }) },
      no("Rekamannya lebih lama", "Dua-duanya 2 detik.", time),
    ],
  };
}

/* 3. A real recording, in KB, and why the phone shows less. */

const REAL: Sound = { long: 3, per: 44100, bits: 16, channels: 2 };
const real = (): Experiment => ({
  ask: "Rekaman sungguhan jauh lebih rapat. Yang umum untuk musik 44.100 sampel per detik, 16 bit dan 2 kanal.", task: "Hitung ukuran mentahnya untuk 3 detik.", display: card(REAL, ["Rekaman sungguhan"]), says: "Empat puluh empat ribu?",
  moves: [{ label: "Hitung", next: () => ({
    feedback: "seen", ask: `${worked(REAL)} = ${sizeOf(REAL)}.`, task: `Supaya pendek ditulis ${kb(REAL)}. Di materi ini 1 KB berarti 1.000 byte.`, display: sheet([["Semua sampel", count(samples(REAL))], ["Semua bit", count(samples(REAL)*16)], ["Byte", count(bytes(REAL))], ["KB", kb(REAL)]], [3], ["3 detik saja"]), says: "Cuma tiga detik!",
    moves: [{ label: "Hitung dalam KB", next: () => quiz(larges, "Kalikan semuanya, bagi 8 jadi byte, lalu bagi 1.000 jadi KB.", largeRight) }],
  }) }],
});
const large = (sound: Sound, says: string, choices: Choice[]): Round => ({ ask: `Rekaman ini ${sound.long} detik, ${count(sound.per)} sampel per detik, ${sound.bits} bit, ${sound.channels} kanal.`, task: "Berapa ukuran mentahnya?", says, choices, before: card(sound, ["? KB"]), after: card(sound, [kb(sound)]), found: `${worked(sound)} = ${sizeOf(sound)}, atau ${kb(sound)}.` });
const larges = [
  large({ long: 10, per: 8000, bits: 8, channels: 1 }, "Kayak suara telepon.", [wrong("8 KB", "Itu untuk satu detik.", second), right("80 KB"), wrong("640 KB", "Itu masih dalam bit.", asBits)]),
  large({ long: 5, per: 8000, bits: 16, channels: 2 }, "Dua kanal sekarang.", [right("160 KB"), wrong("320 KB", "Kanalnya dihitung dua kali.", twice), wrong("1.280 KB", "Itu masih dalam bit.", asBits)]),
  large({ long: 2, per: 16000, bits: 16, channels: 1 }, "Lebih rapat.", [wrong("8 KB", "Dibagi 8 dua kali. Cukup sekali.", twice), wrong("32 KB", "Itu untuk satu detik.", second), right("64 KB")]),
];
const largeRight = (now: Round): Experiment => ({ ask: now.found, task: "Itu ukuran mentahnya. Semua sampel ditulis apa adanya.", display: now.after, says: "Tepat!", moves: [{ label: "Bandingkan dengan HP", next: () => smaller() }] });
const stored = sheet([["Hitungan mentah", kb(REAL)], ["Tertulis di HP", "lebih kecil"], ["Lama", "tetap 3 detik"]], [1], ["Rekaman 3 detik"]);
function smaller(slip?: string): Experiment {
  const no = (label: string, miss: string, belief: readonly [string, string]) => ({ label, assessment: { thought: belief[0], truth: belief[1] }, next: () => smaller(miss) });
  return {
    feedback: slip ? "wrong" : "guess", ask: slip ?? `Kembali ke rekaman 3 detik tadi. Hitungan mentahnya ${kb(REAL)}, tapi di HP tertulis lebih kecil.`, task: "Kenapa bisa lebih kecil?", display: stored, says: slip ? "Bukan itu." : "Hilang ke mana?",
    moves: [
      no("Hitungannya salah", "Hitungannya benar untuk sampel yang ditulis apa adanya.", mistake), no("Sebagian detiknya hilang", "Lamanya tetap 3 detik.", cut),
      { label: "Ditulis lebih ringkas", assessment: "correct", next: () => ({
        ask: "Menulis data dengan lebih sedikit byte disebut [kompresi].", task: "Hasilnya tergantung isi dan caranya, jadi tidak bisa dihitung dengan rumus tadi. HP juga menambah sedikit byte untuk keterangan, misalnya judul.", display: stored, says: "Jadi dua ukuran.", complete: true,
      }) },
    ],
  };
}

/* 4. A new case: a recording for little room, with a reason. */

type Offer = [name: "A" | "B" | "C", sound: Sound, miss?: string, belief?: readonly [string, string]];
type Pick = Round & { why: Choice[] };
function greeting(room: number, wish: string, says: string, offers: Offer[], why: Choice[]): Pick {
  const told = ({ per, bits, channels, long }: Sound) => `${count(per)}, ${bits} bit, ${channels} kanal${long < 10 ? `, ${long} dtk` : ""}`, fine = offers.findIndex(([, , miss]) => !miss);
  return {
    ask: `Kasus baru. Kartu ucapan bersuara muat ${room} KB data mentah. ${wish}`, task: "Rekaman mana yang kamu pilih?", says, why,
    before: sheet(offers.map(([name, sound]) => [name, told(sound)]), [], ["Sampel per detik, bit, kanal"]), after: sheet(offers.map(([name, sound]) => [name, kb(sound)]), Array.of(fine), [`Tempatnya ${room} KB`]),
    choices: offers.map(([name, , miss, belief]) => miss && belief ? wrong(`Rekaman ${name}`, miss, belief) : right(`Rekaman ${name}`)), found: `Rekaman ${offers.at(fine)![0]} ${kb(offers.at(fine)![1])}, jadi muat.`,
  };
}
const long = 10;
const cards: Pick[] = [
  greeting(100, "Ucapannya 10 detik dan harus utuh.", "Selamat ulang tahun!", [["A", { long, per: 8000, bits: 8, channels: 1 }], ["B", { long: 1, per: 44100, bits: 16, channels: 1 }, "Muat, tapi ucapannya terpotong jadi 1 detik.", fits], ["C", { long, per: 44100, bits: 16, channels: 1 }, "Paling rapat, tapi 882 KB tidak muat.", best]],
    [wrong("Angkanya paling kecil", "Angka kecil saja belum cukup. Ucapannya juga harus utuh.", fits), wrong("Suaranya paling bagus", "Rekaman C lebih rapat. A dipilih karena muat.", best), right("Muat dan tetap 10 detik")]),
  greeting(200, "Ucapannya 10 detik dan harus dua kanal.", "Kiri dan kanan!", [["A", { long, per: 8000, bits: 8, channels: 1 }, "Muat, tapi cuma satu kanal.", fits], ["B", { long, per: 8000, bits: 8, channels: 2 }], ["C", { long, per: 16000, bits: 8, channels: 2 }, "Dua kanal, tapi 320 KB tidak muat.", best]],
    [right("Muat dan dua kanal"), wrong("Angkanya di tengah", "Letaknya di tengah kebetulan. Hitung ukurannya.", best), wrong("Lebih lama dari A", "Lamanya sama-sama 10 detik.", time)]),
  greeting(400, "Ucapannya 10 detik. Pilih yang paling rapat sampelnya.", "Biar jelas.", [["A", { long, per: 8000, bits: 8, channels: 1 }, "Muat, tapi ada yang lebih rapat dan tetap muat.", fits], ["B", { long, per: 44100, bits: 16, channels: 1 }, "Paling rapat, tapi 882 KB tidak muat.", best], ["C", { long, per: 16000, bits: 16, channels: 1 }]],
    [wrong("Bitnya paling banyak", "B juga 16 bit, dan B tidak muat.", best), right("Paling rapat yang muat"), wrong("Lebih lama dari A", "Lamanya sama-sama 10 detik.", time)]),
];
const HOW = "Hitung tiap rekaman dalam KB. Coret yang tidak muat, lalu cek syarat lainnya.";
const pickRight = (now: Round): Experiment => ({ ask: now.found, task: "Muat saja belum cukup. Sekarang sebutkan alasannya.", display: now.after, says: "Pilihan bagus!", moves: [{ label: "Pilih alasannya", next: () => reason(cards.find(one => one === now)!) }] });
const reason = (now: Pick): Experiment => ({
  feedback: null, ask: now.found, task: `Kenapa bukan dua rekaman lainnya?`, display: now.after, says: "Alasannya?",
  moves: now.why.map(({ label, miss, belief }) => ({ label, assessment: belief ? { thought: belief[0], truth: belief[1] } : "correct" as const, next: (): Experiment => miss
    ? { ask: "Pilihannya tepat, alasannya belum.", task: miss, display: now.after, says: "Bukan itu.", moves: [{ label: "Coba kartu lain", next: () => quiz(cards, HOW, pickRight, cards.indexOf(now)+1) }] }
    : { ask: "Hitung ukurannya dulu, lalu cocokkan dengan semua syarat.", task: "Kalau tidak muat, kamu bisa mengurangi sampel, bit, kanal atau lamanya. Pilih yang paling tidak merugikan.", display: now.after, says: "Kartunya jadi!", complete: true } })),
});

export const UkuranCoba = trials("coba", 1, counting, () => quiz(changes, "Cari angka yang berubah dan berapa kali lipatnya. Ukurannya ikut berubah sebanyak itu.", changeRight), real, () => quiz(cards, HOW, pickRight));
