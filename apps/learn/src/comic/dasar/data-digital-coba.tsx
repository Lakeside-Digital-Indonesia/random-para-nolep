import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { Bench, codeOf, MovingSignal, moves, Patterns, Tables } from "./data-digital-kejadian";

const light = (on: number) => on ? "nyala" : "mati";
const lampsOf = (value: number) => `Lampu kiri ${light(value & 2)}, kanan ${light(value & 1)}.`;
/** The two switches of every experiment with two lamps. */
const switches = (value: number, change: (value: number) => Experiment) => [2, 1].map(mask => ({
  label: `${mask === 2 ? "Kiri" : "Kanan"} · ${light(value & mask)}`, next: () => change(value ^ mask),
}));

/* 1. Reading: the order of the lamps is part of the pattern. */

function game(lamps: number, sent: number | null, run: number): Display {
  const last = sent === null ? "" : `${codeOf(sent)} · ${moves.at(sent)}`;
  return { canvas: true, art: <MovingSignal lamps={lamps} sent={sent} run={run} />,
    label: `${lampsOf(lamps)} ${sent === null ? "Belum ada kiriman." : `Kiriman ke-${run}, ${last}.`}`,
    legend: sent === null ? ["0 mati", "1 nyala"] : [`Kiriman ${run}`, last] };
}

const meetBits = (): Experiment => ({
  ask: "Satu lampu mewakili satu [bit]. Nilainya 0 saat mati, 1 saat nyala.",
  more: "Sekarang ada dua lampu. Baca dari kiri ke kanan. Keduanya mati, jadi polanya 00.",
  display: game(0, null, 0), says: "Lampunya jadi dua.",
  moves: [{ label: "Coba lampunya", next: () => play(0, []) }],
});

function play(value: number, sent: number[]): Experiment {
  const last = sent.at(-1) ?? null;
  return {
    ask: "Atur lampu, lalu tekan Kirim.",
    ...(value === last ? { task: "Ubah salah satu lampu, lalu kirim lagi." }
      : { more: last !== null ? `Lampunya sekarang ${codeOf(value)}. Moci masih mengikuti kiriman ${codeOf(last)}.`
        : value ? "Lampunya sudah berubah, tapi Moci belum bergerak. Game menunggu kiriman." : "Pola 00 juga boleh dikirim.", task: "Coba kirim 01 dan 10." }),
    display: game(value, last, sent.length), says: "Moci menunggu.",
    moves: [...switches(value, next => play(next, sent)),
      { label: "Kirim " + codeOf(value), next: () => arrived(value, [...sent, value]) }],
  };
}

function arrived(value: number, sent: number[]): Experiment {
  const compared = sent.includes(1) && sent.includes(2);
  return {
    feedback: "seen", mood: value ? "Senang" : "Biasa",
    ask: `${codeOf(value)} terkirim. Moci ${moves.at(value)}.`,
    ...(value === 0 ? { more: "Kedua lampu mati, tapi pesannya tetap sampai. Di game Dini, 00 berarti diam." }
      : value === 3 ? { more: "Di game Dini, dua lampu nyala berarti lompat." }
      : compared ? { more: "01 dan 10 sama-sama punya satu lampu nyala. Arah Moci berbeda." }
      : { more: "Lampu yang nyala cuma satu.", task: `Sekarang coba ${codeOf(3-value)}, yang nyalanya juga satu.` }),
    display: game(value, value, sent.length), says: value ? "Pesannya sampai!" : "Dia memang diam.",
    moves: [
      ...(compared ? [{ label: "Baca pola baru", next: () => read(0) }] : []),
      { label: "Coba pola lain", next: () => play(value, sent) },
    ],
  };
}

