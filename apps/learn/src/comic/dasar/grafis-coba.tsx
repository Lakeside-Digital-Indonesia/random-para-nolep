import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { ALL, field } from "./grafis-kejadian";

/** What the CPU needs to prepare a job, and how many pixels the GPU takes in one turn. Numbers of this simulation only. */
export const SETUP = 2, MANY = 8;
export const shared = (pixels: number, many = MANY) => SETUP + Math.ceil(pixels/many);

const roles = ["GPU mengerjakan semuanya sendiri.", "CPU menyiapkan apa yang digambar, GPU menghitung pikselnya, layar menampilkan."] as const;
const setup = ["GPU langsung bekerja tanpa disiapkan.", "CPU menyiapkan instruksinya dulu, jadi gilirannya ikut dihitung."] as const;
const single = ["GPU mengerjakan satu piksel tiap giliran, sama seperti CPU.", "GPU mengerjakan banyak piksel dalam satu giliran."] as const;
const free = ["Pekerjaan bisa dibagi karena mudah.", "Pekerjaan bisa dibagi kalau tiap bagian tidak menunggu hasil bagian lain."] as const;
const always = ["GPU selalu lebih cepat.", "Hitung juga giliran menyiapkannya. Pekerjaan kecil bisa lebih singkat di CPU."] as const;
const never = ["GPU tidak pernah membantu.", "Kalau pikselnya banyak, giliran menyiapkannya tertutup."] as const;
const chain = ["Pekerjaan apa pun bisa dikerjakan sekaligus.", "Yang memerlukan hasil sebelumnya harus menunggu."] as const;
const cause = ["GPU yang lebih besar selalu mengurangi giliran.", "Lihat apakah pikselnya masih banyak dan apakah ada yang harus menunggu."] as const;

/* 1. Who prepares, who works out the pixels. */

const helper = (): Experiment => ({
  ask: "Di HP ada [GPU]. Di simulasi ini ia mengerjakan 8 piksel tiap giliran.", task: "[CPU] menyiapkan instruksinya dulu. Itu perlu 2 giliran.",
  display: field(0, 0, 0, "Belum dikerjakan"), says: "Ada yang bantu!",
  moves: [{ label: "Siapkan instruksi", next: () => ({
    feedback: "seen", ask: "CPU menyiapkan instruksi: semua piksel, tambah 50. Sudah 2 giliran.", task: "Belum ada piksel yang berubah. Sekarang GPU bisa mulai.",
    display: field(0, SETUP, 0, "Instruksi siap"), says: "Kok belum berubah?",
    moves: [{ label: "Jalankan GPU", next: () => ({
      feedback: "seen", ask: `GPU menyelesaikan ${ALL} piksel dalam 4 giliran. Dengan persiapannya, totalnya ${shared(ALL)}.`, task: "CPU asli juga bisa mengerjakan beberapa sekaligus, tapi GPU dibuat untuk jauh lebih banyak.",
      display: field(ALL, shared(ALL), MANY, "Semua selesai"), says: "Terang semua!",
      moves: [{ label: "Bagi tugasnya", next: () => quiz(jobs, "CPU menyiapkan instruksi, GPU menghitung banyak piksel, layar menampilkan hasilnya.", jobRight) }],
    }) }],
  }) }],
});
const WHO = ["CPU", "GPU", "Layar"];
function job(ask: string, spot: 0 | 1 | 2, misses: string[], found: string, says: string): Round {
  const rows = (look?: number) => sheet([["CPU", look === 0 ? "menyiapkan" : "?"], ["GPU", look === 1 ? "menghitung piksel" : "?"], ["Layar", look === 2 ? "menampilkan" : "?"]], look === undefined ? [] : Array.of(look), ["Bagian HP"]);
  return { ask, task: "Bagian mana yang mengerjakannya?", says, before: rows(), after: rows(spot), found, choices: WHO.map((who, i) => i === spot ? right(who) : wrong(who, misses[i]!, roles)) };
}
const jobs = [
  job("Topi Moci harus digambar. Bilangan untuk ratusan pikselnya belum dihitung.", 1, ["CPU cuma menyiapkan instruksinya. Pikselnya banyak, jadi dihitung GPU.", "", "Layar baru menampilkan sesudah bilangannya ada."], "GPU menghitung ratusan piksel topi itu.", "Topi baru!"),
  job("Dini menekan tombol lompat. Harus ditentukan dulu apa yang akan digambar.", 0, ["", "GPU baru bekerja sesudah instruksinya siap.", "Layar cuma menampilkan. Ia tidak menentukan gambarnya."], "CPU menyiapkan apa yang akan digambar.", "Lompat, Moci!"),
  job("Semua bilangan piksel sudah dihitung. Sekarang gambarnya harus terlihat.", 2, ["Tugas CPU sudah selesai sejak instruksinya siap.", "Tugas GPU sudah selesai, pikselnya sudah dihitung.", ""], "Layar menampilkan bilangan itu sebagai warna.", "Mana gambarnya?"),
];
const jobRight = (now: Round): Experiment => ({ ask: now.found, task: "Urutannya: CPU menyiapkan, GPU menghitung, layar menampilkan.", display: sheet([["CPU", "menyiapkan"], ["GPU", "menghitung piksel"], ["Layar", "menampilkan"]], [], ["Bagian HP"]), says: "Kerja bareng.", complete: true });

