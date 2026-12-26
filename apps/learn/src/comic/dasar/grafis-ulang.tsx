import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { SETUP, shared } from "./grafis-coba";

const always = ["GPU selalu lebih cepat.", "Hitung juga giliran menyiapkannya. Pekerjaan kecil bisa lebih singkat di CPU."] as const;
const never = ["GPU tidak pernah membantu.", "Kalau pikselnya banyak, giliran menyiapkannya tertutup."] as const;
const count = ["Giliran bisa ditebak dari nama bagiannya.", "Hitung gilirannya, termasuk 2 untuk menyiapkan."] as const;
const chain = ["Pekerjaan apa pun bisa dikerjakan sekaligus.", "Yang memerlukan hasil sebelumnya harus menunggu."] as const;
const apart = ["Kalau ada yang menunggu, semuanya harus satu per satu.", "Yang tidak saling menunggu tetap bisa bersamaan."] as const;
const setup = ["GPU langsung bekerja tanpa disiapkan.", "CPU menyiapkan instruksinya dulu, jadi gilirannya ikut dihitung."] as const;

type Own = Pick<Variant, "choices" | "reasons">;
function clock(what: string, pixels: number, says: string, own: Own): Variant {
  const helped = shared(pixels), rows = (known: boolean) => sheet(known ? [["Yang berubah", `${pixels} piksel`], ["CPU sendiri", `${pixels} giliran`], ["Dibantu GPU", `${helped} giliran`]] : [["Yang berubah", `${pixels} piksel`], ["CPU tiap giliran", "1 piksel"], ["GPU tiap giliran", "8 piksel"], ["Persiapan GPU", "2 giliran"]], known ? pixels === helped ? [1, 2] : [pixels < helped ? 1 : 2] : [], ["Layar jam"]);
  return { ask: `Di layar jam Raka, ${what}. Yang berubah ${pixels} piksel.`, task: "Mana yang gilirannya lebih sedikit, [CPU] atau [GPU]?", says, before: rows(false), after: rows(true), found: `CPU sendiri ${pixels} giliran, dibantu GPU ${helped}.`, why: "Apa buktinya?", ...own };
}
function table(rule: string, total: number, says: string, found: string, own: Own): Variant {
  const rows = (known: boolean) => sheet([["Aturan", rule], ["Persiapan GPU", `${SETUP} giliran`], ["GPU tiap giliran", "8 baris"], ...(known ? [["Semuanya", `${total} giliran`] as [string, string]] : [])], known ? [3] : [], ["Tabel di HP Dini"]);
  return { ask: says, task: "Berapa giliran kalau tabelnya dihitung dengan [GPU]?", says: "Berapa, ya?", before: rows(false), after: rows(true), found, why: "Kenapa segitu?", ...own };
}

