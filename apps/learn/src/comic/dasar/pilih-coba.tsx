import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { crew, FAULTS, type Job, list, WORK } from "./pilih-kejadian";

const one = ["Satu orang yang jago komputer mengerjakan semuanya dengan cara yang sama.", "Ada beberapa macam tugas. Tiap tugas mengurus bagian yang berlainan."] as const;
const place = ["Kerusakan di layar selalu salah tampilannya.", "Yang terlihat di layar bisa berasal dari server, jaringan atau keamanannya."] as const;
const done = ["Sesudah aplikasinya jadi, pekerjaannya selesai.", "Aplikasi yang dipakai orang tetap perlu diuji, dijaga dan dirawat."] as const;
const title = ["Nama jabatan selalu berarti tugas yang sama.", "Nama jabatan berbeda di tiap tempat. Yang menentukan tugasnya."] as const;
const person = ["Satu tugas harus dipegang satu orang.", "Satu orang boleh memegang beberapa tugas, asal tidak ada yang terlewat."] as const;

/** Three jobs to choose from, with a line for each of the two that are not it. */
const offer = (jobs: [Job, Job, Job], good: Job, no: string[], belief: readonly [string, string]) => {
  const others = [...no];
  return jobs.map(job => job === good ? right(WORK[job].label) : wrong(WORK[job].label, others.shift()!, belief));
};

/* 1. Six kinds of work, two at a time. */

const meeting = (): Experiment => ({
  ask: "Merancang: menentukan apa yang perlu ada dan urutannya. Membuat tampilan: mewujudkannya jadi layar yang bisa diketuk.", task: "Kenali dua tugas berikutnya.",
  display: crew({ seen: [0, 1], look: [0, 1] }, ["Merancang dan tampilan"]), says: "Gambar dulu, baru jadi.",
  moves: [{ label: "Server dan jaringan", next: () => ({
    feedback: "seen", ask: "Membuat server: menulis program yang menyimpan dan mengirim data. Mengurus jaringan: menjaga server dan jalurnya tetap nyala.", task: "Kenali dua tugas terakhir.",
    display: crew({ seen: [0, 1, 2, 3], look: [2, 3] }, ["Server dan jaringan"]), says: "Yang satu membuat, yang satu menjaga.",
    moves: [{ label: "Uji dan keamanan", next: () => ({
      feedback: "seen", ask: "Menguji: mencari yang salah sebelum pemakai menemukannya. Menjaga keamanan: menutup celah supaya data tidak terbaca orang lain.",
      more: "Lengkap, enam macam.", display: crew({ look: [4, 5] }, ["Uji dan keamanan"]), says: "Baru tahu semuanya.", moves: [{ label: "Tebak tugasnya", next: () => quiz(days, "Lihat yang dihasilkan: gambar rencana, layar, program server, server yang nyala, daftar kesalahan, atau celah yang tertutup.", dayRight) }],
    }) }],
  }) }],
});
const day = (ask: string, says: string, found: string, jobs: [Job, Job, Job], good: Job, no: string[]): Round => ({ ask, task: "Tugas apa yang sedang dikerjakan?", says, found, before: crew({}, ["Enam macam tugas"]), after: crew({ look: [good] }, ["Enam macam tugas"]), choices: offer(jobs, good, no, one) });
const days = [
  day("Seseorang mengetuk semua tombol di lima HP yang berlainan, lalu mencatat mana yang gagal.", "Rajin sekali.", "Itu menguji. Hasilnya daftar yang salah.", [1, 4, 0], 4, ["Tampilannya sudah jadi. Yang ini mencari salahnya.", "Merancang terjadi sebelum ada yang bisa diketuk."]),
  day("Seseorang mengobrol dengan pemilik kucing, lalu menggambar urutan layarnya di kertas.", "Belum ada aplikasinya.", "Itu merancang. Hasilnya rencana yang bisa dibuat orang lain.", [0, 1, 4], 0, ["Belum ada layar yang jadi. Baru gambar rencananya.", "Belum ada yang bisa diuji."]),
  day("Seseorang memeriksa apakah server-nya nyala dan muat, juga waktu malam.", "Malam-malam juga?", "Itu mengurus jaringan dan server yang berjalan.", [2, 0, 3], 3, ["Programnya sudah ditulis. Yang ini menjaga supaya tetap nyala.", "Rancangannya sudah lama selesai."]),
];
const dayRight = (now: Round): Experiment => ({ ask: now.found, more: "Aplikasinya sama, tapi tiap tugas menghasilkan hal yang berlainan.", display: now.after, says: "Kelihatan bedanya.", complete: true });

/* 2. Why it takes more than one kind of work: what one job leaves behind, another needs. */

