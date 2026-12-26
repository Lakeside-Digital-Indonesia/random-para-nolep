import { type Cases, right, sheet, wrong } from "../../lessons/kasus-ulang";

const wish = ["HP tahu apa yang diinginkan Dini.", "HP hanya mendeteksi sentuhannya. Aplikasi yang terbuka menentukan instruksinya."] as const;
const fixed = ["Satu gerakan selalu menghasilkan hal yang sama.", "Tiap aplikasi punya instruksi sendiri untuk gerakan yang sama."] as const;
const all = ["Mengganti instruksi di satu aplikasi ikut mengubah aplikasi lain.", "Yang berubah hanya aplikasi yang instruksinya diganti."] as const;
const closed = ["Aplikasi yang tidak terbuka ikut menjalankan instruksinya.", "Yang berjalan hanya instruksi aplikasi yang sedang dipakai."] as const;

const taps = (gallery: string, open: string, look: number[] = []) =>
  sheet([["Pemutar lagu", "tandai favorit"], ["Galeri", gallery]], look, ["Ketuk dua kali", open + " terbuka"]);
const tapped = (songs: number, photo: string, look: number[]) => sheet([["Lagu favorit", String(songs)], ["Foto Moci", photo]], look, ["Sesudah diketuk"]);

const spaces = (game: string, notes: string) => sheet([["Game", game], ["Catatan", notes]], [], ["Tombol spasi"]);
const pressed = (game: string, notes: string, look: number[]) => sheet([["Tokoh game", game], ["Catatan", notes]], look, ["Sesudah ditekan"]);

