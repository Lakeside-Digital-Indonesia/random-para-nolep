import { type ReactNode, useLayoutEffect, useRef } from "react";
import { trials } from "../../lessons/dasar";
import type { Told } from "../../lessons/Experiment";
import type { Display, Experiment } from "../../lessons/Experiment";
import { motionLoop } from "../../lib/motion";
import { type Palette, usePalette } from "../../lib/palette";
import { isCalm, useSettings } from "../../lib/settings";
import { Drawing } from "../Props";
import css from "../Comic.module.css";

type Op = "+" | "−";
const opName = { "+": "tambah", "−": "kurang" } as const;
const apply = (op: Op, a: number, b: number) => op === "+" ? a + b : a - b;

type Box = "store" | "extra" | "cpu" | "screen";
/** What stands in each box right now. The CPU fills up as it reads, takes its instruction and works it out. */
type Trace = { store: number; extra: number; cpu?: { a: number; b: number; op?: Op; result?: number }; screen: number };
type Flight = { from: Box; to: Box; count: number; tone: "--accent" | "--signal" };
type Marks = {
  /** The box that just changed. */
  fresh?: Box;
  /** The box a hint points at. */
  look?: Box;
  /** Boxes nobody has looked into yet. */
  hidden?: Box[];
  /** Values on their way from one box to another, one dot a point. */
  fly?: Flight[];
};

const place: Record<Box, [x: number, y: number, wide: number, high: number]> = {
  store: [6, 16, 96, 74], extra: [6, 100, 96, 74], cpu: [116, 16, 188, 158], screen: [318, 38, 96, 114],
};
const centre = (box: Box): [number, number] => [place[box][0] + place[box][2]/2, place[box][1] + place[box][3]/2];

const TRIP = 520, GAP = 70;
/** Where dot `i` of a flight is, `elapsed` ms after the first one left. Null before it leaves and once it has arrived. */
function dotAt(elapsed: number, i: number, from: [number, number], to: [number, number]): [number, number] | null {
  const t = (elapsed - i*GAP)/TRIP;
  if (t <= 0 || t >= 1) return null;
  const ease = t*t*(3 - 2*t);
  return [from[0] + (to[0] - from[0])*ease, from[1] + (to[1] - from[1])*ease + Math.sin(Math.PI*t)*(i%2 ? 12 : -12)];
}
const flightTime = (flights: Flight[]) => Math.max(0, ...flights.map(({ count }) => TRIP + (count - 1)*GAP));

function paint(ctx: CanvasRenderingContext2D, colours: Palette, flights: Flight[], elapsed: number) {
  ctx.setTransform(3, 0, 0, 3, 0, 0);
  ctx.clearRect(0, 0, 420, 180);
  ctx.lineWidth = 2;
  ctx.strokeStyle = colours["--ink-strong"];
  for (const { from, to, count, tone } of flights) for (let i = 0; i < count; i++) {
    const dot = dotAt(elapsed, i, centre(from), centre(to));
    if (!dot) continue;
    ctx.beginPath();
    ctx.arc(dot[0], dot[1], 8, 0, 2*Math.PI);
    ctx.fillStyle = colours[tone];
    ctx.fill();
    ctx.stroke();
  }
}

/** Only the dots in flight. Every number stays in the drawing underneath, so with motion off nothing is missing. */
function Dots({ flights }: { flights: Flight[] }) {
  const ref = useRef<HTMLCanvasElement>(null), colours = usePalette(), { motion } = useSettings();
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d");
    if (!ctx) return;
    const start = performance.now(), length = flightTime(flights);
    let moving = !isCalm();
    const loop = motionLoop(1000/30, () => moving, () => {
      const elapsed = performance.now() - start;
      moving = !isCalm() && elapsed < length;
      paint(ctx, colours, moving ? flights : [], elapsed);
    });
    loop.refresh();
    return loop.stop;
  }, [flights, colours, motion]);
  return <div className={css.camera}><canvas ref={ref} width="1260" height="540" aria-hidden="true" style={{ width: "100%", height: "100%", objectFit: "contain" }} /></div>;
}

