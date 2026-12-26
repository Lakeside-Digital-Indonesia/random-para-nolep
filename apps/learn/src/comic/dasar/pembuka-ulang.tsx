import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { type Page, win } from "./pembuka-kejadian";

const net = ["Browser itu internet.", "Browser cuma aplikasi di HP. Internet adalah jalur yang dipakainya, dan dipakai aplikasi lain juga."] as const;
const search = ["Mesin pencari sama dengan browser.", "Mesin pencari adalah situs yang mendaftar halaman lain. Ia dibuka di dalam browser."] as const;
const once = ["Satu halaman datang dalam satu file.", "Halaman biasanya terdiri dari isi, gaya dan gambar. Tiap file diminta sendiri."] as const;
const style = ["Tulisan yang polos berarti isinya rusak.", "Isinya sampai. Yang tidak sampai file gayanya."] as const;
const proof = ["Bukti apa pun cukup untuk menentukan sebabnya.", "Pilih bukti yang membedakan sebabnya dari sebab lain."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const things = ["Internetnya", "Browsernya", "Mesin pencarinya"];
const laptop = (rows: [string, string, string], look: number[], says: string, own: Own): Variant => {
  const show = (at: number[]) => sheet([["Musik lewat internet", rows[0]], ["Alamat diketik", rows[1]], ["Cari kata", rows[2]]], at, ["Laptop Raka"]);
  return { ask: "Raka mau mencari gambar naga di laptop, tapi gagal. Ini hasil percobaannya.", task: "Mana yang bermasalah?", says, why: "Apa buktinya?", before: show([]), after: show(look), ...own };
};
const kinds = ["File isinya", "File gayanya", "File fotonya"];
const news = (page: Page, blank: string, at: 0 | 1 | 2, says: string, own: Own): Variant => ({
  ask: "Halaman lomba layang-layang dibuka di tablet Tante. Satu [request]-nya gagal.", task: "File mana yang tidak sampai?", says, why: "Apa tandanya?",
  before: win("layang.contoh", page, ["Layar tablet Tante"], blank, "Lomba Layang"), after: sheet(kinds.map((name, i): [string, string] => [name, i === at ? "gagal" : at === 0 ? "belum diminta" : "sampai"]), [at], ["Request tablet Tante"]), ...own,
});

export const pembukaCases: Cases = [
  {
    hint: "Aplikasi lain ikut gagal? Internet. Alamat yang diketik terbuka? Mesin pencari. Kalau bukan keduanya, browsernya.",
    same: { ask: "HP Ibu dan laptop Raka dicek dengan cara yang sama.", more: "Coba aplikasi lain, coba alamat langsung, baru coba mencari.", lesson: ["HP Ibu", "alamat bisa,", "cari gagal"], today: ["Laptop Raka", "cek satu", "per satu"] },
    variants: [
      laptop(["berputar", "terbuka", "gagal"], [1, 2], "Naganya mana?", { found: "Yang gagal cuma situs mesin pencarinya.",
        choices: [wrong(things[0]!, "Musiknya berputar, jadi internetnya hidup.", net), wrong(things[1]!, "Browsernya membuka alamat yang diketik.", search), right(things[2]!)],
        reasons: [right("Alamat langsung terbuka"), wrong("Musiknya berputar", "Itu cuma mencoret internet. Browser belum tercoret.", proof), wrong("Pencariannya gagal", "Itu gejalanya. Ketiga sebab terlihat begitu.", proof)] }),
      laptop(["berhenti", "gagal", "gagal"], [0], "Musiknya ikut mati.", { found: "Aplikasi musik pun berhenti, jadi internetnya yang mati.",
        choices: [right(things[0]!), wrong(things[1]!, "Aplikasi musik bukan browser, tapi ikut berhenti.", net), wrong(things[2]!, "Alamat yang diketik langsung pun gagal.", search)],
        reasons: [wrong("Alamat gagal", "Browser yang rusak juga membuatnya gagal.", proof), wrong("Pencariannya gagal", "Itu gejalanya. Ketiga sebab terlihat begitu.", proof), right("Musiknya ikut berhenti")] }),
      laptop(["berputar", "tidak tampil", "tidak tampil"], [0, 1], "Layarnya kosong terus.", { found: "Internetnya hidup, tapi browsernya tidak menampilkan apa pun.",
        choices: [wrong(things[0]!, "Musiknya berputar, jadi internetnya hidup.", net), right(things[1]!), wrong(things[2]!, "Alamat yang diketik langsung pun tidak tampil.", search)],
        reasons: [wrong("Raka salah kata", "Kata yang salah tetap memunculkan daftar.", search), right("Musik jalan, alamat tidak"), wrong("Laptopnya sudah tua", "Umur laptop bukan bukti.", proof)] }),
    ],
  },
  {
    hint: "Lihat yang masih tampil. Tulisan dari file isi, warna dan jarak dari file gaya, gambar dari file foto.",
    same: { ask: "Klub Moci dan lomba layang-layang sama-sama terdiri dari beberapa file.", more: "Bagian yang hilang menunjukkan file mana yang gagal.", lesson: ["Klub Moci", "polos:", "gaya gagal"], today: ["Layang-layang", "cari yang", "hilang"] },
    variants: [
      news({ text: true, style: true, photo: "lost" }, "", 2, "Layangannya mana?", { found: "File fotonya tidak sampai.",
        choices: [wrong(kinds[0]!, "Tulisannya tampil, jadi isinya sampai.", once), wrong(kinds[1]!, "Warna dan jaraknya ada.", style), right(kinds[2]!)],
        reasons: [wrong("Tulisannya ada", "Itu menunjukkan isinya sampai.", once), right("Kotak fotonya kosong"), wrong("Halamannya berwarna", "Itu menunjukkan gayanya sampai.", style)] }),
      news({ text: true, photo: "there" }, "", 1, "Kok polos?", { found: "File gayanya tidak sampai.",
        choices: [wrong(kinds[0]!, "Tulisannya tampil, jadi isinya sampai.", style), right(kinds[1]!), wrong(kinds[2]!, "Fotonya tampak.", once)],
        reasons: [right("Tidak ada warna"), wrong("Fotonya ada", "Itu menunjukkan fotonya sampai.", once), wrong("Tulisannya kecil", "Ukurannya ikut gaya. Isinya tetap sampai.", style)] }),
      news({}, "gagal dibuka", 0, "Kosong.", { found: "File isinya tidak sampai, jadi yang lain belum diminta.",
        choices: [right(kinds[0]!), wrong(kinds[1]!, "Kalau cuma gayanya, tulisannya tetap tampil.", style), wrong(kinds[2]!, "Kalau cuma fotonya, tulisannya tetap tampil.", once)],
        reasons: [wrong("Fotonya tidak ada", "Benar, tapi tulisannya juga tidak ada.", proof), wrong("Tidak berwarna", "Benar, tapi tulisannya juga tidak ada.", proof), right("Tulisannya pun tidak ada")] }),
    ],
  },
];
