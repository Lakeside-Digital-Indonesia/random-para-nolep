import type { Display } from "../../lessons/Experiment";
import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { turns } from "./ganda-kejadian";

const together = ["Satu inti bisa mengerjakan beberapa proses sekaligus.", "Satu inti mengerjakan satu proses dalam satu waktu. Beberapa proses harus bergantian."] as const;
const halved = ["Dua inti selalu membagi satu pekerjaan jadi setengahnya.", "Di latihan ini satu proses memakai satu inti. Proses yang terpanjang menentukan kapan semuanya selesai."] as const;
const summed = ["Dua inti tetap bergantian seperti satu inti.", "Dua inti bisa mengerjakan dua proses pada giliran yang sama."] as const;
const full = ["Aplikasi yang diam pasti kekurangan RAM.", "Bandingkan sisa RAM dengan yang diperlukan. Kalau cukup, cari sebab lain."] as const;
const net = ["Aplikasi yang diam pasti menunggu internet.", "Cek apakah datanya sudah datang. Kalau sudah, cari sebab lain."] as const;
const busy = ["Aplikasi yang diam pasti karena CPU sibuk.", "Lihat apa yang dikerjakan CPU. Kalau CPU menganggur, cari sebab lain."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const single = (order: string, look: number[] = []) => turns([{ title: "Inti", order }], 6, look);
const double = (a: string, b: string, look: number[] = []) => turns([{ title: "Inti 1", order: a }, { title: "Inti 2", order: b }], 6, look);
const tablet = (ask: string, says: string, before: Display, after: Display, own: Own): Variant => ({
  ask, task: "Paling awal, di giliran berapa semuanya selesai?", says, why: "Kenapa di giliran itu?", before, after, ...own,
});
const news = (ask: string, says: string, seen: [string, string, string], look: number, own: Own): Variant => {
  const show = (at: number[]) => sheet([["CPU", seen[0]], ["RAM", seen[1]], ["Data berita", seen[2]]], at, ["HP Paman"]);
  return { ask, task: "Apa sebabnya?", says, why: "Mana buktinya?", before: show([]), after: show([look]), ...own };
};
const causes = ["Menunggu data", "RAM kurang", "Menunggu giliran"];

export const gandaCases: Cases = [
  {
    hint: "Satu inti bergantian, jadi gilirannya dijumlahkan. Di dua inti, tiap proses mendapat inti sendiri.",
    same: { ask: "Foto, Video, Terjemah dan Rapikan sama-sama perlu giliran.", more: "Lihat dulu berapa intinya, lalu berapa proses yang siap.", lesson: ["1 inti", "3 + 3", "giliran 6"], today: ["Tablet Kakek", "cek inti,", "cek proses"] },
    variants: [
      tablet("Tablet Kakek punya satu inti. Terjemah perlu 3 giliran, Rapikan perlu 2 giliran.", "Tablet Kakek.", single(""), single("TRTRT", [5]), { found: "Semuanya selesai di giliran 5.",
        choices: [wrong("Giliran 3", "Itu baru cukup untuk Terjemah.", together), right("Giliran 5"), wrong("Giliran 6", "Rapikan cuma perlu 2 giliran, bukan 3.", together)],
        reasons: [right("Satu inti, 3 + 2 = 5"), wrong("Terjemah yang terpanjang", "Terjemah cuma 3 giliran. Rapikan juga perlu inti yang sama.", together), wrong("Keduanya bersamaan", "Satu inti mengerjakan satu proses dalam satu waktu.", together)] }),
      tablet("Tablet baru Kakek punya dua inti. Terjemah perlu 3 giliran, Rapikan perlu 2 giliran.", "Tabletnya baru!", double("", ""), double("TTT", "RR", [3]), { found: "Semuanya selesai di giliran 3.",
        choices: [right("Giliran 3"), wrong("Giliran 5", "Itu kalau satu inti bergantian.", summed), wrong("Giliran 2", "Rapikan memang selesai, tapi Terjemah masih perlu satu giliran.", halved)],
        reasons: [wrong("5 dibagi 2 inti", "Itu 2 setengah. Satu proses tidak dibelah ke dua inti di latihan ini.", halved), right("Terjemah perlu 3 giliran"), wrong("Keduanya bergantian", "Di dua inti keduanya bisa berjalan di giliran yang sama.", summed)] }),
      tablet("Tablet baru Kakek punya dua inti. Sekarang hanya ada Terjemah, dan perlu 4 giliran.", "Cuma satu, nih.", double("", ""), double("TTTT", "", [4]), { found: "Terjemah selesai di giliran 4.",
        choices: [wrong("Giliran 2", "Satu proses tidak dibelah ke dua inti di latihan ini.", halved), wrong("Giliran 6", "Tidak ada proses lain yang perlu giliran.", summed), right("Giliran 4")],
        reasons: [wrong("Dua inti, jadi setengahnya", "Inti 2 menganggur. Terjemah tetap perlu 4 giliran.", halved), wrong("Harus bergantian", "Tidak ada proses lain di sini.", summed), right("Satu proses, satu inti")] }),
    ],
  },
  {
    hint: "Cek tiga hal: datanya sudah datang, sisa [RAM] cukup, dan [CPU] sedang mengerjakan apa.",
    same: { ask: "Video dan Berita sama-sama diam, dan sebabnya bisa berbeda.", more: "Cocokkan CPU, RAM dan datanya sebelum menutup aplikasi lain.", lesson: ["Video Ibu", "CPU kosong,", "data belum"], today: ["Berita", "cek CPU, RAM", "dan data"] },
    variants: [
      news("Paman membuka Berita. Halamannya kosong terus.", "Lama banget.", ["menganggur", "sisa 5, perlu 2", "belum datang"], 2, { found: "Berita menunggu datanya datang.",
        choices: [right(causes[0]!), wrong(causes[1]!, "Perlu 2 dan sisa 5, jadi RAM-nya cukup.", full), wrong(causes[2]!, "CPU sedang menganggur, jadi giliran selalu tersedia.", busy)],
        reasons: [wrong("CPU menganggur", "Itu akibatnya. Berita belum bisa dikerjakan karena datanya belum ada.", busy), wrong("Sisa RAM 5", "RAM yang cukup tidak membuat halamannya kosong.", full), right("Data belum datang")] }),
      news("Paman mengetuk Berita. Berita tidak bisa dibuka.", "Yang ini kenapa?", ["menganggur", "sisa 1, perlu 2", "sudah datang"], 1, { found: "Ruang di RAM kurang untuk Berita.",
        choices: [wrong(causes[0]!, "Datanya sudah datang.", net), right(causes[1]!), wrong(causes[2]!, "CPU sedang menganggur, jadi giliran selalu tersedia.", busy)],
        reasons: [right("Sisa 1, perlu 2"), wrong("Data sudah datang", "Itu tidak menghalangi. Yang kurang ruangnya.", net), wrong("CPU menganggur", "CPU yang menganggur berarti giliran tersedia.", busy)] }),
      news("Paman menggulir Berita. Gerakannya tersendat.", "Patah-patah.", ["dipakai Video terus", "sisa 5, perlu 2", "sudah datang"], 0, { found: "Berita menunggu giliran memakai CPU.",
        choices: [wrong(causes[0]!, "Datanya sudah datang.", net), wrong(causes[1]!, "Perlu 2 dan sisa 5, jadi RAM-nya cukup.", full), right(causes[2]!)],
        reasons: [wrong("Sisa RAM 5", "RAM yang cukup tidak membuatnya tersendat.", full), right("CPU dipakai Video terus"), wrong("Data sudah datang", "Itu tidak membuatnya tersendat.", net)] }),
    ],
  },
];
