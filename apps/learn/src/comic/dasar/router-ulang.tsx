import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { map, three } from "./router-kejadian";

const target = ["Router mengirim semua paket ke arah yang sama.", "Router memilih menurut IP tujuan di paketnya."] as const;
const whole = ["Router menentukan seluruh perjalanan paket.", "Router hanya memilih langkah berikutnya."] as const;
const reads = ["Router membaca isi pesan untuk memilih jalan.", "Untuk meneruskan paket, router cukup melihat tujuannya."] as const;
const ahead = ["Jalan yang awalnya tersambung pasti sampai.", "Seluruh jalannya harus tersambung sampai tujuan."] as const;
const never = ["Router selalu bisa menemukan jalan.", "Kalau semua jalan putus, paketnya tidak sampai sampai ada yang diperbaiki."] as const;

const BOOK: [string, string][] = [["Toko buku", "ke F"], ["Museum", "ke G"], ["Stasiun", "ke H"]];
/** One router and its notes. What is inside the packet names another place. */
function sign(row: 0 | 1 | 2, inside: string, says: string, no: Variant["choices"], reasons: Variant["reasons"]): Variant {
  const others = [...no], [goal, step] = BOOK.at(row)!;
  return { ask: `Router K menerima paket berisi ${inside}. [IP] tujuannya milik ${goal.toLowerCase()}.`, task: "Diteruskan ke router mana?", says, found: `Router K meneruskannya ${step}.`, why: "Apa yang dipakai K untuk memilih?", reasons,
    before: sheet(BOOK, [], ["Tujuan", "Catatan router K"]), after: sheet(BOOK, [row], ["Tujuan", "Catatan router K"]), choices: BOOK.map(([, to], i) => i === row ? right(`Router ${to.at(-1)}`) : others.shift()!) };
}

const OFFICE = three("Kantor Ayah", "Rumah Dini", ["V", "W", "X", "Y", "Z"]), middle = ["W", "X", "Y"];
function drive(at: 0 | 1 | 2, cut: [string, string][], says: string, reasons: Variant["reasons"]): Variant {
  const via = middle.at(at)!;
  return { ask: "Ayah mengirim pesan dari kantor ke rumah Dini. Tanda silang berarti kabelnya putus.", task: "Dari router V, lewat mana paketnya bisa sampai?", says, found: `Paketnya sampai lewat ${via}.`, why: "Kenapa bukan jalan yang lain?", reasons,
    before: map(OFFICE, { trail: ["Kantor Ayah", "V"], cut }, ["Paket ada di V"]), after: map(OFFICE, { trail: ["Kantor Ayah", "V", via, "Z", "Rumah Dini"], cut }, ["Jalan paketnya"]),
    choices: middle.map((name, i) => i === at ? right(`Lewat ${name}`) : wrong(`Lewat ${name}`, cut.some(pair => pair[0] === "V" && pair[1] === name) ? `Kabel dari V ke ${name} sudah putus.` : `V ke ${name} tersambung, tapi kabel ${name} ke Z putus.`, ahead)) };
}

export const routerCases: Cases = [
  {
    hint: "Lihat tujuan paketnya, bukan isinya. Cari baris dengan tujuan yang sama, lalu baca kolom kanan.",
    same: { ask: "Router C di materi dan router K hari ini memakai catatan yang sama bentuknya.", more: "Tujuan dicocokkan dengan catatan, lalu paketnya diteruskan satu langkah.", lesson: ["Router C", "cocokkan", "tujuannya"], today: ["Router K", "cocokkan", "tujuannya"] },
    variants: [
      sign(2, "FOTO MUSEUM", "Ada museumnya.", [wrong("Router F", "F dipakai untuk paket ke toko buku.", target), wrong("Router G", "Isinya memang foto museum, tapi tujuannya stasiun.", reads)],
        [wrong("Isi paketnya", "Isinya FOTO MUSEUM, tapi paketnya ke stasiun.", reads), right("IP tujuannya"), wrong("Router sebelumnya", "Dari mana pun datangnya, langkah berikutnya menurut tujuan.", whole)]),
      sign(0, "JADWAL KERETA", "Kereta, berarti stasiun?", [wrong("Router G", "G dipakai untuk paket ke museum.", target), wrong("Router H", "Isinya jadwal kereta, tapi tujuannya toko buku.", reads)],
        [wrong("Router yang paling dekat", "Dekat atau jauh, yang dicocokkan tujuannya.", target), wrong("Isi paketnya", "Isinya JADWAL KERETA, tapi paketnya ke toko buku.", reads), right("IP tujuannya")]),
      sign(1, "DAFTAR BUKU", "Yang ini ke mana?", [wrong("Router F", "Isinya daftar buku, tapi tujuannya museum.", reads), wrong("Router H", "H dipakai untuk paket ke stasiun.", target)],
        [right("IP tujuannya"), wrong("Isi paketnya", "Isinya DAFTAR BUKU, tapi paketnya ke museum.", reads), wrong("Seluruh jalannya", "K cuma tahu langkah berikutnya, bukan seluruh jalannya.", whole)]),
    ],
  },
  {
    hint: "Ikuti tiap jalan dari V sampai Z. Satu tanda silang saja sudah membuat jalan itu tidak bisa dipakai.",
    same: { ask: "Kampus Kakak dan kantor Ayah sama-sama punya tiga jalan.", more: "Selama satu jalan utuh, router bisa memilihnya tanpa mengganti alamat tujuan.", lesson: ["Dari kampus", "cari jalan", "yang utuh"], today: ["Dari kantor", "cari jalan", "yang utuh"] },
    variants: [
      drive(2, [["W", "Z"], ["V", "X"]], "Atas dulu, coba.", [wrong("Jalan atas lebih jauh", "Bukan soal jauh. Kabel W ke Z putus.", ahead), wrong("Router W mati", "Router W masih tersambung ke V. Yang putus kabelnya ke Z.", never), right("Ada kabel yang putus")]),
      drive(0, [["X", "Z"], ["Y", "Z"]], "Tengah kelihatannya bisa.", [right("Keduanya putus sebelum Z"), wrong("Paket harus lewat atas", "Tidak ada aturan begitu. Hari ini cuma itu yang utuh.", target), wrong("Ayah memilih W", "Yang memilih router V, bukan Ayah.", whole)]),
      drive(1, [["V", "W"], ["Y", "Z"]], "Hujan lagi.", [wrong("Tengah selalu dipakai", "Tidak selalu. Hari ini cuma itu yang utuh.", target), right("Ada kabel yang putus"), wrong("Alamatnya berganti", "Tujuannya tetap rumah Dini.", whole)]),
    ],
  },
];