/** The digits are covered. A miss turns the lamps around, so the other button is wrong the next time. */
function read(misses: number): Experiment {
  const value = misses%2 ? 1 : 2, code = codeOf(value), told = `Kiri ${light(value & 2)}, kanan ${light(value & 1)}, jadi ${code}.`;
  const covered: Display = { canvas: true, art: <MovingSignal lamps={value} sent={null} run={0} digits={false} />,
    label: lampsOf(value) + " Angkanya ditutup.", legend: ["Lampu kiri", "Lampu kanan"] };
  const wrong = (thought: string, truth: string) => ({ assessment: { thought, truth: told + " " + truth }, next: (): Experiment => ({
    ask: told, more: truth, display: game(value, null, 0), says: "Mulai dari kiri.",
    moves: [{ label: "Baca pola lain", next: () => read(misses+1) }],
  }) });
  return {
    ask: "Angka di lampu sekarang ditutup.", more: "Baca lampunya.", task: "Pola mana yang siap dikirim?",
    display: covered, says: "Yang ini apa?",
    moves: [
      ...[1, 2].map(n => ({ label: codeOf(n), ...(n === value ? { assessment: "correct" as const, next: (): Experiment => ({
        ask: told, task: "Kirim polanya dan lihat ke mana Moci bergerak.", display: game(value, null, 0), says: "Coba kirim!",
        moves: [{ label: "Kirim " + code, next: () => ({
          feedback: "seen", mood: "Senang", ask: `${code} terkirim. Moci ${moves.at(value)}.`,
          more: "Jumlah lampu nyala saja belum cukup untuk tahu pesannya. Lihat juga letaknya.",
          display: game(value, value, 1), says: "Pas!", complete: true,
        }) }],
      }) } : wrong(`${lampsOf(value)} Polanya dibaca ${codeOf(n)}.`, `${codeOf(n)} terbaca kalau mulai dari kanan.`)) })),
      { label: "Sama saja, satu nyala", ...wrong("Satu lampu nyala selalu berarti pola yang sama.", "Lampu yang nyala memang satu, tapi letaknya ikut dibaca.") },
    ],
  };
}

/* 2. Cause: the receiver looks the pattern up in a table of its own. */

const SENT = 2;
/** Which row of Raka's table changed places with 10, and the other row offered beside it. */
const swaps = [{ with: 1, other: 3 }, { with: 3, other: 1 }, { with: 0, other: 1 }];
const short = (word: string) => word.replace("ke ", "");
const gameTable = moves.map(short);
function swapped<T>(table: readonly T[], a: number, b: number) {
  return table.map((word, i) => i === a ? table[b]! : i === b ? table[a]! : word);
}
function compare(names: [string, string], mine: readonly string[], theirs: readonly string[], legend: string[], look: number[] = []): Display {
  const told = (table: readonly string[]) => table.map((word, i) => codeOf(i) + " " + word).join(", ");
  return { ...picture(<Tables names={names} tables={[mine, theirs]} look={look} />,
    `Tabel ${names[0]}. ${told(mine)}. Tabel ${names[1]}. ${told(theirs)}. ${legend.join(", ")}.`), legend };
}

const lend = (): Experiment => ({
  ask: "Raka punya game yang sama, dengan Moci juga. Dini mau Moci di HP Raka bergerak ke kiri.",
  more: "Di game Dini, 10 berarti ke kiri.", task: "Kirim 10 ke HP Raka.",
  display: game(SENT, null, 0), says: "Kirim ke Raka, ya!",
  moves: [{ label: "Kirim 10", next: () => ({
    feedback: "seen", mood: "Kaget",
    ask: "10 sampai di HP Raka. Moci di sana malah ke kanan.",
    more: "Tiap HP punya tabel arti pola.", task: "Bandingkan tabel Dini dan Raka.",
    display: raka(1), says: "Kok ke kanan?",
    moves: [{ label: "Buka kedua tabel", next: () => mismatch(0) }],
  }) }],
});

/** Moci on Raka's phone: the lamps say 10, the movement is whatever his table says. */
function raka(moved: number): Display {
  return { canvas: true, art: <MovingSignal lamps={SENT} sent={moved} run={1} />,
    label: `HP Raka. ${lampsOf(SENT)} Moci ${moves.at(moved)}.`, legend: ["HP Raka", `10 · ${moves.at(moved)}`] };
}

