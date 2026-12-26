# Roadmap desain dan rendering RPN Learn

## Empat hasil pertama

| Urutan | Tiket | Yang bisa Bryan nilai |
|---|---|---|
| 1 | [D01](tickets/design/D01-tokens.md) | Token dipakai kedua app. Screenshot landing dan learn tetap sama. |
| 2 | [D08](tickets/design/D08-gallery.md) | Buka `#/gaya` di dev untuk mencoba komponen yang sudah ada dan keadaan menu. |
| 3 | [V01](tickets/visual/V01-menu.md) | Satu menu utuh dengan aksi yang bekerja. Tunjukkan URL lokal serta gambar sebelum dan sesudah ke Bryan. Tunggu penilaian Bryan sebelum R02. |
| 4 | [R02](tickets/research/R02-motion-comic.md) | Dari galeri, mainkan satu adegan **Siapa yang menjawab?** dengan HP Dini dan laptop Raka. Serahkan tautan main dan bukti ke Bryan. |

**Bryan adalah pengguna yang memberi penilaian dan izin.** Review agen tidak menggantikannya. Aturan izin berlaku untuk semua tiket, termasuk ketika dijalankan paralel. Catat keputusan Bryan di V01. Jika Bryan meminta revisi, perbaiki menu dan tunjukkan ulang. Setelah komik dimainkan, R03 hanya menilai kebutuhan reuse. Sistem adegan umum menunggu kasus kedua, bukti dan keputusan tersendiri.

### Batas izin

Sejak 25 Desember 2026, koordinator boleh menggabungkan ke `main` secara lokal tanpa bertanya, asalkan sudah lolos tes dan review. Penayangan, push, progres, aturan belajar dan `apps/api` tetap ditanyakan ke Bryan setiap kali.

Sebelum menyentuh data progres, aturan belajar atau `apps/api`, berhenti pada bagian itu dan tanya Bryan langsung. Sebutkan tiket, data atau file, tindakan dan alasannya. Catat cakupan persetujuan. Diam atau persetujuan agen lain tidak berlaku. Ini termasuk menyiapkan tes yang menulis progres atau menjalankan API. Gunakan contoh UI dalam memori untuk pekerjaan awal. Tanpa izin, lanjutkan bagian independen yang aman. Beri tanda BLOCKED pada pekerjaan yang benar-benar tertahan.

### Syarat gabung per tiket

Setelah prasyaratnya masuk, setiap tiket harus bisa masuk sendiri ke branch integrasi. Gabungkan implementasi, pemakai, tes dan bukti dalam satu perubahan utuh. Jaga kompatibilitas konsumen lama sampai migrasinya selesai. Jangan mengimpor modul dari tiket masa depan atau meminta tiket berikutnya memperbaiki build merah. Uji dari SHA dasar ditambah perubahan tiket itu saja. Simpan SHA, langkah reproduksi, hasil aktual dan artefak. Pastikan perubahan bisa di-revert sebelum tiket turunan masuk.

**Sengaja ditunda** · Engine umum, editor, object storage, aset komik baru, penggantian aturan belajar, theme picker dan mode baca publik. R01 dan R03 hanya eksperimen opsional. R02 menjadi bagian prioritas utama dan tetap khusus development.

## Tindak lanjut [audit F02](design/code-audit.md)

- V01 mencakup panah keyboard saat dialog terbuka dan target pengaturan 44 px. D07 memeriksa reset petunjuk per soal.
- Dahulukan penjadwal mountGlitch, lalu ukur cache sprite saat zoom di browser. Cache batas treeOf([]) berprioritas rendah. Simulasi Flash hanya memandu hipotesis sampai pengukuran browser tersedia.

## Tindak lanjut [audit visual F01](design/visual-audit.md)

- U1 sampai U12 sudah dibetulkan di `desain/F01b` dan digabung. V02, V04, V05 dan V06 tidak perlu mengerjakannya lagi, cukup menjaga `tests/pohon.cjs` dan `tests/visual-defects.cjs` tetap lolos.
- Nama skill lain masih bisa lewat di bawah tombol zoom di tepi peta pada HP. V02 boleh menilainya lagi.
- Q01 juga memeriksa isi yang keluar dari panel, karena tes tata letak hanya mengukur lebar halaman.
- Soal selera, keputusan Bryan 25 Desember 2026: S1 dibiarkan. S3 dan S4 sudah dikerjakan dan digabung (`9249106`). S2 dan S5 dibiarkan juga, jangan diubah.

## Optimasi besar di akhir

Keputusan Bryan, 24 Desember 2026: P02, P04 dan P05 dikerjakan setelah semua tiket lain selesai. Tiket yang mencantumkannya sebagai prasyarat, seperti V02 dan P06, jalan tanpa menunggunya. Cek performa di setiap tiket tetap wajib supaya hasil P01 dan P03 tidak mundur.

Titik awalnya cubitan skill tree di HP dengan CPU 6x: p95 33 ms dan sekitar 60 frame telat ([patokan](../apps/learn/tests/performance/baseline.md), hasil P03 di `p03.json`). CPU normal sudah 60 fps.

