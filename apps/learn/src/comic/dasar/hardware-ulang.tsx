import { type Cases, right, sheet, wrong } from "../../lessons/kasus-ulang";

const fresh = ["Mengganti aplikasi bisa membetulkan bagian HP yang rusak.", "Kalau gejalanya sama di semua aplikasi, yang perlu diperiksa bagian HP-nya."] as const;
const swap = ["Kalau satu aplikasi bermasalah, bagian HP-nya yang rusak.", "Kalau aplikasi lain berjalan dengan bagian yang sama, bagian itu masih bekerja."] as const;
const far = ["Semua gejala datang dari bagian yang paling terlihat.", "Cari bagian yang dipakai oleh semua aplikasi yang bermasalah."] as const;
const still = ["Asal ada listrik, lampu pasti berkedip.", "Lampu berkedip kalau listriknya berganti antara ada dan tidak ada."] as const;
const none = ["Tanpa listrik pun lampu bisa menyala.", "Lampu hanya menyala saat ada listrik di jalurnya."] as const;
const flip = ["Angka 0 berarti ada listrik.", "Di sini 1 berarti ada listrik, dan 0 berarti tidak ada."] as const;

const photo = (camera: string, chat: string, other: string, look: number[] = []) =>
  sheet([["Aplikasi kamera", camera], ["Foto di obrolan", chat], ["Foto di HP Raka", other]], look, ["Hasil foto"]);
const lamp = (sent: string, now: string, look: number[] = []) => sheet([["Chip mengirim", sent], ["Lampu kecil", now]], look, ["Jalur ke lampu"]);

