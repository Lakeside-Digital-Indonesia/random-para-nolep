import type { Display, Experiment } from "../../lessons/Experiment";
import { right, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { trials } from "../../lessons/dasar";
import { lamps, sumOf, worth } from "./biner-kejadian";
import { codeOf } from "./data-digital-kejadian";

const lit = ["Jumlahnya sama dengan banyaknya lampu yang nyala.", "Tiap lampu berarti jumlah yang berbeda. Jumlahkan arti lampu yang nyala."] as const;
const literal = ["0 dan 1 di papan dibaca seperti bilangan biasa.", "Tiap letak punya arti sendiri: 8, 4, 2 dan 1."] as const;
const order = ["Letak lampu yang nyala tidak berpengaruh.", "Lampu yang sama berarti lebih banyak kalau letaknya lebih kiri."] as const;
const one = ["Membalik satu lampu selalu mengubah jumlahnya sebanyak satu.", "Perubahannya sebesar arti lampu yang dibalik."] as const;
const off = ["Lampu yang mati tetap ikut dihitung.", "Hanya lampu yang nyala yang dijumlahkan."] as const;
const front = ["Hanya lampu nyala yang paling kiri yang dihitung.", "Semua lampu yang nyala dijumlahkan."] as const;
const reset = ["Penghitung kembali ke nol karena rusak atau kosong.", "Semua lampu sudah terpakai, jadi bilangan berikutnya tidak punya tempat."] as const;
const each = ["Satu lampu tambahan hanya menambah satu hitungan.", "Tiap lampu tambahan menggandakan banyaknya pola."] as const;
const less = ["Satu lampu tambahan selalu cukup.", "Hitung dulu bilangan terbesar yang bisa ditulis dengan lampu itu."] as const;

/* 1. Reading a pattern as a number. */

const meaning = (): Experiment => ({
  ask: "Papan Raka masih empat lampu. Sekarang lampunya berarti 8, 4, 2 dan 1 kue.",
  task: "Lampu yang nyala dijumlahkan. Lampu yang mati tidak dihitung.",
  display: lamps(0), says: "Artinya beda-beda.", moves: [{ label: "Coba lampunya", next: () => five(0) }],
});
/** Trying is free. The board adds up as the lamps change, and five is there when it is there. */
const five = (value: number): Experiment => value === 5 ? {
  feedback: "seen", mood: "Senang", ask: "Lampu 4 dan lampu 1 nyala. 4 + 1 = 5 kue.",
  task: "Papannya menulis 0101. Menulis bilangan hanya dengan 0 dan 1 disebut [biner].",
  display: lamps(5), says: "Lima kue, pas!", moves: [{ label: "Baca papan lain", next: () => quiz(reads, "Lihat angka di bawah tiap lampu. Jumlahkan hanya yang lampunya nyala.", readRight) }],
} : {
  feedback: null, ask: "Di dapur ada 5 kue.", task: "Nyalakan lampu sampai jumlahnya 5.", display: lamps(value), says: "Yang mana, ya?",
  moves: worth(4).map(each => ({ label: `Lampu ${each} · ${value & each ? "nyala" : "mati"}`, next: () => five(value ^ each) })),
};
const read = (value: number, says: string, choices: Round["choices"]): Round => ({
  ask: `Papan Raka menulis ${codeOf(value, 4)}.`, task: "Berapa kue yang ada?", says, before: lamps(value, { line: "? kue" }), after: lamps(value), choices, found: `${sumOf(value)} kue.`,
});
const reads = [
  read(6, "Raka tanya jumlahnya.", [wrong("2 kue", "Lampu yang nyala memang 2, tapi artinya bukan 1 kue lagi.", lit), right("6 kue"), wrong("110 kue", "0110 di sini bukan seratus sepuluh. Tiap letak berarti 8, 4, 2 dan 1.", literal)]),
  read(9, "Yang ini?", [right("9 kue"), wrong("15 kue", "15 itu kalau semua lampunya nyala. Lampu 4 dan lampu 2 mati.", off), wrong("1001 kue", "1001 di sini bukan seribu satu. Tiap letak berarti 8, 4, 2 dan 1.", literal)]),
  read(7, "Banyak yang nyala.", [wrong("3 kue", "Lampu yang nyala memang 3, tapi artinya bukan 1 kue lagi.", lit), wrong("4 kue", "Lampu 4 memang nyala. Lampu 2 dan lampu 1 juga.", front), right("7 kue")]),
];
const readRight = (now: Round): Experiment => ({
  ask: now.found, task: "Kamu menjumlahkan arti lampu yang nyala saja.", display: now.after, says: "Raka jadi tahu.", complete: true,
});

/* 2. Why the place of a lamp matters. */

/** Two boards under each other. The sums stay covered until there is a guess. */
function two(a: number, b: number, open: boolean): Display {
  const { art, label } = pair(a, b, open);
  return { art, label, legend: ["Papan pagi", "Papan sore"] };
}
function pair(a: number, b: number, open: boolean) {
  return {
    art: <>{[a, b].map((value, i) => <g key={i} transform={`translate(0 ${4 + i*90})`}>
      <text x="4" y="50" fontSize="26" fontWeight="bold" stroke="none">{i ? "Sore" : "Pagi"}</text>
      {worth(4).map((one, place) => <g key={one}>
        <rect x={80 + place*54} y="6" width="46" height="46" rx="5" strokeWidth="3" fill={value & one ? "var(--accent)" : "var(--text)"} />
        <text x={103 + place*54} y="41" fontSize="34" fontWeight="bold" stroke="none" textAnchor="middle">{value & one ? 1 : 0}</text>
        <text x={103 + place*54} y="76" fontSize="22" stroke="none" textAnchor="middle">{one}</text>
      </g>)}
      <text x="358" y="42" fontSize="34" fontWeight="bold" stroke="none" textAnchor="middle">{open ? `= ${value}` : "= ?"}</text>
    </g>)}</>,
    label: [a, b].map((value, i) => `Papan ${i ? "sore" : "pagi"} ${codeOf(value, 4)}${open ? `, ${sumOf(value)} kue` : ""}.`).join(" "),
  };
}
function compare(a: number, b: number, says: string, miss: [other: string, same: string]): Round {
  const [more, few] = a > b ? ["Pagi", "Sore"] : ["Sore", "Pagi"];
  const same = wrong("Sama banyak", miss[1], order), lower = wrong(few, miss[0], lit), best = right(more);
  return { ask: `Pagi papannya ${codeOf(a, 4)}. Sore papannya ${codeOf(b, 4)}.`, task: "Kapan kuenya lebih banyak?", says, before: two(a, b, false), after: two(a, b, true),
    choices: [...(a > b ? [best, lower] : [lower, best]), same], found: `Pagi ${a} kue, sore ${b} kue.` };
}
const compares = [
  compare(3, 12, "Lampunya sama-sama dua.", ["Pagi yang nyala lampu 2 dan 1. Sore lampu 8 dan 4.", "Lampu yang nyala sama-sama dua, tapi letaknya berbeda."]),
  compare(4, 3, "Satu lawan dua.", ["Sore memang dua lampu, tapi artinya cuma 2 dan 1.", "Pagi lampu 4. Sore lampu 2 dan 1, jumlahnya 3."]),
  compare(7, 8, "Tiga lawan satu.", ["Pagi tiga lampu, jumlahnya 4 + 2 + 1 = 7.", "Pagi 7, sore 8. Bedanya satu."]),
];
const compareRight = (now: Round): Experiment => ({
  ask: now.found, task: "Jumlah lampu yang nyala saja belum cukup untuk tahu mana yang lebih banyak.", display: now.after, says: "Tepat!",
  moves: [{ label: "Cari sebabnya", next: () => why(now) }],
});
function why(now: Round, slip?: string): Experiment {
  const again = (label: string, miss: string, belief: readonly [string, string]) => ({ label, assessment: { thought: belief[0], truth: belief[1] }, next: () => why(now, miss) });
  return {
    feedback: slip ? "wrong" : null, ask: slip ?? now.found, task: "Apa yang membuat jumlahnya berbeda?", display: now.after, says: slip ? "Bukan itu." : "Kenapa, ya?",
    moves: [
      again("Banyaknya lampu", "0011 dan 1100 punya lampu nyala yang sama banyak, tapi jumlah kuenya 3 dan 12.", lit),
      { label: "Letak lampunya", assessment: "correct", next: () => ({
        ask: "Tiap letak berarti dua kali letak di sebelah kanannya: 1, 2, 4, 8.", task: "Jadi 0011 dan 1100 tidak sama. Lampu yang lebih kiri berarti lebih banyak kue.",
        display: two(3, 12, true), says: "Letaknya penting!", complete: true,
      }) },
      again("Pagi atau sorenya", "Waktu tidak mengubah arti lampu. Papan yang sama selalu berarti jumlah yang sama.", order),
    ],
  };
}

/* 3. Using it: one lamp turned over, and a number to write. */

function flip(from: number, bit: number, says: string, others: [number, number]): Round {
  const to = from ^ bit, on = !!(to & bit), code = codeOf(from, 4);
  return {
    ask: `Papannya ${code}, jadi ada ${from} kue. Lampu ${bit} dibalik jadi ${on ? "nyala" : "mati"}.`, task: "Berapa kue yang terbaca sekarang?", says,
    before: lamps(from), after: lamps(to, { line: `${from} ${on ? "+" : "−"} ${bit} = ${to} kue` }),
    choices: [right(`${to} kue`), wrong(`${others[0]} kue`, `Yang dibalik lampu ${bit}, jadi jumlahnya berubah ${bit}, bukan 1.`, one), wrong(`${others[1]} kue`, `Lampu lain yang nyala tetap dihitung: ${sumOf(to)}.`, off)]
      .sort((a, b) => parseInt(a.label) - parseInt(b.label)),
    found: `Papannya jadi ${codeOf(to, 4)}. ${from} ${on ? "+" : "−"} ${bit} = ${to} kue.`,
  };
}
const flips = [flip(6, 8, "Kepencet!", [7, 8]), flip(13, 4, "Yang ini mati.", [12, 4]), flip(12, 8, "Yang paling kiri.", [11, 8])];
const flipRight = (now: Round): Experiment => ({
  ask: now.found, task: "Satu lampu yang terbalik bisa mengubah jumlahnya banyak, tergantung letaknya.", display: now.after, says: "Untung ketahuan.",
  moves: [{ label: "Tulis jumlah baru", next: () => quiz(writes, "Mulai dari lampu 8. Kalau masih kurang, tambah lampu yang lebih kecil.", writeRight) }],
});
const write = (value: number, says: string, choices: Round["choices"]): Round => ({
  ask: `Sekarang ada ${value} kue di dapur.`, task: "Papan mana yang harus ditulis Dini?", says, choices, before: lamps(0, { line: `Tulis ${value} kue`, legend: ["Papan kosong"] }), after: lamps(value),
  found: `${value} kue ditulis ${codeOf(value, 4)}, yaitu ${sumOf(value)}.`,
});
/** Another board: either the decimal digits copied onto the lamps, or a lamp in the wrong place. */
const copied = (value: number, meant: number) => wrong(codeOf(value, 4), `${codeOf(value, 4)} berarti ${value} kue. Bilangan ${meant} tidak bisa disalin begitu saja ke lampu.`, literal);
const other = (value: number) => wrong(codeOf(value, 4), `${codeOf(value, 4)} berarti ${sumOf(value)} kue.`, order);
const writes = [
  write(10, "Oven kedua matang.", [copied(2, 10), right("1010"), other(12)]),
  write(11, "Tambah satu lagi.", [copied(3, 11), other(9), right("1011")]),
  write(9, "Dua gosong.", [right("1001"), other(10), other(12)]),
];
const writeRight = (now: Round): Experiment => ({
  ask: now.found, task: "Raka membaca papan yang sama dan mendapat jumlah yang sama.", display: now.after, says: "Sampai ke Raka!", complete: true,
});

/* 4. A new case: a counter that runs out of lamps. */

const people = (value: number, line?: string, size = 3) => lamps(value, { size, of: "pengunjung", line, legend: [`Penghitung ${codeOf(value, size)}`] });
const door = (): Experiment => ({
  ask: "Kasus baru. Pintu perpustakaan punya penghitung pengunjung dengan tiga lampu: 4, 2 dan 1.", task: "Sudah 7 pengunjung masuk. Semua lampunya nyala.",
  display: people(7), says: "Ramai hari ini.", moves: [{ label: "Satu pengunjung masuk", next: () => full() }],
});
function full(slip?: string): Experiment {
  const again = (label: string, miss: string) => ({ label, assessment: { thought: reset[0], truth: reset[1] }, next: () => full(miss) });
  return {
    feedback: slip ? "wrong" : "seen", mood: slip ? undefined : "Kaget", ask: slip ?? "Pengunjung kedelapan masuk. Penghitungnya malah menulis 000.", task: "Kenapa jadi 000?",
    display: people(0, "Ada 8, terbaca 0"), says: slip ? "Bukan itu." : "Kok nol?",
    moves: [
      again("Semua orang pulang", "Tidak ada yang keluar. Pengunjungnya sekarang 8."),
      { label: "Lampu 8 tidak ada", assessment: "correct", next: () => ({
        ask: "8 ditulis 1000, dan itu perlu empat lampu. Penghitung ini cuma punya tiga, jadi angka 1 paling kiri tidak muat.", task: "Tiga lampu punya 8 pola, dari 0 sampai 7. Pola terakhirnya 7, bukan 8.",
        display: people(7, "Terbesar: 7"), says: "Tempatnya habis!", moves: [{ label: "Tambah lampu", next: () => quiz(grows, "Tiap lampu baru berarti dua kali lampu terbesar yang ada. Jumlahkan semuanya.", growRight) }],
      }) },
      again("Penghitungnya rusak", "Lampunya masih berfungsi semua. Coba tulis 8 dengan lampu 4, 2 dan 1."),
    ],
  };
}
function grow(goal: number, need: number, says: string): Round {
  const topOf = (more: number) => 2 ** (3+more) - 1;
  const few = (more: number) => wrong(`${more} lampu`, `Dengan ${3+more} lampu, terbesarnya baru ${topOf(more)}.`, less);
  const difference = wrong(`${goal-7} lampu`, `${goal} memang ${goal-7} lebih banyak dari 7, tapi satu lampu baru bukan cuma menambah 1.`, each);
  return { ask: `Tiga lampu cuma sampai 7. Perpustakaan perlu sampai ${goal} pengunjung.`, task: "Paling sedikit tambah berapa lampu?", says,
    before: people(7, "Terbesar: 7"), after: people(topOf(need), `Terbesar: ${topOf(need)}`, 3+need),
    choices: need === 1 ? [right("1 lampu"), wrong("2 lampu", `Bisa, tapi 1 lampu saja sudah cukup sampai ${topOf(1)}.`, less), difference]
      : need === 2 ? [few(1), right("2 lampu"), difference] : [few(1), few(2), right("3 lampu")],
    found: `${3+need} lampu bisa menulis sampai ${topOf(need)}.` };
}
const grows = [grow(12, 1, "Butuh berapa lagi?"), grow(25, 2, "Lebih ramai."), grow(50, 3, "Ada acara besar.")];
const growRight = (now: Round): Experiment => ({
  ask: now.found, task: "Bilangan terbesarnya selalu satu di bawah banyaknya pola, karena 0 juga memakai satu pola.", display: now.after, says: "Sekarang cukup.", complete: true,
});

export const BinerCoba = trials("coba", 1, meaning, () => quiz(compares, "Tulis jumlah tiap papan dulu, baru bandingkan.", compareRight),
  () => quiz(flips, "Mulai dari jumlah yang tadi. Tambah arti lampu yang jadi nyala, atau kurangi yang jadi mati.", flipRight), door);