const big = (x: number, y: number, text: ReactNode) => <text x={x} y={y} fontSize="38" fontWeight="bold" stroke="none" textAnchor="middle">{text}</text>;

function boxes({ store, extra, cpu, screen }: Trace, extraName: string, { fresh, look, hidden = [] }: Marks) {
  const box = (id: Box, title: string, body: ReactNode) => {
    const [x, y, wide, high] = place[id], lit = look === id, dark = hidden.includes(id);
    return <g transform={`translate(${x} ${y})`}>
      <rect width={wide} height={high} rx="6" strokeWidth={lit ? 5 : 3} strokeDasharray={dark ? "7 6" : undefined}
        fill={lit ? "var(--tone-hint)" : fresh === id ? "var(--accent)" : "var(--text)"} />
      {lit && <path d={`M${wide/2 - 8}-14h16l-8 9z`} stroke="none" />}
      <text x={wide/2} y="23" fontSize="20" fontWeight="bold" stroke="none" textAnchor="middle">{title}</text>
      {dark ? big(wide/2, high/2 + 24, "?") : body}
    </g>;
  };
  return <>
    <path d="M146 8v8m32-8v8m32-8v8m32-8v8m32-8v8M146 174v6m32-6v6m32-6v6m32-6v6m32-6v6" fill="none" strokeWidth="4" />
    {box("store", "Catatan", big(48, 63, store))}
    {box("extra", extraName, big(48, 63, extra))}
    {box("cpu", "CPU", cpu && <>
      {big(42, 88, cpu.a)}{cpu.op && big(94, 88, cpu.op)}{big(146, 88, cpu.b)}
      {cpu.result !== undefined && big(94, 140, "= " + cpu.result)}
    </>)}
    {box("screen", "Layar", <>{big(48, 78, screen)}<path d="M30 114v10m36-10v10M20 126h56" fill="none" strokeWidth="4" /></>)}
  </>;
}

/** One or two boxes drawn large, for a panel of the recap. The view is 240 by 180. */
export function tiles(...cells: [title: string, ...lines: (string | number)[]][]) {
  const wide = cells.length === 1 ? 204 : 108;
  return <>{cells.map(([title, ...lines], i) => <g key={title} transform={`translate(${cells.length === 1 ? 18 : 8 + i*116} 14)`}>
    <rect width={wide} height="152" rx="8" strokeWidth="4" fill="var(--text)" />
    <text x={wide/2} y="32" fontSize="22" fontWeight="bold" stroke="none" textAnchor="middle">{title}</text>
    {lines.map((line, j) => <text key={j} x={wide/2} y={lines.length === 1 ? 112 : 86 + j*50} fontSize={lines.length === 1 ? 68 : 46} fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>)}
  </g>)}</>;
}

/**
 * The drawing is hidden from screen readers, so the label says every value. The strip under it names the instruction
 * of the moment and the two values to compare, short enough to stay on one line on a small phone with large letters.
 */
function trace(now: Trace, extraName = "Baru", marks: Marks = {}): Display {
  const { store, extra, cpu, screen } = now, { hidden = [], fly = [] } = marks, art = boxes(now, extraName, marks);
  const inside = hidden.includes("cpu") ? "CPU belum diperiksa."
    : !cpu ? "CPU belum membaca apa pun."
    : !cpu.op ? `CPU membaca ${cpu.a} dan ${cpu.b}.`
    : cpu.result === undefined ? `CPU membaca ${cpu.a} dan ${cpu.b}, instruksinya ${opName[cpu.op]}.`
    : `CPU menjalankan instruksi ${opName[cpu.op]}: ${cpu.a} ${cpu.op} ${cpu.b} = ${cpu.result}.`;
  const kept = hidden.includes("store") ? "Catatan belum diperiksa" : "Catatan " + store;
  return {
    art: fly.length ? <><Drawing view="0 0 420 180">{art}</Drawing><Dots flights={fly} /></> : art, canvas: fly.length > 0,
    label: `${kept}. ${extraName} ${extra}. ${inside} Layar ${screen}.`,
    legend: [hidden.includes("store") ? "Catatan ?" : "Catatan " + store,
      ...(hidden.includes("cpu") ? ["Instruksi ?"] : cpu?.op ? [opName[cpu.op]] : []), "Layar " + screen],
  };
}

