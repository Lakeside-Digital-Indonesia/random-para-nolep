import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { type Page, SITE, win } from "./pembuka-kejadian";

const order = ["Browser langsung menampilkan apa yang dikirim server.", "File-nya diminta, dibaca, baru digambar jadi halaman."] as const;
const net = ["Browser itu internet.", "Browser cuma aplikasi di HP. Internet adalah jalur yang dipakainya, dan dipakai aplikasi lain juga."] as const;
const search = ["Mesin pencari sama dengan browser.", "Mesin pencari adalah situs yang mendaftar halaman lain. Ia dibuka di dalam browser."] as const;
const site = ["Kalau satu situs gagal, browser atau internetnya yang rusak.", "Coba situs lain. Kalau yang lain terbuka, masalahnya di situs itu."] as const;
const once = ["Satu halaman datang dalam satu file.", "Halaman biasanya terdiri dari isi, gaya dan gambar. Tiap file diminta sendiri."] as const;
const style = ["Tulisan yang polos berarti isinya rusak.", "Isinya sampai. Yang tidak sampai file gayanya."] as const;
const owned = ["Tiap browser punya halaman web sendiri.", "Halamannya ada di server. Browser mana pun bisa memintanya."] as const;

/* 1. Ask, read, draw. */

const names = ["Minta", "Baca", "Gambar"];
/** The three jobs, from left to right. `done` counts those that are over. */
function jobs(done: number, legend: string[]): Display {
  return { ...picture(<>{names.map((name, i) => <g key={name} transform={`translate(${6 + i*141} 10)`}>
    <rect width="124" height="158" rx="6" strokeWidth={i === done ? 5 : 3} strokeDasharray={i < done ? undefined : "8 7"} fill={i < done ? "var(--accent)" : "var(--text)"} />
    <text x="62" y="32" fontSize="27" fontWeight="bold" stroke="none" textAnchor="middle">{i+1}</text>
    <g transform="translate(28 44)" fill="none">
      {i === 0 ? <><path d="M4 22h56M46 8l14 14-14 14" strokeWidth="7" /><path d="M64 50H8M22 38 8 50l14 12" strokeWidth="5" /></>
        : i === 1 ? <><path d="M12 2h32l14 14v50H12z" strokeWidth="4" fill="var(--signal)" /><path d="M22 28h26M22 40h26M22 52h16" strokeWidth="5" /></>
        : <><rect x="2" y="4" width="66" height="58" rx="5" strokeWidth="4" fill="var(--text)" /><path d="M10 18h30M10 30h22M10 42h26" strokeWidth="5" /><rect x="44" y="28" width="18" height="24" strokeWidth="3" fill="var(--signal)" /></>}
    </g>
    <text x="62" y="146" fontSize="26" fontWeight="bold" stroke="none" textAnchor="middle">{name}</text>
    {i < 2 && <path d="M129 78l8 8-8 8" fill="none" strokeWidth="5" />}
  </g>)}</>, `Tiga tugas: ${names.map((name, i) => `${name.toLowerCase()} ${i < done ? "selesai" : "belum"}`).join(", ")}.`), legend };
}
const work = (): Experiment => ({
  ask: "Internetnya hidup lagi. Alamat Klub Moci sudah tertulis di Jelajah.", more: "Untuk membuka satu halaman, Jelajah punya tiga tugas.", task: "Mulai dari yang pertama, minta.",
  display: jobs(0, ["Tugas Jelajah"]), says: "Tiga saja?",
  moves: [{ label: "Minta file-nya", next: () => ({
    feedback: "seen", ask: "Jelajah mengirim [request], dan [server] mengirim file halamannya.", more: "Isinya baru berupa tulisan kode, belum bisa dilihat sebagai halaman.", task: "Lanjut ke tugas kedua.",
    display: jobs(1, ["Tugas Jelajah"]), says: "Belum kelihatan.",
    moves: [{ label: "Baca file-nya", next: () => ({
      feedback: "seen", ask: "Jelajah membaca kodenya: ini judul, ini kalimat, di sini ada foto.", task: "Lanjut ke tugas ketiga.",
      display: jobs(2, ["Tugas Jelajah"]), says: "Dia mengerti kodenya.",
      moves: [{ label: "Gambar halamannya", next: () => ({
        feedback: "seen", mood: "Senang", ask: "Halamannya tampil. [Browser] adalah sebutan untuk aplikasi yang meminta, membaca dan menggambar halaman web.", more: "Jelajah salah satunya. Ada banyak yang lain.",
        display: win(SITE, { text: true, style: true, photo: "there" }, ["Digambar oleh Jelajah"]), says: "Itu Klub Moci!",
        moves: [{ label: "Cek HP Raka", next: () => quiz(nexts, "Urutannya: minta, baca, gambar. Cari tugas pertama yang belum selesai.", nextRight) }],
      }) }],
    }) }],
  }) }],
});
const tasks = ["Meminta file-nya", "Membaca file-nya", "Menggambarnya"];
function next(at: 0 | 1 | 2, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask, task: "Apa tugas browser berikutnya?", says, found, before: win(SITE, {}, ["Browser di HP Raka"]), after: jobs(at + 1, ["Tugas browser Raka"]), choices: tasks.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const nexts = [
  next(1, "File halamannya sudah sampai di HP Raka. Layarnya masih putih, dan isinya belum diolah.", "Sudah sampai, lho.", "File-nya sudah ada, jadi berikutnya dibaca.",
    [wrong(tasks[0]!, "File-nya sudah sampai, jadi tidak perlu diminta lagi.", order), wrong(tasks[2]!, "Browser belum tahu mana judul dan mana foto.", order)]),
  next(2, "Browser Raka sudah tahu mana judul, kalimat dan foto. Layarnya masih putih.", "Tinggal apa?", "Isinya sudah dibaca, jadi berikutnya digambar.",
    [wrong(tasks[0]!, "File-nya sudah sampai dan sudah dibaca.", order), wrong(tasks[1]!, "Isinya sudah dibaca.", order)]),
  next(0, "Raka baru saja mengetik alamatnya. Belum ada yang dikirim ke server.", "Baru mulai.", "Belum ada file apa pun, jadi diminta dulu.",
    [wrong(tasks[1]!, "Belum ada file yang bisa dibaca.", order), wrong(tasks[2]!, "Belum ada isi yang bisa digambar.", order)]),
];
const nextRight = (now: Round): Experiment => ({ ask: now.found, more: "Yang dikirim server adalah file. Yang membuatnya jadi halaman adalah browser di HP-mu.", display: now.after, says: "Kerjanya di HP-ku.", complete: true });

/* 2. The app, the site that finds pages, and the line. */

const found = (engine: string, rows: [string, string]) => sheet([["Kata", "kucing lompat"], ["Hasil 1", rows[0]], ["Hasil 2", rows[1]]], [], [`Halaman ${engine}, di Jelajah`]);
const find = (): Experiment => ({
  ask: "Dini tidak hafal alamat halaman kucing lompat. Ia mengetik katanya saja di kolom alamat.", task: "Cari kucing lompat.",
  display: win("kucing lompat", {}, ["Aplikasi Jelajah"]), says: "Bukan alamat, nih.",
  moves: [{ label: "Cari katanya", next: () => ({
    feedback: "seen", ask: "Jelajah membuka situs Cariin, yang mendaftar halaman tentang kucing lompat.", more: "Situs seperti ini disebut mesin pencari.", task: "Coba mesin pencari lain.",
    display: found("Cariin", ["Klub Moci", "Lomba kucing"]), says: "Banyak hasilnya.",
    moves: [{ label: "Pakai Temukan", next: () => ({
      feedback: "seen", ask: "Daftarnya berbeda, tapi aplikasinya tetap Jelajah.", more: "Jelajah browsernya. Cariin dan Temukan mesin pencarinya. Internet jalur yang dipakai semuanya.",
      display: found("Temukan", ["Lomba kucing", "Kucing Bibi"]), says: "Oh, tiga hal.",
      moves: [{ label: "Bedakan ketiganya", next: () => quiz(thirds, "Aplikasi lain ikut gagal? Internet. Alamat yang diketik langsung bisa terbuka? Mesin pencari. Aplikasinya sendiri bermasalah? Browser.", thirdRight) }],
    }) }],
  }) }],
});
const things = ["Browsernya", "Mesin pencarinya", "Internetnya"];
function third(at: 0 | 1 | 2, rows: [string, string, string], says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no], show = (look: number[]) => sheet([["Aplikasi pesan", rows[0]], ["Ketik alamatnya", rows[1]], ["Cari kata", rows[2]]], look, ["Hasil percobaan Ibu"]);
  return { ask: "Ibu tidak bisa mencari pola jahit. Ini hasil percobaannya.", task: "Mana yang bermasalah?", says, found, before: show([]), after: show(at === 0 ? [0, 1] : at === 1 ? [1, 2] : [0]), choices: things.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const thirds = [
  third(1, ["terkirim", "terbuka", "gagal"], "Cuma mencari yang gagal.", "Halaman lain terbuka. Yang gagal cuma situs mesin pencarinya.",
    [wrong(things[0]!, "Browsernya bisa membuka alamat yang diketik.", search), wrong(things[2]!, "Pesannya terkirim dan halaman lain terbuka, jadi internetnya hidup.", net)]),
  third(2, ["tidak terkirim", "gagal", "gagal"], "Semuanya gagal.", "Aplikasi lain ikut gagal, jadi yang bermasalah internetnya.",
    [wrong(things[0]!, "Aplikasi pesan juga gagal, padahal bukan browser.", net), wrong(things[1]!, "Alamat yang diketik langsung pun gagal.", search)]),
  third(0, ["terkirim", "tertutup sendiri", "tertutup sendiri"], "Jelajah menutup sendiri.", "Internetnya hidup. Yang tertutup sendiri browsernya.",
    [wrong(things[1]!, "Jelajah sudah tertutup sebelum membuka mesin pencari.", search), wrong(things[2]!, "Pesannya terkirim, jadi internetnya hidup.", net)]),
];
const thirdRight = (now: Round): Experiment => ({ ask: now.found, more: "Browser itu aplikasi, mesin pencari itu situs, internet itu jalurnya.", display: now.after, says: "Tiga-tiganya beda.", complete: true });

/* 3. One page, several files. */

const club = (page: Page, count: string) => win(SITE, page, [count]);
const pieces = (): Experiment => ({
  ask: "Halaman Klub Moci berisi tulisan, warna, dan satu foto. Semuanya kelihatan seperti satu benda.", task: "Minta halamannya, lalu hitung request-nya.",
  display: club({}, "0 request"), says: "Satu saja, kan?",
  moves: [{ label: "Minta halamannya", next: () => ({
    feedback: "seen", ask: "File pertama berisi tulisannya. Masih polos, dan belum ada foto.", more: "Di dalamnya tertulis: pakai gaya ini, dan pasang foto itu.", task: "Minta file gayanya.",
    display: club({ text: true }, "1 request"), says: "Kok jelek?",
    moves: [{ label: "Minta gayanya", next: () => ({
      feedback: "seen", ask: "File kedua mengatur warna dan jarak.", task: "Tinggal fotonya.",
      display: club({ text: true, style: true }, "2 request"), says: "Mulai cantik.",
      moves: [{ label: "Minta fotonya", next: () => ({
        feedback: "seen", mood: "Senang", ask: "Tiga file, tiga request, satu halaman.", more: "Browser yang mengirim semuanya sendiri. Kalau salah satu gagal, bagian lain tetap bisa tampil.",
        display: club({ text: true, style: true, photo: "there" }, "3 request"), says: "Lengkap!",
        moves: [{ label: "Cari yang gagal", next: () => quiz(losses, "Tulisan ada tapi polos? Gaya. Kotak foto kosong? Foto. Tidak ada apa-apa? File isinya.", lossRight) }],
      }) }],
    }) }],
  }) }],
});
const files = ["File isinya", "File gayanya", "File fotonya"];
function loss(at: 0 | 1 | 2, whose: string, page: Page, says: string, found: string, no: Round["choices"], blank = ""): Round {
  const rest = [...no];
  return { ask: `Klub Moci dibuka di HP ${whose}. Satu request-nya gagal.`, task: "File mana yang tidak sampai?", says, found, before: win(SITE, page, [`Layar HP ${whose}`], blank), after: sheet(files.map((name, i): [string, string] => [name, i === at ? "gagal" : at === 0 ? "belum diminta" : "sampai"]), [at], [`Request HP ${whose}`]),
    choices: files.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const losses = [
  loss(1, "Paman", { text: true, photo: "there" }, "Kok kayak koran lama?", "File gayanya gagal, jadi tulisannya polos.",
    [wrong(files[0]!, "Tulisannya tampil, jadi isinya sampai.", style), wrong(files[2]!, "Fotonya tampak.", once)]),
  loss(0, "Bibi", {}, "Kosong melompong.", "File isinya gagal, jadi browser tidak tahu ada gaya dan foto apa.",
    [wrong(files[1]!, "Kalau cuma gayanya, tulisannya tetap tampil.", style), wrong(files[2]!, "Kalau cuma fotonya, tulisannya tetap tampil.", once)], "gagal dibuka"),
  loss(2, "Kakek", { text: true, style: true, photo: "lost" }, "Mana fotonya?", "File fotonya gagal. Tempatnya tetap ada, isinya kosong.",
    [wrong(files[0]!, "Tulisannya tampil, jadi isinya sampai.", once), wrong(files[1]!, "Warna dan jaraknya ada, jadi gayanya sampai.", style)]),
];
const lossRight = (now: Round): Experiment => ({ ask: now.found, more: "Halaman besar bisa memerlukan puluhan request. Gaya dan gambarnya disebut di dalam file isinya.", display: now.after, says: "Pantas bisa separuh.", complete: true });

/* 4. A new case: "the internet is gone", said of three different things. */

const gone = (): Experiment => ({
  ask: "Kasus baru. Tiga orang bilang hal yang sama: “Internetku hilang.”", more: "Dini belum percaya. Yang hilang bisa macam-macam.", task: "Cek HP mereka satu per satu.",
  display: sheet([["Kirim pesan", "?"], ["Ikon browser", "?"], ["Situs lain", "?"]], [], ["Yang mau dicek"]), says: "Kucek dulu, ya.",
  moves: [{ label: "Cek HP mereka", next: () => quiz(claims, "Pesannya terkirim? Kalau ya, internetnya hidup. Lalu cek apakah browsernya ada, dan apakah situs lain terbuka.", claimRight) }],
});
const causes = ["Internetnya mati", "Browsernya dicopot", "Satu situs yang mati"];
function claim(at: 0 | 1 | 2, whose: string, rows: [string, string, string], says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no], show = (look: number[]) => sheet([["Kirim pesan", rows[0]], ["Ikon browser", rows[1]], ["Situs lain", rows[2]]], look, [`HP ${whose}`]);
  return { ask: `“Internetku hilang,” kata ${whose}.`, task: "Apa yang sebenarnya terjadi?", says, found, before: show([]), after: show([at]), choices: causes.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const claims = [
  claim(1, "Nenek", ["berhasil", "tidak ada", "belum bisa dicoba"], "Nenek panik.", "Internetnya hidup. Yang tidak ada browsernya.",
    [wrong(causes[0]!, "Pesan Nenek terkirim, jadi internetnya hidup.", net), wrong(causes[2]!, "Tanpa browser, belum ada situs yang bisa dicoba.", site)]),
  claim(2, "Bibi", ["berhasil", "ada", "terbuka"], "Bibi cuma buka satu situs.", "Situs lain terbuka. Yang mati cuma situs yang dibuka Bibi.",
    [wrong(causes[0]!, "Pesan terkirim dan situs lain terbuka.", net), wrong(causes[1]!, "Browsernya ada, dan bisa membuka situs lain.", site)]),
  claim(0, "Kakek", ["gagal", "ada", "gagal"], "Kakek benar?", "Pesan pun tidak terkirim. Kali ini memang internetnya.",
    [wrong(causes[1]!, "Browsernya masih ada.", net), wrong(causes[2]!, "Situs lain dan pesan juga gagal.", site)]),
];
const claimRight = (now: Round): Experiment => ({ ask: now.found, more: "Kalimatnya sama, sebabnya berbeda. Sesudah itu mereka masih penasaran.", display: now.after, says: "Untung dicek.",
  moves: [{ label: "Bantu mereka", next: () => quiz(asks, "Halaman ada di server. Yang sudah digambar ada di HP. Browser cuma alat untuk meminta dan menggambarnya.", askRight) }] });
const asks: Round[] = [
  { ask: "Nenek memasang browser baru, bukan Jelajah. Ia mau membuka Klub Moci lagi.", task: "Bisakah browser lain membukanya?", says: "Ikonnya beda.", before: sheet([["Browser lama", "Jelajah"], ["Browser baru", "Kelana"]], [], ["HP Nenek"]), after: win(SITE, { text: true, style: true, photo: "there" }, ["Digambar oleh Kelana"]), found: "Bisa. Halamannya diminta ke server yang sama.",
    choices: [wrong("Tidak, itu milik Jelajah", "Klub Moci ada di server, bukan di dalam Jelajah.", owned), right("Bisa, server-nya sama"), wrong("Bisa, kalau disalin dulu", "Tidak ada yang perlu disalin. Browser memintanya ke server.", owned)] },
  { ask: "Halaman Klub Moci sudah tampil di HP Kakek. Lalu internetnya mati, dan halamannya tidak ditutup.", task: "Apa yang terjadi pada halaman itu?", says: "Ikut hilang?", before: win(SITE, { text: true, style: true, photo: "there" }, ["Layar HP Kakek"]), after: win(SITE, { text: true, style: true, photo: "there" }, ["Internet mati, masih tampil"]), found: "Halamannya masih tampil, karena sudah digambar di HP Kakek.",
    choices: [right("Masih tampil"), wrong("Langsung hilang", "File-nya sudah sampai dan sudah digambar.", net), wrong("Jadi polos", "Gayanya juga sudah sampai.", style)] },
  { ask: "Bibi mengganti mesin pencarinya dari Cariin ke Temukan.", task: "Apa yang berubah di halaman Klub Moci?", says: "Kelihatan beda, nggak?", before: sheet([["Mesin pencari", "Temukan"], ["Klub Moci", "?"]], [], ["HP Bibi"]), after: sheet([["Mesin pencari", "Temukan"], ["Klub Moci", "tetap sama"]], [1], ["HP Bibi"]), found: "Tidak ada. Yang berubah cuma cara mencarinya.",
    choices: [wrong("Alamatnya", "Alamatnya ditentukan pemilik situsnya.", search), wrong("Warna dan fotonya", "Itu dari file milik Klub Moci.", search), right("Tidak ada")] },
];
const askRight = (now: Round): Experiment => ({ ask: now.found, more: "Browser meminta, membaca dan menggambar. Halamannya milik situsnya, dan jalurnya internet.", display: now.after, says: "Sekarang jelas.", complete: true });

export const PembukaCoba = trials("coba", 1, work, find, pieces, gone);
