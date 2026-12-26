import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { crew, type Job, WORK } from "./pilih-kejadian";

const place = ["Kerusakan di layar selalu salah tampilannya.", "Yang terlihat di layar bisa berasal dari server, jaringan atau keamanannya."] as const;
const person = ["Satu tugas harus dipegang satu orang.", "Satu orang boleh memegang beberapa tugas, asal tidak ada yang terlewat."] as const;
const title = ["Nama jabatan selalu berarti tugas yang sama.", "Nama jabatan berbeda di tiap tempat. Yang menentukan tugasnya."] as const;

function jobs(offer: [Job, Job, Job], good: Job, no: string[], belief: readonly [string, string]) {
  const others = [...no];
  return offer.map(job => job === good ? right(WORK[job].label) : wrong(WORK[job].label, others.shift()!, belief));
}
const mend = (seen: [string, string][], ask: string, says: string, found: string, offer: [Job, Job, Job], good: Job, no: string[], reasons: Choice[]): Variant => ({
  ask: `Aplikasi pinjam buku di sekolah Raka bermasalah. ${ask}`, task: "Tugas apa yang membereskannya?", says, found, why: "Apa petunjuknya?", reasons, before: sheet(seen, [], ["Aplikasi pinjam buku"]), after: crew({ look: [good] }, ["Yang membereskan"]), choices: jobs(offer, good, no, place),
});
const team = (nia: string, bimo: string, uci: string, says: string, found: string, offer: [Job, Job, Job], good: Job, no: string[], reasons: Choice[]): Variant => ({
  ask: "Nia, Bimo dan Uci membuat aplikasi jadwal futsal bertiga.", task: "Tugas apa yang belum dipegang siapa pun?", says, found, why: "Kenapa tidak boleh dibiarkan?", reasons, before: sheet([["Nia", nia], ["Bimo", bimo], ["Uci", uci]], [], ["Pembagian tugas"]), after: crew({ look: [good] }, ["Yang terlewat"]), choices: jobs(offer, good, no, person),
});

export const pilihCases: Cases = [
  {
    hint: "Halamannya tidak sampai: jaringan. Sampai tapi susunannya kacau: tampilan. Terbaca orang yang tidak berhak: keamanan.",
    same: { ask: "Jadwal Moci dan aplikasi pinjam buku rusak di tempat yang berlainan.", more: "Tugasnya dicari dari apa yang terjadi, bukan dari layarnya saja.", lesson: ["Jadwal Moci", "lihat gejala,", "cari tugasnya"], today: ["Pinjam buku", "lihat gejala,", "cari tugasnya"] },
    variants: [
      mend([["Daftar buku", "tampil"], ["Tombol Pinjam", "di luar layar"]], "Tombolnya tidak terlihat di HP kecil.", "Di laptop kelihatan.", "Susunan layarnya yang diubah. Itu membuat tampilan.", [3, 1, 5], 1, ["Server-nya nyala. Daftar bukunya sampai.", "Tidak ada data yang bocor."],
        [wrong("Bukunya banyak", "Banyaknya buku tidak menggeser tombol.", place), wrong("Server-nya jauh", "Isinya sudah sampai. Jaraknya bukan soal.", place), right("Isinya sampai, letaknya salah")]),
      mend([["Nama peminjam", "terbaca semua"], ["Kata sandi", "tidak diminta"]], "Siapa pun bisa membuka daftar peminjamnya.", "Lho, terbuka.", "Celahnya ditutup. Itu menjaga keamanan.", [5, 1, 3], 5, ["Tampilannya rapi. Yang keliru siapa yang boleh membaca.", "Server-nya nyala terus."],
        [right("Yang tidak berhak bisa baca"), wrong("Hurufnya terlalu besar", "Ukuran huruf tidak menentukan siapa yang boleh membuka.", place), wrong("Peminjamnya banyak", "Satu peminjam pun tidak boleh terbaca sembarang orang.", place)]),
      mend([["Senin pagi", "tidak terbuka"], ["Senin malam", "lancar"]], "Tiap Senin pagi satu sekolah membukanya bersamaan.", "Selalu Senin.", "Server-nya dijaga supaya muat. Itu mengurus jaringan.", [5, 1, 3], 3, ["Tidak ada yang menerobos. Pemakainya memang banyak.", "Waktu malam tampilannya baik-baik saja."],
        [wrong("Tombolnya tertutup", "Halamannya saja tidak terbuka.", place), right("Gagal cuma waktu ramai"), wrong("Bukunya habis", "Habis atau tidak, halamannya tetap harus terbuka.", place)]),
    ],
  },
  {
    hint: "Sebut enam tugasnya: merancang, tampilan, server, jaringan, menguji, keamanan. Coret yang sudah ada pemegangnya.",
    same: { ask: "Aplikasi galon dan jadwal futsal sama-sama dikerjakan sedikit orang.", more: "Satu orang boleh memegang beberapa tugas. Yang penting keenamnya ada pemegangnya.", lesson: ["Air galon", "rangkap tugas,", "cari yang luput"], today: ["Jadwal futsal", "rangkap tugas,", "cari yang luput"] },
    variants: [
      team("rancang, tampilan", "server, jaringan", "keamanan", "Bertiga saja.", "Menguji belum dipegang siapa pun.", [0, 3, 4], 4, ["Merancang dipegang Nia.", "Mengurus jaringan dipegang Bimo."],
        [wrong("Server-nya mati", "Server-nya dijaga Bimo.", person), right("Pemain menemukan salahnya"), wrong("Tidak ada layarnya", "Layarnya dibuat Nia.", person)]),
      team("rancang, uji", "server, jaringan", "tampilan", "Uci pegang satu.", "Menjaga keamanan belum dipegang siapa pun.", [5, 4, 3], 5, ["Menguji dipegang Nia.", "Mengurus jaringan dipegang Bimo."],
        [right("Nomor HP pemain terbaca"), wrong("Tombolnya tidak dicoba", "Menguji dipegang Nia.", person), wrong("Nia harus berhenti", "Memegang dua tugas boleh.", person)]),
      team("tampilan, uji", "server, jaringan", "keamanan", "Langsung dibuat?", "Merancang belum dipegang siapa pun.", [2, 0, 4], 0, ["Membuat server dipegang Bimo.", "Menguji dipegang Nia."],
        [wrong("Bimo ganti jabatan", "Nama jabatan tidak mengubah tugasnya.", title), wrong("Server-nya mati", "Server-nya dijaga Bimo.", person), right("Alur layarnya membingungkan")]),
    ],
  },
];