const BONUS = { store: 6, extra: 2, screen: 6 };

/** One press, one step. The words say the value and the instruction of the moment, so nothing depends on the dots. */
function walk(at: number): Experiment {
  const read = { a: 6, b: 2 }, steps: [ask: string, told: Told, says: string, go: string, display: Display][] = [
    ["Bagian HP yang menjalankan [instruksi] disebut [CPU].",
      { more: "Titik tadi mewakili nilai, jadi enam titik kini ditulis 6.", task: "Tekan “Baca nilai”." }, "Pelan-pelan, ya.", "Baca nilai",
      trace(BONUS)],
    ["CPU membaca dua nilai: catatan poin 6 dan poin baru 2. Belum ada yang dihitung.",
      { task: "Tekan “Ambil instruksi”, dan lihat tanda yang muncul di antara 6 dan 2." }, "Baru dibaca.", "Ambil instruksi",
      trace({ ...BONUS, cpu: read }, "Baru", { fresh: "cpu", fly: [{ from: "store", to: "cpu", count: 6, tone: "--accent" }, { from: "extra", to: "cpu", count: 2, tone: "--signal" }] })],
    ["Game memberi instruksi tambah. Nilainya masih 6 dan 2.",
      { task: "Tekan “Hitung” supaya CPU menjalankan instruksi itu." }, "Tambah, ya.", "Hitung",
      trace({ ...BONUS, cpu: { ...read, op: "+" } }, "Baru", { fresh: "cpu" })],
    ["CPU menghitung 6 + 2 = 8. Hasil itu baru ada di CPU. Catatan dan layar masih 6.",
      { task: "Tekan “Catat hasil” supaya game mengingatnya." }, "Layarku masih enam.", "Catat hasil",
      trace({ ...BONUS, cpu: { ...read, op: "+", result: 8 } }, "Baru", { fresh: "cpu" })],
    ["Catatan poin diganti jadi 8. Layar belum ikut, masih 6.",
      { task: "Tekan “Tampilkan” supaya layar membaca catatan." }, "Sedikit lagi.", "Tampilkan",
      trace({ ...BONUS, store: 8, cpu: { ...read, op: "+", result: 8 } }, "Baru", { fresh: "store", fly: [{ from: "cpu", to: "store", count: 8, tone: "--accent" }] })],
    ["Layar membaca catatan dan menampilkan 8. Urutannya: baca, ambil instruksi, hitung, catat, tampilkan.",
      { task: "Tekan “Ronde baru” untuk mencoba instruksi lain." }, "Delapan!", "Ronde baru",
      trace({ store: 8, extra: 2, cpu: { ...read, op: "+", result: 8 }, screen: 8 }, "Baru", { fresh: "screen", fly: [{ from: "store", to: "screen", count: 8, tone: "--accent" }] })],
  ];
  const [ask, told, says, go, display] = steps[at]!;
  return {
    feedback: at ? "seen" : null, mood: at === 5 ? "Senang" : "Biasa", ask, ...told, says, display,
    moves: [{ label: go, next: () => at === 5 ? predict() : walk(at + 1) }],
  };
}

