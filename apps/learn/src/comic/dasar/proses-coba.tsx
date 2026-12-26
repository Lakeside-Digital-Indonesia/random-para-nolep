import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";

/** Which app is on the screen, which are being run, and which are kept. One row each, always in this order. */
export type Phone = { screen: string | null; run: string[]; files: string[] };
type Row = keyof Phone;
export function phone({ screen, run, files }: Phone, look: Row[] = [], whose = "Dini"): Display {
  const rows: [Row, string, string[]][] = [["screen", "Layar", [screen ?? "Layar utama"]], ["run", "RAM", run], ["files", "File", files]];
  return { ...picture(<>{rows.map(([row, title, apps], down) => <g key={row} transform={`translate(4 ${4 + down*59})`}>
    <rect width="412" height="54" rx="6" strokeWidth="3" fill={look.includes(row) ? "var(--tone-hint)" : "var(--text)"} />
    <text x="10" y="37" fontSize="27" fontWeight="bold" stroke="none">{title}</text>
    {apps.map((app, i) => { const wide = app === "Layar utama" ? 160 : 98; return <g key={app} transform={`translate(${98 + i*104} 7)`}>
      <rect width={wide} height="40" rx="5" strokeWidth="3" fill={row === "files" ? "var(--signal)" : app === "Layar utama" ? "none" : "var(--accent)"} />
      <text x={wide/2} y="29" fontSize={wide > 100 || app.length < 6 ? 25 : app.length < 7 ? 23 : 21} fontWeight="bold" stroke="none" textAnchor="middle">{app}</text>
    </g>; })}
    {!apps.length && <text x="98" y="36" fontSize="25" stroke="none">kosong</text>}
  </g>)}</>, `Di layar: ${screen ?? "layar utama"}. Di RAM: ${run.join(", ") || "kosong"}. File yang tersimpan: ${files.join(", ") || "kosong"}.`), legend: [`HP ${whose}`] };
}

const seen = ["Yang tidak terlihat di layar pasti sudah berhenti.", "Proses bisa tetap berjalan di RAM tanpa tampil di layar."] as const;
const stored = ["Aplikasi yang terpasang pasti sedang berjalan.", "File hanya disimpan. Aplikasinya berjalan sesudah HP membuat prosesnya di RAM."] as const;
const gone = ["Menghentikan proses ikut menghapus aplikasinya.", "Menghentikan proses hanya mengosongkan ruangnya di RAM. File-nya tetap ada."] as const;
const fresh = ["Menutup tampilan mengulang aplikasi dari awal.", "Selama prosesnya sama, keadaannya juga sama. Hentikan prosesnya supaya mulai dari awal."] as const;
const heavy = ["Aplikasi yang bermasalah harus dicopot.", "Hentikan prosesnya dulu. Mencopot hanya perlu kalau aplikasinya tidak dipakai lagi."] as const;
const forever = ["Proses yang tidak tampil pasti terus ada.", "HP bisa menghentikan proses yang tidak tampil. Simpan pekerjaan sebelum pindah aplikasi."] as const;
const always = ["HP selalu menghentikan proses begitu tampilannya ditutup.", "HP mengatur sendiri. Ada proses yang berlanjut, ada yang dihentikan."] as const;

const apps = ["Lagu", "Piano", "Kamera"];

/* 1. Kept, run, and shown are three rows. */

const inside = (): Experiment => ({
  ask: "Di layar cuma ada Kamera. Di [RAM] ternyata ada Lagu juga.", more: "Aplikasi yang sedang dijalankan HP disebut [proses]. Di sini ada dua proses.",
  display: phone({ screen: "Kamera", run: ["Lagu", "Kamera"], files: apps }), says: "Oh, di situ!",
  moves: [{ label: "Buka Piano", next: () => ({
    feedback: "seen", ask: "HP membaca file Piano, lalu proses Piano muncul di RAM. Sekarang ada tiga proses.", more: "Yang tampil di layar cuma Piano. Dua proses lain tetap berjalan.",
    display: phone({ screen: "Piano", run: ["Lagu", "Kamera", "Piano"], files: apps }), says: "RAM-nya makin ramai.",
    moves: [{ label: "Baca HP lain", next: () => quiz(idles, "Bandingkan baris File dengan baris RAM. Cari nama yang cuma ada di File.", idleRight) }],
  }) }],
});
function idle(whose: string, at: 0 | 1 | 2, screen: string | null, says: string): Round {
  const state: Phone = { screen, run: apps.filter((_, i) => i !== at), files: apps };
  return { ask: `HP ${whose} menyimpan file tiga aplikasi.`, task: "Aplikasi mana yang tidak punya proses?", says, before: phone(state, [], whose), after: phone(state, ["run"], whose), found: `${apps.at(at)} tidak ada di RAM, jadi tidak punya proses.`,
    choices: apps.map((app, i) => i === at ? right(app) : wrong(app, app === screen ? `${app} tampil di layar, dan prosesnya ada di RAM.` : `${app} memang tidak tampil di layar, tapi prosesnya ada di RAM.`, app === screen ? stored : seen)) };
}
const idles = [idle("Raka", 2, "Piano", "Ini HP Raka."), idle("Ibu", 0, "Kamera", "Kalau HP Ibu?"), idle("Kakek", 1, null, "HP Kakek juga.")];
const idleRight = (now: Round): Experiment => ({ ask: now.found, more: "File-nya tersimpan, jadi aplikasinya terpasang. Ia belum berjalan sampai HP membuat prosesnya.", display: now.after, says: "Terpasang belum tentu jalan.", complete: true });