/* 2. Count the turns, and why they can be shared. */

const turns = (pixels: number, done: boolean): Display => sheet([["Menyiapkan", `${SETUP} giliran`], ["Menghitung", done ? `${shared(pixels) - SETUP} giliran` : `${pixels} piksel`], ["Semuanya", done ? `${shared(pixels)} giliran` : "?"]], done ? [2] : [], ["GPU: 8 piksel tiap giliran"]);
function tally(pixels: number, says: string, spot: 0 | 1 | 2): Round {
  const sum = shared(pixels), others = [wrong(`${sum-SETUP} giliran`, "2 giliran untuk menyiapkan belum dihitung.", setup), wrong(`${pixels} giliran`, "Itu kalau satu piksel tiap giliran.", single)];
  return { ask: `Sekarang gambarnya ${pixels} piksel. CPU menyiapkan 2 giliran, lalu GPU mengerjakan 8 piksel tiap giliran.`, task: "Berapa giliran semuanya?", says, before: turns(pixels, false), after: turns(pixels, true),
    found: `${pixels} ÷ 8 = ${sum-SETUP} giliran, ditambah 2 jadi ${sum}.`, choices: [...others.slice(0, spot), right(`${sum} giliran`), ...others.slice(spot)] };
}
const tallies = () => quiz([tally(48, "Lebih besar, nih.", 1), tally(16, "Yang ini kecil.", 0), tally(24, "Kalau segini?", 2)], "Bagi jumlah piksel dengan 8. Lalu tambahkan 2 giliran untuk menyiapkan.", tallyRight);
const tallyRight = (now: Round): Experiment => ({ ask: now.found, task: "Delapan piksel selesai dalam giliran yang sama.", display: now.after, says: "Pas!", moves: [{ label: "Cari sebabnya", next: () => why(now) }] });
function why(now: Round, slip?: string): Experiment {
  const no = (label: string, miss: string) => ({ label, assessment: { thought: free[0], truth: free[1] }, next: () => why(now, miss) });
  return {
    feedback: slip ? "wrong" : null, ask: slip ?? now.found, task: "Kenapa 8 piksel bisa dikerjakan bersamaan?", display: now.after, says: slip ? "Bukan itu." : "Kenapa, ya?",
    moves: [
      no("Bilangannya sama semua", "Bilangannya berbeda-beda. Yang sama cuma instruksinya: tambah 50."),
      { label: "Tidak saling menunggu", assessment: "correct", next: () => ({
        ask: "Tiap piksel cukup memakai bilangannya sendiri. Tidak perlu hasil dari piksel lain.", task: "Karena itu urutannya bebas, dan boleh dikerjakan bersamaan.", display: now.after, says: "Bebas urutan.", complete: true,
      }) },
      no("GPU tidak menghitung", "GPU tetap menghitung, delapan piksel tiap giliran."),
    ],
  };
}

/* 3. When it does not help: a small job, and one that has to wait for itself. */

