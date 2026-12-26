import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { address, type Part } from "./url-kejadian";

const swap = ["Mengubah bagian mana pun membawa ke situs lain.", "Hanya nama situs yang menentukan situsnya. Letak dan keterangan tetap di situs yang sama."] as const;
const extra = ["Yang sesudah tanda tanya adalah halaman lain.", "Itu keterangan tambahan untuk halaman yang sama, misalnya kata yang dicari."] as const;
const left = ["Nama yang disebut paling depan adalah pemilik situsnya.", "Baca dari kanan. Nama tepat sebelum akhiran yang menentukan pemiliknya."] as const;
const slash = ["Nama sesudah garis miring ikut menentukan pemiliknya.", "Sesudah garis miring itu letak halaman. Pemilik situs bebas menamainya."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const changes = ["Nama situsnya", "Letak halamannya", "Keterangannya"];
const books = (site: string, place: string, more: string): Part[][] => [[{ name: "nama situs", text: site }], [{ name: "letak halaman", text: place }, ...(more ? [{ name: "keterangan", text: more }] : [])]];
const library = (want: string, says: string, to: [string, string, string], look: string, own: Own): Variant => ({
  ask: `Kakek sedang membuka alamat ini. ${want}`, task: "Bagian mana yang diganti?", says, why: "Kenapa bagian itu?", before: address(books("perpus-desa.contoh", "/buku", "?judul=kapal"), ["Alamat dari Kakek"]), after: address(books(...to), ["Alamat dari Kakek"], { look }), ...own,
});
const who = ["perahu", "lomba", "daftar"];
const race = (name: string, tail: string, cut: [string, string], says: string, own: Own): Variant => ({
  ask: "Raka mendapat alamat pendaftaran lomba perahu.", task: "Siapa pemilik situsnya?", says, why: "Bagaimana cara tahunya?",
  before: address([[{ name: "nama situs", text: name }], [{ name: "letak halaman", text: tail }]], ["Alamat dari Raka"]),
  after: address([[{ name: "bagian miliknya", text: `${cut[0]}.` }, { name: "pemilik", text: cut[1] }, { name: "akhiran", text: ".contoh" }], [{ name: "letak halaman", text: tail }]], ["Alamat dari Raka"], { look: cut[1] }), ...own,
});

export const urlCases: Cases = [
  {
    hint: "Situs lain? Ganti nama situsnya. Halaman lain di situs itu? Ganti letaknya. Halaman yang sama dengan isian lain? Ganti keterangannya.",
    same: { ask: "Alamat pencarian Cariin dan alamat perpustakaan punya bagian yang sama.", more: "Tentukan dulu yang mau berganti: situs, halaman, atau keterangan.", lesson: ["Cariin", "kucing jadi", "ikan"], today: ["Perpustakaan", "apa yang", "berganti?"] },
    variants: [
      library("Ia mau mencari buku berjudul gajah, di halaman yang sama.", "Dari kapal ke gajah.", ["perpus-desa.contoh", "/buku", "?judul=gajah"], "?judul=gajah", { found: "Keterangannya diganti, dari judul kapal jadi gajah.",
        choices: [wrong(changes[0]!, "Kakek masih mau di perpustakaan yang sama.", swap), wrong(changes[1]!, "Halamannya tetap /buku.", extra), right(changes[2]!)],
        reasons: [right("Cuma judulnya yang lain"), wrong("Gajah itu halaman lain", "Halamannya sama. Yang dicari yang berbeda.", extra), wrong("Letaknya paling kanan", "Letaknya di baris tidak menentukan. Lihat gunanya.", extra)] }),
      library("Ia mau melihat jam buka perpustakaan itu, di halaman /jam.", "Buka jam berapa?", ["perpus-desa.contoh", "/jam", ""], "/jam", { found: "Letak halamannya diganti jadi /jam. Judul kapal tidak diperlukan lagi di situ.",
        choices: [wrong(changes[0]!, "Jam bukanya ada di situs yang sama.", swap), right(changes[1]!), wrong(changes[2]!, "Keterangan di /buku tidak bisa menampilkan halaman /jam.", extra)],
        reasons: [wrong("Perpustakaannya lain", "Perpustakaannya sama. Halamannya yang lain.", swap), right("Halaman lain, situs sama"), wrong("Ada tanda tanyanya", "Tanda tanya menandai keterangan, bukan letak halaman.", extra)] }),
      library("Ia mau mencari buku yang sama di perpustakaan kota.", "Mungkin ada di kota.", ["perpus-kota.contoh", "/buku", "?judul=kapal"], "perpus-kota.contoh", { found: "Nama situsnya diganti jadi perpus-kota.contoh.",
        choices: [right(changes[0]!), wrong(changes[1]!, "Letak yang lain tetap di perpustakaan desa.", swap), wrong(changes[2]!, "Judul yang dicari tetap kapal.", extra)],
        reasons: [wrong("Judulnya tetap kapal", "Benar, tapi itu menjelaskan yang tidak diganti.", extra), wrong("Kota lebih besar", "Bukan ukurannya. Situsnya memang lain.", swap), right("Perpustakaannya lain")] }),
    ],
  },
  {
    hint: "Abaikan yang sesudah garis miring. Dari kanan, lewati akhirannya. Nama tepat sebelum itu pemiliknya.",
    same: { ask: "Alamat Klub Moci dan lomba perahu dibaca dengan cara yang sama.", more: "Dari kanan: akhiran dulu, lalu pemiliknya.", lesson: ["klub-moci.", "hadiah.contoh", "milik hadiah"], today: ["Lomba perahu", "baca dari", "kanan"] },
    variants: [
      race("daftar.perahu.contoh", "/lomba", ["daftar", "perahu"], "Daftarnya di depan.", { found: "Pemiliknya perahu.",
        choices: [right(who[0]!), wrong(who[1]!, "/lomba ada sesudah garis miring.", slash), wrong(who[2]!, "daftar ada di depan, bukan tepat sebelum akhiran.", left)],
        reasons: [wrong("Lombanya lomba perahu", "Isi lombanya tidak menentukan pemilik situs.", left), right("Tepat sebelum akhiran"), wrong("Disebut di tengah", "Kebetulan di tengah. Yang menentukan letaknya sebelum akhiran.", left)] }),
      race("perahu.daftar.contoh", "/lomba", ["perahu", "daftar"], "Dibalik.", { found: "Pemiliknya daftar.",
        choices: [wrong(who[0]!, "perahu ada di depan, bukan tepat sebelum akhiran.", left), wrong(who[1]!, "/lomba ada sesudah garis miring.", slash), right(who[2]!)],
        reasons: [right("Tepat sebelum akhiran"), wrong("Raka mau mendaftar", "Keinginan Raka tidak menentukan pemilik situs.", left), wrong("Namanya paling umum", "Umum atau tidak, yang dilihat letaknya.", left)] }),
      race("perahu.lomba.contoh", "/daftar", ["perahu", "lomba"], "Sekarang lomba.", { found: "Pemiliknya lomba.",
        choices: [wrong(who[0]!, "perahu ada di depan, bukan tepat sebelum akhiran.", left), right(who[1]!), wrong(who[2]!, "/daftar ada sesudah garis miring.", slash)],
        reasons: [wrong("Ini memang lomba", "Artinya tidak menentukan. Lihat letaknya.", left), wrong("Sesudah garis miring", "Yang sesudah garis miring /daftar, dan itu letak halaman.", slash), right("Tepat sebelum akhiran")] }),
    ],
  },
];