/** The guess is judged by the next press, which is the CPU working it out. */
function predict(): Experiment {
  const wrong: Record<number, { thought: string; truth: string }> = {
    8: { thought: "Dengan nilai 6 dan 2, hasil hitung CPU tetap 8 walau instruksinya kurang.", truth: "Instruksi kurang menghitung 6 − 2 = 4. Nilai yang sama memberi hasil lain kalau instruksinya lain." },
    6: { thought: "Instruksi kurang tidak mengubah poin 6.", truth: "CPU menjalankan instruksi kurang pada 6 dan 2, jadi hasilnya 4." },
  };
  return {
    feedback: "guess",
    ask: "Ronde baru. CPU sudah membaca 6 dan 2, lalu mengambil instruksi kurang.",
    task: "Tebak hasil hitungnya sebelum CPU menjalankan.",
    display: trace({ ...BONUS, cpu: { a: 6, b: 2, op: "−" } }), says: "Sekarang kurang.",
    moves: [8, 4, 6].map(n => ({ label: "Hasil " + n, assessment: wrong[n] ?? "correct" as const, next: (): Experiment => ({
      ask: "CPU menghitung 6 − 2 = 4. Catatan dan layar masih 6.",
      more: "Ronde tadi, dengan 6 dan 2 juga, hasilnya 8.", task: "Tekan “Bandingkan”.",
      display: trace({ ...BONUS, cpu: { a: 6, b: 2, op: "−", result: 4 } }, "Baru", { fresh: "cpu" }), says: n === 4 ? "Tepat empat." : "Ternyata empat.",
      moves: [{ label: "Bandingkan", next: () => why("Apa bedanya?") }],
    }) })),
  };
}

/** `slip` says what was wrong with the part just picked. */
function why(says: string, slip?: string): Experiment {
  const again = (text: string) => () => why("Bukan itu.", text);
  return {
    ask: slip ?? "Dua ronde membaca 6 dan 2. Tadi hasilnya 8, sekarang 4.",
    more: slip && "Di ronde tadi isinya 6 + 2 = 8.", task: "Pilih bagian yang membuat hasilnya berbeda.",
    display: trace({ ...BONUS, cpu: { a: 6, b: 2, op: "−", result: 4 } }), says,
    moves: [
      { label: "Nilai yang dibaca", assessment: {
        thought: "Hasil hitung berubah dari 8 ke 4 karena nilai yang dibaca CPU berbeda.",
        truth: "Nilai yang dibaca tetap 6 dan 2. Yang berbeda instruksinya: kurang, bukan tambah.",
      }, next: again("Nilai yang dibaca tetap 6 dan 2, sama seperti ronde tadi.") },
      { label: "CPU menebak maunya Dini", assessment: {
        thought: "Hasil hitung berubah karena CPU menebak apa yang diinginkan Dini.",
        truth: "CPU tidak tahu keinginan Dini. Ia menjalankan instruksi dari game, dan kali ini instruksinya kurang.",
      }, next: again("CPU tidak menebak. Ia hanya menjalankan apa yang diberikan game.") },
      { label: "Instruksi yang diambil", assessment: "correct", next: () => ({
        ask: "Instruksinya yang berbeda. Dengan 6 dan 2, tambah menghasilkan 8 dan kurang menghasilkan 4.",
        more: "CPU tidak memilih sendiri. Game menentukan instruksinya, lalu CPU menjalankannya.",
        display: trace({ ...BONUS, cpu: { a: 6, b: 2, op: "−", result: 4 } }), says: "CPU nurut saja.", complete: true,
      }) },
    ],
  };
}

/** The fitting instruction changes sides after a miss, so switching to the other button is not enough. */
const events = [
  { deed: "membeli topi seharga 2 poin", what: "Dini belanja", store: 6, extra: 2, op: "−", name: "Harga" },
  { deed: "mendapat 3 poin", what: "Dini dapat poin", store: 4, extra: 3, op: "+", name: "Baru" },
  { deed: "membeli kacamata seharga 3 poin", what: "Dini belanja", store: 7, extra: 3, op: "−", name: "Harga" },
] as const;
const verb = { "+": "Tambah", "−": "Kurangi" } as const;