function choose(pixels: number, what: string, says: string, misses: [string, string, string]): Round {
  const alone = pixels, helped = shared(pixels), spot = alone < helped ? 0 : alone > helped ? 1 : 2;
  const rows = (known: boolean) => sheet(known ? [["Yang berubah", `${pixels} piksel`], ["CPU sendiri", `${alone} giliran`], ["Dibantu GPU", `${helped} giliran`]] : [["Yang berubah", `${pixels} piksel`], ["CPU tiap giliran", "1 piksel"], ["GPU tiap giliran", "8 piksel"], ["Persiapan GPU", "2 giliran"]], !known ? [] : spot === 2 ? [1, 2] : Array.of(spot+1), ["Bandingkan gilirannya"]);
  return { ask: `${what} Yang berubah ${pixels} piksel. Memakai GPU perlu 2 giliran persiapan.`, task: "Mana yang gilirannya lebih sedikit?", says, before: rows(false), after: rows(true), found: `CPU sendiri ${alone} giliran, dibantu GPU ${helped} giliran.`,
    choices: ["CPU sendiri", "Dibantu GPU", "Sama saja"].map((label, i) => i === spot ? right(label) : wrong(label, misses[i]!, i === 1 ? always : never)) };
}
const picks = () => quiz([
  choose(2, "Mata Moci berkedip.", "Kedip sedikit saja.", ["", "Menyiapkannya saja sudah 2 giliran, ditambah 1 untuk menghitung.", "Hitung dua-duanya. CPU 2 giliran, GPU 2 + 1."]),
  choose(40, "Latar game berganti jadi siang.", "Ganti latar!", ["CPU perlu satu giliran untuk tiap piksel, jadi 40.", "", "Hitung dua-duanya. CPU 40 giliran, GPU 2 + 5."]),
  choose(3, "Kumis Moci bergerak.", "Kumisnya goyang.", ["CPU 3 giliran, dan GPU juga 2 + 1.", "GPU 2 + 1 giliran, dan CPU juga 3.", ""]),
], "Untuk CPU, hitung satu giliran tiap piksel. Untuk GPU, bagi dengan 8, bulatkan ke atas, lalu tambah 2.", pickRight);
const pickRight = (now: Round): Experiment => ({ ask: now.found, task: "GPU tidak selalu lebih singkat. Untuk pekerjaan kecil, menyiapkannya bisa lebih lama dari mengerjakannya.", display: now.after, says: "Tergantung, ya.",
  moves: [{ label: "Hitung pantulan bola", next: () => quiz(balls, "Cari yang bahannya sudah ada. Pantulan kedua baru bisa dihitung sesudah pantulan pertama ketahuan.", ballRight) }] });
const HOPS = 4;
/** Heights of balls after each hop, half of the one before. What is not known yet is a question. */
function bounces(count: number, known: number): Display {
  const top = (180 - count*42)/2;
  return { ...picture(<>{Array.from({ length: count }, (_, row) => <g key={row} transform={`translate(8 ${top + row*42})`}>
    {Array.from({ length: HOPS+1 }, (_, i) => <g key={i} transform={`translate(${i*84} 0)`}>
      <rect width="62" height="36" rx="4" strokeWidth={i === known && known ? 5 : 2.5} strokeDasharray={i > known ? "6 5" : undefined} fill={i > known ? "var(--text)" : i === known && known ? "var(--tone-hint)" : "var(--accent)"} />
      <text x="31" y="27" fontSize="25" fontWeight="bold" stroke="none" textAnchor="middle">{i > known ? "?" : 160 / 2**i}</text>
      {i < HOPS && <path d="M65 18h15m-6-6l6 6l-6 6" fill="none" strokeWidth="3" />}
    </g>)}
  </g>)}</>, `${count} bola mulai dari tinggi 160. Tinggi yang sudah diketahui: ${Array.from({ length: known+1 }, (_, i) => 160 / 2**i).join(", ")}.`), legend: ["Awal", "Pantulan 1–4"] };
}
function ball(count: number, says: string, options: [number, string?][]): Round {
  return { ask: `${count === 1 ? "Satu bola" : `${count} bola`} jatuh dari tinggi 160. Tiap pantulan setengah dari yang sebelumnya.`, task: "Berapa tinggi yang bisa dihitung GPU di giliran pertamanya?", says, before: bounces(count, 0), after: bounces(count, 1), found: `Baru ${count} tinggi yang bisa dihitung, yaitu pantulan pertama${count === 1 ? "" : " tiap bola"}.`,
    choices: options.map(([value, miss]) => miss ? wrong(`${value} tinggi`, miss, chain) : right(`${value} tinggi`)) };
}
const balls = [
  ball(1, "Boing!", [[1], [4, "Pantulan kedua perlu hasil pantulan pertama, dan itu belum ada."], [8, "Tempatnya memang 8, tapi bahannya baru ada untuk 1."]]),
  ball(3, "Tiga bola!", [[12, "Pantulan kedua tiap bola perlu hasil pantulan pertamanya."], [3], [8, "Tempatnya memang 8, tapi bahannya baru ada untuk 3."]]),
  ball(4, "Tambah lagi.", [[8, "Tempatnya memang 8, tapi bahannya baru ada untuk 4."], [1, "Tiap bola punya urutannya sendiri, jadi empat bola tidak saling menunggu."], [4]]),
];
const ballRight = (now: Round): Experiment => ({ ask: now.found, task: `Untuk satu bola, ${HOPS} pantulan tetap ${HOPS} giliran, ditambah 2 untuk menyiapkan GPU. CPU sendiri cukup ${HOPS} giliran.`, display: now.after, says: "Harus satu-satu.", complete: true });

/* 4. A new case: which rule has to go in order, and what a larger GPU changes. */

