import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { bytesOf, CAT, spelled } from "./teks-kejadian";

const changed = ["Tulisan yang salah berarti datanya rusak di jalan.", "Bandingkan byte yang dikirim dan diterima. Kalau sama, sebabnya di tempat lain."] as const;
const table = ["Tulisan yang salah selalu karena tabelnya berbeda.", "Bandingkan byte-nya dulu, lalu tabelnya."] as const;
const typed = ["Penerima yang salah baca pasti karena pengirimnya salah ketik.", "Cek byte yang dikirim. Kalau sudah sesuai, pengirimnya benar."] as const;
const seen = ["Banyaknya byte sama dengan panjangnya di layar.", "Emoji kucing 4 byte, é 2 byte, huruf biasa dan spasi 1 byte."] as const;
const four = ["Semua isi pesan memakai byte sama banyak.", "Emoji kucing 4 byte, é 2 byte, huruf biasa dan spasi 1 byte."] as const;
const space = ["Spasi tidak memakai ruang.", "Spasi juga punya nomor, jadi memakai 1 byte."] as const;

function trace(want: string, sent: string, got: string, reads: string, says: string, own: Pick<Variant, "choices" | "found" | "why" | "reasons">): Variant {
  const rows = (look: number[]) => sheet([["Dini mau", want], ["Byte dikirim", sent], ["Byte diterima", got], ["Raka membaca", reads]], look, ["Tabel Dini", "M1 A2 T3 I4"]);
  return { ask: `Dini mau mengirim ${want} dengan tabelnya sendiri. Raka membaca ${reads}.`, task: "Apa yang salah?", says, before: rows([]), after: rows(sent !== got ? [1, 2] : want === "MATA" && sent === "1 2 3 2" ? [3] : [1]), ...own };
}
function room(text: string, says: string, own: Pick<Variant, "choices" | "reasons">): Variant {
  const need = bytesOf(text).length;
  return { ask: `Nama grup Dini adalah “${text}”. Aturannya UTF-8.`, task: "Berapa byte yang dipakai?", says, before: spelled(text, ["Nama grup"], false), after: spelled(text, ["Nama grup"]), found: `Namanya memakai ${need} byte.`, why: "Dari mana jumlah itu?", ...own };
}

export const teksCases: Cases = [
  {
    hint: "Cocokkan dulu byte yang dikirim dengan tabel Dini. Lalu bandingkan dengan byte yang diterima.",
    same: { ask: "Café dan MATA sama-sama harus dicek byte-nya dulu.", task: "Kalau byte-nya sama tapi tulisannya lain, yang berbeda aturan bacanya.", lesson: ["Café", "byte sama,", "aturan lain"], today: ["MATA", "cek kiriman,", "lalu tabel"] },
    variants: [
      trace("MATA", "1 2 3 2", "1 2 3 2", "MITI", "Kok MITI?", {
        choices: [wrong("Dini salah kirim", "1 2 3 2 memang MATA di tabel Dini.", typed), right("Tabel Raka beda"), wrong("Byte-nya berubah", "Yang dikirim dan diterima sama persis.", changed)],
        found: "Byte-nya sama persis. Tabel Raka membaca 2 sebagai I.", why: "Bagaimana membetulkannya?",
        reasons: [wrong("Kirim ulang saja", "Byte yang sama akan terbaca MITI lagi.", changed), wrong("Dini ketik MITI", "Nanti Raka membaca kata lain lagi. Tabelnya yang perlu disamakan.", typed), right("Samakan tabelnya")] }),
      trace("MATA", "1 2 3 2", "1 4 3 2", "MITA", "Sekarang MITA.", {
        choices: [wrong("Dini salah kirim", "1 2 3 2 memang MATA di tabel Dini.", typed), wrong("Tabel Raka beda", "Raka membaca 1 4 3 2 dengan benar, yaitu MITA.", table), right("Byte-nya berubah")],
        found: "Byte kedua dikirim 2, tapi diterima 4.", why: "Bagaimana membetulkannya?",
        reasons: [right("Kirim ulang saja"), wrong("Samakan tabelnya", "Tabelnya sudah sama. Yang salah byte yang sampai.", table), wrong("Ganti layarnya", "Layar cuma menampilkan hasil bacaan.", changed)] }),
      trace("MATA", "1 2 3 4", "1 2 3 4", "MATI", "Waduh, MATI?", {
        choices: [right("Dini salah kirim"), wrong("Tabel Raka beda", "Di tabel Dini, 1 2 3 4 juga MATI.", table), wrong("Byte-nya berubah", "Yang dikirim dan diterima sama persis.", changed)],
        found: "Yang dikirim 1 2 3 4. Itu memang MATI.", why: "Bagaimana membetulkannya?",
        reasons: [wrong("Samakan tabelnya", "Tabelnya sudah sama. Kata yang dikirim yang salah.", table), right("Dini ketik lagi"), wrong("Raka baca lagi", "Byte yang sama tetap terbaca MATI.", changed)] }),
    ],
  },
  {
    hint: "Emoji kucing 4 byte, é 2 byte, huruf biasa dan spasi 1 byte. Jumlahkan satu per satu.",
    same: { ask: "Status dan nama grup dihitung dengan cara yang sama.", task: "Hitung byte tiap isinya. Panjang di layar saja belum cukup.", lesson: ["HAI! 4 byte", `HAI${CAT} 7 byte`], today: ["Nama grup", "hitung tiap", "isinya"] },
    variants: [
      room("Ibu " + CAT, "Nama grup keluarga.", {
        choices: [wrong("5 byte", "Lima itu panjangnya di layar.", seen), right("8 byte"), wrong("20 byte", "Tidak semuanya 4 byte. Huruf biasa cukup 1.", four)],
        reasons: [wrong("5 di layar", "Emoji kucing sendiri sudah 4 byte.", seen), right("4 + 4 = 8"), wrong("Spasi tidak dihitung", "Spasi juga 1 byte.", space)] }),
      room("Olé Olé", "Nama grup bola.", {
        choices: [wrong("7 byte", "Tujuh itu panjangnya di layar. Tiap é 2 byte.", seen), wrong("8 byte", "Spasinya belum dihitung.", space), right("9 byte")],
        reasons: [right("5 + 2 + 2 = 9"), wrong("7 di layar", "Dua huruf é memakai 2 byte masing-masing.", seen), wrong("Spasinya 2 byte", "Spasi 1 byte. Yang 2 byte huruf é.", space)] }),
      room("KUCING", "Nama grup baru.", {
        choices: [right("6 byte"), wrong("12 byte", "Huruf biasa cukup 1 byte.", four), wrong("24 byte", "Empat byte itu untuk emoji kucing.", four)],
        reasons: [wrong("Panjang di layar selalu pas", "Kebetulan sama, karena semua hurufnya 1 byte.", seen), wrong("Huruf besar 2 byte", "Huruf besar biasa tetap 1 byte.", four), right("Enam huruf, 1 byte")] }),
    ],
  },
];