1. Ukur dulu di HP murah asli. Kalau sudah nyaman, berhenti di situ.
2. Kalau tersendat, ketatkan sasaran di `run.cjs` ke 60 fps, yaitu p95 17 ms.
3. Kejar 100x hanya pada kerja yang terbukti mahal di HP itu, dan sebutkan metriknya.

## Batch berjalan

Dimulai 24 Desember 2026. Claude yang memegang V03c juga menjadi koordinator: dia yang menggabungkan ke `desain-codex` dan mengubah roadmap. Sesi lain berhenti di commit lokal pada branch sendiri, lalu melapor ke Bryan.

| Tiket | Pengerja | File miliknya | Port |
|---|---|---|---|

V07 jalan bersamaan dengan V04 karena filenya terpisah. V03 hanya menggarap “Rebut halamannya”. Tampilan manga `penjawab` sudah disetujui di V03c dan tidak diubah. Yang perlu diputuskan sebelum enam materi lain pindah ke papan ada di [V07](tickets/visual/V07-lessons.md).

Path `src/` dan `tests/` berada di `apps/learn/`. Butuh mengubah file milik tiket lain? Catat di laporan, jangan diubah.

D03 sudah digabung. `cek --semua` di hasil gabungannya lolos 14 dari 14, termasuk performa, di `3128bf9` pada 25 Desember 2026. Sesudah itu `learn-kotak` digabung (`16bbf9e`), yang hanya mengubah landing, logo dan `deploy/`.

D04 sudah digabung sesudah diperbaiki di review. `cek --tanpa-performa` lolos 10 dari 10 di branch review.

F01b digabung di `2b7f109`. `cek --semua --tanpa-performa` lolos 15 dari 15 di `4152081`, menurut laporan sesinya. Alur akun lolos di `86ea6fe`, sebelum versi akhirnya digabung.

D10 datang dari permintaan Bryan, di luar hitungan awal, dan sudah digabung. D07 harus mempertahankan susunannya.

D05 dan D06 sudah digabung bersama review-nya. Di hasil gabungan `057f967`, `cek --semua --tanpa-performa` lolos 18 dari 18, lalu delapan skenario performa dijalankan sendirian dan semua sasaran tercapai. Itu melunasi performa D04, F01b, D10, D05 dan D06. Alur akun dengan API tes lolos 17 dari 17 di `091ea38` dan di `9249106`, dan selftest-nya lolos di keduanya.

D07 sudah digabung. `cek --semua` lolos 20 dari 20 di `76bce02`, termasuk performa, bersama S3 dan S4.

D09 sudah digabung. `cek --semua` lolos 21 dari 21 di `75cc0bb` dalam 225 detik, dari 425 detik sebelumnya. Commit sesudahnya hanya mengubah unit test dan tiket.

V02 dan V03 sudah digabung sesudah dua putaran review. `cek --semua` lolos 22 dari 22 di `65ac4a4`, termasuk performa. Alur akun dengan API tes terakhir lolos di `9249106`. Bryan mencoba V03 di mode HP Chrome, belum di HP asli.

V04 sudah digabung. `cek --semua` lolos 23 dari 23 di `180e038`, termasuk performa. Alur akun dengan API tes lolos 17 dari 17 di `194d14c`. Sesudah itu tidak ada perubahan di `Gate.tsx`, `Form.tsx` atau kode akun.

V07 sudah selesai dan tayang di `feedcb2`, naik 25 Desember 2026 pukul 07.43 atas izin Bryan: papan untuk semua materi web, pratinjau link, syarat baru “Jempol kucing”, dan kalimat di lupa kata sandi. `cek --semua` lolos 23 dari 23 di SHA itu.

Q06 sudah selesai. Tayang di `bd79224`, naik 25 Desember 2026 pukul 13.25 atas izin Bryan: `feedcb2` ditambah perbaikan progres di dua tab, tanpa perubahan tampilan. `cek --semua` lolos 24 dari 24 dan alur akun dengan API tes 17 dari 17 di SHA itu. Celah yang tersisa ada di [Q06](tickets/quality/Q06-two-tabs.md).

V05, V06, V06b, Q07 dan Q08 sudah selesai. Tayang di `3d9944b`, halaman dan API, naik 25 Desember 2026 pukul 14.13 atas izin Bryan. `cek --semua` lolos 25 dari 25 dan alur akun dengan API baru 17 dari 17 di SHA itu. Untuk mengembalikan: `www/learn.lama-bd79224`, dan `TAG=3472d41` untuk API. Backup database sebelum rilis ada di server, bernama `sebelum-3d9944b.sql.gz`.

Susulan Q07 sudah digabung di `118a564`, tayang bersama V08: panel sesi habis, fokus di admin, dan tanda bagian yang menimpa “Teori” di bawah 360 px. `cek --semua` lolos 25 dari 25 dan alur akun 17 dari 17 di `4b6da8b`; sesudahnya hanya bertambah satu ukuran di `susunan.cjs`.