export const nurutCases: Cases = [
  {
    hint: "Cari dulu aplikasi yang sedang terbuka. Lalu baca instruksi aplikasi itu untuk ketukan dua kali.",
    same: { ask: "Tombol + dan ketukan dua kali sama-sama cuma sinyal.", more: "Aplikasi yang terbuka menentukan instruksinya, jadi hasilnya bisa berbeda.",
      lesson: ["Tombol +", "Lagu: suara", "Kamera: foto"], today: ["Ketuk 2 kali", "Lagu: favorit", "Galeri: foto"] },
    variants: [
      { ask: "Galeri sedang terbuka. Dini mengetuk layar dua kali.", task: "Apa yang berubah?", says: "Tuk, tuk!", before: taps("perbesar foto", "Galeri"),
        choices: [wrong("Lagu jadi favorit", "Pemutar lagu tidak sedang terbuka, jadi instruksinya tidak dijalankan.", closed), right("Foto membesar"), wrong("Dua-duanya", "Satu ketukan dipakai oleh aplikasi yang terbuka saja.", closed)],
        found: "Foto Moci membesar. Lagu favorit tetap 2.", after: tapped(2, "membesar", [1]), why: "Kenapa fotonya yang berubah?",
        reasons: [wrong("HP tahu maunya Dini", "Kalau Dini ingin menandai lagu pun, galeri tetap memperbesar foto.", wish), wrong("Ketuk 2 kali = perbesar", "Di pemutar lagu, ketukan yang sama menandai favorit.", fixed), right("Galeri yang terbuka")] },
      { ask: "Sekarang pemutar lagu yang terbuka. Dini mengetuk layar dua kali.", task: "Apa yang berubah?", says: "Lagunya enak.", before: taps("perbesar foto", "Pemutar lagu"),
        choices: [right("Lagu jadi favorit"), wrong("Foto membesar", "Memperbesar foto adalah instruksi galeri. Galeri tidak sedang terbuka.", fixed), wrong("Dua-duanya", "Satu ketukan dipakai oleh aplikasi yang terbuka saja.", closed)],
        found: "Lagu favorit jadi 3. Foto Moci tetap.", after: tapped(3, "tetap", [0]), why: "Kenapa lagunya yang berubah?",
        reasons: [right("Pemutar yang terbuka"), wrong("HP tahu Dini suka lagu", "HP tidak bisa mendeteksi rasa suka. Yang terdeteksi hanya ketukan.", wish), wrong("Ketuk 2 kali = favorit", "Di galeri, ketukan yang sama memperbesar foto.", fixed)] },
      { ask: "Di HP Raka, instruksi galerinya berbeda. Galeri terbuka dan diketuk dua kali.", more: "Baca instruksinya.", task: "Apa yang berubah?", says: "HP Raka beda.", before: taps("putar foto", "Galeri"),
        choices: [wrong("Foto membesar", "Itu instruksi galeri di HP Dini. Di HP Raka, galerinya memutar foto.", fixed), wrong("Lagu jadi favorit", "Pemutar lagu tidak sedang terbuka.", closed), right("Foto berputar")],
        found: "Foto Moci berputar. Lagu favorit tetap 2.", after: tapped(2, "berputar", [1]), why: "Kenapa hasilnya beda dengan HP Dini?",
        reasons: [wrong("Ketukan Raka berbeda", "Ketukannya sama. HP menerima sinyal yang sama juga.", fixed), right("Instruksi galerinya beda"), wrong("HP tahu maunya Raka", "HP hanya menjalankan instruksi yang ada di galeri itu.", wish)] },
    ],
  },
  {
    hint: "Lihat aplikasi mana yang instruksinya diganti. Lalu lihat aplikasi mana yang sedang dipakai.",
    same: { ask: "Yang berubah hanya aplikasi yang instruksinya diganti.", more: "Aplikasi lain tetap menjalankan instruksinya sendiri untuk tombol yang sama.",
      lesson: ["Enter", "Obrolan diganti", "Catatan tetap"], today: ["Spasi", "Satu diganti", "Lainnya tetap"] },
    variants: [
      { ask: "Spasi di game diganti dari lompat jadi jongkok. Dini pindah ke catatan.", more: "Dini menekan spasi di catatan.", task: "Apa yang terjadi?", says: "Sambil nulis, ah.", before: spaces("jongkok", "beri jarak"),
        choices: [wrong("Tokohnya jongkok", "Game tidak sedang dipakai, jadi instruksinya tidak dijalankan.", closed), wrong("Spasinya tidak berfungsi", "Instruksi catatan tidak pernah diganti.", all), right("Tulisan diberi jarak")],
        found: "Tulisan mendapat jarak. Tokoh game tetap berdiri.", after: pressed("tetap berdiri", "dapat jarak", [1]), why: "Kenapa catatan tidak ikut berubah?",
        reasons: [right("Yang diganti cuma game"), wrong("Spasi selalu memberi jarak", "Di game, spasi membuat tokohnya jongkok.", fixed), wrong("HP tahu Dini menulis", "HP hanya menerima sinyal dari tombol spasi.", wish)] },
      { ask: "Spasi di game sudah diganti dari lompat jadi jongkok. Dini kembali bermain.", more: "Dini menekan spasi di game.", task: "Apa yang terjadi?", says: "Main lagi!", before: spaces("jongkok", "beri jarak"),
        choices: [right("Tokohnya jongkok"), wrong("Tokohnya lompat", "Lompat adalah instruksi yang lama. Game sekarang memakai instruksi baru.", fixed), wrong("Tulisan diberi jarak", "Itu instruksi catatan. Yang sedang dipakai game.", closed)],
        found: "Tokohnya jongkok. Catatan tidak berubah.", after: pressed("jongkok", "tetap", [0]), why: "Kenapa tokohnya tidak lompat?",
        reasons: [wrong("Tombol spasinya baru", "Tombolnya sama. Yang diganti instruksinya.", fixed), right("Instruksi game diganti"), wrong("HP tahu Dini mau jongkok", "HP hanya menerima sinyal dari tombol spasi.", wish)] },
      { ask: "Kali ini yang diganti catatan, dari jarak jadi baris baru. Dini membuka game.", more: "Dini menekan spasi di game.", task: "Apa yang terjadi?", says: "Coba di game.", before: spaces("lompat", "baris baru"),
        choices: [wrong("Tokohnya jongkok", "Instruksi game sekarang lompat. Yang diganti hanya catatan.", all), right("Tokohnya lompat"), wrong("Catatan dapat baris", "Catatan tidak sedang dipakai.", closed)],
        found: "Tokohnya lompat. Catatan tidak berubah.", after: pressed("lompat", "tetap", [0]), why: "Kenapa game tidak ikut berubah?",
        reasons: [wrong("Spasi selalu untuk lompat", "Di catatan, spasi sekarang membuat baris baru.", fixed), wrong("HP tahu Dini bermain", "HP hanya menerima sinyal dari tombol spasi.", wish), right("Yang diganti cuma catatan")] },
    ],
  },
];
