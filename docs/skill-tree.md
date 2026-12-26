# Aturan skill tree

Semua keadaan dihitung dari kejadian yang tersimpan. Nggak ada kolom status, jadi kode dan data nggak bisa berbeda pendapat. Kodenya di `apps/learn/src/lib/progress.ts` dan `tree.ts`, tesnya di `progress.test.ts`.

## Skill

```mermaid
stateDiagram-v2
  [*] --> Terkunci
  Terkunci --> Terbuka: semua syarat dikuasai
  Terkunci --> Terbuka: ujian sub-induknya lulus
  Terbuka --> Lulus: materi tamat
  Lulus --> TesUlang: ganti hari, paling banyak 3 sehari
  TesUlang --> Lulus: tamat, belum 2 hari berhasil
  TesUlang --> Nempel: hari berhasil kedua
```

"Dikuasai" artinya materinya lulus, atau sub-induk tempatnya sudah lulus ujian. Tombol saran di panel melewati skill yang dikuasai lewat ujian, kecuali yang sedang dimainkan di tengah. Materinya tetap bisa dibuka kapan saja.

| Keadaan | Syarat selesai | Ujian lulus | Materi tamat | Ganti hari |
|---|---|---|---|---|
| Terkunci | Terbuka | Terbuka | ditolak, layarnya nggak bisa dibuka | tetap |
| Terbuka | tetap | tetap | Lulus, 0 dari 2 | tetap |
| Lulus | tetap | tetap | tetap, hitungan dan tanggal nggak berubah | TesUlang |
| TesUlang | tetap | tetap | lihat tabel berikut | tetap satu giliran, nggak menumpuk |
| Nempel | tetap | tetap | tetap | tetap |

### Tes ulang