function mismatch(misses: number, hinted = false): Experiment {
  const { with: row, other } = swaps[misses%swaps.length]!, theirs = swapped(gameTable, SENT, row);
  const show = (...look: number[]) => compare(["HP Dini", "HP Raka"], gameTable, theirs, ["Kirim 10", "HP Raka: " + moves.at(row)], look);
  const pair = (n: number) => `Arti 10 dan ${codeOf(n)} tertukar`;
  const found = `Di HP Dini 10 berarti ${moves.at(SENT)}, di HP Raka ${moves.at(row)}.`;
  const again = [{ label: "Coba tabel lain", next: () => mismatch(misses+1) }];
  return {
    ask: `${misses ? "Raka mengubah tabelnya. " : ""}Dini mengirim 10 ke HP Raka untuk ke kiri. Moci di sana malah ${moves.at(row)}.`,
    more: "Cocokkan tiap baris.", task: "Kenapa pesannya meleset?",
    display: show(), says: "Apa yang beda?",
    moves: [
      ...[row, other].sort().map(n => n === row ? { label: pair(n), assessment: "correct" as const, next: (): Experiment => ({
        ask: found, more: "Pola yang dikirim dan diterima sama. Aturan membacanya yang berbeda.",
        display: show(SENT, row), says: "Tabelnya beda!",
        moves: [{ label: "Samakan tabel", next: () => ({
          ask: "Dini dan Raka sepakat memakai tabel yang sama.", more: "Lampunya tidak perlu diubah.", task: "Kirim 10 sekali lagi.",
          display: compare(["HP Dini", "HP Raka"], gameTable, gameTable, ["Tabel sudah sama"]), says: "Coba lagi.",
          moves: [{ label: "Kirim 10 lagi", next: () => ({
            feedback: "seen", mood: "Senang", ask: "10 sampai lagi. Sekarang Moci di HP Raka ke kiri.",
            more: "Pengirim dan penerima perlu memakai aturan yang sama supaya artinya tetap.",
            display: raka(SENT), says: "Nah, ke kiri!", complete: true,
          }) }],
        }) }],
      }) } : { label: pair(n), assessment: { thought: `Dini mengirim 10, tapi Moci di HP Raka ${moves.at(row)} karena arti 10 dan ${codeOf(n)} tertukar.`, truth: `${codeOf(n)} berarti ${moves.at(n)} di kedua tabel. ${found}` }, next: (): Experiment => ({
        ask: `Baris ${codeOf(n)} sama di kedua tabel, yaitu ${gameTable.at(n)}.`, task: "Cari dua baris yang isinya bertukar tempat.",
        display: show(n), says: "Yang ini cocok.", moves: again,
      }) }),
      misses >= 2 && !hinted ? { label: "Minta petunjuk", assessment: "hint" as const, next: () => ({
        ask: "Mulai dari baris 10 di tabel Raka.", task: "Baca artinya, lalu cari baris di tabel Dini yang artinya sama.",
        display: show(SENT), says: "Satu baris dulu.", moves: [{ label: "Kembali mencocokkan", next: () => mismatch(misses, true) }],
      }) } : { label: "Yang sampai bukan 10", assessment: { thought: `Dini mengirim 10, tapi Moci di HP Raka ${moves.at(row)} karena yang sampai bukan 10.`, truth: `Yang sampai tetap 10. ${found}` }, next: () => ({
        ask: "Lampu di HP Raka juga 10. Kirimannya sampai utuh.", more: "Yang belum diperiksa adalah arti 10 di tiap tabel.",
        display: raka(row), says: "Lampunya benar.", moves: again,
      }) },
    ],
  };
}

/* 3. Use: a pattern for each of five messages, on a board without Moci. */

const messages = ["makan", "main", "belajar", "mandi", "tidur"];
type Guess = "cukup" | "kurang";
function board(lamps: number, used: number[], size = 2): Display {
  const list = messages.map((word, i) => ({ word, code: i < used.length ? codeOf(used[i]!, size) : "?" }));
  return picture(<Bench lamps={lamps} size={size} list={list} />,
    `Lampu ${codeOf(lamps, size)}. ${list.map(({ code, word }) => `${word} ${code === "?" ? "belum punya pola" : code}`).join(", ")}.`);
}
const boardLabel = (display: Display, ...legend: string[]): Display => ({ ...display, legend });

function fivePlans(): Experiment {
  const start = (guess: Guess) => () => assign(1, [0, 1], guess);
  return {
    feedback: "guess",
    ask: "Dini memasang papan lampu di kamar Raka. Belnya berbunyi tiap ada pesan.",
    more: "Lima pesan perlu lima pola berbeda.", task: "Apakah dua lampu cukup?",
    display: boardLabel(board(0, []), "Dua lampu", "Lima pesan"), says: "Biar Raka tidak lupa.",
    moves: [
      { label: "Cukup", next: start("cukup"), assessment: { thought: "Dua lampu cukup untuk lima pesan yang berbeda.", truth: "Dua lampu hanya punya empat pola. Pesan kelima tidak kebagian." } },
      { label: "Kurang", next: start("kurang"), assessment: "correct" },
    ],
  };
}

