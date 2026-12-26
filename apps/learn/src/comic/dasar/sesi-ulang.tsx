import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const lost = ["Diminta masuk lagi berarti akunnya hilang.", "Yang habis atau dihapus cuma tandanya. Akunnya tetap ada."] as const;
const local = ["Keluar akun cuma mengubah tampilan.", "Keluar akun membuat tandanya tidak berlaku lagi di server."] as const;
const shut = ["Menutup browser sama dengan keluar akun.", "Menutup browser belum tentu menghapus tandanya. Tekan keluar supaya pasti."] as const;
const all = ["Keluar di satu perangkat berarti keluar di semuanya.", "Tiap perangkat punya tanda sendiri."] as const;
const over = ["Tiap kali selesai harus keluar, di perangkat mana pun.", "Di perangkat sendiri yang terkunci, tetap masuk itu wajar. Di perangkat pinjaman, keluar."] as const;

const does = ["Tekan keluar di situ", "Keluar dari semua perangkat", "Biarkan tetap masuk"];
function library(at: 0 | 1 | 2, ask: string, now: [string, string], then: [string, string], says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = ([desk, own]: [string, string], look: number[] = []) => sheet([["Komputer umum", desk], ["HP Raka", own]], look, ["Akun Raka"]);
  return { ask, task: "Apa yang paling pas?", says, found, why: "Apa alasannya?", reasons, before: table(now), after: table(then, at === 0 ? [0] : at === 1 ? [0, 1] : [1]), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}

const causes = ["Tandanya sudah habis", "Tandanya dibatalkan", "Belum ada tanda di situ"];
function swim(at: 0 | 1 | 2, ask: string, tag: string, book: string, says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (look: number[] = []) => sheet([["Tanda di perangkat", tag], ["Catatan server", book], ["Akun Kakak", "ada"]], look, ["Situs les renang"]);
  return { ask: `Situs les renang meminta Kakak masuk. ${ask}`, task: "Apa sebabnya?", says, found, why: "Apa petunjuknya?", reasons, before: table(), after: table(at === 2 ? [0] : [1]), choices: causes.map((label, i) => i === at ? right(label) : others.shift()!) };
}

export const sesiCases: Cases = [
  {
    hint: "Komputer umum masih di depanmu? Keluar di situ. Sudah ditinggal? Keluar dari jauh. HP sendiri dan terkunci? Tidak perlu.",
    same: { ask: "HP Tante dan komputer umum sama-sama bukan milik yang masuk.", more: "[Browser] di situ menyimpan tanda masuknya sampai [sesi]-nya habis atau dibatalkan.", lesson: ["HP Tante", "selesai?", "keluar"], today: ["Warnet", "selesai?", "keluar"] },
    variants: [
      library(1, "Raka masuk ke akunnya di komputer umum warnet, lalu pulang tanpa menekan keluar.", ["masuk", "masuk"], ["keluar", "keluar"], "Sudah di rumah, lho.", "Semua tanda dibatalkan dari HP Raka, termasuk yang di warnet.", [wrong(does[0]!, "Raka sudah pulang. Komputernya tidak ada di depannya.", all), wrong(does[2]!, "Orang berikutnya bisa melihat akun Raka.", shut)],
        [wrong("Raka lupa sandinya", "Sandinya tidak lupa. Yang tertinggal tandanya.", lost), right("Tandanya tertinggal di sana"), wrong("Warnetnya sudah tutup", "Buka atau tutup, tandanya masih tersimpan.", shut)]),
      library(0, "Raka selesai memakai komputer umum. Ia masih duduk di depannya.", ["masuk", "masuk"], ["keluar", "masuk"], "Mau pulang.", "Tanda di komputer itu dibatalkan. HP Raka tetap masuk.", [wrong(does[1]!, "Bisa, tapi HP Raka ikut keluar, padahal tidak perlu.", all), wrong(does[2]!, "Orang berikutnya bisa melihat akun Raka.", shut)],
        [wrong("Halamannya sudah ditutup", "Menutup halaman belum tentu menghapus tandanya.", shut), wrong("Semua harus keluar", "HP Raka milik sendiri, jadi boleh tetap masuk.", over), right("Komputernya dipakai bergantian")]),
      library(2, "Raka memakai HP-nya sendiri, yang terkunci sandi. Di komputer umum ia sudah menekan keluar.", ["keluar", "masuk"], ["keluar", "masuk"], "Semuanya aman?", "HP itu milik Raka dan terkunci, jadi wajar tetap masuk.", [wrong(does[0]!, "Tidak perlu. Raka cuma jadi harus mengetik sandi terus.", over), wrong(does[1]!, "Tidak ada perangkat lain yang masih masuk.", over)],
        [right("HP sendiri dan terkunci"), wrong("Tanda tidak pernah habis", "Tanda tetap punya batas waktu.", lost), wrong("Keluar menghapus akun", "Keluar tidak menghapus akunnya.", lost)]),
    ],
  },
  {
    hint: "Lihat dulu ada tidaknya tanda di perangkat itu. Kalau ada, lihat catatan server: habis atau dicoret.",
    same: { ask: "Klub Moci dan situs les renang meminta masuk lagi karena tandanya.", more: "Tandanya disimpan sebagai [cookie]. Akunnya sendiri tidak hilang.", lesson: ["Klub Moci", "habis atau", "dibatalkan"], today: ["Les renang", "habis atau", "dibatalkan"] },
    variants: [
      swim(0, "Terakhir ia membukanya bulan lalu, di laptop yang sama.", "nomor 12", "12 sudah habis", "Lama nggak latihan.", "Tandanya masih tersimpan, tapi waktunya sudah lewat.", [wrong(causes[1]!, "Tidak ada yang menekan keluar.", local), wrong(causes[2]!, "Di laptop itu masih ada tanda nomor 12.", all)],
        [wrong("Akunnya masih ada", "Itu benar, tapi tidak menjelaskan kenapa diminta masuk.", lost), wrong("Laptopnya sama", "Itu membuat tandanya masih ada, bukan masih berlaku.", all), right("Catatannya: sudah habis")]),
      swim(2, "Ia memakai tablet baru.", "tidak ada", "12 berlaku", "Tabletnya masih wangi.", "Tandanya ada di laptop. Di tablet baru belum ada.", [wrong(causes[0]!, "Nomor 12 masih berlaku, tapi ada di laptop.", all), wrong(causes[1]!, "Nomor 12 tidak dicoret.", local)],
        [right("Tabletnya belum punya tanda"), wrong("Tabletnya lebih besar", "Ukuran layar tidak menentukan.", all), wrong("Server-nya lupa Kakak", "Akunnya masih ada di server.", lost)]),
      swim(1, "Tadi malam ia menekan keluar dari semua perangkat.", "nomor 12", "12 dicoret", "Oh, yang semalam.", "Semua tanda Kakak dicoret, termasuk nomor 12.", [wrong(causes[0]!, "Waktunya belum lewat. Nomornya dicoret.", local), wrong(causes[2]!, "Di laptop itu masih ada tanda nomor 12, tapi tidak berlaku.", all)],
        [wrong("Kakak salah ketik sandi", "Kakak belum mengetik apa pun.", lost), right("Catatannya: dicoret"), wrong("Akun Kakak dihapus", "Akunnya masih ada.", lost)]),
    ],
  },
];