function choose(misses: number, hinted = false): Experiment {
  const { deed, store, extra, op, name } = events[misses % events.length]!;
  return {
    ask: "Poin Dini " + store + ". Ia " + deed + ".",
    task: "Pilih instruksi yang harus diberikan game ke CPU.",
    display: trace({ store, extra, screen: store }, name, hinted ? { look: "extra" } : {}), says: hinted ? "Naik atau turun?" : op === "+" ? "Dapat poin!" : "Aku mau beli.",
    moves: [
      ...(["+", "−"] as const).map(picked => ({
        label: verb[picked] + " " + extra, next: () => ran(misses, picked, hinted),
        assessment: picked === op ? "correct" as const : {
          thought: "Dini " + deed + ", jadi game memberi instruksi " + opName[picked] + " " + extra + ".",
          truth: "Instruksi " + opName[picked] + " mengubah poin dari " + store + " ke " + apply(picked, store, extra) + ". Yang cocok instruksi " + opName[op] + ": " + store + " " + op + " " + extra + " = " + apply(op, store, extra) + ".",
        },
      })),
      ...(misses >= 2 && !hinted ? [{ label: "Minta petunjuk", assessment: "hint" as const, next: () => ({
        ask: "Lihat kejadiannya dulu. Sesudah ini, poin Dini harusnya naik atau turun?",
        more: "Kembali ke ronde ini. Tambah menaikkan nilai, kurang menurunkannya.",
        display: trace({ store, extra, screen: store }, name, { look: "extra" }), says: "Hmm, yang mana?",
        moves: [{ label: "Kembali ke ronde", next: () => choose(misses, true) }],
      }) }] : []),
    ],
  };
}

function ran(misses: number, picked: Op, hinted: boolean): Experiment {
  const { what, store, extra, op, name } = events[misses % events.length]!, result = apply(picked, store, extra);
  const display = trace({ store: result, extra, cpu: { a: store, b: extra, op: picked, result }, screen: result }, name, { fresh: "cpu" });
  const done = "CPU menjalankan instruksi " + opName[picked] + ": " + store + " " + picked + " " + extra + " = " + result + ". ";
  if (picked === op) return {
    ask: done + "Catatan dan layar ikut jadi " + result + ".",
    more: op === "+" ? "Poinnya bertambah, jadi instruksinya tambah. Game yang memilih, CPU yang menjalankan." : "Belanja mengurangi poin, jadi instruksinya kurang. Game yang memilih, CPU yang menjalankan.",
    display, says: op === "+" ? "Naik!" : "Sisa " + result + ".", complete: true,
  };
  return {
    ask: done + what + ", tapi poinnya malah " + (picked === "+" ? "naik." : "turun."),
    more: "CPU tidak tahu kejadiannya, jadi pilih dari apa yang dialami Dini.", task: "Coba ronde lain.",
    display, says: picked === "+" ? "Kok malah naik?" : "Kok malah turun?",
    moves: [{ label: "Ronde lain", next: () => choose(misses + 1, hinted) }],
  };
}

