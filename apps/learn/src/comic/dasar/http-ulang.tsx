import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const verb = ["Request cukup menyebut halamannya.", "Request juga menyebut mau apa: mengambil atau mengirim."] as const;
const which = ["Server menebak halaman yang dimaksud.", "Server mencari persis halaman yang tertulis di request."] as const;
const dead = ["404 berarti server-nya mati.", "Kode apa pun berarti server-nya hidup dan membalas."] as const;
const silent = ["Server yang mati mengirim kode juga.", "Server yang mati tidak mengirim apa pun."] as const;
const blame = ["Kalau halaman gagal, pasti server-nya yang rusak.", "Lihat kodenya. Golongan 4 menunjuk request-nya, golongan 5 menunjuk server-nya."] as const;

const does = ["Periksa ejaan alamatnya", "Kabari pemilik programnya", "Cek apakah server menyala"];
function swim(at: 0 | 1 | 2, code: string, path: string, says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (look: number[] = []) => sheet([["Halaman", path], ["Kode", code], ["Halaman yang ada", "/daftar"]], look, ["Situs klub renang"]);
  return { ask: "Raka mau mendaftar di situs klub renang, tapi halamannya gagal dibuka.", task: "Apa yang dilakukan dulu?", says, found, why: "Apa petunjuknya?", reasons, before: table(), after: table(at === 0 ? [0, 2] : [1]), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}

function bake(want: string, answer: string, path: string, says: string, found: string, choices: Choice[], reasons: Choice[]): Variant {
  return { ask: want, task: "Request mana yang cocok?", says, choices, reasons, found, why: "Apa yang menentukan?", before: sheet([["Mau apa", "?"], ["Halaman", "?"]], [], ["Situs kue Bibi"]), after: sheet([["Mau apa", answer], ["Halaman", path], ["Kode", "200"]], [0, 1], ["Situs kue Bibi"]) };
}

export const httpCases: Cases = [
  {
    hint: "Lihat angka depan kodenya. 4 menunjuk yang diminta, 5 menunjuk program di server. Tanpa kode, tidak ada yang membalas.",
    same: { ask: "Klub Moci dan klub renang memakai kode yang sama artinya.", more: "Ada kode berarti [server] hidup. Angka depannya menunjuk di mana masalahnya.", lesson: ["Klub Moci", "404, 500,", "tanpa kode"], today: ["Klub renang", "lihat angka", "depannya"] },
    variants: [
      swim(1, "500", "/daftar", "Sudah benar, kok.", "Programnya yang gagal, jadi pemiliknya perlu tahu.", [wrong(does.at(0)!, "/daftar sudah benar. Salah ketik memakai kode 404.", blame), wrong(does.at(2)!, "Server menyala. 500 itu kiriman darinya.", dead)],
        [wrong("Halamannya gagal dibuka", "Itu terjadi di ketiga keadaan. Kodenya yang membedakan.", blame), right("Kodenya diawali 5"), wrong("Raka terburu-buru", "Itu tidak mengubah kode dari server.", blame)]),
      swim(2, "tidak ada", "/daftar", "Kosong, tidak ada apa-apa.", "Tidak ada yang membalas, jadi cek dulu server-nya.", [wrong(does.at(0)!, "/daftar sudah benar, dan salah ketik pun akan dibalas 404.", silent), wrong(does.at(1)!, "Program yang gagal masih membalas dengan kode 5.", silent)],
        [wrong("Halamannya kosong", "Halaman kosong bisa juga datang dengan kode. Yang penting ada tidaknya kode.", silent), wrong("Situsnya baru", "Umur situs tidak menentukan.", blame), right("Tidak ada kode")]),
      swim(0, "404", "/dafar", "Ada yang kurang.", "Yang diminta /dafar. Yang ada /daftar.", [wrong(does.at(1)!, "Programnya baik-baik saja. Golongan 5 yang menunjuk program.", blame), wrong(does.at(2)!, "Server menyala. 404 itu kiriman darinya.", dead)],
        [right("Kodenya 404"), wrong("Klub renangnya tutup", "Situsnya tetap membalas walau klubnya tutup.", dead), wrong("Raka belum jadi anggota", "Yang ditolak karena izin biasanya 403, bukan 404.", blame)]),
    ],
  },
  {
    hint: "Mau melihat berarti ambil. Mau menaruh sesuatu berarti kirim. Lalu cocokkan halamannya.",
    same: { ask: "Buku tamu Klub Moci dan pesanan kue Bibi ditulis dengan cara yang sama.", more: "Tiap [request] menyebut mau apa dan halaman mana. Kesepakatannya [HTTP].", lesson: ["Buku tamu", "kirim atau", "ambil /tamu"], today: ["Kue Bibi", "mau apa,", "halaman mana"] },
    variants: [
      bake("Situs kue Bibi punya halaman /pesan dan /harga. Dini mau memesan dua kotak.", "kirim", "/pesan", "Dua kotak, ya!", "Pesanannya dikirim ke /pesan.", [wrong("ambil /pesan", "Itu cuma membuka formulirnya. Pesanannya belum terkirim.", verb), wrong("kirim /harga", "Pesanan ditaruh di /pesan, bukan di /harga.", which), right("kirim /pesan")],
        [right("Menaruh pesanan baru"), wrong("Kuenya dua kotak", "Satu kotak pun tetap dikirim.", verb), wrong("Halamannya ada fotonya", "Isi halaman tidak menentukan mau apanya.", verb)]),
      bake("Situs kue Bibi punya halaman /pesan dan /harga. Ibu mau tahu harga kue lapis.", "ambil", "/harga", "Berapa, ya?", "Daftar harganya diambil dari /harga.", [right("ambil /harga"), wrong("kirim /harga", "Ibu mau melihat, bukan menaruh harga baru.", verb), wrong("ambil /pesan", "Itu formulir pesanan. Harganya di /harga.", which)],
        [wrong("Kuenya kue lapis", "Kue apa pun, daftar harganya di halaman yang sama.", which), right("Cuma mau melihat"), wrong("Ibu yang membuka", "Siapa pun yang membuka, caranya sama.", verb)]),
      bake("Situs kue Bibi punya halaman /pesan dan /harga. Bibi menaikkan harga lewat halaman pengurus, /harga.", "kirim", "/harga", "Naik sedikit.", "Harga barunya dikirim ke /harga.", [wrong("ambil /harga", "Itu cuma melihat harga lama.", verb), right("kirim /harga"), wrong("kirim /pesan", "Itu akan jadi pesanan, bukan harga baru.", which)],
        [wrong("Halamannya /harga", "/harga juga dipakai untuk melihat. Yang membedakan mau apanya.", verb), wrong("Harganya naik", "Turun pun tetap dikirim.", verb), right("Menaruh harga baru")]),
    ],
  },
];