export const grafisCases: Cases = [
  {
    hint: "CPU: satu giliran tiap piksel. GPU: bagi dengan 8, bulatkan ke atas, lalu tambah 2.",
    same: { ask: "Game Moci dan layar jam sama-sama mengubah piksel.", task: "GPU membantu kalau pikselnya cukup banyak untuk menutup giliran persiapannya.", lesson: ["Mata Moci", "2 piksel", "CPU cukup"], today: ["Layar jam", "hitung", "gilirannya"] },
    variants: [
      clock("titik detik berkedip", 2, "Kedip, kedip.", {
        choices: [wrong("Dibantu GPU", "Menyiapkannya saja sudah 2 giliran, ditambah 1 untuk menghitung.", always), right("CPU sendiri"), wrong("Sama saja", "CPU 2 giliran, GPU 2 + 1.", count)],
        reasons: [right("2 lawan 2 + 1"), wrong("GPU cuma untuk game", "GPU bisa dipakai untuk piksel apa pun.", never), wrong("CPU selalu lebih cepat", "Tidak selalu. Untuk piksel yang banyak, GPU lebih sedikit gilirannya.", never)] }),
      clock("latarnya berganti warna", 32, "Ganti warna!", {
        choices: [right("Dibantu GPU"), wrong("CPU sendiri", "CPU perlu 32 giliran, satu untuk tiap piksel.", never), wrong("Sama saja", "CPU 32 giliran, GPU 2 + 4.", count)],
        reasons: [wrong("GPU selalu lebih cepat", "Tidak selalu. Untuk 2 piksel, CPU lebih sedikit gilirannya.", always), right("32 lawan 2 + 4"), wrong("32 lawan 4", "Hasilnya sama, tapi 2 giliran persiapannya belum dihitung.", setup)] }),
      clock("jarum detik bergeser", 3, "Jarumnya jalan.", {
        choices: [wrong("Dibantu GPU", "GPU 2 + 1 giliran, dan CPU juga 3.", always), wrong("CPU sendiri", "CPU 3 giliran, dan GPU juga 2 + 1.", never), right("Sama saja")],
        reasons: [wrong("Pikselnya sama banyak", "Pikselnya memang sama. Yang dibandingkan gilirannya.", count), wrong("3 lawan 1", "2 giliran persiapannya belum dihitung.", setup), right("3 lawan 2 + 1")] }),
    ],
  },
  {
    hint: "Lihat baris mana yang memerlukan hasil baris lain. Yang tidak menunggu bisa bersamaan. Lalu tambah 2 giliran.",
    same: { ask: "Pantulan bola dan tabungan sama-sama memerlukan hasil sebelumnya.", task: "Yang menentukan bukan banyaknya tempat di GPU, tapi apa yang harus ditunggu.", lesson: ["Bola", "pantulan", "berurutan"], today: ["Tabel", "cari yang", "menunggu"] },
    variants: [
      table("saldo kemarin + 5", 10, "Tabel Dini berisi tabungan 8 hari. Tiap saldo dihitung dari saldo kemarin.", "Delapan baris berurutan, jadi 2 + 8 = 10 giliran.", {
        choices: [wrong("3 giliran", "Saldo hari kedua belum bisa dihitung sebelum hari pertama selesai.", chain), wrong("8 giliran", "2 giliran persiapannya belum dihitung.", setup), right("10 giliran")],
        reasons: [right("Tiap hari menunggu kemarin"), wrong("GPU cuma untuk gambar", "Bukan itu. GPU bisa menghitung bilangan lain, asal tidak saling menunggu.", never), wrong("Tempatnya cuma satu", "Tempatnya 8. Yang kurang bahannya.", chain)] }),
      table("harga + 2", 3, "Tabel Dini berisi 8 barang. Tiap harga ditambah ongkos 2.", "Delapan baris sekaligus, jadi 2 + 1 = 3 giliran.", {
        choices: [right("3 giliran"), wrong("10 giliran", "Harga satu barang tidak memerlukan harga barang lain.", apart), wrong("1 giliran", "2 giliran persiapannya belum dihitung.", setup)],
        reasons: [wrong("Ongkosnya sama semua", "Ongkos boleh berbeda. Yang penting tidak ada yang ditunggu.", apart), right("Tidak saling menunggu"), wrong("Harganya kecil", "Besar bilangannya tidak menentukan gilirannya.", count)] }),
      table("saldo kemarin + 5", 6, "Tabel ini berisi tabungan Dini dan Raka, masing-masing 4 hari. Tiap saldo dihitung dari saldo kemarin.", "Dua tabungan bersamaan, masing-masing 4 hari, jadi 2 + 4 = 6 giliran.", {
        choices: [wrong("3 giliran", "Di tiap tabungan, hari kedua masih menunggu hari pertama.", chain), right("6 giliran"), wrong("10 giliran", "Tabungan Raka tidak menunggu tabungan Dini.", apart)],
        reasons: [wrong("Semua baris berurutan", "Dua tabungan itu tidak saling menunggu.", apart), wrong("8 baris dibagi dua orang", "GPU punya 8 tempat. Yang menentukan panjang urutannya.", count), right("Dua urutan jalan bersama")] }),
    ],
  },
];