V08 sudah selesai. Tayang dengan halaman dari `c45ee96` dan API dari `3d9944b`, naik 25 Desember 2026 pukul 17.59 atas izin Bryan. `cek --semua` lolos 24 dari 25 di `edd0691`; yang gagal tesnya sendiri, dibetulkan di `3c6a7e8`, lalu tes akun dan admin lolos 42 dari 42 dan alur akun 17 dari 17. Hasil build kedua SHA itu sama persis. Untuk mengembalikan: `www/learn.lama-3d9944b`.

G01, G02, G03 dan alat kaskade sudah digabung di `afeaab0`, belum tayang. `cek --semua` lolos 24 dari 26 di `128c37e` dan alur akun 17 dari 17. Dua yang gagal bersebab sama, link toska di halaman putih yang bisa ditarik, dan lolos sesudah dibetulkan di `20cd9aa`.

Efisiensi tes selesai 25 Desember 2026, atas permintaan Bryan. `cek --semua` dari nol: 564 jadi 267 detik di `8aca2a1`, 25 dari 25 lolos, puncak 4,6 GB dengan empat pemeriksaan sekaligus. Kalau kodenya sama, sekitar 30 detik. Satu materi berubah: sekitar 35 detik. Hasil lolos disimpan di `.git/rpn-cek-lolos`, dan jumlah yang jalan bersamaan mengikuti memori kosong. Batas prosesor dilepas Bryan, batas memori tetap. Jawaban tiap materi web sekarang ditulis sekali sebagai data di `tests/lessons/kunci/` (`24ee290`), dan bukti bahwa sebuah alat masih bisa gagal diulang per alat (`c961f47`).

Yang tayang di learn.randomparanolep.org sekarang halaman dari `27d9170` dan API dari `b1d1282`. Halamannya naik 27 Desember 2026 pukul 01.15 WIB atas izin Bryan: 27 materi yang melengkapi Komputer & Internet (50 dari 50), kotak instruksi, tombol Lanjut yang lewat materi KOM, dan [peta yang disederhanakan dari jauh](tickets/performance/P07-far-map.md). `cek --semua` lolos 78 dari 78 di `fa313f0`, pemeriksaan untuk dua perubahan sesudahnya lolos di `27d9170`, dan alur akun 17 dari 17 terhadap berkas rilisnya. Sesudah tayang, 48 materi komputer dibuka satu per satu di situsnya, progres lama tetap terbuka, dan tidak ada galat. Untuk mengembalikan: `www/learn.lama-7b4f3fd`.

Sebelumnya halaman dari `7b4f3fd` dan API dari `b1d1282`. Halamannya naik 26 Desember 2026 pukul 19.35 WIB atas izin Bryan: sepuluh materi KOM (piksel, GPU, audio, ukuran, alamat memori, cache, aplikasi, proses, penjadwalan, program), pertanyaan sebelum keluar lewat tombol back, dan materi komputer yang diunduh saat dibuka. `cek --semua` lolos 55 dari 55 dan alur akun 17 dari 17 di `cb374d3`, yang kodenya sama. Rinciannya di [K24](tickets/curriculum/K24.md). Sesudah tayang, 21 materi komputer dibuka satu per satu di situsnya, progres lama tetap terbuka, dan tidak ada galat. Untuk mengembalikan: `www/learn.lama-0da8247`.

Sebelumnya halaman dari `0da8247` dan API dari `b1d1282`. Halamannya naik 26 Desember 2026 pukul 18.28 WIB atas izin Bryan: enam materi NOL, lima materi KOM (io, hardware, biner, byte, teks), tes ulang harian, peta RASI, ‹ Tadi dan Langkahmu. `cek --semua` lolos 37 dari 38 di SHA itu. Yang satu, tes halaman akun, memuat jumlah materi lama; sesudah tesnya dibetulkan di `b458646`, ia lolos 43 dari 43 terhadap berkas rilis yang sama. Alur akun dengan API tes tidak diulang, karena API tidak berubah. Untuk mengembalikan: tukar balik dengan `www/learn.lama-b1d1282`.

Sebelumnya halaman dan API dari `b1d1282`, naik 26 Desember 2026 pukul 02.52 WIB atas izin Bryan: jalur masuk dengan Google (tombolnya nyala sejak 12.55 WIB, lihat "Sebelum link disebar ke banyak orang"), layar Sambungkan Google, dan tautan `Bikin akun` dan `Masuk` yang pindah dari palang ke bawah form. `cek --semua` lolos 36 dari 36, alur akun 17 dari 17 dan tes API 23 dari 23 di SHA itu. Untuk mengembalikan halaman: `www/learn.lama-95adf99`. Untuk mengembalikan API ke `3d9944b`: lihat catatan migrasi di `deploy/README.md`, cadangan databasenya `backup/sebelum-b1d1282.sql.gz`.

Q01 dan Q02 sudah selesai. Sebelum itu yang tayang halaman dari `95adf99` dan API dari `3d9944b`. Versi halaman sebelumnya, `b524f86`, naik 25 Desember 2026 pukul 23.49 atas izin Bryan, bersama perbaikan lebar awal di "Muat di HP teman" dan warna link di halaman contoh. `cek --semua` lolos di SHA itu, dengan satu daftar beda gaya yang semuanya diniatkan: palang atas di layar sempit. Alur akun dengan API asli tidak diulang, karena kode akun, sync dan API tidak berubah. Untuk mengembalikan: `www/learn.lama-c45ee96`.