function assign(value: number, used: number[], guess: Guess): Experiment {
  const word = messages[used.length]!, code = codeOf(value), taken = used.indexOf(value);
  const display = boardLabel(board(value, used), "Dua lampu", `Untuk ${word}`);
  return {
    feedback: "guess",
    ask: used.length === 2 ? "Makan dan main sudah punya pola. Kita uji dugaanmu." : `${codeOf(used.at(-1)!)} sekarang berarti ${messages.at(used.length-1)}.`,
    task: `Atur lampu sampai ketemu pola yang belum dipakai untuk ${word}.`,
    display, says: `Sekarang ${word}.`,
    moves: [...switches(value, next => assign(next, used, guess)), { label: "Pakai " + code, next: () => {
      if (taken < 0) return assign(value, [...used, value], guess);
      const full = used.length === 4;
      return {
        feedback: "seen", mood: "Bingung",
        ask: `${code} sudah berarti ${messages.at(taken)}.`,
        ...(full ? { more: "Cek daftarnya.", task: "Masih ada pola dua lampu yang belum dipakai?" } : { more: `Kalau dipakai juga untuk ${word}, Raka tidak tahu pesan mana yang dimaksud.` }),
        display, says: "Raka bisa bingung.",
        moves: [{ label: "Cari pola lain", next: () => assign(value, used, guess) },
          ...(full ? [{ label: "Sudah habis", next: () => twoTimesTwo(guess, used) }] : [])],
      };
    } }],
  };
}

const twoTimesTwo = (guess: Guess, used: number[]): Experiment => ({
  feedback: guess === "kurang" ? "right" : "wrong",
  ask: `Kamu menduga dua lampu ${guess}. Polanya hanya empat, pesannya lima.`,
  more: "Lampu kiri bisa 0 atau 1. Untuk masing-masing, lampu kanan juga bisa 0 atau 1. Jadi 2 × 2 = 4.",
  display: boardLabel(picture(<Patterns size={2} x={94} />, "Kiri 0, 00 dan 01. Kiri 1, 10 dan 11."), "Kiri 0 atau 1", "Kanan 0 atau 1"), says: "Tidur belum kebagian.",
  moves: [{ label: "Pasang lampu ketiga", next: () => third(0, used.map(value => value*2)) }],
});

function third(value: number, used: number[]): Experiment {
  const code = codeOf(value, 3), display = boardLabel(board(value, used, 3), "Tiga lampu", "Untuk tidur");
  return {
    ask: "Lampu ketiga dipasang di ujung kanan. Pada empat pola lama, lampu itu mati.",
    task: "Atur lampu ketiga sampai tidur punya pola sendiri.",
    display, says: "Tambah satu lagi!",
    moves: [{ label: `Ketiga · ${light(value)}`, next: () => third(value ^ 1, used) }, { label: "Pakai " + code, next: () => value ? count([...used, value]) : {
      feedback: "seen", ask: "000 sudah berarti makan.", more: "Dengan lampu ketiga mati, polanya masih sama seperti yang lama.",
      display, says: "Itu pola makan.", moves: [{ label: "Atur lagi", next: () => third(value, used) }],
    } }],
  };
}

function count(used: number[]): Experiment {
  const all = (n: number) => (): Experiment => ({
    ask: n === 8 ? "Tiga lampu punya delapan pola." : `Kamu memilih ${n}. Tiga lampu punya delapan pola.`,
    more: "Tiap pola dua lampu bisa diberi 0 atau 1 di ujungnya. Jadi 4 × 2 = 8. Lima dipakai, tiga masih kosong.",
    display: boardLabel(picture(<Patterns size={3} x={16} />, "000, 001, 010, 011, 100, 101, 110, 111."), "Ujung 0 atau 1", "8 pola"), says: "Sisanya tiga!",
    moves: [{ label: "Bandingkan dengan HP", next: inside }],
  });
  return {
    ask: "Sekarang 001 berarti tidur.",
    task: "Berapa pola yang bisa dibuat tiga lampu, termasuk yang belum dipakai?",
    display: boardLabel(board(1, used, 3), "Tiga lampu", "5 sudah dipakai"), says: "Ada sisa, nggak?",
    moves: [5, 6, 8].map(n => ({ label: n + " pola", next: all(n), assessment: n === 8 ? "correct" as const : {
      thought: n === 5 ? "Lampu ketiga hanya menambah satu pola, jadi totalnya 5." : "Tiga lampu dengan dua keadaan punya 3 × 2 = 6 pola.",
      truth: "Lampu ketiga menggandakan empat pola lama, jadi totalnya 8.",
    } })),
  };
}

