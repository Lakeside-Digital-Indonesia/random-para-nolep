# Catatan perubahan

Yang berubah di [learn.randomparanolep.org](https://learn.randomparanolep.org), terbaru di atas. Hanya memuat yang sudah tayang.

## 27 Desember 2026, pukul 01.15

Bagian Komputer & Internet lengkap: 50 dari 50.

### Materi baru

- Jaringan: Moci dimakan ikan? (paket), Satu angka meleset (alamat IP), Sinyal penuh, pesan diam (Wi-Fi), Kabel putus, tetap sampai (router), Internet itu di mana?, Sepuluh dan sepuluh (bandwidth), dan Moci telat melompat (latency).
- Sistem operasi: Foto Moci pindah (folder), 100%, tapi belum ada (memasang aplikasi), Senter minta kontak (izin), Sebelum layar utama (menyalakan HP), dan Moci jadi MO70 (memori tiap aplikasi).
- Bahasa web: 404 itu dari siapa? (HTTP), Paket tak kenal nama (DNS), Rahasia di kartu pos (HTTPS), Berhenti di 80% (mengirim file), dan Situsnya benar, halamannya lain (URL).
- Browser: Aplikasinya hidup, kok (tugas browser), Tombolnya pindah! (halaman digambar bertahap), Tombolnya diam saja (JavaScript), Halo, siapa? (cookie), dan Disuruh masuk lagi (sesi).
- Penutup: Setengah detik (semua yang terjadi dari satu ketukan), Empat keluhan (macam tugas di balik aplikasi), dan tiga misi: Game tersendat, Foto gagal terkirim, dan Video macet.

### Peningkatan

- Sesudah jalur NOL, tombol Lanjut meneruskan ke materi komputer dan internet, baru ke materi web.
- Peta skill lebih ringan digeser dan di-zoom waktu semua materi terlihat. Dari jauh, materi tampil sebagai titik.
- Di materi komputer, yang tebal di kotak instruksi hanya yang perlu dikerjakan.
- Di materi byte, delapan bit kedua ditulis di baris sendiri dan tiap byte diberi nama.

### Perbaikan bug

- Waktu peta skill dijauhkan, pembaca layar tidak lagi kehilangan nama materinya.

### Untuk yang ikut mengembangkan

- `lessons/instruksi.test.ts` menolak instruksi yang terlalu panjang dan soal yang tidak punya suruhan.
- Dua materi hanya boleh disambung sekali di peta. Kalau sudah jadi `needs`, hapus pasangannya dari `pairs`.
- Cara menulis misi dengan bukti dan beberapa sebab ada di `mission()`, di `comic/dasar/misi-video-kejadian.tsx`.

## 26 Desember 2026, pukul 19.35

Sepuluh materi pilihan baru tentang cara kerja komputer.

### Materi baru

- Moci kotak-kotak: gambar disimpan sebagai bilangan (piksel).
- Terangkan latarnya: kapan GPU membantu, dan kapan CPU sendiri sudah cukup.
- Meong jadi bilangan: bagaimana HP mencatat suara.
- Sama lama, beda ukuran: menghitung ukuran rekaman sampai byte terakhir.
- Koin salah kotak: alamat memori.
- Bolak-balik ke RAM: cache.
- Ikonnya hilang: beda ikon, file aplikasi, dan aplikasi yang sedang terbuka.
- Lagu yang tidak mau diam: proses yang tetap berjalan sesudah tampilannya ditutup.
- Main sambil dengar lagu: satu inti yang bergantian, dan dua inti yang bersamaan.
- Ikan untuk Moci: menyusun program pendek dan mencari di mana ia berhenti.

### Peningkatan

- Tombol back di tengah materi, tes ulang, atau ujian bertanya dulu sebelum keluar.
- Menu lebih cepat tampil di jaringan lambat, karena materi komputer baru diunduh saat dibuka.
- Materi komputer yang sudah terbuka tetap bisa diselesaikan walau internet putus. Kalau gagal diunduh, ada pesan dan tombol Coba lagi.

### Untuk yang ikut mengembangkan

- Tiap materi komputer punya satu berkas `comic/dasar/<id>.ts` yang diunduh lewat `load` di `lessons/index.ts`. Komiknya jangan diimpor langsung dari layar.
- Dua tes baru: `tests/kembali.cjs` untuk tombol back, dan `tests/muat.cjs` untuk materi yang diunduh saat dibuka.

## 26 Desember 2026, malam

Belajar komputer dari nol sudah bisa dimainkan.

### Materi baru

- Jalur utama, enam materi berurutan: HP juga komputer?, Pesan dua lampu, Siapa yang menghitung?, Foto setelah HP mati, Meja kerja di dalam HP, dan Misi: HP Dini penuh.
- Materi pilihan: Tuts yang tidak bunyi (input dan output), Yang bisa dipegang (hardware), Lima kue, empat lampu (biner), Delapan bit sekaligus (byte), dan Café jadi aneh (UTF-8).
- Lab HP bebas di akhir jalur utama, tempat mengutak-atik RAM dan penyimpanan tanpa dinilai.

### Fitur baru

- Tombol ‹ Tadi di materi komputer membuka lagi layar sebelumnya beserta jawabannya.
- Bar progres bisa ditekan di semua materi yang punya lebih dari satu langkah. Isinya daftar langkah, dan langkah yang sudah selesai bisa dibuka lagi.
- Garis antarmateri di skill tree punya penjelasan: kenapa keduanya berhubungan, dan apa akibatnya kalau salah satunya berubah.

### Peningkatan

- Tes ulang materi komputer cukup satu kasus pendek, bukan main materi dari awal.
- Tes ulang jadi harian, paling banyak tiga per hari, dan berhenti sesudah berhasil di dua hari berbeda. Sebelumnya mingguan.
- Catatanku menggabungkan tebakan yang sama, menaruh yang berulang di atas, dan menandai bagian yang sudah selesai lagi.
- Tampilan skill tree diperbarui.

### Perbaikan bug

- Materi yang sudah lulus lalu dimainkan lagi dan ditinggal di tengah tidak lagi ditawarkan sebagai “Lanjut” di depan materi baru.

### Untuk yang ikut mengembangkan

- Soal pilihan yang berulang gagal di tes kalau letak jawaban benarnya tidak pernah berpindah.
- Tes saran materi berikutnya tidak lagi menggandakan waktunya tiap ada materi baru: dari 27 detik jadi di bawah satu detik.
- Tes ujian lewat keyboard menunggu pratinjau selesai dimuat, jadi tidak lagi gagal sesekali.
- Standar menulis materi ada di [panduan tiket kurikulum](docs/tickets/curriculum/README.md).

## 26 Desember 2026, dini hari

### Fitur baru

- Masuk dengan Google.

### Peningkatan

- Tautan Bikin akun dan Masuk pindah ke bawah formulir.
- Zoom dua jari di skill tree lebih ringan di HP kelas bawah.
