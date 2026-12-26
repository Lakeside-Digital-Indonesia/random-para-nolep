import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { way, type Way } from "./wifi-kejadian";

const near = ["Semua gangguan sembuh kalau HP didekatkan ke router.", "Mendekat hanya menolong sambungan HP ke router."] as const;
const lines = ["Garis sinyal menunjukkan bagus tidaknya internet.", "Garis sinyal hanya menunjukkan sambungan HP ke router."] as const;
const shared = ["Kalau beberapa perangkat gagal, berarti semuanya rusak.", "Cari bagian yang dipakai bersama oleh semua yang gagal."] as const;
const other = ["Satu aplikasi gagal berarti internetnya mati.", "Coba aplikasi lain. Kalau lancar, jalurnya masih tersambung."] as const;
const cell = ["Data seluler lewat router di rumah juga.", "Data seluler lewat menara, tanpa router di rumah."] as const;
const joined = ["Terhubung ke Wi-Fi berarti sudah terhubung ke internet.", "Terhubung ke Wi-Fi berarti terhubung ke router. Sesudah itu masih ada jalur ke luar."] as const;

const kinds = ["Tablet ke router", "Router ke luar", "Aplikasi filmnya"];
function film(at: 0 | 1 | 2, seen: [string, string, string], says: string, no: Variant["choices"], reasons: Variant["reasons"]): Variant {
  const others = [...no], after = [{ cut: 0, bars: 0, look: 0 }, { cut: 1, look: 1 }, { under: ["nyala", "mati"], look: 2 }] satisfies Way[];
  return { ask: "Kakek mau menonton film di tablet lewat Wi-Fi, tapi filmnya tidak muncul. Ini buktinya.", task: "Bagian mana yang bermasalah?", says, why: "Bukti mana yang paling menentukan?", reasons,
    before: sheet([["Garis sinyal", seen[0]], ["Berita di tablet", seen[1]], ["HP Nenek", seen[2]]], [], ["Di rumah Kakek"]), after: way({ stops: ["Tablet", "Router", "Film"], ...after.at(at) }, ["Tanpa kabel", "Lewat kabel"]),
    found: `Yang bermasalah ${["sambungan tablet ke router", "jalur router ke luar", "aplikasi filmnya"].at(at)}.`, choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}

/** Aunt's phone has two ways out, her laptop only one. */
function shop(what: string, says: string, seen: [string, string, string], result: [string, string], own: Pick<Variant, "found" | "choices" | "reasons">): Variant {
  return { ask: `Di warung Bibi, ${what} HP Bibi punya data seluler. Laptop kasir cuma punya Wi-Fi.`, task: "Mana yang masih bisa mengirim pesan?", says, why: "Kenapa begitu?",
    before: sheet([["Router", seen[0]], ["Kabel ke luar", seen[1]], ["Perantara", seen[2]]], [], ["Warung Bibi"]), after: sheet([["HP Bibi", result[0]], ["Laptop kasir", result[1]]], [0, 1], ["Hasilnya"]), ...own };
}

export const wifiCases: Cases = [
  {
    hint: "Garis sinyal untuk tablet ke router. Aplikasi lain dan perangkat lain untuk bagian sesudahnya.",
    same: { ask: "Pesan Dini dan film Kakek sama-sama melewati router lalu ke luar.", more: "Bandingkan aplikasi lain dan perangkat lain untuk tahu bagian mana yang masih tersambung.", lesson: ["Pesan Dini", "cek sinyal,", "cek yang lain"], today: ["Film Kakek", "cek sinyal,", "cek yang lain"] },
    variants: [
      film(2, ["penuh", "lancar", "film gagal"], "Kakek sudah siap.", [wrong(kinds.at(0)!, "Garis sinyalnya penuh, dan berita lancar.", near), wrong(kinds.at(1)!, "Berita lancar lewat jalur itu.", other)],
        [wrong("Garis sinyal penuh", "Itu cuma soal tablet ke router. Belum membuktikan yang sesudahnya.", lines), right("Berita di tablet lancar"), wrong("HP Nenek juga gagal", "Itu bisa juga terjadi kalau jalur ke luar putus. Berita yang membedakannya.", shared)]),
      film(0, ["kosong", "gagal", "lancar"], "Nenek bisa, kok.", [wrong(kinds.at(1)!, "HP Nenek lancar lewat jalur itu.", shared), wrong(kinds.at(2)!, "Berita di tablet juga gagal, jadi bukan cuma filmnya.", other)],
        [right("Garis sinyalnya kosong"), wrong("Beritanya gagal", "Itu bisa juga terjadi kalau jalur ke luar putus.", other), wrong("Tabletnya milik Kakek", "Siapa pemiliknya tidak mengubah jalurnya.", shared)]),
      film(1, ["penuh", "gagal", "gagal juga"], "Semua gagal.", [wrong(kinds.at(0)!, "Garis sinyalnya penuh, jadi tablet ke router tersambung.", near), wrong(kinds.at(2)!, "Berita juga gagal, padahal itu aplikasi lain.", other)],
        [wrong("Garis sinyal penuh", "Itu cuma membuktikan tablet ke router tersambung.", lines), wrong("Filmnya tidak muncul", "Itu bisa terjadi di ketiga keadaan.", other), right("Semua aplikasi gagal")]),
    ],
  },
  {
    hint: "HP Bibi bisa lewat router atau lewat menara. Laptop kasir cuma lewat router. Keduanya tetap menuju perantara.",
    same: { ask: "Di rumah Dini dan di warung Bibi, ada dua jalan ke luar.", more: "Data seluler menghindari router dan kabelnya, tapi tidak menghindari aplikasi yang mati.", lesson: ["Rumah Dini", "Wi-Fi atau", "menara"], today: ["Warung Bibi", "Wi-Fi atau", "menara"] },
    variants: [
      shop("listrik mati, jadi router ikut mati.", "Warungnya gelap.", ["mati", "tersambung", "nyala"], ["terkirim", "gagal"], { found: "HP Bibi bisa, laptop kasir tidak.",
        choices: [wrong("Keduanya", "Laptop kasir perlu router, dan routernya mati.", joined), right("HP Bibi saja"), wrong("Tidak ada", "HP Bibi bisa lewat menara tanpa router.", cell)],
        reasons: [wrong("Sinyal HP lebih kuat", "Laptop tetap gagal walau dekat, karena routernya mati.", lines), wrong("Laptop lebih berat", "Beratnya tidak berpengaruh ke sambungan.", shared), right("Menara tanpa router")] }),
      shop("perantara obrolan sedang mati.", "Listriknya nyala, kok.", ["nyala", "tersambung", "mati"], ["gagal", "gagal"], { found: "Keduanya tidak bisa.",
        choices: [wrong("Keduanya", "Jalurnya tersambung, tapi perantaranya mati.", other), wrong("HP Bibi saja", "Lewat menara pun tetap menuju perantara yang mati.", cell), right("Tidak ada")],
        reasons: [wrong("Routernya mati", "Routernya nyala. Yang mati perantaranya.", joined), right("Sama-sama ke perantara"), wrong("Keduanya terlalu jauh", "Jarak ke router tidak mengubah keadaan perantara.", near)] }),
      shop("semuanya nyala dan tersambung.", "Hari biasa.", ["nyala", "tersambung", "nyala"], ["terkirim", "terkirim"], { found: "Keduanya bisa.",
        choices: [right("Keduanya"), wrong("HP Bibi saja", "Routernya nyala dan kabelnya tersambung, jadi laptop juga bisa.", joined), wrong("Tidak ada", "Tidak ada bagian yang putus.", shared)],
        reasons: [right("Tidak ada yang putus"), wrong("Laptop lewat menara", "Laptop kasir tidak punya data seluler. Ia lewat router.", cell), wrong("Garis sinyalnya penuh", "Itu belum cukup. Kabel dan perantaranya juga harus nyala.", lines)] }),
    ],
  },
];
