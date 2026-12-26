import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { desk, FAR, NEAR } from "./cache-kejadian";

const ROOM = 3;
/** Reads in turn. When it is full, the copy that was not read for the longest time makes room. */
export function run(reads: number[]) {
  const slots: number[] = [], recent: number[] = [];
  return reads.map(address => {
    const hit = slots.includes(address), out = !hit && slots.length === ROOM ? recent.shift() : undefined;
    if (out !== undefined) slots[slots.indexOf(out)] = address; else if (!hit) slots.push(address);
    if (hit) recent.splice(recent.indexOf(address), 1);
    recent.push(address);
    return { address, out, slots: [...slots], cost: hit ? NEAR : FAR };
  });
}
export const total = (reads: number[]) => run(reads).reduce((sum, { cost }) => sum + cost, 0);

/** Each read is a column: the address, what the cache holds after it, and the steps. Columns past `known` are still to be worked out. */
export function trail(reads: number[], known = reads.length): Display {
  const wide = Math.min(62, 326/reads.length), all = run(reads);
  return { ...picture(<>
    <text x="0" y="27" fontSize="24" fontWeight="bold" stroke="none">Baca</text>
    <text x="0" y="98" fontSize="24" fontWeight="bold" stroke="none">Cache</text>
    <text x="0" y="172" fontSize="22" fontWeight="bold" stroke="none">Langkah</text>
    {all.map(({ address, slots, cost }, i) => <g key={i} transform={`translate(${94 + i*wide} 0)`}>
      <text x={wide/2-2} y="27" fontSize="27" fontWeight="bold" stroke="none" textAnchor="middle">{address}</text>
      {Array.from({ length: ROOM }, (_, row) => {
        const held = i < known ? slots[row] : undefined, lit = held === address;
        return <g key={row} transform={`translate(0 ${38 + row*36})`}>
          <rect width={wide-5} height="32" rx="4" strokeWidth="3" strokeDasharray={held === undefined ? "6 5" : undefined} fill={lit ? cost === NEAR ? "var(--accent)" : "var(--tone-hint)" : "var(--text)"} />
          <text x={wide/2-2} y="25" fontSize="25" stroke="none" fontWeight={lit ? "bold" : undefined} textAnchor="middle">{held ?? (i < known ? "" : "?")}</text>
        </g>;
      })}
      <text x={wide/2-2} y="173" fontSize="27" fontWeight="bold" stroke="none" textAnchor="middle">{i < known ? cost : "?"}</text>
    </g>)}
  </>, all.map(({ address, slots, cost }, i) => i < known ? `Baca ${address}, ${cost} langkah, cache berisi ${slots.join(", ")}.` : `Baca ${address}, belum dihitung.`).join(" ")), legend: known < reads.length ? ["Dibaca dari kiri ke kanan"] : ["1: dari cache", "5: dari RAM"] };
}
const cached = (steps: number, copies: number[], from: "near" | "far" | null = null, look: number[] = []) => desk(steps, { name: "Cache", copies: Array.from({ length: ROOM }, (_, i) => copies[i] ?? null) }, from, look,
  from === "near" ? "Diambil dari cache" : from === "far" ? "Diambil dari RAM" : "Sebelum dibaca");

const all = ["Semua data selalu sudah ada di cache.", "Yang ada di cache hanya data yang pernah dibaca dan belum diganti."] as const;
const none = ["Data selalu diambil dari RAM, walau salinannya ada.", "Kalau salinannya ada di cache, CPU tidak perlu ke RAM."] as const;
const first = ["Yang diganti selalu yang masuk paling dulu.", "Di simulasi ini yang diganti adalah yang paling lama tidak dibaca."] as const;
const newest = ["Yang diganti adalah yang baru dibaca.", "Di simulasi ini yang diganti adalah yang paling lama tidak dibaca."] as const;
const guess = ["Salinan dipilih dari angkanya atau dari isi RAM.", "Data yang baru dibaca disimpan karena sering dibaca lagi."] as const;
const swap = ["Salinan yang pernah masuk tetap ada selamanya.", "Tempatnya terbatas. Salinan lama diganti saat alamat baru masuk."] as const;
const cause = ["Naiknya langkah bisa dijelaskan tanpa melihat urutan bacanya.", "Lihat apa yang dibaca sebelumnya, lalu cek salinan mana yang masih ada."] as const;

const listed = (reads: number[]) => `${reads.slice(0, -1).join(", ")}, lalu ${reads.at(-1)}`;

/* 1. A copy near the CPU saves the way to RAM. */

