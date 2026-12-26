import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const oneWay = ["Latency cukup dihitung perginya saja.", "Latency dihitung pulang pergi: ke server, lalu kembali."] as const;
const wide = ["Bandwidth yang lebih besar membuat semuanya lebih cepat.", "Bandwidth menambah banyaknya data tiap detik. Jarak dan queue-nya tetap."] as const;
const where = ["Semua latency punya sebab yang sama.", "Cari yang berubah: jarak, banyaknya router, atau queue."] as const;
const every = ["Semua kegiatan perlu bandwidth besar dan latency kecil.", "Lihat apa yang ditunggu: banyak data, atau tanggapan yang cepat."] as const;

const names = ["Jarak", "Banyaknya router", "Queue"];
/** Three amounts of time that add up. The largest is worth looking at first. */
function chess(parts: [number, number, number], says: string, reasons: Choice[]): Variant {
  const most = parts.indexOf(Math.max(...parts)), sum = parts.reduce((all, one) => all + one, 0), rows = names.map((name, i): [string, string] => [name === "Queue" ? "Queue di router" : name, String(parts.at(i))]);
  return { ask: `Kakek main catur lewat internet. [Latency]-nya ${sum} milidetik.`, task: "Bagian mana yang paling memperlambat?", says, why: "Kenapa bagian itu?", reasons, found: `Yang terbesar ${["jaraknya", "banyaknya router", "queue di router"].at(most)}, ${parts.at(most)} dari ${sum} milidetik.`,
    before: sheet(rows, [], ["Dalam milidetik"]), after: sheet(rows, Array.of(most), ["Dalam milidetik"]),
    choices: names.map((name, i) => i === most ? right(name) : wrong(name, `Bagian ini cuma ${parts.at(i)} dari ${sum} milidetik.`, where)) };
}

const wants = ["Bandwidth lebih besar", "Latency lebih kecil", "Yang sekarang cukup"];
function shop(at: 0 | 1 | 2, does: string, rows: [string, string], says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (look: number[] = []) => sheet([["Banyaknya data", rows[0]], ["Harus langsung", rows[1]]], look, ["Kegiatan di toko"]);
  return { ask: `Di toko Paman, ${does}`, task: "Apa yang paling menolong?", says, found, why: "Apa tandanya?", reasons, before: table(), after: table(at === 2 ? [0, 1] : Array.of(at)), choices: wants.map((label, i) => i === at ? right(label) : others.shift()!) };
}

export const ngelagCases: Cases = [
  {
    hint: "Bandingkan ketiga angkanya. Mulai dari yang paling besar, karena mengurangi yang kecil hampir tidak terasa.",
    same: { ask: "Lompatan Moci dan langkah catur Kakek sama-sama pergi ke server lalu kembali.", more: "Lamanya datang dari jarak, router dan [queue]. Mulai dari yang paling besar.", lesson: ["Lompatan Moci", "100, 20,", "180"], today: ["Catur Kakek", "cari yang", "terbesar"] },
    variants: [
      chess([30, 20, 150], "Malam-malam main catur.", [wrong("Kakek berpikir lama", "Itu sebelum langkahnya dikirim, jadi tidak ikut dihitung.", oneWay), right("Angkanya paling besar"), wrong("Sinyalnya lemah", "Tabel ini soal jalan sesudahnya, dan sebagian besar menunggu giliran.", where)]),
      chess([200, 40, 10], "Lawannya di mana?", [right("Angkanya paling besar"), wrong("Bandwidth-nya kecil", "Satu langkah catur cuma beberapa byte.", wide), wrong("Jaraknya disebut pertama", "Urutan di tabel tidak menentukan.", where)]),
      chess([20, 140, 30], "Jalannya memutar.", [wrong("Router selalu lambat", "Tidak selalu. Hari ini routernya banyak sekali.", where), wrong("Cuma dihitung perginya", "Angka di tabel sudah pulang pergi.", oneWay), right("Angkanya paling besar")]),
    ],
  },
  {
    hint: "Datanya banyak? Berarti bandwidth. Harus cepat ditanggapi? Berarti latency. Kalau tidak dua-duanya, sudah cukup.",
    same: { ask: "Game Dini dan toko Paman dipilah dengan cara yang sama.", more: "Lihat apa yang ditunggu: banyaknya data, atau cepatnya tanggapan.", lesson: ["Game Dini", "tombol:", "latency"], today: ["Toko Paman", "apa yang", "ditunggu?"] },
    variants: [
      shop(1, "bel pintunya memakai video. Sapaan Paman baru terdengar sesudah pembelinya pergi.", ["sedang", "ya"], "Permisi!", "Yang ditunggu tanggapannya, jadi [latency].", [wrong(wants.at(0)!, "Suara dan gambarnya jelas. Yang bermasalah terlambatnya.", wide), wrong(wants.at(2)!, "Pembelinya sudah pergi waktu disapa.", every)],
        [wrong("Memakai video", "Video perlu data, tapi gambarnya sudah jelas.", wide), wrong("Letaknya di pintu", "Letak bel tidak menentukan.", every), right("Sapaannya terlambat")]),
      shop(2, "tiap malam satu catatan penjualan dikirim. Isinya beberapa baris.", ["beberapa byte", "tidak"], "Laporan malam.", "Datanya sedikit dan boleh menunggu.", [wrong(wants.at(0)!, "Beberapa baris tulisan muat di jalur sekecil apa pun.", wide), wrong(wants.at(1)!, "Terlambat sepersekian detik tidak terasa.", every)],
        [right("Sedikit, boleh menunggu"), wrong("Dikirim malam hari", "Jamnya tidak menentukan kebutuhannya.", every), wrong("Tokonya kecil", "Ukuran toko tidak menentukan banyaknya data.", every)]),
      shop(0, "rekaman kamera seminggu disalin ke komputer lain. Belum selesai sampai pagi.", ["banyak sekali", "tidak"], "Seminggu penuh!", "Datanya banyak, jadi [bandwidth].", [wrong(wants.at(1)!, "Yang lama bukan menunggu tanggapan, tapi mengirim semuanya.", every), wrong(wants.at(2)!, "Sampai pagi pun belum selesai.", every)],
        [wrong("Komputernya jauh", "Jarak menambah sepersekian detik. Datanya yang memakan waktu.", every), right("Datanya banyak sekali"), wrong("Kameranya banyak bergerak", "Yang menentukan banyaknya data yang disalin.", every)]),
    ],
  },
];
