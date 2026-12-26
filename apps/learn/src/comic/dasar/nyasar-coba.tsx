import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { at, DINI, IBU, inside, net, PAMAN, RAKA } from "./nyasar-kejadian";

const digits = ["IP yang mirip menunjuk perangkat yang sama.", "Semua angka IP harus sama persis."] as const;
const content = ["Nama di dalam isi pesan menentukan tujuannya.", "Paket diantar menurut IP tujuan. Isinya tidak dibaca untuk itu."] as const;
const swap = ["Pesan balik memakai IP tujuan yang sama.", "Pesan balik dikirim ke IP asal paket yang diterima."] as const;
const last = ["Pesan balik selalu ke perangkat yang diajak bicara sebelumnya.", "Lihat IP asal di paket yang sedang dibalas."] as const;
const both = ["IP asal dan IP tujuan gunanya sama.", "IP tujuan untuk mengantar, IP asal untuk membalas."] as const;
const owner = ["IP melekat pada HP atau pemiliknya selamanya.", "IP diberikan jaringan yang sedang dipakai, dan bisa berganti."] as const;
const person = ["IP sama dengan nomor HP atau nama akun.", "IP, nomor HP dan akun itu tiga hal berbeda."] as const;
const old = ["Alamat yang kemarin berhasil pasti masih benar hari ini.", "IP bisa berganti. Cocokkan dengan IP yang berlaku sekarang."] as const;
const always = ["Kalau paket tidak ada hasilnya, pasti alamatnya salah.", "Cocokkan dulu IP-nya. Kalau sudah sama, cari sebab lain."] as const;

/* 1. The numbers get a name, and every one of them counts. */

const ALL = [RAKA, IBU, PAMAN];
const named = (): Experiment => ({
  ask: "Angka itu disebut [IP]. Paket diantar menurut angka ini.", more: "Ini bukan alamat rumah, alamat web yang menunjuk halaman, atau alamat memori di dalam HP.", task: "Lihat IP perangkat lain.",
  display: net([["Ke", at(8)], ["Isi", "MAIN YUK"]], [RAKA, IBU], ["Paket Dini", "Satu Wi-Fi"], 0), says: "Oh, namanya IP.",
  moves: [{ label: "Lihat tablet Paman", next: () => ({
    feedback: "seen", ask: `Tablet Paman ikut tersambung. IP-nya ${PAMAN.at(1)}.`, more: "Di satu Wi-Fi, tiap perangkat mendapat IP yang berbeda.",
    display: net([["Ke", "belum diisi"], ["Isi", "belum diisi"]], ALL, ["Paket kosong", "Satu Wi-Fi"], 2), says: "Mirip punya Raka.", moves: [{ label: "Antar tiga paket", next: () => quiz(sent, "Baca IP di bagian Ke sampai angka terakhir. Cari yang sama persis di kanan.", sentRight) }],
  }) }],
});
/** What is written inside always names another device than the address does. */
function deliver(got: 0 | 1 | 2, text: string, says: string, no: Round["choices"]): Round {
  const others = [...no], [name, address] = ALL.at(got)!, packet: [string, string][] = [["Ke", address], ["Isi", text]];
  return { ask: `Dini mengirim paket berisi ${text}. IP tujuannya ${address}.`, task: "Sampai di mana paketnya?", says, found: `Paketnya sampai di ${inside(name)}.`,
    before: net(packet, ALL, ["Paket Dini", "Satu Wi-Fi"]), after: net(packet, ALL, ["Paket Dini", "Satu Wi-Fi"], got), choices: ALL.map(([label], i) => i === got ? right(label) : others.shift()!) };
}
const sent = [
  deliver(2, "HAI RAKA", "Ke Raka, kan?", [wrong(RAKA[0], "Isinya menyebut Raka, tapi akhiran IP-nya 18, bukan 8.", content), wrong(IBU[0], "Akhiran IP laptop Ibu 3, bukan 18.", digits)]),
  deliver(0, "HAI IBU", "Yang ini buat Ibu?", [wrong(IBU[0], "Isinya menyebut Ibu, tapi akhiran IP-nya 8, bukan 3.", content), wrong(PAMAN[0], "Akhiran 8 dan 18 mirip, tapi itu dua IP.", digits)]),
  deliver(1, "HAI PAMAN", "Terakhir.", [wrong(RAKA[0], "Akhiran IP HP Raka 8, bukan 3.", digits), wrong(PAMAN[0], "Isinya menyebut Paman, tapi akhiran IP-nya 3, bukan 18.", content)]),
];
const sentRight = (now: Round): Experiment => ({ ask: now.found, more: "Yang menentukan IP tujuannya, sampai angka terakhir. Nama di dalam isinya tidak ikut dilihat.", display: now.after, says: "Harus persis!", complete: true });

