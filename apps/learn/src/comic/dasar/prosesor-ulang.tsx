import { type Cases, right, sheet, wrong } from "../../lessons/kasus-ulang";

const screen = ["Kalau layar salah, yang rusak pasti layarnya.", "Layar bisa benar menampilkan angka yang sudah salah. Cari langkah pertama yang tidak cocok."] as const;
const sum = ["Kalau angka akhirnya salah, hitungannya pasti salah.", "Hitungan bisa benar, lalu salah saat dicatat atau ditampilkan."] as const;
const note = ["Hasil hitung otomatis tercatat.", "Mencatat adalah langkah sendiri. Hasil yang benar bisa belum tercatat."] as const;
const small = ["Instruksi hitung dipilih dari besar kecilnya angka.", "Instruksinya mengikuti kejadiannya: terjual berarti kurang, naik berarti tambah."] as const;
const numbers = ["Kalau hasil hitung salah, angkanya yang salah.", "Angkanya bisa benar, tapi instruksinya tidak cocok dengan kejadiannya."] as const;
const again = ["Menghitung sekali lagi memperbaiki angka di layar.", "Menghitung lagi mengubah hasil yang sudah benar. Perbaiki langkah yang salah saja."] as const;

const tickets = (sum: string, saved: number, shown: number, look: number[] = []) =>
  sheet([["Hitung", sum], ["Catat", String(saved)], ["Tampilkan", String(shown)]], look, ["Jejak loket"]);
const lift = (sum: string, saved: number, shown: number, look: number[] = []) =>
  sheet([["Hitung", sum], ["Lantai tercatat", String(saved)], ["Layar lift", String(shown)]], look, ["Jejak lift"]);

