import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const exact = ["Nama yang mirip menuju situs yang sama.", "DNS mencocokkan nama persis, sampai huruf terakhir."] as const;
const instant = ["Perubahan di DNS langsung terlihat di semua HP.", "HP menyimpan IP-nya sementara, jadi sebagian masih memakai yang lama."] as const;
const same = ["Situs yang tidak terbuka selalu berarti server-nya mati.", "Namanya tidak ada, server mati dan jaringan putus punya bukti yang berbeda."] as const;
const other = ["Kalau satu situs gagal, internetnya mati.", "Coba situs lain. Kalau lancar, jaringannya tersambung."] as const;

const OLD = "192.0.2.15", NEW = "192.0.2.61", ways = [OLD, NEW, "Belum ada, tanya ulang"];
/** What the phone does first depends on what it still has. */
function school(at: 0 | 1 | 2, kept: string, dns: string, says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (look: number[]) => sheet([["Di HP Raka", kept], ["Catatan DNS", dns]], look, ["les-renang.contoh"]);
  return { ask: "Raka membuka les-renang.contoh, yang kemarin pindah server.", task: "IP mana yang dipakai HP Raka?", says, found, why: "Kenapa begitu?", reasons, before: table([]), after: table(at === 0 ? [0] : [1]), choices: ways.map((label, i) => i === at ? right(label) : others.shift()!) };
}

const kinds = ["Namanya tidak ada", "Server-nya mati", "Jaringannya putus"];
function bus(at: 0 | 1 | 2, rows: [string, string, string], says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (look: number[] = []) => sheet([["DNS", rows[0]], ["Server jadwal", rows[1]], ["Situs lain", rows[2]]], look, ["Percobaan di HP Ibu"]);
  return { ask: "Ibu mau melihat jadwal di bus-desa.contoh, tapi halamannya tidak terbuka.", task: "Apa gangguannya?", says, found, why: "Bukti mana yang menentukan?", reasons, before: table(), after: table(at === 0 ? [0] : at === 1 ? [0, 1] : [0, 2]), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}

export const namaWebCases: Cases = [
  {
    hint: "Lihat simpanan di HP dulu. Kalau masih berlaku, itu yang dipakai. Kalau kosong atau habis, HP memakai yang diberikan DNS.",
    same: { ask: "Klub Moci dan les renang sama-sama pindah server.", more: "HP memakai simpanannya dulu, baru mencari ke [DNS]. [IP] di sana boleh sudah berganti.", lesson: ["Klub Moci", "simpanan", "HP Dini"], today: ["Les renang", "simpanan", "HP Raka"] },
    variants: [
      school(0, `${OLD}, berlaku`, NEW, "Kemarin sudah kubuka.", "HP Raka memakai simpanannya, yaitu IP lama.", [wrong(NEW, "HP Raka belum mencari ke DNS, karena simpanannya masih berlaku.", instant), wrong(ways.at(2)!, "Simpanannya masih berlaku, jadi langsung dipakai.", instant)],
        [wrong("DNS belum diganti", "Catatan DNS sudah yang baru.", instant), right("Simpanannya masih berlaku"), wrong("IP lama lebih kecil", "Besar kecil angkanya tidak menentukan.", exact)]),
      school(1, "kosong", NEW, "Baru pertama kali.", "HP Raka mencari ke DNS dan mendapat IP baru.", [wrong(OLD, "Tidak ada simpanan, jadi HP Raka tidak tahu IP lama.", instant), wrong(ways.at(2)!, "DNS punya catatannya, jadi sekali mencari sudah cukup.", same)],
        [wrong("Situsnya kenal Raka", "DNS memberi IP yang sama kepada siapa pun yang mencari di sini.", exact), wrong("HP Raka lebih baru", "Umur HP tidak menentukan. Yang menentukan isi simpanannya.", instant), right("Tidak ada simpanan")]),
      school(2, "sudah habis", "belum diisi", "Kosong dua-duanya.", "HP Raka belum mendapat IP. Ia bisa mencoba mencari lagi nanti.", [wrong(OLD, "Simpanannya sudah habis, jadi tidak dipakai lagi.", instant), wrong(NEW, "DNS belum punya catatannya, jadi belum bisa memberi IP.", same)],
        [right("DNS belum punya catatan"), wrong("Server-nya mati", "Belum sampai ke server mana pun. IP-nya saja belum ada.", same), wrong("Jaringan Raka putus", "HP Raka masih bisa mencari ke DNS.", other)]),
    ],
  },
  {
    hint: "Lihat DNS dulu. Nama tidak ada, memberi IP, atau tidak terhubung? Baru lihat server dan situs lain.",
    same: { ask: "Situs yang gagal dibuka Raka dan Ibu dibedakan dengan bukti yang sama.", more: "Periksa berurutan: jaringan, [domain] di DNS, lalu [server].", lesson: ["Situs Raka", "DNS, server,", "situs lain"], today: ["Jadwal bus", "DNS, server,", "situs lain"] },
    variants: [
      bus(1, ["memberi IP", "tidak dibalas", "lancar"], "Busnya jam berapa?", "Namanya ada, tapi server jadwalnya diam.", [wrong(kinds.at(0)!, "DNS memberi IP, berarti namanya ada.", same), wrong(kinds.at(2)!, "Situs lain lancar.", other)],
        [wrong("Halamannya tidak terbuka", "Itu terjadi di ketiga gangguan.", same), wrong("Situs lain lancar", "Itu juga terjadi kalau namanya tidak ada.", same), right("Ada IP, server diam")]),
      bus(0, ["nama tidak ada", "tidak dicoba", "lancar"], "Ejaannya benar?", "DNS tidak punya catatan untuk nama yang diketik Ibu.", [wrong(kinds.at(1)!, "Belum sampai ke server mana pun.", same), wrong(kinds.at(2)!, "Situs lain lancar, dan DNS bisa dihubungi.", other)],
        [right("DNS: nama tidak ada"), wrong("Server tidak dicoba", "Itu akibatnya. Di jaringan putus pun server tidak dicoba.", same), wrong("Busnya libur", "Situs tetap bisa dibuka walau bus libur.", same)]),
      bus(2, ["tidak terhubung", "tidak dicoba", "gagal semua"], "Semuanya gagal.", "HP Ibu tidak tersambung ke mana pun.", [wrong(kinds.at(0)!, "DNS-nya tidak terhubung, jadi belum tahu namanya ada atau tidak.", same), wrong(kinds.at(1)!, "Situs lain juga gagal, jadi bukan satu server.", same)],
        [wrong("Server tidak dicoba", "Itu juga terjadi kalau namanya tidak ada.", same), right("Situs lain gagal semua"), wrong("Ibu salah ketik", "Situs lain pun gagal, jadi bukan soal ejaan.", other)]),
    ],
  },
];
