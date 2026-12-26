import { trials } from "../../lessons/dasar";
import type { Experiment } from "../../lessons/Experiment";
import { right, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { board, done, given, run, type Step, steps, told, type Token, trace, type World } from "./kode-kejadian";

const turn = ["Arah instruksi tidak penting, yang penting banyaknya.", "Tiap instruksi punya arah. Ke kanan pindah satu petak, ke bawah pindah satu baris."] as const;
const skip = ["Instruksi yang sama cukup dihitung sekali.", "Tiap instruksi dijalankan, juga kalau sama dengan yang sebelumnya."] as const;
const order = ["Urutan instruksi tidak mengubah jalannya.", "Instruksi dijalankan satu per satu dari depan, masing-masing dari tempat Moci saat itu."] as const;
const more = ["Menambah instruksi selalu membawa Moci lebih dekat.", "Instruksi tambahan dijalankan dari tempat Moci berhenti. Di tepi kisi ia tidak mengubah apa-apa."] as const;
const count = ["Banyaknya putaran bisa dikira-kira saja.", "Hitung petak yang harus dilewati. Tiap putaran memindahkan Moci satu petak."] as const;

/** What a run came to, in words: where it ended, by which squares, and whether an edge was in the way. */
const ended = (world: World, program: Token[]) => {
  const now = run(world, steps(program));
  return `Moci berhenti di petak ${now.at}. Jejaknya ${trace(now)}.` + (now.bumps ? " Di tepi kisi ia diam di tempat." : "");
};

/* 1/4. Reading a program: where does it end? */

const empty: World = { cols: 4, rows: 2, start: 1, things: [] };
const read = (program: Token[], says: string, choices: Round["choices"]): Round => ({
  ask: `Moci di petak 1. Programnya: ${told(program)}.`, task: "Pilih petak tempat Moci berhenti.", says,
  before: board(empty, program), after: board(empty, program, steps(program).length), choices, found: ended(empty, program),
});
const reads = [
  read(["D", "R", "R"], "Turun dulu?", [wrong("Petak 4", "Instruksi pertama ke bawah, jadi Moci turun ke petak 5 dulu.", turn), wrong("Petak 6", "Sesudah turun ke petak 5 masih ada dua instruksi ke kanan.", skip), right("Petak 7")]),
  read(["R", "R", "R"], "Lurus saja.", [right("Petak 4"), wrong("Petak 3", "Ada tiga instruksi ke kanan. Dari petak 1, itu sampai petak 4.", skip), wrong("Petak 8", "Tidak ada instruksi ke bawah, jadi Moci tetap di baris atas.", turn)]),
  read(["R", "D"], "Pendek, nih.", [wrong("Petak 5", "Instruksi pertama ke kanan dulu, baru sesudah itu ke bawah.", order), right("Petak 6"), wrong("Petak 2", "Sesudah ke kanan masih ada satu instruksi ke bawah.", skip)]),
];

/* 2/4. The same program from another square, and a new one put together from two instructions. */

const LONGEST = 4;
const moved: World = { cols: 4, rows: 2, start: 2, things: [7] };

/** Any program that takes every fish is right. One that does not is a try with a result, and can be put together again. */
function build(world: World, program: Step[], won: (program: Step[]) => Experiment): Experiment {
  const full = program.length === LONGEST, wins = done(world, run(world, program));
  const add = (step: Step, label: string) => ({ label, next: () => build(world, [...program, step], won) });
  return {
    feedback: null,
    ask: program.length ? `Programmu: ${told(program)}.` : `Programmu masih kosong. Moci di petak ${world.start}, ikan di petak ${world.things.join(" dan ")}.`,
    task: full ? "Programmu sudah 4 instruksi, itu batasnya. Jalankan." : program.length ? "Tambah instruksi lagi, atau jalankan." : "Tambah instruksi pertama. Paling banyak 4 instruksi.",
    display: board(world, program, 0, !full), says: program.length ? "Terus?" : "Mulai dari mana?",
    moves: [
      ...(full ? [] : [add("R", "+ Kanan"), add("D", "+ Bawah")]),
      ...(program.length ? [{ label: "Jalankan", ...(wins && { assessment: "correct" as const }), next: (): Experiment => wins ? won(program) : {
        feedback: "seen", mood: "Bingung",
        ask: ended(world, program) + " Ikannya belum terambil semua.",
        task: "Susun ulang programnya. Hitung dari petak awal Moci.",
        display: board(world, program, program.length), says: "Belum dapat.",
        moves: [{ label: "Susun ulang", next: () => build(world, [], won) }],
      } }] : []),
    ],
  };
}
function shifted(): Experiment {
  return {
    ask: `Moci sekarang mulai di petak 2. Ikannya tetap di petak 7, dan programnya masih yang tadi: ${told(given)}.`,
    task: "Jalankan program itu, lalu lihat di mana Moci berhenti.",
    display: board(moved, given), says: "Mulainya geser.",
    moves: [{ label: "Jalankan", next: () => ({
      feedback: "seen", mood: "Bingung",
      ask: ended(moved, given) + " Ikan di petak 7 tidak terambil.",
      task: "Program itu benar untuk petak 1. Susun program baru untuk petak 2.",
      display: board(moved, given, given.length), says: "Kelewatan!",
      moves: [{ label: "Susun program baru", next: () => build(moved, [], program => ({
        ask: `Moci mengambil ikannya. Jejaknya ${trace(run(moved, program))}.`,
        task: "Yang dinilai hasilnya. Program lain yang juga sampai ke petak 7 sama benarnya.",
        display: board(moved, program, program.length), says: "Dapat!", complete: true,
      })) }],
    }) }],
  };
}

/* 3/4. The same instruction several times, as one line with a number that has a limit. */

const MOST = 5;
const lined: World = { cols: 4, rows: 2, start: 1, things: [2, 3, 4] };

function repeat(times: number): Experiment {
  const program: Token[] = [{ times, step: "R" }];
  return {
    feedback: null,
    ask: `Moci di petak 1, ikan di petak 2, 3 dan 4. Instruksinya sama terus, jadi ditulis satu baris: ${told(program)}.`,
    task: "Atur banyaknya putaran, lalu jalankan. Paling banyak 5 putaran.",
    display: board(lined, program), says: "Kanan terus.",
    moves: [
      ...(times < MOST ? [{ label: "Tambah putaran", next: () => repeat(times + 1) }] : []),
      ...(times > 1 ? [{ label: "Kurangi putaran", next: () => repeat(times - 1) }] : []),
      { label: "Jalankan", next: () => round(times, 1) },
    ],
  };
}
const taken = (times: number, at: number) => done(lined, run(lined, steps([{ times, step: "R" }]), at));
/** A press is a right answer only when it ends the run with every fish taken: the last round, or a stop after the last fish. */
const won = (over: boolean) => over && { assessment: "correct" as const };
const stopped = (times: number, at: number): Experiment => {
  const program: Token[] = [{ times, step: "R" }], now = run(lined, steps(program), at), left = lined.things.filter(one => !now.got.includes(one));
  return {
    feedback: "seen", mood: "Bingung",
    ask: `Program berhenti sesudah ${at} putaran. Ikan di petak ${left.join(" dan ")} belum terambil.`,
    task: "Atur ulang banyaknya putaran. Hitung petak yang harus dilewati Moci.",
    display: board(lined, program, at), says: "Masih ada ikan.",
    moves: [{ label: "Atur ulang", next: () => repeat(2) }],
  };
};
function finish(times: number, at: number, ask: string): Experiment {
  const program: Token[] = [{ times, step: "R" }];
  return {
    feedback: "right", ask,
    task: "Mengulang instruksi yang sama seperti ini disebut [loop]. Loop di sini punya batas, jadi pasti berhenti." + (run(lined, steps(program), at).bumps ? " Putaran sesudah petak 4 tidak mengubah apa-apa." : ""),
    display: board(lined, program, at), says: "Tiga ikan!", complete: true,
  };
}
function round(times: number, at: number): Experiment {
  const program: Token[] = [{ times, step: "R" }], all = steps(program), now = run(lined, all, at), before = run(lined, all, at - 1);
  const what = now.at === before.at ? `Moci sudah di tepi kisi dan diam di petak ${now.at}.`
    : `Moci pindah ke petak ${now.at}` + (now.got.length > before.got.length ? ` dan mengambil ikan. Ikan ${now.got.length}.` : ".");
  if (at === times) return done(lined, now) ? finish(times, at, `Putaran ${at} dari ${times}: ${what} Semua ikan terambil.`) : stopped(times, at);
  return {
    feedback: "seen",
    ask: `Putaran ${at} dari ${times}: ${what}`,
    task: "Lanjutkan ke putaran berikutnya, atau hentikan programnya di sini.",
    display: board(lined, program, at), says: "Lagi?",
    moves: [
      { label: "Putaran berikutnya", ...won(at + 1 === times && taken(times, times)), next: () => round(times, at + 1) },
      { label: "Hentikan", ...won(taken(times, at)), next: () => taken(times, at) ? finish(times, at, `Program dihentikan sesudah ${at} putaran. Semua ikan sudah terambil.`) : stopped(times, at) },
    ],
  };
}

/* 4/4. A program that misses, and three changes. Each change is run, and it is right when the fish is taken. */

const fix = (world: World, program: Token[], says: string, changes: [label: string, to: Token[], miss?: readonly [string, string]][]): Round => {
  const works = (to: Token[]) => done(world, run(world, steps(to)));
  for (const [label, to, miss] of changes) if (works(to) === !!miss) throw new Error(`"${label}" is marked the wrong way round`);
  const kept = changes.filter(([, to]) => works(to)).map(([label]) => "“" + label + "”");
  return {
    ask: `Moci di petak ${world.start}, ikan di petak ${world.things[0]}. Programnya: ${told(program)}. ` + ended(world, program).split(".")[0] + ".",
    task: "Pilih perubahan yang membuat ikannya terambil.", says,
    before: board(world, program, steps(program).length), after: board(world, changes.find(([, to]) => done(world, run(world, steps(to))))![1], 99),
    choices: changes.map(([label, to, miss]) => {
      const now = run(world, steps(to));
      return miss ? wrong(label, `Dengan perubahanmu jejaknya ${trace(now)}, jadi Moci berhenti di petak ${now.at}.`, miss, { after: board(world, to, 99) }) : right(label);
    }),
    found: "Yang berhasil: " + kept.join(" atau ") + ".",
  };
};
const corner: World = { cols: 4, rows: 2, start: 1, things: [8] }, middle: World = { ...corner, things: [7] }, near: World = { ...corner, things: [6] };
const twice: Token[] = [{ times: 2, step: "R" }, "D"], thrice: Token[] = [{ times: 3, step: "R" }, "D"];
const fixes = [
  fix(corner, twice, "Kurang satu petak.", [["Ulangi 3 kali, bukan 2", [{ times: 3, step: "R" }, "D"]], ["Bawah dulu, baru ulangi", ["D", { times: 2, step: "R" }], order], ["Tambah kanan di akhir", [...twice, "R"]]]),
  fix(middle, thrice, "Kelewatan.", [["Ulangi 4 kali, bukan 3", [{ times: 4, step: "R" }, "D"], more], ["Hapus instruksi ke bawah", [{ times: 3, step: "R" }], turn], ["Ulangi 2 kali, bukan 3", twice]]),
  fix(near, twice, "Kejauhan.", [["Ulangi 3 kali, bukan 2", thrice, count], ["Ulangi 1 kali, bukan 2", [{ times: 1, step: "R" }, "D"]], ["Hapus instruksi ke bawah", [{ times: 2, step: "R" }], turn]]),
];

/** A grid of another shape with two fish. Four of the six ways to the corner pass the middle, the two along the edges do not. */
const square: World = { cols: 3, rows: 3, start: 1, things: [5, 9] };
const fixed = (now: Round): Experiment => ({
  ask: now.found, task: "Tekan “Kisi baru”. Di sana kamu menyusun programnya sendiri.",
  display: now.after, says: "Sampai!",
  moves: [{ label: "Kisi baru", next: () => build(square, [], program => ({
    ask: `Dua ikan terambil. Jejaknya ${trace(run(square, program))}.`,
    task: "Kisinya lain, aturannya tetap: instruksi dijalankan berurutan dari petak awal. Program lain yang hasilnya sama juga benar.",
    display: board(square, program, program.length), says: "Kenyang!", complete: true,
  })) }],
});

export const KodeCoba = trials("coba", 1,
  () => quiz(reads, "Mulai dari petak 1. Jalankan instruksinya satu per satu dengan jarimu di gambar.", now => ({
    ask: now.found, task: "Instruksi yang disusun berurutan seperti ini disebut [program]. HP menjalankannya satu per satu dari depan.",
    display: now.after, says: "Satu per satu.", complete: true,
  })),
  shifted, () => repeat(2),
  () => quiz(fixes, "Jalankan dulu programnya di kepalamu: tiap putaran satu petak ke kanan, lalu satu baris ke bawah.", fixed));
