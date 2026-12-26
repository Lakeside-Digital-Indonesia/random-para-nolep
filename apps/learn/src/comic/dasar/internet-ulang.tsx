import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const web = ["Internet dan web itu sama.", "Web hanya salah satu yang lewat internet. Obrolan dan game juga lewat situ."] as const;
const inside = ["Semua yang dilakukan di HP memakai internet.", "Yang sudah tersimpan di HP bisa dibuka tanpa internet."] as const;
const everyone = ["Kalau sambunganku mati, internetnya mati untuk semua orang.", "Yang terputus hanya yang tidak punya jalan lain."] as const;
const centre = ["Internet itu satu komputer pusat.", "Internet adalah banyak jaringan yang saling tersambung."] as const;

const kinds = ["Web, lewat internet", "Internet, bukan web", "Tanpa internet"];
function trip(at: 0 | 1 | 2, does: string, says: string, found: string, no: Variant["choices"], reasons: Variant["reasons"]): Variant {
  const others = [...no], rows = (net: string, page: string): [string, string][] => [["Lewat internet", net], ["Halaman web", page]];
  return { ask: `Kakek di kereta. ${does}`, task: "Termasuk yang mana?", says, found, why: "Apa tandanya?", reasons, before: sheet(rows("?", "?"), [], ["Kegiatan Kakek"]), after: sheet(rows(at === 2 ? "tidak" : "ya", at ? "tidak" : "ya"), [0, 1], ["Kegiatan Kakek"]),
    choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}

const who = ["Rumah Bibi saja", "Seluruh desa", "Tidak ada"];
function village(at: 0 | 1 | 2, [house, first, second]: [string, string, string], says: string, no: Variant["choices"], reasons: Variant["reasons"]): Variant {
  const others = [...no], rows: [string, string][] = [["Kabel rumah Bibi", house], ["Kabel desa 1", first], ["Kabel desa 2", second]];
  return { ask: "Desa Bibi punya jaringan sendiri, yang tersambung ke luar lewat kabel desa. Hari ini satu kabel putus.", task: "Siapa yang terputus dari internet?", says, why: "Kenapa begitu?", reasons,
    found: ["Cuma rumah Bibi yang terputus.", "Seluruh desa terputus.", "Tidak ada yang terputus."].at(at)!, before: sheet(rows, [], ["Keadaan kabel"]), after: sheet(rows, at === 0 ? [0] : at === 1 ? [1] : [2], ["Yang menentukan"]), choices: who.map((label, i) => i === at ? right(label) : others.shift()!) };
}

export const internetCases: Cases = [
  {
    hint: "Tanya dua hal. Apakah datanya datang dari luar HP? Kalau ya, apakah yang dibuka halaman di pembuka web?",
    same: { ask: "Kegiatan Dini dan Kakek dipilah dengan cara yang sama.", more: "Internet itu jalannya. Web salah satu yang lewat di situ.", lesson: ["HP Dini", "web, obrolan,", "game"], today: ["HP Kakek", "berita, lagu,", "telepon"] },
    variants: [
      trip(2, "Ia mendengarkan lagu yang tersimpan di HP, dan mode pesawatnya menyala.", "Lagu lama.", "Lagunya sudah ada di HP, jadi tidak perlu internet.", [wrong(kinds.at(0)!, "Tidak ada halaman yang dibuka, dan lagunya sudah di HP.", web), wrong(kinds.at(1)!, "Mode pesawat memutus sambungan, dan lagunya tetap jalan.", inside)],
        [wrong("Lagunya pelan", "Keras atau pelan tidak ada hubungannya dengan internet.", inside), right("Jalan di mode pesawat"), wrong("Tidak ada halamannya", "Itu baru berarti bukan web. Bisa saja tetap lewat internet.", web)]),
      trip(1, "Ia menelepon Nenek lewat aplikasi obrolan.", "Nenek di rumah.", "Suaranya lewat internet, tanpa halaman web.", [wrong(kinds.at(0)!, "Kakek memakai aplikasi obrolan, bukan halaman web.", web), wrong(kinds.at(2)!, "Nenek tidak di kereta, jadi suaranya harus keluar dari HP.", inside)],
        [wrong("Semua telepon itu web", "Tidak ada halaman web yang dibuka.", web), wrong("HP-nya sedang bergerak", "Bergerak atau diam tidak menentukan.", inside), right("Keluar HP, tanpa halaman")]),
      trip(0, "Ia membaca halaman berita di pembuka web.", "Ada berita apa?", "Itu halaman web, dan datangnya lewat internet.", [wrong(kinds.at(1)!, "Yang dibuka halaman, di pembuka web. Itu web.", web), wrong(kinds.at(2)!, "Beritanya datang dari komputer lain.", inside)],
        [right("Halaman di pembuka web"), wrong("Ada tulisannya", "Pesan obrolan juga tulisan, tapi bukan web.", web), wrong("Kakek pakai internet", "Itu benar juga untuk obrolan. Belum membuktikan web.", web)]),
    ],
  },
  {
    hint: "Lihat apakah masih ada satu kabel desa yang tersambung. Lalu lihat kabel ke rumah Bibi sendiri.",
    same: { ask: "[ISP] yang mati dan kabel desa yang putus dibaca dengan cara yang sama.", more: "Yang terputus hanya yang tidak punya jalan lain. Bagian internet yang lain tetap jalan.", lesson: ["ISP mati", "cari jalan", "lain"], today: ["Kabel desa", "cari jalan", "lain"] },
    variants: [
      village(1, ["tersambung", "putus", "belum ada"], "Sepi, desanya.", [wrong(who.at(0)!, "Kabel rumah Bibi masih tersambung ke jaringan desa.", everyone), wrong(who.at(2)!, "Kabel desa 1 itu satu-satunya jalan ke luar.", centre)],
        [wrong("Internetnya mati", "Internet di luar desa tetap jalan.", everyone), right("Satu-satunya jalan ke luar"), wrong("Rumah Bibi paling jauh", "Bukan soal jauh. Semua rumah lewat kabel yang sama.", centre)]),
      village(2, ["tersambung", "putus", "tersambung"], "Bibi masih bisa menelepon.", [wrong(who.at(0)!, "Kabel rumah Bibi masih tersambung.", everyone), wrong(who.at(1)!, "Masih ada kabel desa 2.", everyone)],
        [right("Ada kabel desa 2"), wrong("Kabel 1 tidak dipakai", "Kabel 1 dipakai juga. Paketnya pindah ke kabel 2.", centre), wrong("Pusatnya masih nyala", "Internet tidak punya pusat.", centre)]),
      village(0, ["putus", "tersambung", "tersambung"], "Tetangga Bibi lancar.", [wrong(who.at(1)!, "Kedua kabel desa masih tersambung.", everyone), wrong(who.at(2)!, "Kabel rumah Bibi putus, dan cuma itu jalannya.", centre)],
        [wrong("Kabel desa penuh", "Kedua kabel desa tersambung, dan tetangga lancar.", everyone), wrong("Internetnya mati", "Tetangga masih bisa memakainya.", everyone), right("Cuma kabel Bibi putus")]),
    ],
  },
];