export const prosesorCases: Cases = [
  {
    hint: "Hitung sendiri sisa tiketnya. Lalu cocokkan dengan tiap baris, mulai dari atas.",
    same: { ask: "Poin dan tiket melewati langkah yang sama.", task: "Kalau hasil akhirnya salah, telusuri dari awal sampai ketemu langkah pertama yang tidak cocok.",
      lesson: ["Poin game", "hitung", "tampilkan"], today: ["Sisa tiket", "hitung, catat", "tampilkan"] },
    variants: [
      { ask: "Loket punya 12 tiket. Lima terjual, tapi layarnya menulis 17.", task: "Langkah mana yang pertama kali salah?", says: "Kok malah nambah?", before: tickets("12 + 5 = 17", 17, 17),
        choices: [right("Menghitung"), wrong("Mencatat", "Catatannya sama dengan hasil hitung, yaitu 17. Salahnya sudah ada sebelum itu.", note), wrong("Menampilkan", "Layar menampilkan catatan apa adanya. Salahnya sudah ada sebelum itu.", screen)],
        found: "Hasil hitungnya sudah 17, padahal sisanya 7.", after: tickets("12 + 5 = 17", 17, 17, [0]), why: "Apa yang salah di hitungannya?",
        reasons: [wrong("Jumlah awalnya salah", "Loket memang punya 12 tiket. Terjual berarti berkurang.", numbers), right("Instruksinya tambah"), wrong("Layarnya belum diganti", "Layar sudah menampilkan hasil hitungnya.", screen)] },
      { ask: "Loket punya 12 tiket dan lima terjual. Layarnya masih menulis 12.", task: "Langkah mana yang pertama kali salah?", says: "Belum berubah.", before: tickets("12 − 5 = 7", 7, 12),
        choices: [wrong("Menghitung", "12 dikurangi 5 memang 7. Hitungannya benar.", sum), wrong("Mencatat", "Catatannya sudah 7, sama dengan hasil hitung.", note), right("Menampilkan")],
        found: "Hitungan dan catatannya 7. Layarnya masih 12.", after: tickets("12 − 5 = 7", 7, 12, [2]), why: "Berapa tiket yang tersisa sebenarnya?",
        reasons: [wrong("12, sesuai layar", "Layar masih memakai angka lama. Lima tiket sudah terjual.", screen), wrong("2, dikurangi lagi", "Tiketnya sudah dikurangi sekali. Jangan dihitung dua kali.", again), right("7, sesuai catatan")] },
      { ask: "Loket punya 12 tiket dan lima terjual. Catatan dan layarnya masih 12.", task: "Langkah mana yang pertama kali salah?", says: "Dua-duanya 12.", before: tickets("12 − 5 = 7", 12, 12),
        choices: [wrong("Menghitung", "12 dikurangi 5 memang 7. Hitungannya benar.", sum), right("Mencatat"), wrong("Menampilkan", "Layar menampilkan catatan apa adanya. Catatannya yang masih lama.", screen)],
        found: "Hasil hitungnya 7, tapi catatannya masih 12.", after: tickets("12 − 5 = 7", 12, 12, [1]), why: "Kenapa layarnya ikut 12?",
        reasons: [right("Layar membaca catatan"), wrong("Hitungannya salah", "Baris Hitung menulis 7. Itu sudah benar.", sum), wrong("Layarnya rusak", "Layar menulis 12 karena catatannya 12.", screen)] },
    ],
  },
  {
    hint: "Hitung lantai yang seharusnya. Lalu cari baris pertama yang angkanya berbeda dari itu.",
    same: { ask: "Perbaiki langkah yang pertama salah, bukan yang terakhir terlihat.", task: "Kalau hanya layarnya yang diganti, catatan yang salah akan muncul lagi.",
      lesson: ["Poin game", "hasil benar,", "layar lama"], today: ["Lift", "cari baris", "yang salah"] },
    variants: [
      { ask: "Lift di lantai 3 naik dua lantai. Layarnya masih menulis 3.", task: "Apa yang perlu diperbaiki?", says: "Harusnya lima.", before: lift("3 + 2 = 5", 3, 3),
        choices: [wrong("Angka di layar saja", "Layar membaca catatan. Selama catatannya 3, layarnya kembali ke 3.", screen), right("Lantai yang tercatat"), wrong("Hitungannya", "3 ditambah 2 memang 5. Kalau dihitung lagi, hasilnya jadi 7.", again)],
        stuck: "Liftnya belum beres.", found: "Catatan diganti jadi 5. Layar membacanya dan ikut 5.", after: lift("3 + 2 = 5", 5, 5, [1]), why: "Kenapa catatannya yang diperbaiki?",
        reasons: [wrong("Layar salah menghitung", "Layar tidak menghitung. Ia hanya menampilkan catatan.", screen), wrong("Catatan selalu salah", "Catatan salah kalau hasil hitungnya belum masuk.", note), right("Hasil 5 belum tercatat")] },
      { ask: "Lift di lantai 3 naik dua lantai. Catatannya 5, tapi layarnya masih 3.", task: "Apa yang perlu diperbaiki?", says: "Layarnya telat.", before: lift("3 + 2 = 5", 5, 3),
        choices: [right("Angka di layar saja"), wrong("Lantai yang tercatat", "Catatannya sudah 5, sama dengan hasil hitung.", note), wrong("Hitungannya", "3 ditambah 2 memang 5. Kalau dihitung lagi, hasilnya jadi 7.", again)],
        stuck: "Liftnya belum beres.", found: "Layar membaca catatan lagi dan menulis 5.", after: lift("3 + 2 = 5", 5, 5, [2]), why: "Kenapa hitungannya tidak diulang?",
        reasons: [wrong("Lift cuma bisa hitung sekali", "Lift bisa menghitung lagi, tapi hasilnya akan jadi 7.", again), right("Hasilnya sudah benar"), wrong("Layar yang menghitung", "Layar hanya menampilkan catatan.", screen)] },
      { ask: "Lift di lantai 6 turun dua lantai. Layarnya menulis 8.", task: "Apa yang perlu diperbaiki?", says: "Kok malah naik?", before: lift("6 + 2 = 8", 8, 8),
        choices: [wrong("Angka di layar saja", "Catatannya juga 8. Layar akan kembali menulis 8.", screen), wrong("Lantai yang tercatat", "Catatan hanya mengikuti hasil hitung. Hitungan berikutnya akan salah lagi.", note), right("Hitungannya")],
        stuck: "Liftnya belum beres.", found: "Instruksinya diganti jadi kurangi 2. Semua baris jadi 4.", after: lift("6 − 2 = 4", 4, 4, [0]), why: "Kenapa instruksinya dikurangi?",
        reasons: [right("Liftnya turun"), wrong("6 lebih besar dari 2", "Saat lift naik dari 6, angkanya tetap ditambah.", small), wrong("Supaya layarnya pas", "Yang diikuti adalah gerak liftnya. Layar tinggal menampilkan.", screen)] },
    ],
  },
];
