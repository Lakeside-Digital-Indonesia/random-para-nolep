import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const person = ["Situs mengenali orangnya.", "Situs membaca cookie di browser itu, bukan mengenali orangnya."] as const;
const shared = ["Semua browser di satu HP berbagi cookie.", "Tiap browser menyimpan cookie-nya sendiri."] as const;
const power = ["Cookie hilang waktu HP dimatikan.", "Cookie disimpan di penyimpanan, jadi bertahan sampai dihapus atau habis waktunya."] as const;
const gone = ["Menghapus cookie menghapus juga yang ada di situs.", "Cookie ada di browser. Kiriman dan akun ada di situs."] as const;
const every = ["Situs bisa membaca cookie milik situs lain.", "Browser hanya menunjukkan cookie kepada situs yang menaruhnya."] as const;

/** The size of the letters is kept in the browser. Each round opens the page somewhere else. */
const sizes = ["Huruf besar", "Huruf biasa", "Huruf kecil"];
function news(at: 0 | 1 | 2, ask: string, now: [string, string, string], says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (look: number[] = []) => sheet([["Perangkat", now[0]], ["Browser", now[1]], ["Cookie berita", now[2]]], look, ["Yang dipakai Nenek"]);
  return { ask, task: "Hurufnya jadi bagaimana?", says, found, why: "Apa yang menentukan?", reasons, before: table(), after: table([2]), choices: sizes.map((label, i) => i === at ? right(label) : others.shift()!) };
}

const does = ["Hapus cookie resep", "Hapus semua cookie", "Hapus lewat situsnya"];
function cook(at: 0 | 1 | 2, ask: string, says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (told: boolean) => sheet([["Cookie resep", told && at < 2 ? "dihapus" : "ada"], ["Cookie situs lain", told && at === 1 ? "dihapus" : "ada"], ["Ulasan di situs", told && at === 2 ? "dihapus" : "ada"]], told ? at === 1 ? [0, 1] : Array.of(at) : [], ["Tablet Paman, situs resep"]);
  return { ask, task: "Apa yang cukup dilakukan?", says, found, why: "Kenapa itu cukup?", reasons, before: table(false), after: table(true), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}

export const ingatCases: Cases = [
  {
    hint: "Pilihan huruf besar disimpan di satu browser di satu perangkat. Cek apakah yang dipakai sekarang punya cookie-nya.",
    same: { ask: "Sapaan Klub Moci dan ukuran huruf berita sama-sama diingat di browser.", more: "[Browser] di satu perangkat yang ingat, lewat [cookie]. Situsnya tidak kenal orangnya.", lesson: ["Klub Moci", "nama di", "cookie"], today: ["Situs berita", "huruf di", "cookie"] },
    variants: [
      news(1, "Nenek memilih huruf besar di Jelajah. Lalu cucunya memasang browser lain di tablet itu, dan membuka situs berita di situ.", ["Tablet Nenek", "Selancar", "tidak ada"], "Tabletnya sama.", "Selancar belum punya cookie dari situs berita, jadi hurufnya biasa.",
        [wrong(sizes[0]!, "Pilihannya ada di Jelajah. Selancar menyimpan sendiri.", shared), wrong(sizes[2]!, "Belum ada yang memilih huruf kecil di sini.", person)],
        [wrong("Tabletnya milik Nenek", "Pemiliknya tidak menentukan. Browser-nya yang menentukan.", person), right("Browser-nya lain"), wrong("Selancar lebih lambat", "Cepat atau lambat tidak ada hubungannya.", shared)]),
      news(0, "Nenek mematikan tabletnya semalaman. Pagi ini ia membuka situs berita lagi di browser yang sama.", ["Tablet Nenek", "Jelajah", "huruf: besar"], "Semoga masih besar.", "Cookie-nya masih ada, jadi hurufnya besar.",
        [wrong(sizes[1]!, "Mematikan tablet tidak menghapus cookie.", power), wrong(sizes[2]!, "Yang tercatat huruf besar.", power)],
        [right("Cookie-nya tersimpan"), wrong("Tabletnya baru menyala", "Menyala atau mati tidak mengubah isi penyimpanan.", power), wrong("Beritanya baru", "Isi berita tidak mengubah cookie.", person)]),
      news(2, "Kakek suka huruf kecil, dan memilihnya di laptopnya. Hari ini Nenek meminjam laptop itu untuk membaca berita.", ["Laptop Kakek", "Jelajah", "huruf: kecil"], "Kacamata Nenek mana?", "Cookie di laptop itu berisi pilihan Kakek, jadi hurufnya kecil.",
        [wrong(sizes[0]!, "Pilihan Nenek ada di tabletnya. Situsnya tidak tahu siapa yang membaca.", person), wrong(sizes[1]!, "Di laptop ini sudah ada pilihan yang tercatat.", person)],
        [wrong("Nenek yang membaca", "Situsnya tidak tahu siapa yang membaca.", person), wrong("Laptop lebih besar", "Ukuran layar bukan yang diingat situs ini.", person), right("Cookie di laptop itu")]),
    ],
  },
  {
    hint: "Cari letaknya. Pilihan untuk satu situs ada di cookie situs itu. Ulasan yang sudah dikirim ada di situsnya.",
    same: { ask: "Toko buku Kakak dan situs resep Paman punya dua tempat yang sama.", more: "[Browser] menyimpan catatan, situs menyimpan kiriman. Hapus di tempat yang tepat.", lesson: ["Toko buku", "cookie atau", "akun"], today: ["Situs resep", "cookie atau", "ulasan"] },
    variants: [
      cook(2, "Paman mau ulasan yang pernah ia kirim ke situs resep tidak tampil lagi.", "Ulasannya galak.", "Ulasannya dihapus di situs, tempat ia disimpan.", [wrong(does[0]!, "Situsnya lupa pilihan Paman, tapi ulasannya masih tampil.", gone), wrong(does[1]!, "Semua situs lupa, tapi ulasannya masih tampil.", gone)],
        [wrong("Ulasannya pendek", "Panjangnya tidak menentukan letaknya.", gone), right("Ulasannya ada di situs"), wrong("Paman memakai tablet", "Perangkat mana pun, ulasannya tetap di situs.", person)]),
      cook(0, "Situs resep selalu menampilkan masakan pedas, karena dulu Paman memilihnya. Situs lain tidak bermasalah.", "Pedas terus!", "Cookie resep dihapus, lalu Paman memilih lagi.", [wrong(does[1]!, "Situs lain ikut lupa, padahal tidak bermasalah.", every), wrong(does[2]!, "Pilihan itu catatan di browser, bukan kiriman di situs.", gone)],
        [wrong("Masakannya pedas", "Apa pun pilihannya, tempatnya sama.", gone), wrong("Semua cookie saling terhubung", "Tiap situs hanya punya cookie-nya sendiri.", every), right("Cuma satu situs yang salah")]),
      cook(1, "Paman memberikan tabletnya kepada tetangga. Semua situs sebaiknya lupa Paman di tablet itu.", "Untuk Pak Tetangga.", "Semua cookie di browser tablet itu dihapus. Ulasan Paman tetap ada di situs.", [wrong(does[0]!, "Situs lain masih menyimpan cookie-nya di tablet itu.", every), wrong(does[2]!, "Yang harus lupa tabletnya. Ulasannya tidak bermasalah.", gone)],
        [right("Tiap situs punya cookie"), wrong("Tetangganya bukan Paman", "Situs tidak tahu siapa yang memegang tabletnya.", person), wrong("Tabletnya dimatikan", "Mematikan tablet tidak menghapus cookie.", power)]),
    ],
  },
];