/* 2. Why a packet also says where it comes from. */

const route = (from: string, to: string, text: string): [string, string][] => [["Dari", from], ["Ke", to], ["Isi", text]];
const PAIR = [DINI, RAKA];
const answer = (): Experiment => ({
  ask: "Paket sebenarnya membawa dua IP. Bagian Dari berisi IP asal, bagian Ke berisi IP tujuan.", more: "HP Raka baru menerima paket dari HP Dini.", task: "Balas ajakan Dini.",
  display: net(route(at(5), at(8), "MAIN YUK"), PAIR, ["Paket pertama", "Satu Wi-Fi"], 1), says: "Mau nggak, ya?",
  moves: [{ label: "Balas dari HP Raka", next: () => ({
    feedback: "seen", mood: "Senang", ask: "Kedua IP-nya bertukar tempat. IP asal yang tadi sekarang jadi tujuan.", more: "Raka tidak mengetik IP Dini. HP Raka membacanya dari paket yang datang.",
    display: net(route(at(8), at(5), "AYO"), PAIR, ["Paket balik", "Satu Wi-Fi"], 0), says: "Raka mau!", moves: [{ label: "Balas paket lain", next: () => quiz(back, "Cari bagian Dari di paket yang diterima. Ke situlah paket balik dikirim.", backRight) }],
  }) }],
});
const back: Round[] = [
  { ask: "HP Raka menerima paket ini, lalu mau membalas.", task: "Ke IP mana?", says: "Yang ini dari siapa?", before: net(route(at(3), at(8), "MAKAN DULU"), [DINI, RAKA, IBU], ["Paket masuk", "Satu Wi-Fi"], 1), after: net(route(at(8), at(3), "IYA BU"), [DINI, RAKA, IBU], ["Paket balik", "Satu Wi-Fi"], 2), found: `Paket baliknya ke ${at(3)}, yaitu laptop Ibu.`,
    choices: [wrong(at(5), "Itu HP Dini, yang tadi. Paket ini datang dari akhiran 3.", last), wrong(at(8), "Itu IP HP Raka sendiri.", swap), right(at(3))] },
  { ask: "Sebuah paket sampai di HP Raka, tapi bagian Dari kosong.", task: "Apa akibatnya?", says: "Lupa diisi, tuh.", before: net(route("kosong", at(8), "AYO MAIN"), PAIR, ["Paket masuk", "Satu Wi-Fi"], 1), after: net(route(at(8), "tidak tahu", "SIAPA INI"), PAIR, ["Paket balik", "Satu Wi-Fi"]), found: "HP Raka tidak tahu harus membalas ke IP mana.",
    choices: [right("Tidak bisa dibalas"), wrong("Paketnya tidak sampai", "Paketnya sudah sampai. Untuk mengantar cukup IP tujuan.", both), wrong("Isinya tidak terbaca", "Isinya tetap AYO MAIN. Yang kosong cuma IP asalnya.", both)] },
  { ask: "HP Raka menyiapkan paket balik untuk HP Dini.", task: "Apa yang ditulis di bagian Dari?", says: "Dari siapa, dong?", before: net(route("?", at(5), "OKE"), PAIR, ["Paket balik", "Satu Wi-Fi"]), after: net(route(at(8), at(5), "OKE"), PAIR, ["Paket balik", "Satu Wi-Fi"], 0), found: `Dari berisi ${at(8)}, IP HP Raka.`,
    choices: [wrong(at(5), "Itu IP tujuannya. Pengirimnya HP Raka.", swap), right(at(8)), wrong("Raka", "Jaringan memakai IP, bukan nama orang.", person)] },
];
const backRight = (now: Round): Experiment => ({ ask: now.found, more: "IP tujuan dipakai untuk mengantar. IP asal dipakai untuk membalas.", display: now.after, says: "Dua-duanya perlu.", complete: true });

/* 3. The same phone in another network. */