const near = (): Experiment => ({
  ask: "Di dekat [CPU] ada [cache], tempat kecil untuk salinan isi [RAM]. Muat 3 alamat.",
  task: "Ambil dari cache 1 langkah, dari RAM 5 langkah. Angka ini cuma untuk simulasi.",
  display: cached(0, []), says: "Kecil banget.",
  moves: [{ label: "Baca alamat 43", next: () => ({
    feedback: "seen", ask: "Cache masih kosong, jadi CPU mengambil dari RAM. 5 langkah.", task: "Sekalian, salinannya ditaruh di cache.",
    display: cached(FAR, [43], "far", [43]), says: "Sekarang ada dua.",
    moves: [{ label: "Baca 43 lagi", next: () => ({
      feedback: "seen", ask: "Salinannya sudah ada. CPU cuma perlu 1 langkah lagi, jadi totalnya 6.", task: "Kalau datanya berubah, HP mengurus supaya yang terbaca tetap yang terbaru.",
      display: cached(FAR+NEAR, [43], "near", [43]), says: "Dekat, ya!",
      moves: [{ label: "Hitung bacaan lain", next: () => quiz(pairs, "Cek tiap alamat. Kalau ada di cache, 1 langkah. Kalau tidak ada, 5 langkah. Jumlahkan.", pairRight) }],
    }) }],
  }) }],
});
function pair(have: number[], reads: [number, number], says: string, misses: [string, string, string]): Round {
  const missing = reads.filter(address => !have.includes(address)), sum = (2-missing.length)*NEAR + missing.length*FAR;
  const told = reads.map(address => `${address} dari ${have.includes(address) ? "cache" : "RAM"}`).join(", ");
  return { ask: `Cache berisi salinan ${have.join(" dan ")}. CPU membaca ${reads[0]}, lalu ${reads[1]}.`, task: "Berapa langkah semuanya?", says, before: cached(0, have), found: `${told}. Totalnya ${sum} langkah.`,
    after: cached(sum, [...have, ...missing], missing.length === 2 ? "far" : "near", missing.length === 2 ? missing : reads.filter(address => have.includes(address))),
    choices: [2, 6, 10].map((steps, i) => steps === sum ? right(`${steps} langkah`) : wrong(`${steps} langkah`, misses[i]!, steps < sum ? all : none)) };
}
const pairs = [
  pair([43, 45], [43, 41], "Ada yang baru.", ["Alamat 41 belum ada di cache, jadi 5 langkah.", "", "Alamat 43 sudah ada di cache, jadi 1 langkah."]),
  pair([43, 45], [45, 43], "Kalau yang ini?", ["", "Dua-duanya ada di cache, jadi masing-masing 1 langkah.", "Dua-duanya ada di cache, jadi masing-masing 1 langkah."]),
  pair([43], [40, 42], "Dua alamat baru.", ["Dua-duanya belum ada di cache, jadi masing-masing 5 langkah.", "Dua-duanya belum ada di cache, jadi masing-masing 5 langkah.", ""]),
];
const pairRight = (now: Round): Experiment => ({ ask: now.found, task: "Yang baru dibaca ikut disalin ke cache, jadi bacaan berikutnya cuma 1 langkah.", display: now.after, says: "Hemat jalan.", complete: true });

/* 2. When it is full, something has to go. */

const FULL = [43, 45, 41, 44];
const full = (): Experiment => ({
  ask: `CPU tadi membaca ${listed(FULL.slice(0, 3))}. Cache-nya penuh, dan sekarang CPU perlu alamat 44.`, task: "Satu salinan harus diganti. Aturan di simulasi ini: ganti yang paling lama tidak dibaca.",
  display: trail(FULL, 3), says: "Siapa yang keluar?",
  moves: [{ label: "Baca alamat 44", next: () => ({
    feedback: "seen", ask: "Salinan 43 diganti 44, karena 43 paling lama tidak dibaca.", task: "Data di RAM alamat 43 tetap ada. Yang hilang cuma salinannya.",
    display: trail(FULL), says: "Oh, datanya aman.",
    moves: [{ label: "Tebak yang diganti", next: () => quiz(outs, "Tulis urutan bacanya. Coret yang dibaca lagi belakangan. Yang tersisa paling kiri diganti.", outRight) }],
  }) }],
});
function out(reads: number[], says: string): Round {
  const gone = run(reads).at(-1)!.out!, before = reads.slice(0, -1);
  return { ask: `CPU membaca ${listed(before)} lagi. Sekarang ia perlu alamat 44.`, task: "Salinan mana yang diganti?", says, before: trail(reads, before.length), after: trail(reads), found: `Salinan ${gone} diganti 44.`,
    choices: [41, 43, 45].map(address => address === gone ? right(`${address}`) : address === reads[0] ? wrong(`${address}`, `${address} memang masuk paling dulu, tapi baru saja dibaca lagi.`, first) : wrong(`${address}`, `${address} dibaca sesudah ${gone}, jadi ${gone} yang lebih lama menunggu.`, newest)) };
}
const outs = [out([43, 45, 41, 43, 44], "43 dibaca dua kali."), out([41, 43, 45, 41, 44], "Sekarang 41 yang diulang."), out([45, 41, 43, 45, 44], "45 dibaca lagi.")];
const outRight = (now: Round): Experiment => ({ ask: now.found, task: "Yang baru dibaca lagi tetap tinggal, walau masuk paling dulu.", display: now.after, says: "Tepat!", moves: [{ label: "Cari sebabnya", next: () => why(now) }] });
function why(now: Round, slip?: string): Experiment {
  const no = (label: string, miss: string) => ({ label, assessment: { thought: guess[0], truth: guess[1] }, next: () => why(now, miss) });
  return {
    feedback: slip ? "wrong" : null, ask: slip ?? now.found, task: "Kenapa yang baru dibaca tidak diganti?", display: now.after, says: slip ? "Bukan itu." : "Kenapa, ya?",
    moves: [
      { label: "Sering dibaca lagi", assessment: "correct", next: () => ({
        ask: "Data yang baru dibaca sering dibaca lagi, seperti koin di layar tadi.", task: "Aturan ini cuma tebakan yang sering tepat. Chip asli bisa memakai aturan lain.", display: now.after, says: "Masuk akal.", complete: true,
      }) },
      no("Alamatnya lebih besar", "Alamat cuma nomor kotak. Besarnya tidak menentukan apa-apa."), no("Sudah hilang dari RAM", "Isi RAM tetap ada. Cache cuma menyimpan salinannya."),
    ],
  };
}