Mulai sehari setelah lulus, menurut tanggal di perangkat. Setelah dua hari berhasil, pengingatnya berhenti. Angka dua ada di `ENOUGH` dalam `lib/journal.ts` dan masih dievaluasi lewat K15. Ini jadwal latihan, bukan bukti ingatan bertahan. Pengukuran itu ada di [rencana belajar](learn-plan.md#kapan-orang-dianggap-berhasil).

| Yang terjadi pada giliran hari ini | Hitungan | Berikutnya |
|---|---|---|
| Tamat dari awal tanpa salah atau bantuan | bertambah satu | besok, atau berhenti kalau sudah 2 dari 2 |
| Tamat dari awal, tapi ada yang salah atau pakai bantuan | tetap | besok |
| Ditinggal di tengah, atau tamat dari tengah | tetap | masih hari ini, main dari awal |
| Nggak dimainkan | tetap | tetap satu giliran di hari berikutnya |
| Main lagi sesudah hasil hari itu tercatat, atau sesudah nempel | tetap | nggak berubah |

- Pintu masuknya satu: baris Tes ulang di menu, ke `#/ulang`. Isinya yang ditawarkan hari ini, urutannya bebas, dan yang mulai besok.
- Sehari paling banyak tiga (`PER_DAY` di `lib/journal.ts`). Tiap putaran penuh hari itu memakai satu jatah, berhasil atau dibantu. Yang paling baru jatuh tempo didahulukan, supaya yang dimainkan kemarin kembali sesuai janji dan ditamatkan sebelum yang lama diambil.
- Yang belum dapat giliran berstatus Lulus dengan tulisan "tes ulang menyusul". Kalau dimainkan sendiri dari skill tree, tetap dihitung. Aturannya di `reviewsOf` dalam `lib/progress.ts`.
- "Nanti aja" memindahkan baris itu ke bawah dan menghapus angkanya sampai ganti hari. Tanggal dan hitungan tetap. Pilihannya disimpan di perangkat itu saja, di `lib/later.ts`.
- Materi yang sudah lulus nggak menjadi saran Lanjut kalau ditinggal di tengah, baik tes ulang maupun latihan sukarela, supaya materi baru tetap di depan. Penandanya tetap ada di skill tree.
- Kalimat tanggal dan hitungannya dari `whenOf` dan `countOf` di `Sign.tsx`. Nggak ada notifikasi sistem atau pesan ke luar aplikasi.
- Status Nempel dari aturan lama, dua kelulusan berjarak seminggu, tetap berlaku.

Jalur web dimulai dari DASAR-01, "Siapa yang menjawab?", karena materi web memakai kata server. Jadi WEB-01 terkunci sampai DASAR-01 lulus.

Materi yang sudah pernah dimainkan sebelum ada kunci tetap terbuka. Yang sudah lulus WEB-01 juga tetap bisa lanjut tanpa mengulang dari DASAR-01. Skill yang belum dibuat selalu hitam.

## Sub-induk

```mermaid
stateDiagram-v2
  [*] --> Belajar
  Belajar --> SiapUjian: semua skill lulus
  SiapUjian --> Utuh: ujian lulus
  Belajar --> Utuh: ujian lulus lewat jalur cepat
  SiapUjian --> SiapUjian: ujian belum lulus
```

| Keadaan | Skill terakhir lulus | Ujian lulus | Ujian belum lulus | Ditinggal di tengah |
|---|---|---|---|---|
| Belajar | SiapUjian | Utuh | tetap, skill yang lemah disebut | tetap, nggak dicatat |
| SiapUjian | tetap | Utuh | tetap, skill yang lemah disebut | tetap, nggak dicatat |
| Utuh | tetap | tetap | tetap utuh, ujian lagi cuma latihan | tetap |

Ujian baru ada kalau semua skill di sub-induk itu sudah dibuat. Sekarang: Isi halaman dan Tampilan.

## Ujian

- Enam kasus acak, dibagi rata antar skill. Kasus dari percobaan terakhir dihindari.
- Tanpa petunjuk dan tanpa daftar tujuan. Hasilnya baru keluar di akhir.
- Lulus kalau salahnya paling banyak satu.
- Yang dinilai halaman jadinya, jadi cara memperbaikinya bebas.
- Tersimpan sebagai kejadian biasa dengan materi `ujian-<sub-induk>`: `guess` untuk yang salah, `record` untuk nilainya, `passed` kalau lulus.

## Induk

Utuh setelah proyeknya diterima.

```mermaid
stateDiagram-v2
  [*] --> BelumBisa
  BelumBisa --> SiapKirim: semua ujian sub-induk lulus
  SiapKirim --> Menunggu: kirim
  Menunggu --> SiapKirim: dibatalkan pengirim
  Menunggu --> PerluDiperbaiki: admin memberi catatan
  PerluDiperbaiki --> Menunggu: kirim lagi
  Menunggu --> Diterima: admin menerima
  Diterima --> [*]
```

| Keadaan | Kirim | Batalkan | Admin: terima | Admin: minta perbaikan |
|---|---|---|---|---|
| BelumBisa | ditolak, ujiannya belum lengkap | ditolak, nggak ada kiriman | ditolak | ditolak |
| SiapKirim | Menunggu | ditolak, nggak ada kiriman | ditolak | ditolak |
| Menunggu | ditolak, masih ada yang diperiksa | SiapKirim, kirimannya dihapus | Diterima | PerluDiperbaiki, catatan wajib |
| PerluDiperbaiki | Menunggu, sebagai kiriman baru | ditolak | ditolak, sudah diputuskan | ditolak, sudah diputuskan |
| Diterima | ditolak, sudah selesai | ditolak | ditolak, sudah diputuskan | ditolak, sudah diputuskan |

- Tiap kiriman satu baris di tabel `projects`, jadi riwayat catatannya nggak hilang. Database menolak dua kiriman yang menunggu bersamaan untuk induk yang sama.
- Waktu diterima, server menulis kejadian `proyek-<induk>` ke progres orang itu. Browser nggak bisa mengirim kejadian berawalan `proyek-`.
- Server nggak pernah membuka link yang dikirim. Adminnya yang membuka.
- Admin nggak bisa memutuskan kirimannya sendiri di server publik.
- Tugas yang sudah ada baru Frontend.

## Jalur Komputer & Internet

Di panel Penyedia web, tekan **HP juga komputer?** untuk mulai dari nol. Sesudah Instruksi lulus, saran materi baru mengikuti NOL-01 sampai NOL-06. Materi yang belum selesai, ujian yang sudah siap dan proyek tetap didahulukan. Jalur web tetap bisa dimulai lewat DASAR-01.

```mermaid
graph LR
    instruksi[Instruksi] --> bit[Bit]
    instruksi --> cpu[CPU]
    bit --> simpan[Penyimpanan]
    simpan --> ram[RAM]
    cpu --> ram
    ram --> misi[Misi HP penuh]
    simpan --> misi
    ram -.- database[Database]
    ram -.- cache[Cache]
    simpan -.- ingat[Ingatan situs]
```

- Nama pendek di peta dan judul panel menunjukkan skill. Di bawah judul panel ada nama episode. Setelah materi lulus, beberapa label berubah mengikuti istilah yang sudah dikenal, misalnya Memori sementara menjadi RAM.
- Garis dari induk ke kelompok dan dari kelompok ke skill menunjukkan tempatnya di peta. Kelompok tetap menentukan ujian dan proyek.
- Panah antarskill mengikuti `Lesson.needs`. Mengikuti panah bisa memerlukan syarat lain juga. Panel skill terkunci mencantumkan semuanya.
- Garis lengkung putus-putus menghubungkan topik yang bisa dijelajahi dua arah. Daftarnya di `pairs` dalam `lib/tree.ts`. Hubungan ini tidak memengaruhi kunci atau nilai.
- Tiap hubungan yang menyentuh enam materi NOL punya alasan dan satu contoh akibat, ditulis di `reasons` dalam `lib/tree.ts`. Panel menampilkannya di bawah baris tujuan, dari kedua ujung dengan teks yang sama. Panah masuk ada di "Syaratnya" atau "Lanjutan dari", panah keluar di "Membuka", garis putus-putus di "terkait".
- Di alasan, `{memori}` diganti nama skill itu di peta. Sebelum materinya lulus tertulis memori sementara, sesudahnya RAM. Istilah yang belum punya materi, seperti cache dan database, ditulis dengan kata sehari-hari. Hubungan NOL tanpa alasan membuat `bun test` gagal.
- Baris di panel membuka ujung satunya, dan fokus pindah ke judul panel baru. Menekan baris tempat asal mengembalikan kamera dan fokus ke keadaan semula, juga sesudah beberapa langkah. Memilih langsung di peta memulai jejak baru.
- Angka total di peta mencakup materi yang masih direncanakan. Node hitam berstatus Segera menampilkan pertanyaan yang akan dijawab nanti.

Pada latihan CPU, titik mewakili nilai skor dan koin. Pada latihan RAM, delapan kotak mewakili kapasitas yang terbatas. Jumlah kotak tiap aplikasi hanya berlaku di latihan itu.