const hurrying = (): Experiment => ({
  ask: "Mundur ke kemarin. Dini membesarkan foto Moci di halaman depan, dan hasilnya rapi di HP Dini.", more: "Teman-temannya sudah menunggu yang baru.", task: "Kirim perubahannya tanpa diuji.",
  display: sheet([["Foto Moci", "lebih besar"], ["Sudah diuji", "belum"]], [0], ["Kemarin"]), says: "Cuma ganti foto, kok.",
  moves: [{ label: "Kirim tanpa diuji", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Di HP kecil, foto sebesar itu menutupi tombol Makan. Dari situlah keluhan pertama datang.", more: "Yang menemukannya pemakai, bukan Dini.", task: "Ulangi, seandainya kemarin diuji dulu.",
    display: sheet([["Foto Moci", "lebih besar"], ["Tombol Makan", "tertutup foto"]], [1], ["Di HP kecil"]), says: "Jadi itu gara-gara aku?",
    moves: [{ label: "Uji dulu", next: () => ({
      feedback: "seen", ask: "Seandainya dicoba di HP kecil, salahnya ketahuan sebelum dikirim.", more: "Membuat dan menguji itu dua tugas, walaupun orangnya bisa sama.",
      display: sheet([["Foto Moci", "dikecilkan lagi"], ["Tombol Makan", "terlihat"], ["Sudah diuji", "3 HP"]], [2], ["Seandainya diuji"]), says: "Lain kali kucek dulu.", moves: [{ label: "Cari alasannya", next: () => quiz(whys, "Tanya: kalau tugas ini dilewati, siapa yang kena akibatnya, dan kapan ketahuannya?", whyRight) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "Jadwal Moci sudah jadi dan dipakai tiap hari. Masih ada yang mengurus jaringannya.", task: "Kenapa belum selesai juga?", says: "Kan sudah jadi?", before: crew({ look: [3] }, ["Sesudah dipakai orang"]), after: crew({ look: [3] }, ["Sesudah dipakai orang"]), found: "Server-nya bekerja terus, dan bisa mati atau kepenuhan kapan saja.",
    choices: [wrong("Tampilannya belum bagus", "Tampilan diurus tugas lain.", one), right("Server-nya bisa mati"), wrong("Programnya hilang tiap malam", "Programnya tetap ada. Yang bisa berhenti server-nya.", done)] },
  { ask: "Sebelum tampilannya dibuat, layarnya digambar dulu di kertas.", task: "Kenapa merancang dulu?", says: "Langsung buat saja?", before: crew({ look: [0] }, ["Sebelum dibuat"]), after: crew({ look: [0, 1] }, ["Dari rancangan ke tampilan"]), found: "Mengubah gambar di kertas lebih cepat daripada mengubah layar yang sudah jadi.",
    choices: [right("Mengubahnya lebih mudah"), wrong("Kertas membuatnya aman", "Keamanan diurus tugas lain.", one), wrong("Supaya tidak perlu diuji", "Layar yang dirancang rapi pun tetap bisa salah waktu dibuat.", done)] },
  { ask: "Semua tombol di Jadwal Moci bekerja. Keamanannya tetap diperiksa.", task: "Kenapa masih perlu?", says: "Padahal lancar.", before: crew({ look: [5] }, ["Semua tombol bekerja"]), after: crew({ look: [5] }, ["Celahnya diperiksa"]), found: "Aplikasi yang lancar bisa tetap membuka data orang lain.",
    choices: [wrong("Supaya tombolnya cepat", "Tombolnya sudah bekerja. Ini soal siapa yang boleh membaca.", one), wrong("Supaya HP tidak penuh", "Isi HP tidak ada hubungannya dengan celah ini.", one), right("Datanya bisa terbaca")] },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Akibat tugas yang dilewati sering baru muncul di tangan pemakai.", display: now.after, says: "Jadi semuanya perlu.", complete: true });

/* 3. The four complaints, until all of them are mended. */

const TOLD: { ask: string; says: string; found: string; others: [Job, string][] }[] = [
  { ask: "Tombol Makan ada, tapi tertutup foto di HP kecil.", says: "Tombolnya ngumpet.", found: "Susunan layarnya yang diubah. Itu membuat tampilan.", others: [[2, "Server-nya mengirim data dengan benar. Yang salah susunan layarnya."], [3, "Server-nya nyala dan halamannya tampil."]] },
  { ask: "Tiap kali jadwal disimpan, muncul kode 500. Membuka jadwalnya tetap lancar.", says: "Lima ratus lagi.", found: "Kode 500 berarti program di server gagal. Itu membuat server.", others: [[1, "Tombolnya bekerja, dan pesannya sampai ke server."], [0, "Rancangannya benar. Yang gagal programnya."]] },
  { ask: "Jam 7 pagi semua orang membuka jadwal, dan server-nya mati kepenuhan.", says: "Pas Moci lapar.", found: "Server-nya perlu dijaga tetap nyala dan muat. Itu mengurus jaringan.", others: [[1, "Halamannya tidak sampai, jadi belum ada yang ditampilkan."], [5, "Tidak ada yang menerobos. Pemakainya memang banyak."]] },
  { ask: "Raka membuka alamat jadwal Dini, dan isinya terbaca tanpa kata sandi.", says: "Kok kelihatan?", found: "Celahnya harus ditutup. Itu menjaga keamanan.", others: [[3, "Server-nya nyala terus. Masalahnya siapa yang boleh membaca."], [1, "Tampilannya benar. Yang keliru, isinya dikirim ke siapa saja."]] },
];
const mending = (left = [0, 1, 2, 3]): Experiment => {
  const mended = FAULTS.map((_, i) => i).filter(i => !left.includes(i));
  // The last one gets company, so that a miss does not bring back the very same question.
  const round = (at: number, turn: number): Round => {
    const { ask, says, found, others } = TOLD[at]!, open = list(mended.filter(i => i !== at), [at]), choices = others.map(([other, miss]) => wrong(WORK.at(other)!.label, miss, place, { after: open }));
    choices.splice((left.length + turn) % 3, 0, right(WORK[FAULTS[at]!.job].label));
    return { ask: left.includes(at) ? ask : `Ingat lagi yang tadi. ${ask}`, says, found, choices, task: "Tugas apa yang membereskannya?", before: open, after: list(left.includes(at) ? [...mended, at] : mended, [at]) };
  };
  const shown = left.length > 1 ? left : [left[0]!, (left[0]! + 1) % 4];
  return quiz(shown.map(round), "Tanya dulu: halamannya sampai atau tidak? Kalau sampai, yang salah susunannya, isinya, atau siapa yang boleh membacanya?", now => {
    const at = TOLD.findIndex(({ found }) => found === now.found), rest = left.filter(i => i !== at);
    return rest.length ? { ask: now.found, more: `Yang belum beres tinggal ${rest.length}.`, display: now.after, says: "Berikutnya apa?", moves: [{ label: "Keluhan berikutnya", next: () => mending(rest) }] }
      : { ask: now.found, more: "Empat keluhan, empat macam tugas. Semuanya terlihat di satu layar, tapi sebabnya di tempat berlainan.", display: list([0, 1, 2, 3], []), says: "Moci bisa makan lagi!", complete: true };
  });
};

/* 4. A new case: few people and many jobs, names that say little, and what the learner would like to try. */

const sharing = (): Experiment => ({
  ask: "Kasus baru. Paman Edo membuat aplikasi pesan air galon sendirian.", more: "Tidak ada orang lain yang membantunya.", task: "Cocokkan kegiatannya dengan enam tugas tadi.",
  display: sheet([["Pagi", "gambar urutan layar"], ["Siang", "tulis program server"], ["Malam", "cek server nyala"]], [], ["Sehari Paman Edo"]), says: "Sibuk banget.",
  moves: [{ label: "Cocokkan", next: () => ({
    feedback: "seen", ask: "Satu orang, tiga tugas: merancang, membuat server, dan mengurus jaringan.", more: "Di tempat besar, satu tugas dipegang banyak orang.", task: "Cek lagi sesudah ada dua pembantu.",
    display: crew({ look: [0, 2, 3] }, ["Dipegang Paman Edo"]), says: "Boleh rangkap, ya.",
    moves: [{ label: "Periksa pembagian", next: () => quiz(teams, "Sebut enam tugasnya satu per satu, lalu cari pemegangnya di daftar.", teamRight) }],
  }) }],
});
const team = (edo: string, sinta: string, tio: string, says: string, found: string, jobs: [Job, Job, Job], good: Job, no: string[]): Round => ({
  ask: "Tiga orang membagi tugas aplikasi galon.", task: "Tugas apa yang belum dipegang siapa pun?", says, found, before: sheet([["Edo", edo], ["Sinta", sinta], ["Tio", tio]], [], ["Pembagian tugas"]), after: crew({ look: [good] }, ["Yang terlewat"]), choices: offer(jobs, good, no, person),
});
const teams = [
  team("rancang, server", "tampilan, uji", "jaringan", "Kurang satu.", "Tidak ada yang menjaga keamanan. Alamat pemesan bisa terbaca orang lain.", [4, 5, 3], 5, ["Menguji dipegang Sinta, bersama tampilan.", "Mengurus jaringan dipegang Tio."]),
  team("rancang, server", "tampilan", "jaringan, keamanan", "Siapa yang mengecek?", "Tidak ada yang menguji. Pemesan yang akan menemukan salahnya.", [4, 0, 5], 4, ["Merancang dipegang Edo, bersama server.", "Menjaga keamanan dipegang Tio."]),
  team("rancang, uji", "tampilan, server", "keamanan", "Kalau server-nya mati?", "Tidak ada yang mengurus jaringan. Kalau server-nya mati, tidak ada yang tahu.", [2, 4, 3], 3, ["Membuat server dipegang Sinta. Menjaganya tetap nyala itu tugas lain.", "Menguji dipegang Edo."]),
];
const teamRight = (now: Round): Experiment => ({ ask: now.found, more: "Rangkap boleh, asal tidak ada yang terlewat.", task: "Sekarang lihat nama jabatannya.", display: now.after, says: "Hitung enam, ya.",
  moves: [{ label: "Lihat nama jabatan", next: () => quiz(posts, "Jabatannya jangan dijadikan patokan. Baca bagian Kerjanya, lalu cocokkan dengan hasil tiap tugas.", postRight) }] });
const post = (office: string, work: string, says: string, found: string, jobs: [Job, Job, Job], good: Job, no: string[]): Round => ({
  ask: `Kantor ${office} mencari Web Engineer. Kantor lain memakai nama yang sama untuk tugas yang berbeda.`, task: "Tugas apa yang dimaksud kantor ini?", says, found, before: sheet([["Jabatan", "Web Engineer"], ["Kerjanya", work]], [], [`Kantor ${office}`]), after: sheet([["Jabatan", "Web Engineer"], ["Kerjanya", work]], [1], [`Kantor ${office}`]), choices: offer(jobs, good, no, title),
});
const posts = [
  post("Melati", "jaga server nyala", "Engineer itu apa?", "Di kantor Melati, Web Engineer mengurus jaringan.", [3, 1, 4], 3, ["Tidak ada layar yang dibuat di sini.", "Yang dijaga server-nya, bukan mencari salahnya."]),
  post("Kenanga", "buat layar pesanan", "Namanya sama lagi.", "Di kantor Kenanga, Web Engineer membuat tampilan.", [3, 2, 1], 1, ["Itu tugasnya di kantor Melati. Di sini membuat layar.", "Yang dibuat layarnya, bukan program yang menyimpan."]),
  post("Dahlia", "tulis program simpan", "Yang ini apa?", "Di kantor Dahlia, Web Engineer membuat server.", [1, 2, 5], 2, ["Itu tugasnya di kantor Kenanga. Di sini menulis program.", "Yang ditulis program penyimpan, bukan menutup celah."]),
];
const postRight = (now: Round): Experiment => ({ ask: now.found, more: "Baca tugasnya, baru jabatannya. Yang tertulis di jabatan bisa berbeda di tempat lain.", display: now.after, says: "Oh, jangan lihat namanya saja.", moves: [{ label: "Sekarang giliranku", next: wishing }] });

/** Nothing here is right or wrong, so no choice has an assessment and none is written in the journal. */
const wishing = (): Experiment => ({
  feedback: null, ask: "Sekarang tentang kamu. Semua pilihan boleh, dan besok boleh berubah.", task: "Mana yang paling ingin kamu coba?", display: crew({}, ["Enam macam tugas"]), says: "Aku juga mikir, nih.",
  moves: PAIRS.map(([a, b]) => ({ label: `${WORK[a].name} atau ${WORK[b].name.toLowerCase()}`, next: () => ({
    feedback: null, ask: "Dua tugas ini bertetangga.", task: "Yang mana yang ingin kamu coba duluan?", display: crew({ look: [a, b] }, ["Pilihanmu"]), says: "Hampir ketemu.",
    moves: [...[a, b].map(job => ({ label: WORK[job as Job].label, next: () => wished([job as Job], TRY[job as Job]) })), { label: "Dua-duanya", next: () => wished([a, b], "Mulai dari salah satu. Yang lain bisa menyusul, karena satu orang boleh memegang dua tugas.") }],
  }) })),
});
const PAIRS: [Job, Job][] = [[0, 1], [2, 3], [4, 5]];
const TRY = [
  "Coba gambar tiga layar untuk aplikasi yang kamu mau, di kertas saja.",
  "Coba atur ulang susunan layar depan HP-mu, lalu rasakan mana yang lebih enak dipakai.",
  "Coba tulis apa saja yang perlu disimpan aplikasi impianmu, dan siapa yang memintanya.",
  "Coba perhatikan kapan internet di rumahmu melambat, lalu catat jamnya.",
  "Coba buka satu aplikasi, lalu catat tiga hal yang bisa membuatnya bingung.",
  "Coba periksa aplikasi mana saja yang boleh membaca lokasi di HP-mu.",
] as const;
const wished = (look: Job[], more: string): Experiment => ({ feedback: null, ask: "Selamat mencoba! Kamu boleh mencoba yang lain kapan saja.", more, display: crew({ look }, ["Pilihanmu"]), says: "Ayo coba bareng.", complete: true });

export const PilihCoba = trials("coba", 1, meeting, hurrying, mending, sharing);