Antrean tes per pemeriksaan (`desain/giliran`, `d1ba55c`) dibatalkan Bryan. Branch-nya arsip, jangan digabung. Perombakan desainnya ditutup dengan [laporan akhir](design/laporan-akhir.md). Sisa tiket cuma performa: P02, P05, dan pengukuran di HP asli dari P06. Alat bantu koordinator ada di `~/.local/share/rpn-bukti/alat/koordinator`.

### Sebelum link disebar ke banyak orang

- **Email.** Jalan lewat Resend. Surat tes dari server masuk Inbox Gmail, 25 Desember 2026. “Lupa kata sandi” dicoba Bryan di situs yang tayang, 26 Desember 2026: emailnya sampai dan kata sandinya berganti. DMARC terpasang dan dicek lewat DNS: `p=reject` di domain utama, `p=quarantine` di subdomain surat.
- **Pratinjau link app belajar.** Sudah tayang. Bryan melihatnya di WhatsApp dan Discord, 26 Desember 2026, dan aman.
- **HP asli.** Sudah dicoba Bryan, 25 Desember 2026, dan aman. HP-nya Poco F6, dan zoom dua jari lancar di kode sebelum P04. P04 tayang 26 Desember 2026 pukul 01.15 WIB (`95adf99`), dan di browser laptop glitch-nya menempel di node di tengah zoom. Bryan mencobanya di Poco F6 sesudah tayang, dan aman. HP kelas bawah tidak ada. Safari dan Firefox belum dicoba, ditunda Bryan 26 Desember 2026.
- **Materi baru** ditunda Bryan, 25 Desember 2026.
- **Cadangan database** dikirim tiap malam ke R2 dalam keadaan terenkripsi, dan pemulihannya terbukti 26 Desember 2026. Belum ada yang memberi tahu kalau pengirimannya gagal.
- **Masuk dengan Google** nyala sejak 26 Desember 2026 pukul 12.55 WIB, sesudah Bryan menambah redirect URI `https://learn.randomparanolep.org/api/google/callback` di Google Cloud Console dan kuncinya dipasang di `.env` server (salinan sebelum itu: `.env.sebelum-google`). Yang terbukti dari luar: `/api/session` menjawab `"google":true`, tombolnya tampil di layar Masuk dan Bikin akun pada 320, 360 dan 1395 px, dan menekannya sampai ke layar masuk Google tanpa `redirect_uri_mismatch`. Bryan mencobanya hari itu juga dengan lebih dari satu akun Google: satu akun baru terbentuk tanpa kata sandi, satu akun berkata sandi tersambung lewat layar Sambungkan Google, dan log API tidak mencatat kegagalan. Mematikannya lagi: kosongkan dua kunci itu, lalu `docker compose up -d --wait`.

**Mengukur layar di tes** · Dengan Gerak Mati, `calm.css` memberi transisi .01ms ke semua elemen, jadi ukuran yang dibaca langsung bisa masih yang lama. Pakai `settle(page)` dari `tests/browser.cjs`, bukan jeda tetap.

**Memori laptop** · Pada 25 Desember 2026 `systemd-oomd` tiga kali mematikan semua sesi karena RAM dan swap penuh. `cek` sekarang menjalankan paling banyak tiga tes browser sekaligus. Tes browser lepas tidak ikut antrean `cek`, jadi jangan dijalankan bersamaan dengannya.

Tes ujian (`tests/ujian.cjs`) dan perbaikan jawaban yang ditolak saat Gerak Mati sudah digabung dari `desain/ujian-review` (`7b27b2e`). `cek --tanpa-performa` lolos 14 dari 14 di `21afe26`, menurut laporan sesinya. V05 harus menjaga tes itu tetap lolos.

V03c, D02, F00, serta tahap awal Q03, Q04, D09 dan G03 sudah digabung. Review D02, F00, Q04 dan G03 beserta perbaikannya tercatat di tiket dan laporan masing-masing.

**Q04 tahap awal** jalan sebelum V08, sekaligus menyelesaikan F00.

- Server API hanya lewat `tests/api.sh q04 4721 4720`. Skrip itu membuat database `rpn_tes_q04`, mengisi akun contoh, dan menghapusnya saat dimatikan. Jangan menjalankan `rpn-api`, `cargo`, `docker` atau `psql` langsung.
- Yang diuji: tamu menamatkan satu materi, daftar, unggah foto, kirim proyek, diminta perbaikan, kirim lagi, diterima admin, lalu semuanya muncul di perangkat kedua. Juga keluar akun, dan dua orang bergantian di satu browser.
- Untuk ujian dan proyek pakai akun contoh `contoh_lulus` dan `contoh_siap_proyek`, supaya tidak perlu memainkan semua materi.
- Email dibaca di `http://127.0.0.1:8025`, hanya untuk alamat yang dibuat tes ini.

**G03 tahap awal** jalan sebelum P06. Cocokkan `docs/canvas-2d.md` dengan `src/lib/glitch.ts`, `src/lib/motion.ts` dan `src/comic/Portrait.tsx` yang sekarang. Hapus saran yang sudah tidak berlaku setelah P01 dan P03. Bagian HP asli tetap ditandai belum terbukti.