const effects = (): Experiment => ({
  ask: "Kasus baru, aplikasi foto Raka. Tiap efek punya aturan untuk menghitung bilangan baru sebuah piksel.", task: "Ada aturan yang memakai hasil di kiri, yaitu bilangan baru piksel di sebelah kirinya.",
  display: sheet([["Efek terang", "bilangan + 20"], ["Efek seret", "hasil di kiri + 20"]], [], ["Aturan tiap piksel"]), says: "Efeknya banyak.",
  moves: [{ label: "Buka daftar efek", next: () => quiz(rules, "Cari aturan yang memerlukan hasil piksel lain. Aturan yang cuma memakai bilangannya sendiri tidak perlu menunggu.", ruleRight) }],
});
function rule(list: [string, string, string], says: string): Round {
  const rows = list.map((text, i): [string, string] => [`Efek ${"ABC".charAt(i)}`, text]), spot = list.findIndex(text => text.includes("kiri"));
  return { ask: "Tiga efek akan dijalankan di delapan piksel yang berderet.", task: "Efek mana yang harus dikerjakan berurutan dari kiri?", says, before: sheet(rows, [], ["Aturan tiap piksel"]), after: sheet(rows, Array.of(spot), ["Aturan tiap piksel"]), found: `Efek ${"ABC".charAt(spot)} memakai hasil di kiri, jadi harus menunggu.`,
    choices: rows.map(([name, text], i) => i === spot ? right(name) : wrong(name, `Aturannya “${text}”. Itu tidak memerlukan hasil piksel lain.`, chain)) };
}
const rules = [rule(["bilangan + 20", "hasil di kiri + 10", "255 − bilangan"], "Yang mana, ya?"), rule(["hasil di kiri ÷ 2", "bilangan × 2", "selalu 0"], "Efek lain lagi."), rule(["255 − bilangan", "bilangan ÷ 2", "hasil di kiri + 5"], "Coba yang ini.")];
const ruleRight = (now: Round): Experiment => ({ ask: now.found, task: "Dua efek lainnya bisa dikerjakan di delapan piksel sekaligus.", display: now.after, says: "Ketemu!",
  moves: [{ label: "Coba GPU lebih besar", next: () => quiz(causes, "Bandingkan gilirannya. Kalau tetap, lihat apakah pikselnya sudah muat atau harus menunggu.", causeRight) }] });
const LABELS = ["Tidak saling menunggu", "Sudah muat sekaligus", "Harus berurutan"];
function reason(what: string, pixels: number, chained: boolean, ask: string, misses: string[], spot: 0 | 1 | 2, found: string, says: string): Round {
  const count = (many: number) => chained ? SETUP + pixels : shared(pixels, many), rows: [string, string][] = [[what, `${pixels} piksel`], ["GPU 8 piksel", `${count(8)} giliran`], ["GPU 16 piksel", `${count(16)} giliran`]];
  return { ask: `GPU di HP baru Raka mengerjakan 16 piksel tiap giliran, dulu 8. ${ask}`, task: count(8) === count(16) ? "Kenapa gilirannya tetap?" : "Kenapa gilirannya berkurang?", says, before: sheet(rows, [], ["Termasuk 2 giliran persiapan"]), after: sheet(rows, [2], ["Termasuk 2 giliran persiapan"]), found,
    choices: LABELS.map((label, i) => i === spot ? right(label) : wrong(label, misses[i]!, cause)) };
}
const causes = [
  reason("Efek seret", 8, true, "Efek seret memakai hasil di kiri.", ["Efek seret memakai hasil di kiri, jadi ada yang menunggu.", "Tempatnya memang cukup, tapi 8 piksel ini tetap memakan 8 giliran.", ""], 2, "Tiap piksel menunggu hasil di kirinya, jadi tempat tambahan tidak terpakai.", "Kok sama saja?"),
  reason("Efek terang", 64, false, "Efek terang memakai bilangan piksel itu sendiri.", ["", "64 piksel belum muat sekaligus, bahkan di GPU 16 piksel.", "Tidak ada piksel yang memerlukan hasil piksel lain."], 0, "Pikselnya banyak dan tidak saling menunggu, jadi tempat tambahan terpakai.", "Yang ini berkurang!"),
  reason("Efek terang", 8, false, "Efek terang memakai bilangan piksel itu sendiri.", ["Benar tidak saling menunggu, tapi itu tidak menjelaskan kenapa gilirannya tetap.", "", "Tidak ada piksel yang memerlukan hasil piksel lain."], 1, "Delapan piksel sudah selesai dalam satu giliran, jadi tidak bisa lebih singkat.", "Gambarnya kecil."),
];
const causeRight = (now: Round): Experiment => ({ ask: now.found, task: "Sebelum bilang GPU membantu, cek dua hal: pikselnya banyak, dan tidak saling menunggu.", display: now.after, says: "Jadi tahu bedanya.", complete: true });

export const GrafisCoba = trials("coba", 1, helper, tallies, picks, effects);