const HOME = at(8), SCHOOL = at(14, 20);
const phone = (place: string, address: string, look: number[] = []) => sheet([["Perangkat", "HP Raka"], ["Wi-Fi", place], ["IP", address]], look, ["HP Raka sekarang"]);
const moving = (): Experiment => ({
  ask: `Raka masih di rumah. IP HP-nya ${HOME}.`, more: "Sebentar lagi ia berangkat, dan HP-nya akan memakai Wi-Fi sekolah.", task: "Ikuti HP Raka ke sekolah.",
  display: phone("Rumah", HOME), says: "Hati-hati, Raka!",
  moves: [{ label: "Pindah ke Wi-Fi sekolah", next: () => ({
    feedback: "seen", mood: "Kaget", ask: `HP-nya sama, tapi IP-nya sekarang ${SCHOOL}.`, more: "IP diberikan oleh jaringan yang sedang dipakai.", task: "Lihat IP-nya sesudah Raka pulang.",
    display: phone("Sekolah", SCHOOL, [1, 2]), says: "Kok ganti?",
    moves: [{ label: "Pulang ke rumah", next: () => ({
      feedback: "seen", ask: `Di rumah lagi, HP Raka kali ini mendapat ${at(11)}.`, more: "Bisa sama seperti dulu, bisa juga tidak. Jadi IP bukan nomor HP dan bukan nama Raka.",
      display: phone("Rumah", at(11), [2]), says: "Bukan yang tadi pagi.", moves: [{ label: "Tebak akibatnya", next: () => quiz(moves, "Tanya dulu: jaringan mana yang sedang dipakai, dan siapa yang memegang IP itu sekarang?", moveRight) }],
    }) }],
  }) }],
});
const moves: Round[] = [
  { ask: "Raka pindah dari Wi-Fi rumah ke Wi-Fi sekolah.", task: "Apa yang bisa berganti?", says: "Apa saja, ya?", before: sheet([["Nomor HP", "?"], ["Akun obrolan", "?"], ["IP", "?"]], [], ["HP Raka"]), after: sheet([["Nomor HP", "tetap"], ["Akun obrolan", "tetap"], ["IP", "berganti"]], [2], ["HP Raka"]), found: "Yang bisa berganti IP-nya.",
    choices: [wrong("Nomor HP-nya", "Nomor HP ikut kartunya, bukan Wi-Fi yang dipakai.", person), right("IP-nya"), wrong("Akun obrolannya", "Akunnya tetap milik Raka, di Wi-Fi mana pun.", person)] },
  { ask: `Raka sedang di sekolah. Di rumah, ${HOME} sekarang dipakai tablet Paman.`, task: `Paket dari Dini ke ${HOME} sampai di mana?`, says: "Dini masih di rumah.", before: sheet([["Tablet Paman", HOME], ["HP Raka", SCHOOL]], [], ["IP sekarang"]), after: sheet([["Tablet Paman", HOME], ["HP Raka", SCHOOL]], [0], ["IP sekarang"]), found: "Paketnya sampai di tablet Paman.",
    choices: [wrong("HP Raka", "Itu IP HP Raka yang dulu. Sekarang ada perangkat lain yang memakainya.", owner), wrong("Keduanya", "Di satu Wi-Fi, satu IP dipakai satu perangkat.", digits), right("Tablet Paman")] },
  { ask: "Kemarin Dini mencatat IP HP Raka. Hari ini paketnya tidak sampai.", task: "Apa yang dicek dulu?", says: "Kemarin bisa, lho.", before: sheet([["Catatan kemarin", at(11)], ["Hari ini", "?"]], [], ["IP HP Raka"]), after: sheet([["Catatan kemarin", at(11)], ["Hari ini", at(26)]], [1], ["IP HP Raka"]), found: `IP HP Raka hari ini ${at(26)}, bukan yang dicatat.`,
    choices: [right("IP HP Raka hari ini"), wrong("Nomor HP Raka", "Paket ini dikirim ke IP, bukan ke nomor HP.", person), wrong("Ejaan nama Raka", "Nama tidak dipakai untuk mengantar paket.", content)] },
];
const moveRight = (now: Round): Experiment => ({ ask: now.found, more: "Di aplikasi obrolan kamu tidak perlu tahu IP teman. Aplikasinya mengenali akun, lalu mencari jalannya.", display: now.after, says: "Untung ada aplikasinya.", complete: true });

/* 4. A new case: compare three addresses before blaming one. */