**Q03 tahap awal** jalan sebelum V08 sebagai jaring pengaman untuk perapian berikutnya. Cakupannya delapan materi web, tanpa `penjawab` yang sedang diubah.

- Mainkan setiap bagian lewat layar seperti pelajar: jawaban salah, petunjuk, jawaban benar, lanjut, keluar di tengah, lalu masuk lagi. Di ukuran HP pakai sentuhan.
- Progres untuk membuka materi terkunci boleh disiapkan di penyimpanan browser tes. Kelulusan materi yang sedang diuji harus didapat dari memainkannya.
- Satu berkas per materi, dan semuanya bisa dijalankan bersamaan. Temuan cacat dicatat, bukan diperbaiki.
- Buktikan tesnya bisa gagal: rusak satu jawaban di salinan halaman seperti `tests/selftest.cjs`.

**D09 tahap awal** jalan sebelum D07 dengan daftar sisa yang hanya boleh menyusut.

- Tes gagal kalau ada warna mentah baru di CSS, TSX, SVG atau canvas, dan juga kalau daftar sisa memuat warna yang sudah tidak dipakai.
- Hitung per file dan warna, bukan nomor baris, supaya tiket lain tidak gagal hanya karena barisnya bergeser. Folder `src/comic/`, `src/dev/` dan `src/styles/` sedang berubah, jadi laporkan jumlahnya tanpa menggagalkan tes.
- Warna di contoh kode pelajar dikecualikan per berkas dengan alasan.

## Mulai paralel

1. Mulai **D01 dengan Frontier** dan **F02 dengan Flash**. F02 hanya membaca kode dan tidak menghambat D08. Bekukan SHA aplikasi sebelum D01. Ambil gambar awal landing dan menu saat itu. F01 dan F03 memakai worktree dari SHA yang dibekukan. F01 dapat mengambil gambar manual. F03 menjalankan alat F04 dari worktree alat uji. Untuk preview awal sebelum F00, gunakan konteks browser baru, blokir permintaan /api dan atur RPN_API ke port loopback kosong. Jangan membandingkan hasil akhir dengan aplikasi yang sudah diubah.
2. Koordinator memegang branch integrasi `main`, yang sampai 26 Desember 2026 bernama `desain-codex` (nama itu masih muncul di tiket dan catatan lama), mengisi kolom status dan pemilik di bawah, serta mencatat SHA dasar setiap penugasan. Satu tiket hanya punya satu pemilik. Agent mengedit tiket miliknya untuk mencatat serah terima. Hanya koordinator mengubah roadmap. Sinkronkan status saat menerima hasil.
3. Ikuti [aturan worktree agen](../AGENTS.md). Dari akar checkout utama `random-para-nolep`, buat worktree di `.worktrees/<ID-tiket>` dari SHA integrasi yang memuat semua dependensi. Jangan pindah branch di checkout Bryan. Gunakan commit lokal dan tunggu Bryan untuk push.
4. Berikan agen ID, path tiket, SHA, batas file, serta alokasi port dan DB bila diperlukan. Flash cocok untuk eksekusi dengan hasil yang bisa dicek langsung. Frontier menangani keputusan lintas modul, profiling kompleks dan arah visual. Ini rekomendasi berdasarkan risiko tugas. Gunakan Flash untuk mengumpulkan bukti sambil Frontier menilai hasil, dengan lokasi output terpisah.
5. Agent membaca [DESIGN.md](../DESIGN.md), tiket dan sumber yang disebut. Selesaikan satu tugas dalam batas file yang disepakati. Untuk perubahan lintas pemilik, catat kebutuhan dan minta koordinator memisahkan atau mengurutkan perubahan. Hindari edit bersamaan pada file yang sama, termasuk lockfile, barrel, CSS global dan registry galeri.
6. Koordinator meninjau diff dan bukti, mengintegrasikan commit satu per satu lalu mengulang tes pada hasil gabungan. Setelah regresi, buka kembali tiket terkait dan ulangi pemeriksaan turunannya. Jangan mengubah status hanya karena agent menyatakan selesai.

### Pembagian yang aman

- **V01** berdiri sendiri untuk review Bryan. V02 dan V03 boleh paralel setelah komik dan dependensi masing-masing selesai. Jaga modul terpisah.
- **V05, V06, V07** dapat dijalankan tiga agen Flash. V07 bisa dibagi per materi jika ada kapasitas. Tetapkan satu integrator untuk toys bersama. Hanya pemilik V07 menyunting tiket dan menggabungkan hasil.
- **Q01–Q04** bisa dipegang empat Flash pada SHA yang sama. Pecah Q03 per materi bila perlu. Agen QA menulis tes dan temuan. Perbaikan aplikasi kembali ke pemilik layar dan memicu tes ulang. Serialkan profil CPU/GPU dan pengujian yang berbagi HP agar beban agen lain tidak mencemari angka.
- **R02** menyertakan akses main dari galeri dalam perubahan yang sama. R01 dan R03 tetap terisolasi. Pastikan semua modul eksperimen absen dari produksi.
- **Review Frontier** wajib untuk isolasi F00, metode F03/F04, token dan cascade D01–D03, hasil pilot, klaim performa P06/Q05, perubahan aturan lintas layar dan laporan akhir. Flash mencatat masalah di luar batas tiket terlebih dahulu.

