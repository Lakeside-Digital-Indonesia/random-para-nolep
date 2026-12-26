import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { type Block, layout } from "./tulisan-kejadian";

const below = ["Apa pun yang datang belakangan menggeser semuanya.", "Yang bergeser cuma yang letaknya di bawah pendatang baru."] as const;
const room = ["Halaman bergeser karena fotonya terlalu lama.", "Halaman bergeser karena tempatnya belum disediakan. Lama atau cepat tidak menentukan."] as const;
const scroll = ["Menggulir layar meminta halamannya lagi.", "File-nya sudah ada di HP. Browser cuma menggambar bagian yang lain."] as const;
const whole = ["Kalau ada yang berubah, seluruh halaman diminta ulang.", "Browser bisa meminta bagian yang berubah saja, lalu menggambar ulang bagian itu."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const HEAD: Block = { name: "Jadwal bus", kind: "text" }, GO: Block = { name: "Pesan kursi", kind: "button" }, MAP: Block = { name: "Peta", kind: "photo" }, FREE: Block = { name: "tempat peta", kind: "room" };
const bus = (ask: string, says: string, from: Block[], to: Block[], own: Own): Variant => ({
  ask: `Ibu membuka jadwal bus. ${ask}`, task: "Apa yang terjadi pada tombol Pesan kursi?", says, why: "Kenapa begitu?", before: layout(from, ["Layar HP Ibu"]), after: layout(to, ["Layar HP Ibu"], { look: "Pesan kursi" }), ...own,
});
const moves = ["Turun", "Tetap di tempatnya", "Naik"];
const score = (ask: string, says: string, rows: [string, string], own: Own): Variant => {
  const show = (told: boolean) => sheet([["Yang baru", rows[0]], ["Yang diminta", told ? rows[1] : "?"]], told ? [1] : [], ["Halaman skor bulu tangkis"]);
  return { ask: `Halaman skor dibuka lewat 4 [request]. ${ask}`, task: "Apa yang dikerjakan browser?", says, why: "Apa alasannya?", before: show(false), after: show(true), ...own };
};
const does = ["Gambar ulang saja", "Minta sebagian kecil", "Minta semuanya lagi"];

export const tulisanCases: Cases = [
  {
    hint: "Ada yang datang di atas tombol tanpa tempat? Tombolnya turun. Sudah ada tempatnya? Tombolnya diam. Ada yang hilang di atasnya? Tombolnya naik.",
    same: { ask: "Album Moci dan jadwal bus sama-sama digambar bertahap.", more: "Lihat letak pendatang barunya, dan apakah tempatnya sudah ada.", lesson: ["Album Moci", "foto di atas,", "tombol turun"], today: ["Jadwal bus", "peta datang", "di mana?"] },
    variants: [
      bus("Tempat peta sudah disediakan di atas tombol, lalu petanya datang.", "Petanya telat.", [HEAD, FREE, GO], [HEAD, MAP, GO], { found: "Tombolnya tetap di baris 3.",
        choices: [wrong(moves[0]!, "Tempatnya sudah ada, jadi petanya tidak mendorong.", room), right(moves[1]!), wrong(moves[2]!, "Tidak ada yang hilang di atasnya.", below)],
        reasons: [wrong("Petanya datang cepat", "Cepat atau lambat tidak menentukan.", room), wrong("Tombol tidak bisa pindah", "Bisa, kalau tempatnya belum disediakan.", below), right("Tempatnya sudah ada")] }),
      bus("Petanya datang di atas tombol. Tempatnya tidak disediakan.", "Tiba-tiba muncul.", [HEAD, GO], [HEAD, MAP, GO], { found: "Tombolnya turun dari baris 2 ke baris 3.",
        choices: [right(moves[0]!), wrong(moves[1]!, "Petanya perlu tempat, jadi yang di bawahnya terdorong.", below), wrong(moves[2]!, "Yang datang di atas mendorong turun, bukan naik.", below)],
        reasons: [right("Petanya mendorong"), wrong("Ibu menggulir", "Ibu tidak menyentuh apa pun.", scroll), wrong("Petanya terlalu lama", "Yang menentukan tempatnya, bukan lamanya.", room)] }),
      bus("Ada iklan di atas tombol, lalu Ibu menutupnya.", "Ganggu saja.", [HEAD, { name: "Iklan", kind: "ad" }, GO], [HEAD, GO], { found: "Tombolnya naik dari baris 3 ke baris 2.",
        choices: [wrong(moves[0]!, "Tidak ada yang datang di atasnya. Malah ada yang hilang.", below), wrong(moves[1]!, "Tempat iklannya ikut hilang, jadi yang di bawahnya naik.", room), right(moves[2]!)],
        reasons: [wrong("Ibu menggulir", "Ibu cuma menutup iklannya.", scroll), right("Yang di atasnya hilang"), wrong("Tombolnya diminta lagi", "Tombolnya cuma digambar di tempat lain.", whole)] }),
    ],
  },
  {
    hint: "Yang perlu ditampilkan sudah ada di HP? Gambar ulang saja. Baru sebagian? Minta bagian itu. [Refresh]? Minta halamannya lagi.",
    same: { ask: "Suka di Album Moci dan skor bulu tangkis diperbarui dengan cara yang sama.", more: "Yang diminta cukup bagian yang baru.", lesson: ["Album Moci", "Suka: satu", "request kecil"], today: ["Skor", "apa yang", "baru?"] },
    variants: [
      score("Lalu skornya berubah dari 14 jadi 15.", "Satu poin lagi!", ["satu angka", "itu saja"], { found: "Browser meminta skor barunya saja.",
        choices: [wrong(does[0]!, "Angka 15 belum ada di HP Raka, jadi harus diminta.", scroll), right(does[1]!), wrong(does[2]!, "Bagian lain sudah ada. Tidak perlu diminta lagi.", whole)],
        reasons: [right("Cuma satu angka baru"), wrong("Skornya makin besar", "Besarnya angka tidak menentukan.", whole), wrong("Halamannya digulir", "Raka tidak menggulir apa pun.", scroll)] }),
      score("Raka menggulir ke bawah, lalu kembali.", "Siapa tadi yang main?", ["tidak ada", "tidak ada"], { found: "Browser cuma menggambar bagian yang sedang dilihat.",
        choices: [right(does[0]!), wrong(does[1]!, "Bagian bawah dan skornya sudah ada di HP.", scroll), wrong(does[2]!, "Menggulir tidak meminta halamannya lagi.", scroll)],
        reasons: [wrong("Halamannya pendek", "Panjang pun sama, asal file-nya sudah ada.", scroll), wrong("Skornya belum berubah", "Berubah atau tidak, menggulir cuma menggambar.", whole), right("Semuanya sudah ada di HP")] }),
      score("Raka menekan [refresh].", "Kok diam terus?", ["mungkin semuanya", "semuanya"], { found: "Browser meminta halamannya lagi, mulai dari file isinya.",
        choices: [wrong(does[0]!, "Refresh memang meminta halamannya lagi.", scroll), wrong(does[1]!, "Browser belum tahu bagian mana yang berubah.", whole), right(does[2]!)],
        reasons: [wrong("Skornya pasti berubah", "Belum tentu. Refresh tetap memintanya lagi.", whole), right("Refresh mulai dari awal"), wrong("Layarnya digambar", "Menggambar terjadi juga saat menggulir. Bedanya ada yang diminta.", scroll)] }),
    ],
  },
];