export const hardwareCases: Cases = [
  {
    hint: "Lihat ketiga baris. Cari bagian yang dipakai di semua baris yang bermasalah.",
    same: { ask: "Bunyi dan foto dicari dengan cara yang sama.", more: "Gejala yang sama di semua aplikasi menunjuk ke bagian HP. Gejala di satu aplikasi saja menunjuk ke aplikasi itu.",
      lesson: ["Piano senyap", "lagu senyap", "speaker"], today: ["Foto buram", "di mana saja?", "bagian mana?"] },
    variants: [
      { ask: "Foto Dini buram di aplikasi kamera dan di obrolan. Dikirim ke HP Raka, temannya, fotonya juga buram.", task: "Apa yang perlu diperiksa lebih dulu?", says: "Buram semua.", before: photo("buram", "buram", "buram"),
        choices: [wrong("Aplikasi kamera", "Foto dari obrolan juga buram, padahal itu aplikasi lain.", fresh), right("Kamera"), wrong("Layar", "Di HP Raka fotonya juga buram. Layar Raka tidak ikut rusak.", far)],
        found: "Fotonya sudah buram sejak diambil, di aplikasi mana pun.", after: photo("buram", "buram", "buram", [0, 1, 2]), why: "Kenapa bukan aplikasi kamera?",
        reasons: [right("Obrolan juga buram"), wrong("Aplikasi tidak bisa salah", "Aplikasi bisa bermasalah. Di sini aplikasi lain menunjukkan gejala yang sama.", swap), wrong("Layarnya yang buram", "Di HP Raka fotonya juga buram.", far)] },
      { ask: "Foto Dini buram di aplikasi kamera. Foto yang diambil dari obrolan jernih, juga saat dilihat di HP Raka, temannya.", task: "Apa yang perlu diperiksa lebih dulu?", says: "Cuma di kamera.", before: photo("buram", "jernih", "jernih"),
        choices: [right("Aplikasi kamera"), wrong("Kamera", "Obrolan memakai kamera yang sama, dan fotonya jernih.", swap), wrong("Layar", "Foto dari obrolan tampak jernih di layar yang sama.", swap)],
        found: "Kamera dan layar bekerja untuk obrolan. Yang bermasalah hanya aplikasi kamera.", after: photo("buram", "jernih", "jernih", [0]), why: "Dari mana tahu kameranya bekerja?",
        reasons: [wrong("Kamera tidak bisa rusak", "Kamera bisa rusak. Di sini ia terbukti bekerja di aplikasi lain.", fresh), wrong("Layarnya jernih", "Layar yang jernih belum berarti kameranya bekerja.", far), right("Foto obrolan jernih")] },
      { ask: "Foto Dini tampak buram di aplikasi kamera dan di obrolan. Di HP Raka, temannya, foto yang sama jernih.", task: "Apa yang perlu diperiksa lebih dulu?", says: "Di Raka jernih?", before: photo("buram", "buram", "jernih"),
        choices: [wrong("Aplikasi kamera", "Di obrolan juga tampak buram, padahal itu aplikasi lain.", fresh), wrong("Kamera", "Foto yang sama jernih di HP Raka, jadi kameranya mengambil gambar dengan baik.", far), right("Layar")],
        found: "Fotonya jernih di HP lain. Yang membuatnya tampak buram layar HP Dini.", after: photo("buram", "buram", "jernih", [2]), why: "Kenapa bukan kameranya?",
        reasons: [wrong("Kamera tak dipakai obrolan", "Obrolan memakai kamera yang sama.", swap), right("Di HP Raka jernih"), wrong("Aplikasinya dua", "Banyaknya aplikasi bukan bukti. Lihat hasil di HP Raka.", fresh)] },
    ],
  },
  {
    hint: "Angka 1 berarti ada listrik di jalur, dan 0 berarti tidak ada. Lampu menyala hanya saat ada listrik.",
    same: { ask: "Corong speaker dan lampu kecil mengikuti listrik di jalurnya.", more: "Ada listrik ditulis 1, tidak ada ditulis 0. Ini penyederhanaan dari yang terjadi di HP sungguhan.",
      lesson: ["Jalur speaker", "1 maju", "0 kembali"], today: ["Jalur lampu", "1 ?", "0 ?"] },
    variants: [
      { ask: "Di HP Dini ada lampu kecil yang menyala saat ada listrik di jalurnya. Chip mengirim 1, 0, 1, 0 bergantian, satu angka tiap detik.", task: "Apa yang terlihat di lampu itu?", says: "Ada pesan?", before: lamp("1 0 1 0", "?"),
        choices: [wrong("Menyala terus", "Tiap kali jalurnya 0, tidak ada listrik dan lampunya mati.", still), wrong("Mati terus", "Tiap kali jalurnya 1, ada listrik dan lampunya menyala.", none), right("Berkedip")],
        found: "Lampu menyala saat 1 dan mati saat 0, jadi berkedip.", after: lamp("1 0 1 0", "berkedip", [1]), why: "Kenapa lampunya mati sebentar?",
        reasons: [wrong("Lampunya rusak", "Lampu bekerja. Ia mati karena jalurnya sedang 0.", none), right("Jalurnya sedang 0"), wrong("Baterainya habis", "Baterai masih ada. Chip yang berganti antara 1 dan 0.", still)] },
      { ask: "Di HP Dini ada lampu kecil yang menyala saat ada listrik di jalurnya. Chip mengirim 1 terus.", task: "Apa yang terlihat di lampu itu?", says: "Lagi diisi.", before: lamp("1 1 1 1", "?"),
        choices: [right("Menyala terus"), wrong("Mati terus", "Angka 1 berarti ada listrik, jadi lampunya menyala.", flip), wrong("Berkedip", "Listriknya tidak pernah berganti ke 0, jadi lampunya tidak pernah mati.", still)],
        found: "Ada listrik terus, jadi lampu menyala terus.", after: lamp("1 1 1 1", "menyala terus", [1]), why: "Kenapa tidak berkedip?",
        reasons: [right("Tidak pernah 0"), wrong("Lampunya terlalu kecil", "Ukuran lampu tidak menentukan. Yang menentukan listrik di jalurnya.", none), wrong("1 berarti mati", "Di sini 1 berarti ada listrik.", flip)] },
      { ask: "Di HP Dini ada lampu kecil yang menyala saat ada listrik di jalurnya. Chip mengirim 0 terus.", task: "Apa yang terlihat di lampu itu?", says: "Gelap.", before: lamp("0 0 0 0", "?"),
        choices: [wrong("Menyala terus", "Angka 0 berarti tidak ada listrik, jadi lampunya mati.", flip), right("Mati terus"), wrong("Berkedip", "Listriknya tidak pernah berganti ke 1, jadi lampunya tidak pernah menyala.", still)],
        found: "Tidak ada listrik, jadi lampu mati terus.", after: lamp("0 0 0 0", "mati terus", [1]), why: "Apa arti angka 0 di jalur itu?",
        reasons: [wrong("Lampunya rusak", "Angka 0 tidak berarti rusak. Jalurnya hanya sedang tanpa listrik.", none), wrong("Ada listrik sedikit", "Dalam penyederhanaan ini 0 berarti tidak ada listrik.", flip), right("Tidak ada listrik")] },
    ],
  },
];