### Contoh penugasan

> Kerjakan F02 sebagai Flash dari SHA yang diberikan di worktree khusus. Baca roadmap dan tiket F02. Batasi edit ke hasil audit dan tiketmu. Jalankan pemeriksaan di tiket. Kembalikan commit lokal, bukti, sisa risiko, dan file yang perlu koordinasi. Jangan push atau mengubah roadmap.

## Aturan bersama

### Lingkungan

- Server hanya di `127.0.0.1`. Pertahankan server 4500 dan 4600 milik Bryan. Periksa port kosong dan catat pasangan unik tiap agen, misalnya 4501/4601 dan 4502/4602. Pasang `RPN_API` secara eksplisit pada Vite dev atau preview, dengan port eksplisit dan strictPort.
- Setelah izin Bryan, baca [README API](../apps/api/README.md). Gunakan DB tes baru per agen yang perlu akun di container `rpn-pg`. Setel `DATABASE_URL`, `LISTEN` dan konfigurasi lokal secara eksplisit karena .env tidak ikut worktree. Verifikasi nama DB sebelum migrasi, seed dan tes. Jangan sentuh DB `rpn`, server Bryan atau container lain. Jangan mencatat kredensial atau token dalam bukti.
- Hentikan hanya server tes sendiri. Bersihkan hasil build Rust di worktree sendiri sesudah selesai. Simpan skrip yang bisa dipakai ulang di repo. Simpan trace besar di lokasi artefak yang disepakati dan sertakan indeks stabil beserta SHA di laporan.

### Kontrak produk

- [Aturan belajar](skill-tree.md) dan [visi](learn-plan.md) menjadi acuan. Pertahankan seluruh rute hash termasuk alias, bentuk localStorage, isi tree, bank kasus, apps/api, serta logika journal, place, sync, progress, account dan projects. Usulan perubahan aturan masuk laporan. Jangan mengedit file terlindungi.
- Gunakan bahasa Indonesia santai untuk UI dan bahasa Inggris untuk komentar kode. Pertahankan kucing, logo, Chakra Petch dan IBM Plex. Aset AI baru menunggu persetujuan Bryan. Pertahankan landing secara visual. Tanpa XP, gacha, ranking, streak hangus atau pesan yang membuat bersalah.
- Tulisan terbaca dan bebas glitch. Instruksi tetap berkotak setelah selesai. Gunakan data asli untuk pita, label dan angka. Di materi tidak ada animasi yang berjalan sendiri. Menu, poster dan peta mengikuti pilihan pengguna dan reduced motion. Pertahankan satu canvas glitch serta transform untuk pita dan roda gigi.
- Skill terkunci merah bergembok dengan glitch, terbuka glitch biasa, lulus cyan utuh, segera hadir hitam. Tambahkan tanda selain warna yang masih terbaca ketika gerak mati. Baca [panduan Canvas 2D](canvas-2d.md) untuk perubahan rendering.

### Matriks verifikasi

- Cakupan layar meliputi menu, skill tree, materi, ujian, tamat, login dan alur akun, profil, proyek, admin, catatan, pengaturan serta dialog terkait. Cakupan materi awal 9 materi dan 52 bagian. Cocokkan lagi dengan registry di commit uji.
- Silangkan 942×472, 1395×700, 360×740, 320×568 dengan Tekstur Penuh dan Mati serta huruf normal dan besar. Hasilnya 16 kombinasi per layar. Tambahkan cek Tekstur Ringan, Gerak Mati, reduced motion dan keyboard. Tanpa overflow horizontal halaman. Aksi utama dapat dijangkau.
- Tiap perubahan visual menyertakan gambar awal dan akhir pada data yang setara. Tiap optimasi menyertakan pengukuran awal dan akhir dengan beban sama. Klaim 100× hanya untuk metrik yang terbukti. CPU 6× dan viewport HP tidak membuktikan performa HP fisik.
- Untuk perubahan kode, jalankan tes khusus tiket dan dari `apps/learn` jalankan `bunx tsc --noEmit`, `bun test`, `bun run build` sebelum integrasi akhir. Untuk dokumen, cek semua tautan lokal, contoh dan perintah yang relevan. Catat kegagalan dan tes yang belum berjalan.

## Status dan urutan