/** Two rounds that end with the same number on the screen. Only the values in between tell them apart. */
const rounds = {
  A: { start: "Ronde A. Poin 6 ditambah 2 poin harusnya 8, tapi layar menampilkan 6.", now: { store: 8, extra: 2, cpu: { a: 6, b: 2, op: "+", result: 8 }, screen: 6 }, first: "screen" },
  B: { start: "Ronde B. Poin 7 ditambah 1 poin harusnya 8, tapi layar juga menampilkan 6.", now: { store: 6, extra: 1, cpu: { a: 7, b: 1, op: "−", result: 6 }, screen: 6 }, first: "cpu" },
} as const;
type Round = keyof typeof rounds;
type Part = "cpu" | "store" | "screen";
const parts: [Part, string][] = [["cpu", "Hitungan di CPU"], ["store", "Catatan poin"], ["screen", "Tampilan layar"]];
/** What the learner thought, what is true, and what to say on the page. */
const slips: Record<Round, Partial<Record<Part, [thought: string, truth: string, slip: string]>>> = {
  A: {
    cpu: ["Di ronde A, layar menampilkan 6 karena CPU salah menghitung.", "CPU menghitung 6 + 2 = 8 dan catatan sudah 8. Layar yang belum diperbarui.", "CPU menghitung 6 + 2 = 8, sesuai harapan."],
    store: ["Di ronde A, hasil hitung belum masuk ke catatan poin.", "Catatan poin sudah 8, sama dengan hasil hitung. Layar yang belum diperbarui.", "Catatan poin sudah 8, sama dengan hasil hitung."],
  },
  B: {
    store: ["Di ronde B, catatan poin yang pertama kali salah.", "Catatan menyalin hasil hitung, yaitu 6. Yang lebih dulu salah hitungan 7 − 1, karena instruksinya kurang.", "Catatan berisi 6, sama dengan hasil hitung. Catatan hanya menyalin."],
    screen: ["Di ronde B, layar belum diperbarui seperti di ronde A.", "Layar menampilkan catatan terbaru, yaitu 6. Yang lebih dulu salah hitungan 7 − 1, karena instruksinya kurang.", "Layar menampilkan 6, sama dengan catatan. Layar sudah diperbarui."],
  },
};

/** Both boxes have to be opened before the page asks, so the evidence is in sight when it does. */
function inspect(round: Round, seen: Part[] = [], slip?: string): Experiment {
  const { start, now } = rounds[round], { cpu, store } = now, last = seen.at(-1);
  const open = (["cpu", "store"] as const).filter(part => !seen.includes(part));
  const found = last === "cpu" ? "Di CPU tertulis " + cpu.a + " " + cpu.op + " " + cpu.b + " = " + cpu.result + "." : "Catatan poin berisi " + store + ".";
  return {
    feedback: slip ? undefined : last ? "seen" : null,
    ask: slip ?? (last ? found : start),
    more: slip && "Urutkan dari CPU ke layar.",
    task: slip ? "Pilih bagian pertama yang angkanya bukan 8."
      : open.length === 2 ? "Periksa isi CPU dan catatan poin sebelum menyimpulkan."
      : open.length ? "Periksa juga " + (open[0] === "cpu" ? "isi CPU." : "catatan poin.")
      : "Pilih bagian pertama yang angkanya tidak cocok dengan 8.",
    display: trace(now, "Baru", { hidden: open, fresh: slip ? undefined : last }), says: slip ? "Cek lagi." : last ? "Hmm." : "Enam lagi?",
    moves: open.length ? open.map(part => ({ label: part === "cpu" ? "Periksa CPU" : "Periksa catatan", next: () => inspect(round, [...seen, part]) }))
      : parts.map(([part, label]) => {
        const miss = slips[round][part];
        if (!miss) return { label, assessment: "correct" as const, next: () => located(round) };
        return { label, assessment: { thought: miss[0], truth: miss[1] }, next: () => inspect(round, seen, miss[2]) };
      }),
  };
}