const teacher = (): Experiment => ({
  ask: "Kasus baru. Bu Guru mengirim gambar ke printer kelas, tapi tidak ada yang tercetak.", more: "Laptop dan printernya memakai Wi-Fi yang sama.", task: "Bandingkan IP-nya.",
  display: sheet([["Kemarin", "?"], ["Hari ini", "?"], ["Tujuan paket", "?"]], [], ["IP printer"]), says: "Kubantu, Bu.",
  moves: [{ label: "Bandingkan IP-nya", next: () => quiz(claims, "Bandingkan tujuan paket dengan IP hari ini. Kalau beda, bandingkan dengan yang kemarin.", claimRight) }],
});
const kinds = ["Tujuannya salah ketik", "IP printer berganti", "Bukan karena IP"];
function claim(right_: 0 | 1 | 2, [before, now, to]: [number, number, number], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], show = (look: number[] = []) => sheet([["Kemarin", at(before, 20)], ["Hari ini", at(now, 20)], ["Tujuan paket", at(to, 20)]], look, ["IP printer"]);
  return { ask: "Kemarin printernya masih bisa dipakai. Ini hasil pemeriksaan hari ini.", task: "Kenapa gambarnya tidak tercetak?", says, found, before: show(), after: show(right_ === 1 ? [0, 2] : [1, 2]), choices: kinds.map((label, i) => i === right_ ? right(label) : others.shift()!) };
}
const claims = [
  claim(1, [7, 19, 7], "Kemarin bisa, kok.", "Paketnya memakai IP printer yang kemarin.", [wrong(kinds.at(0)!, "Tujuannya sama persis dengan IP kemarin, jadi bukan salah ketik.", old), wrong(kinds.at(2)!, "Tujuannya berakhiran 7, printernya sekarang 19.", old)]),
  claim(0, [19, 19, 16], "Mirip, ya.", "IP printernya tetap, tapi tujuan paketnya berbeda satu angka.", [wrong(kinds.at(1)!, "IP printernya sama dengan kemarin.", owner), wrong(kinds.at(2)!, "Akhiran 16 dan 19 mirip, tapi itu dua IP.", digits)]),
  claim(2, [19, 19, 19], "Lho, sama semua.", "Ketiga IP-nya sama, jadi alamatnya sudah benar.", [wrong(kinds.at(0)!, "Tujuannya sama persis dengan IP printer.", always), wrong(kinds.at(1)!, "IP printernya sama dengan kemarin.", always)]),
];
const claimRight = (now: Round): Experiment => ({ ask: now.found, more: "Kalau ketiga IP-nya sama, baru cek hal lain, misalnya kertasnya.", task: "Sekarang isi alamat yang tepat.", display: now.after, says: "Ketemu!",
  moves: [{ label: "Isi alamatnya", next: () => quiz(fills, "Mengirim: pakai IP perangkat itu hari ini. Membalas: pakai IP di bagian Dari.", fillRight) }] });
const TEACHER = at(4, 20), PRINTER = at(19, 20);
const fills: Round[] = [
  { ask: "Bu Guru mengirim gambarnya lagi. IP printer berganti tadi pagi.", task: "IP mana yang diisi di bagian Ke?", says: "Jangan yang lama.", before: sheet([["Kemarin", at(7, 20)], ["Hari ini", PRINTER]], [], ["IP printer"]), after: sheet([["Kemarin", at(7, 20)], ["Hari ini", PRINTER]], [1], ["IP printer"]), found: `Ke diisi ${PRINTER}, lalu gambarnya tercetak.`,
    choices: [wrong(at(7, 20), "Itu IP yang kemarin. Printernya sudah tidak memakainya.", old), right(PRINTER), wrong(at(9, 20), "Satu angka kurang, jadi itu IP lain.", digits)] },
  { ask: "Printer selesai mencetak, lalu mau mengabari pengirimnya.", task: "IP mana yang diisi di bagian Ke?", says: "Printer bisa membalas?", before: sheet([["Dari", TEACHER], ["Ke", PRINTER]], [], ["Paket yang diterima printer"]), after: sheet([["Dari", PRINTER], ["Ke", TEACHER]], [1], ["Paket balik"]), found: `Ke diisi ${TEACHER}, IP asal paket tadi.`,
    choices: [right(TEACHER), wrong(PRINTER, "Itu IP printernya sendiri.", swap), wrong("Bu Guru", "Jaringan memakai IP, bukan nama orang.", person)] },
  { ask: "Bu Guru mengirim gambar kedua. IP printernya tidak berganti.", task: "IP mana yang diisi di bagian Ke?", says: "Satu lagi.", before: sheet([["Tadi", PRINTER], ["Sekarang", PRINTER]], [], ["IP printer"]), after: sheet([["Tadi", PRINTER], ["Sekarang", PRINTER]], [1], ["IP printer"]), found: `Ke tetap diisi ${PRINTER}.`,
    choices: [wrong(at(20, 20), "IP tidak naik satu tiap kali mengirim.", owner), wrong(TEACHER, "Itu IP laptop Bu Guru, pengirimnya.", both), right(PRINTER)] },
];
const fillRight = (now: Round): Experiment => ({ ask: now.found, more: "Alamat yang tepat adalah IP yang berlaku sekarang, sama sampai angka terakhir.", display: now.after, says: "Tercetak!", complete: true });

export const NyasarCoba = trials("coba", 1, named, answer, moving, teacher);
