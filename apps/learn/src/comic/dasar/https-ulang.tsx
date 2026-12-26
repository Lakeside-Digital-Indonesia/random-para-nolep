import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const cover = ["HTTPS menyembunyikan semuanya, termasuk situs yang dibuka.", "Isi dan halamannya teracak. Nama situsnya masih bisa terlihat di jalan."] as const;
const plain = ["HTTP biasa juga menutup isinya.", "HTTP mengirim isi apa adanya. Yang mengacak HTTPS."] as const;
const honest = ["Gembok berarti situsnya jujur.", "Gembok cuma soal jalur dan nama. Situs penipu juga bisa punya gembok."] as const;
const near = ["Nama yang mirip pasti situs yang sama.", "Satu huruf atau satu bagian yang berbeda sudah situs lain."] as const;
const place = ["Wi-Fi umum selalu berbahaya.", "Yang dicek jalur dan namanya. Dengan HTTPS, isinya tertutup di Wi-Fi mana pun."] as const;
const stored = ["Pemilik Wi-Fi bisa melihat semua yang ada di HP.", "Yang terlihat cuma yang lewat di jaringannya."] as const;

const REAL = "air-desa.contoh", does = ["Masuk saja", "Tutup, namanya bukan itu", "Tunda, jalurnya terbuka"];
function bill(at: 0 | 1 | 2, address: string, lock: string, says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (look: number[] = []) => sheet([["Alamat", address], ["Gembok", lock], ["Meminta", "sandi Kakek"]], look, ["Layar HP Kakek"]);
  return { ask: `Kakek mau membayar air di ${REAL}, alamat yang tertulis di kuitansinya.`, task: "Apa yang sebaiknya Kakek lakukan?", says, found, why: "Apa yang menentukan?", reasons, before: table(), after: table(at === 1 ? [0] : at === 2 ? [1] : [0, 1]), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}

const parts = ["Situs dan isinya", "Nama situsnya saja", "Tidak tahu"];
function train(at: 0 | 1 | 2, does: string, rows: [string, string], says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (look: number[] = []) => sheet([["Lewat Wi-Fi stasiun", rows[0]], ["HTTPS", rows[1]]], look, ["Kegiatan Tante"]);
  return { ask: `Tante memakai Wi-Fi stasiun. ${does}`, task: "Apa yang bisa diketahui pemilik Wi-Fi?", says, found, why: "Apa tandanya?", reasons, before: table(), after: table(at === 2 ? [0] : [1]), choices: parts.map((label, i) => i === at ? right(label) : others.shift()!) };
}

export const httpsCases: Cases = [
  {
    hint: "Cek namanya dulu, huruf demi huruf, dengan yang di kuitansi. Kalau benar, baru lihat gemboknya.",
    same: { ask: "Toko sepatu Ibu dan tagihan air Kakek dicek dengan urutan yang sama.", more: "Nama dulu, baru gembok. Gembok dari [HTTPS] tidak menjamin pemiliknya jujur.", lesson: ["Toko sepatu", "nama, lalu", "gembok"], today: ["Tagihan air", "nama, lalu", "gembok"] },
    variants: [
      bill(2, REAL, "tidak ada", "Namanya sudah benar.", "Sandinya akan terbaca di jalan, jadi ditunda dulu.", [wrong(does.at(0)!, "Tanpa gembok, sandinya dikirim apa adanya.", plain), wrong(does.at(1)!, "Namanya sama persis dengan yang di kuitansi.", near)],
        [wrong("Kakek sedang di luar", "Tempatnya tidak menentukan. Jalurnya yang menentukan.", place), right("Tidak ada gembok"), wrong("Situsnya milik desa", "Pemiliknya tidak mengubah jalurnya.", honest)]),
      bill(1, "air-dessa.contoh", "ada", "Gemboknya ada.", "Huruf s-nya dobel. Itu bukan situs di kuitansi.", [wrong(does.at(0)!, "Gemboknya ada, tapi namanya situs lain.", honest), wrong(does.at(2)!, "Jalurnya tertutup. Yang salah namanya.", honest)],
        [wrong("Gemboknya palsu", "Gemboknya asli. Situs lain pun bisa punya gembok.", honest), wrong("Meminta sandi", "Situs yang asli juga meminta sandi.", honest), right("Ejaannya berbeda")]),
      bill(0, REAL, "ada", "Dua-duanya beres?", "Namanya benar dan jalurnya tertutup.", [wrong(does.at(1)!, "Namanya sama persis dengan yang di kuitansi.", near), wrong(does.at(2)!, "Gemboknya ada, jadi isinya teracak di jalan.", plain)],
        [right("Nama cocok, ada gembok"), wrong("Gemboknya ada", "Belum cukup. Situs lain juga bisa punya gembok.", honest), wrong("Tagihannya kecil", "Besarnya tagihan tidak menentukan.", honest)]),
    ],
  },
  {
    hint: "Tanya: apakah ada yang lewat jaringan? Kalau ada, memakai HTTPS atau tidak?",
    same: { ask: "Wi-Fi kafe dan Wi-Fi stasiun melihat hal yang sama.", more: "Dengan [HTTPS], cuma nama situsnya. Tanpa itu, isinya juga.", lesson: ["Wi-Fi kafe", "lewat atau", "tidak?"], today: ["Wi-Fi stasiun", "lewat atau", "tidak?"] },
    variants: [
      train(1, "Ia memilih kursi di situs tiket yang memakai HTTPS.", ["ya", "ya"], "Dekat jendela!", "Yang terlihat Tante membuka situs tiket. Kursinya tidak.", [wrong(parts.at(0)!, "Halaman dan isinya teracak.", plain), wrong(parts.at(2)!, "Paketnya tetap harus sampai ke situs tiket.", cover)],
        [wrong("Wi-Fi-nya milik umum", "Milik siapa pun, yang terlihat sama.", place), wrong("Situsnya ramai", "Banyaknya pengunjung tidak menentukan.", cover), right("Lewat, dan teracak")]),
      train(2, "Ia membaca buku yang sudah tersimpan di HP.", ["tidak", "tidak perlu"], "Ceritanya seru.", "Bukunya tidak lewat jaringan.", [wrong(parts.at(0)!, "Tidak ada yang dikirim atau diminta.", stored), wrong(parts.at(1)!, "Tante tidak membuka situs apa pun.", stored)],
        [right("Tidak ada yang lewat"), wrong("Bukunya terkunci", "Terkunci atau tidak, ia memang tidak lewat jaringan.", stored), wrong("Tante duduk jauh", "Jarak tidak menentukan apa yang lewat.", stored)]),
      train(0, "Ia membaca pengumuman di situs lama yang masih memakai HTTP.", ["ya", "tidak"], "Keretanya telat?", "Halaman dan isinya terbaca di jalan.", [wrong(parts.at(1)!, "Itu kalau memakai HTTPS.", plain), wrong(parts.at(2)!, "Halamannya lewat jaringan stasiun.", stored)],
        [wrong("Pengumumannya umum", "Rahasia atau bukan, yang terbaca sama.", plain), right("Lewat, dan tidak teracak"), wrong("Situsnya sudah lama", "Situs lama pun bisa memakai HTTPS. Yang ini belum.", plain)]),
    ],
  },
];