/* 3. The same room and as many reads, in another order. */

const THREE = [40, 41, 42, 40, 41, 42], WIDE = [40, 41, 42, 43, 40, 41], PAIR = [40, 41, 40, 41, 40, 41];
const count = (reads: number[], says: string, choices: Round["choices"], found: string): Round => ({
  ask: `Cache mulai kosong dan muat 3 alamat. CPU membaca ${listed(reads)}.`, task: "Berapa langkah untuk enam bacaan itu?", says, choices, before: trail(reads, 2), after: trail(reads), found: `${found} Totalnya ${total(reads)} langkah.`,
});
const counts = [
  count(THREE, "Tiga alamat, dua putaran.", [wrong("6 langkah", "Cache mulai kosong, jadi 40, 41 dan 42 harus diambil dari RAM dulu.", all), right("18 langkah"), wrong("30 langkah", "Putaran kedua menemukan salinannya di cache.", none)], "Tiga dari RAM, tiga dari cache."),
  count(WIDE, "Sekarang ada empat alamat.", [wrong("14 langkah", "Salinan 40 dan 41 sudah diganti sebelum dibaca lagi.", swap), wrong("22 langkah", "Salinan 40 dan 41 sudah diganti sebelum dibaca lagi.", swap), right("30 langkah")], "Semuanya dari RAM."),
  count(PAIR, "Cuma dua alamat.", [right("14 langkah"), wrong("18 langkah", "Alamat barunya cuma dua, jadi hanya dua kali ke RAM.", none), wrong("30 langkah", "Mulai bacaan ketiga, salinannya ada di cache.", none)], "Dua dari RAM, empat dari cache."),
];
const pattern = () => quiz(counts, "Isi kolom satu per satu. Alamat yang ada di cache 1 langkah, yang tidak ada 5. Kalau penuh, ganti yang paling lama tidak dibaca.", countRight);
const countRight = (now: Round): Experiment => ({
  ask: now.found, task: "Jumlah langkah tidak cuma bergantung pada banyaknya bacaan.", display: now.after, says: "Pas!",
  moves: [{ label: "Bandingkan hasilnya", next: () => ({
    feedback: "seen", ask: "Sama-sama enam bacaan dan cache-nya sama besar. Alamat yang dibaca yang berbeda.", task: "Kalau yang diputar lebih dari 3 alamat, salinannya diganti sebelum sempat dibaca lagi.",
    display: sheet([["2 alamat diulang", `${total(PAIR)} langkah`], ["3 alamat diulang", `${total(THREE)} langkah`], ["4 alamat diputar", `${total(WIDE)} langkah`]], [2], ["Enam bacaan"]), says: "Beda jauh, ya.", complete: true,
  }) }],
});

/* 4. A new case: what is still there, and why the steps went up. */