`PLANNED` menunggu dependensi. `READY` bisa diklaim setelah dependensi DONE. `IN_PROGRESS` punya pemilik aktif. `REVIEW` menunggu pemeriksaan artefak dan hasil gabungan. `BLOCKED` mencatat hambatan konkret dan syarat lanjut. `DITUNDA` menunggu semua tiket lain, sesuai [Optimasi besar di akhir](#optimasi-besar-di-akhir). `DONE` berarti seluruh kriteria dan bukti terpenuhi. Worktree integrasi sudah tersedia dan G03 punya draf pada `69993ef`. Keduanya masih memerlukan verifikasi tiket.

Di luar hitungan awal, [V03b](tickets/visual/V03b-comic-lesson.md) membawa bagian pertama komik ke materi asli dan sudah digabung. [V03c](tickets/visual/V03c-manga-lesson.md) mengubah tiga bagian sisanya, disetujui Bryan dan sudah digabung. [V03d](tickets/visual/V03d-ramai.md) menambah materi manga kedua, kesimpulan empat panel, dan kamus istilah. Kamus itu sekarang juga menjaga kedelapan materi web. [V03e](tickets/visual/V03e-bahasa-css.md), materi “Bahasa si CSS”, ditunda atas permintaan Bryan.

Ada 40 tiket jalur utama dan 2 eksperimen opsional. Pembagian awal terdiri dari **22 tiket Flash** dan **20 tiket Frontier**. Tanda kosong di kolom pemilik berarti belum diklaim. Gelombang menunjukkan urutan mulai yang disarankan. Dahulukan empat hasil pertama. Setelah itu tiket bisa dimajukan jika dependensi selesai dan file bebas.

| Gelombang | Tiket | Model | Dependensi | Status | Pemilik |
|---:|---|---|---|---|---|
| 1 | [D01 · Satukan sumber token landing dan learn](tickets/design/D01-tokens.md) | Frontier | — | DONE | Codex 7b3cf8b |
| 1 | [D01b · Lengkapi token dan bukti visual](tickets/design/D01b-tokens.md) | Frontier | D01 | DONE | Codex 531ceda |
| 2 | [D01c · Stabilkan posisi dan lebar saat font dimuat](tickets/design/D01c-fonts.md) | Frontier | D01b | DONE | Codex 6fecd15 |
| 1 | [F02 · Petakan utang CSS dan komponen](tickets/foundation/F02-code-audit.md) | Flash | — | DONE | F02-A/B/C dan review |
| 2 | [D08 · Bangun katalog pengembangan #/gaya](tickets/design/D08-gallery.md) | Flash | D01 | DONE | Codex e8b3476 |
| 3 | [V01 · Rancang ulang menu utama](tickets/visual/V01-menu.md) | Frontier | D08, D01b | DONE | Codex ed4e5b0 · disetujui Bryan |
| 4 | [R02 · Mainkan satu adegan komik “Siapa yang menjawab?”](tickets/research/R02-motion-comic.md) | Frontier | V01 | DONE | Codex R02b b5d562f · disetujui Bryan |
| 5 | [F00 · Pisahkan lingkungan kerja dan data tes](tickets/foundation/F00-environment.md) | Frontier | R02 | DONE | Flash 0d40f8a, review Claude 992e7b7 |
| 5 | [D02 · Isolasi gaya per komponen](tickets/design/D02-css-modules.md) | Frontier | D01, F02, R02 | DONE | Claude kedua ea49c5d |
| 5 | [R03 · Nilai kebutuhan reuse setelah komik dimainkan](tickets/research/R03-jj-runtime.md) | Frontier | V03c | DONE | Ditutup tanpa engine |
| 6 | [F01 · Inventaris visual sebelum perubahan](tickets/foundation/F01-visual-audit.md) | Flash | F00 | DONE | Flash 54fee57, Claude d4fd4a6, perbaikan 86ea6fe |
| 6 | [F04 · Sediakan tes browser yang dapat diulang](tickets/foundation/F04-browser-tools.md) | Frontier | — | DONE | Flash, Claude |
| 6 | [D03 · Pisahkan tema dari preferensi perangkat](tickets/design/D03-theme-contract.md) | Frontier | D02 | DONE | Claude 8170c36 |
| 6 | [D04 · Atur tipografi dan tata letak adaptif](tickets/design/D04-type-layout.md) | Flash | D02 | DONE | Flash 7abedad, review Claude 503a3e1 |
| 7 | [D10 · Letakkan instruksi tepat di atas jawaban](tickets/design/D10-task-over-answer.md) | Frontier | D02 | DONE | Claude dc434fb · disetujui Bryan |
| 7 | [F03 · Ukur biaya rendering awal](tickets/foundation/F03-baseline.md) | Flash | F04 | DONE | Ditutup, patokannya dibuat di F04 |
| 7 | [D05 · Bangun kontrol dasar yang aksesibel](tickets/design/D05-controls.md) | Flash | D03, D04 | DONE | Flash b9b1182, review Claude 2617384 |
| 7 | [R01 · Coba tema alternatif dan mode baca](tickets/research/R01-reader-theme.md) | Flash | D03, D04 | DONE | Claude b184206 · berhenti, laporannya digabung |
| 8 | [P01 · Hentikan animasi yang tidak diperlukan](tickets/performance/P01-lifecycle.md) | Frontier | F04 | DONE | Codex 11d614d |
| 9 | [D06 · Susun komponen visual khas RPN](tickets/design/D06-ornaments.md) | Flash | D03, D04, P01 | DONE | Flash 6c02e59, review Claude 690e712 |
| 9 | [P03 · Optimalkan glitch dalam satu canvas](tickets/performance/P03-glitch.md) | Frontier | P01 | DONE | Codex 49e84ba |
| 10 | [D07 · Satukan pola instruksi dan respons belajar](tickets/design/D07-learning-ui.md) | Frontier | D05, D06 | DONE | Claude d015d8b |
| 10 | [P04 · Ringankan input dan kamera skill tree](tickets/performance/P04-camera.md) | Frontier | P03 | DONE | Claude df3c499 · cubit lebih ringan di HP murah, butir 1 dan 2 tidak dikerjakan |
| 10 | [P05 · Batasi unduhan dan memori aset](tickets/performance/P05-assets.md) | Flash | D06, P03 | DITUNDA | — |
| 11 | [P02 · Kurangi layout dan paint saat bergerak](tickets/performance/P02-compositing.md) | Frontier | D07 | DITUNDA | — |
| 11 | [D09 · Otomatiskan aturan desain](tickets/design/D09-guardrails.md) | Flash | D07 | DONE | Flash, tahap akhir Claude 53912fa |
| 12 | [V02 · Perjelas status dan navigasi skill tree](tickets/visual/V02-tree.md) | Frontier | D09, F01 | DONE | Claude 5e1e92e · disetujui Bryan |
| 12 | [V03 · Uji desain pada dua materi pertama](tickets/visual/V03-lesson-pilot.md) | Frontier | D09, F01 | DONE | Claude 5c416f5 · disetujui Bryan |
| 13 | [V04 · Satukan poster akun dan tamat](tickets/visual/V04-posters.md) | Frontier | V01, V02, V03 | DONE | Claude ef69b3f · disetujui Bryan |
| 13 | [P06 · Uji beban dan respons di HP](tickets/performance/P06-mobile.md) | Flash | V01, V02, V03, P05 | IN_PROGRESS | Claude fd5765d · tiruan HP sudah diukur, HP asli belum |
| 13 | [P07 · Sederhanakan peta waktu dilihat dari jauh](tickets/performance/P07-far-map.md) | Frontier | P04 | DONE | Claude, 27 Desember 2026 · lokal, HP asli belum |
| 14 | [V05 · Rapikan ujian dan pengiriman proyek](tickets/visual/V05-exam-project.md) | Flash | V04, V07 | DONE | Claude b87ba8a · tayang |
| 14 | [V06 · Rapikan profil, admin, catatan dan pengaturan](tickets/visual/V06-account-admin.md) | Frontier | V04 | DONE | Claude e91fe4b · tayang |
| 14 | [V07 · Migrasikan tujuh materi dan mainan tersisa](tickets/visual/V07-lessons.md) | Frontier | V04 | DONE | Claude bfd9e1c · tayang |
| 14 | [G03 · Verifikasi panduan Canvas 2D terhadap implementasi](tickets/documentation/G03-canvas-guide.md) | Flash | P06 | DONE | Claude 13d4534 · digabung |
| 15 | [V08 · Lebur skin.css dan hapus gaya ganda](tickets/visual/V08-cleanup.md) | Frontier | V05, V06, V07, P06 | DONE | Claude edd0691 · tayang |
| 16 | [Q01 · Verifikasi semua ukuran layar](tickets/quality/Q01-responsive.md) | Flash | V08 | DONE | Claude b524f86 · tayang |
| 16 | [Q02 · Verifikasi aksesibilitas dan gerak](tickets/quality/Q02-accessibility.md) | Flash | V08 | DONE | Claude b524f86 · tayang |
| 16 | [Q03 · Mainkan sembilan materi sampai selesai](tickets/quality/Q03-playthrough.md) | Flash | V08 | DONE | Claude 249e459 · digabung |
| 16 | [Q04 · Uji akun sampai sinkronisasi perangkat kedua](tickets/quality/Q04-account-flow.md) | Flash | V08 | DONE | Claude 249e459 · digabung |
| 16 | [G01 · Tulis panduan menyusun layar](tickets/documentation/G01-design-guide.md) | Frontier | V08 | DONE | Claude 0124ab6 · digabung |
| 16 | [Q06 · Progres nggak tertukar di dua tab](tickets/quality/Q06-two-tabs.md) | Frontier | — | DONE | Claude bd79224 · tayang |
| 16 | [Q07 · Beri tahu kalau sesi habis](tickets/quality/Q07-session-ended.md) | Frontier | Q06 | DONE | Claude 8ea6bfb · tayang |
| 16 | [Q08 · Server menolak progres untuk akun yang salah](tickets/quality/Q08-right-account.md) | Frontier | Q06 | DONE | Claude f841c2a · tayang |
| 17 | [Q05 · Bandingkan hasil akhir dengan baseline](tickets/quality/Q05-benchmark.md) | Frontier | Q01, Q02, Q03, Q04 | DONE | Claude, [laporan](design/laporan-akhir.md) |
| 17 | [G02 · Dokumentasikan arsitektur frontend dan antipola](tickets/documentation/G02-architecture.md) | Flash | G01 | DONE | Claude 13d4534 · digabung |
| 18 | [G04 · Susun laporan akhir dan batas bukti](tickets/documentation/G04-report.md) | Flash | G02, G03, Q05 | DONE | Claude, [laporan](design/laporan-akhir.md) |