/** A bit in a chip, beside the lamp that stood for it. The dots are charge. */
const inside = (): Experiment => ({
  ask: "Papan lampu ini cuma model. Di dalam HP, bit tidak berupa lampu.",
  more: "HP memakai dua keadaan listrik, misalnya muatan sedikit dan banyak. Artinya tetap mengikuti aturan.",
  display: boardLabel(picture(<>{[0, 1].map(on => <g key={on} transform={`translate(${on ? 222 : 18} 8)`}>
    <rect width="180" height="156" rx="8" strokeWidth="3" fill={on ? "var(--accent)" : "var(--text)"} />
    <text x="38" y="98" fontSize="60" fontWeight="bold" stroke="none" textAnchor="middle">{on}</text>
    <rect x="78" y="24" width="82" height="108" rx="4" fill="var(--text)" />
    {(on ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [7]).map(i => <circle key={i} cx={97 + i%3*22} cy={48 + Math.floor(i/3)*30} r="7" stroke="none" />)}
  </g>)}</>, "Model bit di HP. 0 muatan sedikit, 1 muatan banyak."), "0 · sedikit", "1 · banyak"),
  says: "Jadi bukan lampu!", complete: true,
});

/* 4. Telling apart: the wrong pattern was sent, or the tables do not agree. */

const signTable = ["diam", "kiri", "kanan", "lurus"];
const toward = (value: number) => (value === 1 || value === 2 ? "ke " : "") + signTable.at(value);
/** `goal` is the row Dini wants. With `swap`, the sign has that row and the sent one the other way round. */
const cases: { goal: number; sent: number; swap?: number }[] = [
  { goal: 2, sent: 1 }, { goal: 1, sent: 1, swap: 3 }, { goal: 3, sent: 2 }, { goal: 2, sent: 2, swap: 0 },
];

function sign(sent: number, shown: number | null): Display {
  const turn = shown === 1 ? 180 : shown === 3 ? -90 : 0;
  return { ...picture(<>
    <path d="M210 128v44M170 172h80" />
    <rect x="110" y="10" width="200" height="120" rx="8" strokeWidth="5" fill="var(--accent)" />
    {shown ? <path transform={`translate(210 70) rotate(${turn})`} d="M-46-13H4V-38L48 0 4 38V13H-46Z" stroke="none" />
      : <path d="M180 70h60" strokeWidth="12" />}
  </>, shown === null ? "Penunjuk arah belum menerima kiriman." : `Penunjuk arah menerima ${codeOf(sent)} dan menunjukkan ${toward(shown)}.`),
    legend: shown === null ? ["Penunjuk arah", "Menunggu"] : [`Terkirim ${codeOf(sent)}`, toward(shown)] };
}

const signpost = (): Experiment => ({
  ask: "Dini membuat penunjuk arah dengan tabel baru. Dini mau panahnya ke kanan.",
  more: "Dini memilih 01.", task: "Kirim, lalu lihat panahnya.",
  display: sign(1, null), says: "Pakai tabel baru.",
  moves: [{ label: "Kirim 01", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "01 sampai. Panahnya malah ke kiri.", task: "Buka tabel Dini dan tabel penunjuk arah, lalu cari sebabnya.",
    display: sign(1, 1), says: "Lho, ke kiri?", moves: [{ label: "Buka kedua tabel", next: () => diagnose(0) }],
  }) }],
});