function located(round: Round): Experiment {
  const { now } = rounds[round];
  if (round === "B") return {
    ask: "Game memberi instruksi kurang, padahal Dini mendapat poin. CPU menjalankannya: 7 − 1 = 6.",
    more: "Layar dua ronde tadi sama-sama 6, tapi salahnya di tempat berbeda.", task: "Buka kasus toko.",
    display: trace(now, "Baru", { fresh: "cpu" }), says: "Layarnya sama, lho.",
    moves: [{ label: "Buka kasus toko", next: () => stock(0) }],
  };
  return {
    ask: "Hitungan dan catatan sudah 8. Hanya layar yang masih menampilkan angka lama.",
    more: "Jangan hitung lagi, karena 2 poin itu sudah tercatat.", task: "Tekan “Tampilkan ulang”.",
    display: trace(now, "Baru", { fresh: "screen" }), says: "Layarnya telat.",
    moves: [{ label: "Tampilkan ulang", next: () => ({
      feedback: "seen", mood: "Senang",
      ask: "Layar membaca catatan dan menampilkan 8. Tidak ada yang dihitung ulang, jadi 2 poin itu tidak masuk dua kali.",
      more: "Layarnya juga pernah menampilkan 6.", task: "Buka ronde B.",
      display: trace({ ...now, screen: 8 }, "Baru", { fresh: "screen", fly: [{ from: "store", to: "screen", count: 8, tone: "--accent" }] }), says: "Nah, delapan.",
      moves: [{ label: "Buka ronde B", next: () => inspect("B") }],
    }) }],
  };
}

/** A shop counter, with the fault moving between the screen and the instruction after each miss. */
const cases = [
  { said: "stok 7, datang 3 buku, harusnya 10. Penghitung menampilkan 7.", old: 7, extra: 3, name: "Datang", should: "+", fault: "screen" },
  { said: "stok 8, terjual 3 buku, harusnya 5. Penghitung menampilkan 11.", old: 8, extra: 3, name: "Terjual", should: "−", fault: "cpu" },
  { said: "stok 5, datang 4 buku, harusnya 9. Penghitung menampilkan 5.", old: 5, extra: 4, name: "Datang", should: "+", fault: "screen" },
] as const;
type Fix = "show" | "again" | "redo";
type Move = Extract<Experiment, { moves: unknown }>["moves"][number];
const fixes: [Fix, string][] = [["show", "Tampilkan ulang catatan"], ["again", "Jalankan instruksi lagi"], ["redo", "Ganti instruksinya"]];

/** Where the model ends: a dot is a value and not a signal, and one event in a game is far more than one instruction. */
function limits(display: Display): Experiment {
  return {
    ask: "Angka dan titik di gambar hanya mewakili nilai, bukan sinyal satu per satu.",
    more: "Di HP sungguhan, satu kejadian begini dikerjakan lewat banyak instruksi kecil.",
    display, says: "Oh, begitu.", complete: true,
  };
}
const CLOSE = { more: "Ada satu catatan soal gambarnya.", task: "Tekan “Tutup kasus”." };

function stock(misses: number): Experiment {
  const { said, old, extra, name, fault } = cases[misses % cases.length]!, kept = old + extra;
  const cpu = { a: old, b: extra, op: "+", result: kept } as const, screen = fault === "screen" ? old : kept;
  return {
    ask: "Penghitung stok toko buku: " + said,
    task: "Baca jejaknya, lalu pilih satu perbaikan.",
    display: trace({ store: kept, extra, cpu, screen }, name), says: misses ? "Yang ini beda." : "Sekarang toko buku.",
    moves: fixes.map(([fix, label]) => ({ label, ...repair(misses, fix) })),
  };
}

