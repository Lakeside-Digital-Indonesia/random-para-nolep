import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const picture = ["Tombol yang tampil pasti sudah bisa dipakai.", "Tombolnya cuma gambar sampai programnya datang dan jalan."] as const;
const same = ["Tombol yang diam selalu sama sebabnya.", "Cek programnya: belum datang, berhenti di tengah, atau memang tidak punya aturan."] as const;
const server = ["Semua tombol perlu server.", "Kalau semua yang dibutuhkan sudah ada di HP, tombol bekerja tanpa internet."] as const;
const kept = ["Yang berubah di layar pasti sudah tersimpan.", "Perubahan di layar terjadi di HP. Tersimpan kalau server sudah menerimanya."] as const;
const need = ["Yang perlu disimpan bersama bisa selesai di HP sendiri.", "Yang harus dilihat atau diberi orang lain perlu server."] as const;
const form = ["Tombol yang menunggu isian berarti rusak.", "Program boleh menahan tombol sampai syaratnya terpenuhi."] as const;

const kinds = ["Programnya belum datang", "Isiannya belum lengkap", "Internetnya terputus"];
function parcel(at: 0 | 1 | 2, seen: string, now: [string, string, string], says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (look: number[] = []) => sheet([["Program", now[0]], ["Isian", now[1]], ["Internet", now[2]]], look, ["Halaman kirim barang"]);
  return { ask: `Paman mau memesan kurir lewat halaman web. Ia menekan Pesan. ${seen}`, task: "Apa sebabnya?", says, found, why: "Apa petunjuknya?", reasons, before: table(), after: table([at]), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}

const ways = ["Tetap jalan", "Tidak bisa", "Berubah di layar saja"];
/** The page stays open and the internet is gone. What a button needs decides how far it gets. */
function map(at: 0 | 1 | 2, ask: string, rows: [string, string], says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], table = (told: boolean) => sheet([["Di layar", told ? rows[0] : "?"], ["Di server", told ? rows[1] : "?"]], told ? [at === 0 ? 0 : 1] : [], ["Peta desa, internet mati"]);
  return { ask: `Halaman peta desa sudah terbuka di HP Kakak, lalu internetnya mati. ${ask}`, task: "Apa yang terjadi?", says, found, why: "Apa yang menentukan?", reasons, before: table(false), after: table(true), choices: ways.map((label, i) => i === at ? right(label) : others.shift()!) };
}

export const bereaksiCases: Cases = [
  {
    hint: "Baca dari atas: program, isian, internet. Kalau muncul pesan di layar, programnya sudah jalan.",
    same: { ask: "Formulir lomba dan formulir kurir sama-sama digerakkan program di halaman.", more: "[Browser] menjalankan programnya. Tanpa program, tombolnya cuma gambar.", lesson: ["Lomba", "baca dari", "atas"], today: ["Pesan kurir", "baca dari", "atas"] },
    variants: [
      parcel(1, "Kolom alamat jadi merah.", ["sudah jalan", "alamat kosong", "tersambung"], "Yang merah itu apa?", "Alamatnya kosong, jadi programnya menolak mengirim.", [wrong(kinds[0]!, "Yang memerahkan kolomnya programnya. Jadi ia sudah jalan.", picture), wrong(kinds[2]!, "Internetnya tersambung.", same)],
        [wrong("Tombolnya tampil", "Tombol tampil di ketiga keadaan.", picture), right("Kolom alamatnya merah"), wrong("Paman menekan pelan", "Pelan atau keras, tekanannya sama.", same)]),
      parcel(2, "Muncul tulisan: belum terkirim.", ["sudah jalan", "lengkap", "terputus"], "Ada tulisannya.", "Pesanannya tidak bisa berangkat, karena internetnya terputus.", [wrong(kinds[0]!, "Tulisan itu dibuat programnya. Jadi ia sudah jalan.", picture), wrong(kinds[1]!, "Isiannya sudah lengkap.", form)],
        [wrong("Isiannya lengkap", "Itu benar, tapi tidak menjelaskan kenapa gagal.", form), wrong("Barangnya terlalu berat", "Berat barang tidak menghentikan tombolnya.", same), right("Tulisan: belum terkirim")]),
      parcel(0, "Tidak ada yang berubah di layar.", ["masih di jalan", "lengkap", "lambat"], "Sepi.", "Programnya belum datang, jadi belum ada yang menanggapi.", [wrong(kinds[1]!, "Isiannya sudah lengkap.", form), wrong(kinds[2]!, "Internetnya lambat, tapi tidak terputus. Programnya masih di jalan.", same)],
        [right("Tidak ada pesan apa pun"), wrong("Internetnya lambat", "Lambat saja belum cukup. Kalau programnya sudah datang, tombolnya bekerja.", same), wrong("Tombolnya kecil", "Ukuran tombol tidak menentukan.", same)]),
    ],
  },
  {
    hint: "Tanya: hasilnya cuma untuk layar ini, atau harus sampai ke server? Dan apakah layarnya berubah lebih dulu?",
    same: { ask: "Album Moci dan peta desa diuji dengan cara yang sama.", more: "Tanpa internet, yang tetap jalan berarti selesai di HP. Yang gagal perlu mengirim [request].", lesson: ["Album Moci", "internet", "dimatikan"], today: ["Peta desa", "internet", "mati"] },
    variants: [
      map(0, "Ia menekan Sembunyikan nama jalan.", ["namanya hilang", "tidak perlu"], "Biar rapi.", "Nama jalannya sudah ada di HP, jadi bisa disembunyikan.", [wrong(ways[1]!, "Tidak ada yang perlu diminta dari server.", server), wrong(ways[2]!, "Memang cuma di layar, dan itu sudah selesai. Server tidak perlu tahu.", server)],
        [wrong("Tombolnya besar", "Ukuran tombol tidak menentukan.", same), right("Petanya sudah di HP"), wrong("Kakak pernah ke sana", "Pernah atau belum, tombolnya sama.", same)]),
      map(1, "Ia menekan Lihat letak bus sekarang.", ["kosong", "tidak terhubung"], "Busnya lewat, nggak?", "Letak bus terbaru cuma ada di server.", [wrong(ways[0]!, "Letak bus sekarang belum ada di HP Kakak.", need), wrong(ways[2]!, "Tidak ada yang bisa ditampilkan tanpa kabar dari server.", need)],
        [wrong("Petanya belum terbuka", "Petanya sudah terbuka. Yang belum ada letak busnya.", server), wrong("Busnya sedang berhenti", "Berhenti atau jalan, kabarnya datang dari server.", need), right("Datanya ada di server")]),
      map(2, "Ia menaruh tanda jalan rusak untuk warga lain.", ["tandanya muncul", "belum tahu"], "Sudah muncul!", "Tandanya baru ada di layar Kakak. Warga lain belum melihatnya.", [wrong(ways[0]!, "Warga lain belum bisa melihatnya. Tandanya belum sampai ke server.", kept), wrong(ways[1]!, "Tandanya muncul di layar Kakak.", server)],
        [right("Belum sampai ke server"), wrong("Jalannya sudah bagus", "Keadaan jalan tidak menentukan sampai atau tidaknya tanda.", need), wrong("Petanya terlalu kecil", "Ukuran peta tidak menentukan.", same)]),
    ],
  },
];