function diagnose(misses: number, hinted = false): Experiment {
  const { goal, sent, swap } = cases[misses%cases.length]!, code = codeOf(sent);
  const theirs = swap === undefined ? signTable : swapped(signTable, sent, swap), shown = swap ?? sent;
  const show = (...look: number[]) => compare(["Dini", "Penunjuk"], signTable, theirs, [`Mau ${toward(goal)}`, `Kirim ${code}`], look);
  const fact = swap === undefined ? `Di kedua tabel ${code} berarti ${toward(sent)}, padahal Dini mau ${toward(goal)}.`
    : `Di tabel Dini ${code} berarti ${toward(sent)}, di tabel penunjuk ${toward(shown)}.`;
  const miss = (label: string, thought: string, more: string) => ({ label, assessment: { thought: `Dini mau ${toward(goal)} dan mengirim ${code}. ${thought}`, truth: fact }, next: (): Experiment => ({
    ask: fact, more, display: show(sent), says: "Cek baris itu.", moves: [{ label: "Coba kasus lain", next: () => diagnose(misses+1) }],
  }) });
  const pattern = "Dini salah pilih pola", table = "Tabelnya berbeda";
  return {
    ask: `Dini mau ${toward(goal)}, lalu mengirim ${code}. Panahnya ${toward(shown)}.`,
    more: "Cocokkan dengan kedua tabel.", task: "Apa sebabnya?",
    display: show(), says: "Salahnya di mana?",
    moves: [
      swap === undefined ? { label: pattern, assessment: "correct", next: () => resend(goal, sent) }
        : miss(pattern, "Pola itu salah pilih.", "Menurut tabel Dini polanya sudah tepat. Yang berbeda aturan di penunjuk."),
      swap === undefined ? miss(table, "Tabel penunjuk berbeda dari tabel Dini.", "Semua baris di kedua tabel sama. Periksa pola yang dipilih Dini.")
        : { label: table, assessment: "correct", next: () => ({
          ask: fact, more: "Polanya sudah tepat menurut tabel Dini.", task: "Samakan aturan di penunjuk.", display: show(sent, swap), says: "Tabelnya beda!",
          moves: [{ label: "Samakan tabel", next: () => ({
            ask: "Sekarang kedua tabel sama.", task: `Kirim ${code} sekali lagi.`,
            display: compare(["Dini", "Penunjuk"], signTable, signTable, [`Mau ${toward(goal)}`, "Tabel sudah sama"]), says: "Coba lagi.",
            moves: [{ label: `Kirim ${code} lagi`, next: () => solved(goal) }],
          }) }],
        }) },
      misses >= 2 && !hinted ? { label: "Minta petunjuk", assessment: "hint", next: () => ({
        ask: `Dini mau ${toward(goal)}. Cari dulu pola untuk itu di tabel Dini.`,
        more: `Kalau polanya bukan ${code}, periksa pilihan Dini. Kalau sama, bandingkan baris itu di tabel penunjuk.`,
        display: show(goal), says: "Tujuannya dulu.", moves: [{ label: "Kembali ke kasus", next: () => diagnose(misses, true) }],
      }) } : miss("Penunjuknya rusak", "Penunjuk arahnya rusak.", `Penunjuk mengikuti tabelnya sendiri. Di sana ${code} memang berarti ${toward(shown)}.`),
    ],
  };
}

const resend = (goal: number, sent: number): Experiment => ({
  ask: `Di kedua tabel ${codeOf(sent)} berarti ${toward(sent)}. Penunjuknya sudah mengikuti aturan.`,
  task: `Atur lampu untuk ${toward(goal)}, lalu kirim ulang.`,
  feedback: "right", ...tuned(goal, sent),
});
/** The drawing and the buttons of the lamps that Dini sets again. */
function tuned(goal: number, value: number) {
  return {
    says: "Kuganti polanya.",
    display: boardLabel(picture(<Bench lamps={value} list={signTable.map((word, i) => ({ word, code: codeOf(i) }))} />,
      `${lampsOf(value)} Tabel. ${signTable.map((word, i) => codeOf(i) + " " + word).join(", ")}.`), `Mau ${toward(goal)}`, `Lampu ${codeOf(value)}`),
    moves: [...switches(value, next => retune(goal, next)), { label: "Kirim " + codeOf(value), next: (): Experiment => value === goal ? solved(goal) : {
      feedback: "seen", ask: `${codeOf(value)} terkirim. Panahnya ${toward(value)}.`, more: `Dini mau ${toward(goal)}.`, task: `Cari barisnya di tabel, lalu atur lampu lagi.`,
      display: sign(value, value), says: "Belum ke sana.", moves: [{ label: "Atur lampu", next: () => retune(goal, value) }],
    } }],
  };
}
const retune = (goal: number, value: number): Experiment => ({
  ask: `Dini mau panahnya ${toward(goal)}.`, task: "Baca tabelnya, atur kedua lampu, lalu tekan Kirim.", ...tuned(goal, value),
});
const solved = (goal: number): Experiment => ({
  feedback: "seen", mood: "Senang", ask: `${codeOf(goal)} terkirim. Panahnya ${toward(goal)}, sesuai tujuan Dini.`,
  more: "Kalau pesan meleset, periksa dua hal, yaitu pola yang terkirim dan tabel yang dipakai penerima.",
  display: sign(goal, goal), says: "Sampai tujuan!", complete: true,
});

export const DataDigitalCoba = trials("coba", 1, meetBits, lend, fivePlans, signpost);