/** Every repair is run, so a wrong one shows what it does to the count. The next case starts from its own numbers. */
function repair(misses: number, fix: Fix): Pick<Move, "assessment" | "next"> {
  const { old, extra, name, should, fault } = cases[misses % cases.length]!, kept = old + extra, right = apply(should, old, extra);
  const other = { label: "Kasus lain", next: () => stock(misses + 1) };
  if (fix === "show") {
    const display = trace({ store: kept, extra, cpu: { a: old, b: extra, op: "+", result: kept }, screen: kept }, name,
      { fresh: "screen", fly: [{ from: "store", to: "screen", count: kept, tone: "--accent" }] });
    if (fault === "screen") return { assessment: "correct", next: () => ({
      ask: "Penghitung membaca catatan dan menampilkan " + kept + ". Tidak ada yang dihitung lagi, jadi " + extra + " buku itu tidak masuk dua kali.",
      ...CLOSE, display, says: "Stoknya pas.",
      moves: [{ label: "Tutup kasus", next: () => limits(trace({ store: kept, extra, cpu: { a: old, b: extra, op: "+", result: kept }, screen: kept }, name)) }],
    }) };
    return { assessment: {
      thought: "Penghitung menampilkan " + kept + " karena layarnya belum diperbarui.",
      truth: "Layar sudah sama dengan catatan, yaitu " + kept + ". Yang salah hitungannya: tambah dipakai saat buku terjual.",
    }, next: () => ({
      ask: "Penghitung membaca catatan lagi dan tetap menampilkan " + kept + ". Catatannya sendiri yang keliru.",
      task: "Coba kasus lain, dan cari angka pertama yang tidak cocok, mulai dari CPU.",
      display, says: "Masih sama.", moves: [other],
    }) };
  }
  if (fix === "again") {
    const twice = kept + extra;
    return { assessment: fault === "screen" ? {
      thought: "Penghitung masih " + old + ", jadi instruksi tambah " + extra + " perlu dijalankan sekali lagi.",
      truth: "Catatan sudah " + kept + ". Menambah lagi membuatnya " + twice + ", padahal buku yang datang hanya " + extra + ". Cukup tampilkan ulang catatannya.",
    } : {
      thought: "Instruksi tambah " + extra + " perlu dijalankan sekali lagi supaya stok benar.",
      truth: "Tambah yang membuat stok keliru. Menjalankannya lagi menghasilkan " + twice + ", makin jauh dari " + right + ".",
    }, next: () => ({
      ask: "Instruksi tambah jalan lagi dari catatan: " + kept + " + " + extra + " = " + twice + ". " +
        (fault === "screen" ? "Buku yang datang hanya " + extra + ", tapi stok naik " + 2*extra + "." : "Makin jauh dari " + right + "."),
      task: fault === "screen" ? "Coba kasus lain, dan cek dulu apakah catatannya sudah benar." : "Coba kasus lain, dan lihat dulu apakah instruksinya cocok dengan kejadiannya.",
      display: trace({ store: twice, extra, cpu: { a: kept, b: extra, op: "+", result: twice }, screen: twice }, name, { fresh: "cpu" }),
      says: "Kebanyakan!", moves: [other],
    }) };
  }
  const swapped = apply("−", old, extra), display = trace({ store: swapped, extra, cpu: { a: old, b: extra, op: "−", result: swapped }, screen: swapped }, name, { fresh: "cpu" });
  const redone = "Instruksi diganti kurang dan dihitung dari stok awal: " + old + " − " + extra + " = " + swapped + ". ";
  if (fault === "cpu") return { assessment: "correct", next: () => ({
    ask: redone + "Catatan dan penghitung ikut jadi " + swapped + ".",
    ...CLOSE, display, says: "Stoknya pas.",
    moves: [{ label: "Tutup kasus", next: () => limits(trace({ store: swapped, extra, cpu: { a: old, b: extra, op: "−", result: swapped }, screen: swapped }, name)) }],
  }) };
  return { assessment: {
    thought: "Penghitung masih " + old + " karena instruksinya keliru, jadi tambah perlu diganti kurang.",
    truth: "Tambah sudah cocok untuk buku yang datang, dan hasilnya " + kept + " sudah tercatat. Yang tertinggal hanya layar.",
  }, next: () => ({
    ask: redone + "Bukunya datang, tapi stok malah turun.",
    task: "Coba kasus lain, dan lihat dulu apakah hitungan di CPU sudah cocok.",
    display, says: "Lho, berkurang?", moves: [other],
  }) };
}

export const ProsesorCoba = trials("coba", 2, () => walk(0), () => choose(0), () => inspect("A"));