const DATA = "Suhu di alamat 80, hujan di 81, angin di 82, jam di 83, kota di 84.";
const weather = (): Experiment => ({
  ask: `Kasus baru, aplikasi cuaca Raka. ${DATA}`, task: "Cache muat 3 alamat. Yang paling lama tidak dibaca diganti.",
  display: sheet([["Suhu", "alamat 80"], ["Hujan", "alamat 81"], ["Angin", "alamat 82"], ["Jam, kota", "alamat 83, 84"]], [], ["Data cuaca di RAM"]), says: "Hujan nggak, ya?",
  moves: [{ label: "Buka cuaca", next: () => quiz(stays, "Isi kolom satu per satu. Yang dibaca lagi jadi yang paling baru, jadi tidak diganti duluan.", stayRight) }],
});
const NAMES = ["Suhu", "Hujan", "Angin"];
function stay(reads: number[], shown: number[], says: string): Round {
  const last = run(reads).at(-1)!.slots, kept = shown.find(address => last.includes(address))!, name = (address: number) => NAMES[address-80]!;
  return { ask: `CPU membaca ${listed(reads)}.`, task: "Data mana yang salinannya masih ada di cache?", says, before: trail(reads, 3), after: trail(reads), found: `${name(kept)} (${kept}) masih ada di cache.`,
    choices: shown.map(address => address === kept ? right(`${name(address)} (${address})`) : wrong(`${name(address)} (${address})`, `Salinan ${address} diganti ${run(reads).find(({ out: gone }) => gone === address)!.address}. ${kept} dibaca lagi, jadi tetap tinggal.`, swap)) };
}
const stays = [stay([80, 81, 82, 80, 83, 84], [81, 82, 80], "Yang mana, ya?"), stay([81, 80, 82, 81, 83, 84], [80, 81, 82], "Urutannya lain."), stay([82, 80, 81, 82, 83, 84], [82, 81, 80], "Sekali lagi.")];
const stayRight = (now: Round): Experiment => ({ ask: now.found, task: "Dua data lain harus diambil dari RAM lagi kalau diperlukan.", display: now.after, says: "Ketemu!",
  moves: [{ label: "Cek langkah yang naik", next: () => quiz(causes, "Lihat apa yang dibaca sebelumnya. Baru dinyalakan, alamatnya bertambah, atau ada aplikasi lain?", causeRight) }] });
const LABELS = ["Cache masih kosong", "Lebih dari 3 alamat", "Diganti data game"];
function reason(ask: string, rows: [string, string][], spot: 0 | 1 | 2, misses: string[], found: string, says: string, look = 1): Round {
  return { ask, task: "Apa sebabnya?", says, before: sheet(rows, [], ["Langkah tiap putaran"]), after: sheet(rows, Array.of(look), ["Langkah tiap putaran"]), found,
    choices: LABELS.map((label, i) => i === spot ? right(label) : wrong(label, misses[i]!, cause)) };
}
const causes = [
  reason("Aplikasi cuaca membaca suhu, hujan dan angin berputar-putar. Lalu Raka menambahkan jam.", [["3 data", "3 langkah"], ["Ditambah jam", "20 langkah"]], 1, ["Cache tidak kosong. Putaran sebelumnya cuma 3 langkah.", "", "Raka tidak membuka game."], "Ada 4 alamat bergantian, tempatnya cuma 3.", "Cuma ditambah satu!"),
  reason("HP Raka baru dinyalakan. Aplikasi cuaca membaca suhu, hujan dan angin, lalu mengulanginya.", [["Putaran pertama", "15 langkah"], ["Putaran kedua", "3 langkah"]], 0, ["", "Yang dibaca cuma tiga alamat, jadi muat semua.", "Raka belum membuka game."], "Di putaran pertama belum ada salinan apa pun.", "Yang pertama lama.", 0),
  reason("Aplikasi cuaca membaca suhu, hujan dan angin. Raka membuka game sebentar, lalu kembali ke cuaca.", [["Sebelum game", "3 langkah"], ["Sesudah game", "15 langkah"]], 2, ["Cache tidak kosong. Isinya data game yang baru dibaca.", "Yang dibaca aplikasi cuaca tetap tiga alamat.", ""], "Data game yang baru dibaca mengganti salinan data cuaca.", "Kok naik lagi?"),
];
const causeRight = (now: Round): Experiment => ({ ask: now.found, task: "Datanya sendiri tetap ada di RAM. CPU cuma harus mengambilnya lagi.", display: now.after, says: "Ketahuan!",
  moves: [{ label: "Bedakan cache Chrome", next: () => ({
    feedback: "seen", ask: "Chrome, aplikasi pembuka web, juga punya cache. Isinya salinan gambar dan halaman web.", task: "Namanya sama, tempatnya lain. Menghapus cache Chrome bukan menghapus cache CPU.",
    display: sheet([["Cache CPU", "salinan isi RAM"], ["Cache Chrome", "salinan isi web"]], [], ["Dua cache yang berbeda"]), says: "Oh, beda!", complete: true,
  }) }] });

export const CacheCoba = trials("coba", 1, near, full, pattern, weather);