/* 2. Three actions, each with a row of its own. */

const only = (state: Partial<Phone>): Phone => ({ screen: null, run: [], files: ["Lagu"], ...state });
const three = (): Experiment => ({
  ask: "Di latihan RAM, menutup aplikasi langsung mengosongkan ruangnya.", more: "Di HP sungguhan, itu dua tindakan.", task: "Pertama, tutup tampilan Lagu.",
  display: phone(only({ screen: "Lagu", run: ["Lagu"] })), says: "Dua tindakan?",
  moves: [{ label: "Tutup tampilan", next: () => ({
    feedback: "seen", ask: "Layar kembali ke layar utama. Proses Lagu masih di RAM, jadi lagunya tetap bunyi.", more: "Yang berubah cuma baris Layar.", task: "Sekarang hentikan prosesnya.",
    display: phone(only({ run: ["Lagu"] }), ["screen"]), says: "Masih bunyi.",
    moves: [{ label: "Hentikan proses", next: () => ({
      feedback: "seen", ask: "Proses Lagu hilang dari RAM, dan lagunya berhenti.", more: "File Lagu masih ada.", task: "Terakhir, coba copot Lagu.",
      display: phone(only({}), ["run"]), says: "Nah, diam.",
      moves: [{ label: "Copot Lagu", next: () => ({
        feedback: "seen", ask: "File Lagu terhapus. Sekarang Lagu tidak terpasang lagi.", more: "Tiap tindakan tadi mengubah baris yang berbeda.",
        display: phone(only({ files: [] }), ["files"]), says: "Tiga-tiganya beda.",
        moves: [{ label: "Cari sebabnya", next: () => quiz(whys, "Tampilan ada di baris Layar, proses di baris RAM, dan yang terpasang di baris File.", whyRight) }],
      }) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "Lagu dipasang lagi. Dini menghentikan prosesnya, lalu mengetuk ikonnya. Lagu bisa terbuka.", task: "Kenapa masih bisa dibuka?", says: "Kok bisa, ya?", before: phone(only({})), after: phone(only({ screen: "Lagu", run: ["Lagu"] }), ["files"]),
    choices: [right("File-nya masih ada"), wrong("Prosesnya masih jalan", "Prosesnya sudah dihentikan. Baris RAM tadi kosong.", stored), wrong("Tampilannya masih ada", "Tadi yang tampil layar utama.", seen)], found: "File Lagu masih tersimpan, jadi HP bisa membuat prosesnya lagi." },
  { ask: "Raka menutup tampilan Lagu di HP-nya. Lagunya masih bunyi.", task: "Kenapa masih bunyi?", says: "HP Raka juga.", before: phone(only({ run: ["Lagu"] }), [], "Raka"), after: phone(only({ run: ["Lagu"] }), ["run"], "Raka"),
    choices: [wrong("File-nya memutar lagu", "File cuma disimpan. Yang memutar lagu adalah prosesnya.", stored), right("Prosesnya masih jalan"), wrong("Tampilannya masih ada", "Yang tampil sekarang layar utama.", seen)], found: "Proses Lagu masih berjalan di RAM." },
  { ask: "Lagu di HP Ibu sedang bunyi tanpa tampil di layar. Ibu menghentikan prosesnya.", task: "Apa yang berubah?", says: "Kalau dihentikan?", before: phone(only({ run: ["Lagu"] }), [], "Ibu"), after: phone(only({}), ["run"], "Ibu"),
    choices: [wrong("Lagu tidak terpasang lagi", "File Lagu masih ada, jadi masih terpasang.", gone), wrong("Lagunya tetap bunyi", "Tanpa proses, tidak ada yang memutar lagunya.", stored), right("Lagunya berhenti")], found: "Proses Lagu hilang dari RAM, jadi lagunya berhenti." },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Menutup tampilan, menghentikan proses dan mencopot punya akibat yang berbeda.", display: now.after, says: "Beda akibatnya.", complete: true });

/* 3. An app that hangs, and the action that fits. */

const both = ["Lagu", "Piano"];
const stuck = (): Experiment => ({
  ask: "Hari lain, Piano macet. Dini menyentuh tuts, tapi tidak ada yang bunyi.", task: "Coba tutup tampilannya, lalu buka lagi.",
  display: phone({ screen: "Piano", run: ["Piano"], files: both }), says: "Pianonya macet.",
  moves: [{ label: "Tutup, lalu buka lagi", next: () => ({
    feedback: "seen", mood: "Bingung", ask: "Piano tampil lagi, dan masih macet.", more: "Proses Piano tidak pernah berhenti. Yang tampil lagi proses yang sama, dengan keadaan yang sama.",
    display: phone({ screen: "Piano", run: ["Piano"], files: both }, ["run"]), says: "Tetap macet!",
    moves: [{ label: "Pilih tindakan lain", next: () => quiz(goals, "Tanya dulu: apakah prosesnya harus tetap berjalan, mulai dari awal, atau aplikasinya tidak dipakai lagi?", goalRight) }],
  }) }],
});
const acts = ["Tutup tampilannya", "Hentikan prosesnya", "Copot aplikasinya"];
function goal(at: 0 | 1 | 2, ask: string, says: string, from: Phone, to: Phone, look: (keyof Phone)[], found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Tindakan mana yang cocok?", says, found, before: phone(from), after: phone(to, look), choices: acts.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const goals = [
  goal(1, "Piano masih macet. Dini mau memakainya lagi sekarang.", "Masih mau main.", { screen: "Piano", run: ["Piano"], files: both }, { screen: null, run: [], files: both }, ["run"], "Proses Piano dihentikan. Kalau dibuka lagi, prosesnya mulai dari awal.",
    [wrong(acts[0]!, "Itu sudah dicoba. Prosesnya tetap sama.", fresh), wrong(acts[2]!, "File-nya ikut terhapus, padahal cukup prosesnya yang diulang.", heavy)]),
  goal(0, "Lagu tampil di layar dan bunyi. Dini mau melihat layar utama tanpa menghentikan lagunya.", "Jangan sampai diam.", { screen: "Lagu", run: ["Lagu"], files: both }, { screen: null, run: ["Lagu"], files: both }, ["screen"], "Tampilan Lagu ditutup. Prosesnya masih di RAM, jadi lagunya tetap bunyi.",
    [wrong(acts[1]!, "Kalau prosesnya dihentikan, lagunya ikut berhenti.", stored), wrong(acts[2]!, "Kalau dicopot, lagunya berhenti dan file-nya terhapus.", heavy)]),
  goal(2, "Penyimpanan hampir penuh. Piano tidak dipakai lagi, dan prosesnya sudah berhenti.", "Butuh ruang.", { screen: null, run: [], files: both }, { screen: null, run: [], files: ["Lagu"] }, ["files"], "Piano dicopot. Ruang yang dipakai file-nya jadi kosong.",
    [wrong(acts[0]!, "Piano memang tidak tampil, dan file-nya tetap memakai ruang.", gone), wrong(acts[1]!, "Prosesnya sudah berhenti. Yang memakai penyimpanan adalah file-nya.", gone)]),
];
const goalRight = (now: Round): Experiment => ({ ask: now.found, task: "Tentukan dulu baris mana yang perlu berubah: Layar, RAM atau File.", display: now.after, says: "Pas!", complete: true });

/* 4. A new case: the phone itself stops something, and nobody can promise when. */

const drawn = ["Lukis", "Game", "Lagu"];
const painting = (): Experiment => ({
  ask: "Kasus baru. Dini menggambar Moci di aplikasi Lukis dan belum menyimpannya. Lalu ia membuka game besar.", more: "Selesai main, Dini kembali ke Lukis.",
  display: phone({ screen: "Game", run: ["Game"], files: drawn }), says: "Lanjut gambar, ah.",
  moves: [{ label: "Kembali ke Lukis", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Lukis mulai dari halaman kosong. Gambar Moci tidak ada.", more: "Dini tidak menghentikan apa pun.", task: "Lihat keadaan HP sebelum ia kembali ke Lukis.",
    display: phone({ screen: "Lukis", run: ["Lukis", "Game"], files: drawn }, ["screen"]), says: "Moci-ku mana?!",
    moves: [{ label: "Lihat keadaan tadi", next: () => quiz(faults, "Cari Lukis di baris RAM. Kalau tidak ada, cari di baris File.", faultRight) }],
  }) }],
});
const ends = ["Prosesnya masih jalan", "Prosesnya dihentikan", "Lukis dicopot"];
function fault(at: 0 | 1 | 2, whose: string, says: string, found: string, no: Round["choices"]): Round {
  const state: Phone = { screen: "Game", run: at ? ["Game"] : ["Game", "Lukis"], files: at === 2 ? ["Game", "Lagu"] : drawn }, others = [...no];
  return { ask: `${whose} sedang main game. Lukis tidak tampil di layar.`, task: "Apa yang terjadi pada Lukis?", says, found, before: phone(state, [], whose), after: phone(state, [at === 2 ? "files" : "run"], whose), choices: ends.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const faults = [
  fault(1, "Dini", "Ini waktu aku main.", "Lukis tidak ada di RAM, tapi file-nya ada. HP menghentikan prosesnya.", [wrong(ends[0]!, "Lukis tidak ada di baris RAM.", forever), wrong(ends[2]!, "File Lukis masih ada, jadi masih terpasang.", gone)]),
  fault(0, "Raka", "Kalau HP Raka?", "Lukis masih ada di RAM. Di HP Raka, prosesnya tidak dihentikan.", [wrong(ends[1]!, "Lukis masih ada di baris RAM.", always), wrong(ends[2]!, "File Lukis masih ada, jadi masih terpasang.", gone)]),
  fault(2, "Kakek", "HP Kakek lain lagi.", "File Lukis tidak ada, jadi Lukis sudah dicopot.", [wrong(ends[0]!, "Lukis tidak ada di baris RAM.", forever), wrong(ends[1]!, "Lihat baris File juga. File Lukis tidak ada.", stored)]),
];
const faultRight = (now: Round): Experiment => ({ ask: now.found, more: "Saat RAM sempit, sistem operasi bisa menghentikan yang tidak tampil. Waktunya tidak pasti.", display: now.after, says: "HP bisa begitu?",
  moves: [{ label: "Cari cara aman", next: () => quiz(safes, "Jangan menebak nasib prosesnya. Simpan yang penting, dan cek lagi hasilnya.", safeRight) }] });
const safes: Round[] = [
  { ask: "Dini menggambar Moci sekali lagi di Lukis. Sebentar lagi ia mau membuka game.", task: "Apa yang dilakukan sebelum pindah?", says: "Jangan hilang lagi.", before: phone({ screen: "Lukis", run: ["Lukis"], files: drawn }), after: phone({ screen: "Lukis", run: ["Lukis"], files: drawn }, ["files"]),
    choices: [wrong("Biarkan saja", "Tadi proses Lukis dihentikan waktu Dini main game.", forever), wrong("Tutup tampilan Lukis", "Itu tidak menyimpan gambarnya.", forever), right("Simpan gambarnya")], found: "Gambarnya disimpan di penyimpanan, jadi tetap ada walau prosesnya dihentikan." },
  { ask: "Raka mengunduh video, lalu membuka Kamera. Unduhannya belum selesai.", task: "Sikap mana yang aman?", says: "Unduhan Raka jalan?", before: phone({ screen: "Kamera", run: ["Unduh", "Kamera"], files: ["Unduh", "Kamera"] }, [], "Raka"), after: phone({ screen: "Kamera", run: ["Unduh", "Kamera"], files: ["Unduh", "Kamera"] }, ["run"], "Raka"),
    choices: [right("Cek lagi nanti"), wrong("Anggap pasti selesai", "Sekarang prosesnya masih ada, tapi HP bisa menghentikannya.", forever), wrong("Anggap pasti gagal", "Prosesnya masih ada di RAM, jadi bisa saja selesai.", always)], found: "Unduhan bisa selesai, bisa juga terhenti. Hasilnya perlu dicek." },
  { ask: "Gambar Dini sudah disimpan. Proses Lukis dihentikan oleh HP.", task: "Bagaimana melanjutkan gambarnya?", says: "Yang ini aman?", before: phone({ screen: "Game", run: ["Game"], files: drawn }), after: phone({ screen: "Lukis", run: ["Game", "Lukis"], files: drawn }, ["run"]),
    choices: [wrong("Pasang ulang Lukis", "File Lukis masih ada, jadi tidak perlu dipasang ulang.", gone), right("Buka gambar yang disimpan"), wrong("Gambar dari awal", "Gambarnya sudah disimpan, jadi masih ada.", gone)], found: "Lukis dibuka lagi, lalu membaca gambar yang tersimpan." },
];
const safeRight = (now: Round): Experiment => ({ ask: now.found, more: "Proses yang tidak tampil bisa berlanjut, bisa juga dihentikan. Yang sudah disimpan tetap ada.", display: now.after, says: "Simpan dulu!", complete: true });

export const ProsesCoba = trials("coba", 1, inside, three, stuck, painting);
