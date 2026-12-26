# V07 — Migrasikan tujuh materi dan mainan tersisa

**Model yang disarankan** · Flash

Terapkan pola V03 per materi. Serahkan perubahan API bersama ke Frontier.

**Gelombang 14** · Jalur utama

**Prasyarat** · [V04](../../tickets/visual/V04-posters.md)

**Membuka** · [V08](../../tickets/visual/V08-cleanup.md)

## Masalah

Tujuh materi tersisa berbagi mainan dan CSS lama sehingga migrasi satu layar bisa merusak interaksi lain.

**Sengaja tidak dikerjakan** · Menulis ulang mesin soal, kasus, evaluasi atau progres.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/lessons/index.ts](../../../apps/learn/src/lessons/index.ts), [apps/learn/src/names.test.ts](../../../apps/learn/src/names.test.ts).

**Batas edit** · tampilan struktur, alamat, jarak, layar, ai, online, bengkel di apps/learn/src/lessons/ dan apps/learn/src/toys/. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

**Izin Bryan** · Sebelum bagian yang menyentuh data progres, aturan belajar atau apps/api, tanyakan tindakan spesifik kepada Bryan dan catat persetujuannya.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

## Pekerjaan

1. Migrasikan satu materi per langkah.
2. Mainkan struktur 7, alamat 7, jarak 6, layar 7, periksa-ai 6, online 7 dan bengkel 1.
3. Ubah mainan hanya bila ada manfaat teruji.

## Dari V03

[V03](V03-lesson-pilot.md) memindahkan “Rebut halamannya” ke papan dan menulis cara memindahkan materi lain. Daftar yang waktu itu belum punya tempat di papan sudah selesai. Hasilnya ada di bukti di bawah.

## Kriteria selesai

- [x] 41 bagian utama selesai termasuk tugas acak di bengkel. Dimainkan utuh di 360×740, 320×568 dan 1395×700.
- [x] Halaman contoh dibandingkan dengan `4063a02`, berdampingan. Daftarnya di bukti.
- [x] Pegangan diuji dengan tarikan, tombol panah dan angka yang diketik. Tombol + dan − diuji dengan ketukan, ditahan, dan Enter.
- [ ] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Daftar bagian dan mainan, alasan tiap migrasi dan bukti interaksi.

- **Pemilik, branch dan SHA dasar** · Claude, `desain/V07`, dari `7b6c4f5`. Port 4790–4799.
- **Commit** · `1dde8ac` tempat bersama di papan, `015aae7` struktur, `6f336d6` alamat, `8b3c726` periksa-ai, `abcc686` online, `4ad8006` review pertama, `aaeaea4` jarak, layar dan Bengkel, `820482c` gabungan V04 (`4063a02`), `8e3e565` tes menunggu halaman diam, `f2bbd68` review kedua, `6fe6127` `papan.cjs` yang lebih ringan. Jarak, layar dan Bengkel satu commit, karena kartu, kucing dan pegangannya sama.
- **Tidak diubah** · Kalimat soal, syarat benar, petunjuk, jurnal dan urutan belajar.
- **Letak instruksi** · Bryan memilih A dari tiga gambar, 25 Desember 2026: “Tarik sampai lega” dan “Di HP teman berantakan” mengikuti soal lain, instruksi di kanan atas. Bengkel mengikuti susunan yang sama.

### Tempat baru di papan

- **`controls`** · Di samping judul. Di papan yang sempit (700 sampai 1099 px dan cukup tinggi) pindah ke bawah judul, karena di sampingnya judul “Ketik CSS-nya” pecah jadi tiga baris. Ujian bisa memakainya apa adanya.
- **`options`, `stack`, `desk`** · Blok penuh yang dipisah garis. Setelah dijawab semua pilihan tetap terjangkau. Kalau tidak muat, yang ditekan yang kelihatan.
- **`case`, `stretch`, `shop`** · Mengisi kolom kiri. Isi yang digambar materi sendiri memakai `data-fills` kalau mengisi penuh.
- **`files`** · Kode yang diketik dapat ruang sisa. Setelah Enter kursor ikut terlihat.
- **Petunjuk yang menumpuk** · Di-scroll di kotaknya sendiri, dan yang terbaru yang kelihatan.
- **`Pane`** · Tempat yang isinya bisa lebih panjang dari kotaknya. Jadi perhentian Tab dan punya nama hanya selagi bisa di-scroll. Menggantikan `scrolls` di `Page`.

### Mainan yang berubah, dan alasannya

- **Jalan request** (online) · Empat blok penuh dari HP sampai isi server. Pemberhentian yang bermasalah selalu kelihatan.
- **Pegangan** · Kata “cyan” dan “pink” di soal sekarang berwarna sama dengan pegangannya. Garis fokusnya biru dan putih, supaya terbaca di atas halaman dan di atas latar gelap.
- **HP kucing** · Di laptop yang cukup tinggi digambar sebagai HP di atas latar gelap. Tinggi dan ukuran hurufnya sama dengan sebelum papan, karena dua angka itu menentukan jawaban mana yang bisa lolos.
- **Folder** (alamat) · Kembali ke atas tiap ganti folder.

### Soal yang sempat berubah maknanya

Ditemukan reviewer, bukan tes, dan sudah dikembalikan di `f2bbd68`:

- “Kerjain bareng” di jarak · Daftarnya sudah berjarak dari tepi sebelum `margin` dipilih. Sekarang 0 px di atas, kiri dan kanan, lalu 16 px sesudah dijawab. Dijaga `jarak.cjs`.
- “Jempol kucing” · Di laptop pendek HP-nya kehilangan tinggi, jadi jawaban yang pasti lolos jauh berkurang. Sekarang jumlah pasangan padding dan gap yang pasti lolos sama persis dengan `4063a02` di 15 ukuran, misalnya 24 di 942×472 Huruf Besar dan 61 di 360×740 Huruf Besar. `jarak.cjs` menghitungnya di lima ukuran, termasuk padding 12 dan gap 10.
- Setelah itu halaman contoh dibandingkan lewat gambar dengan `4063a02`: layar 1, 3, 4, 5, 6, struktur 1, 4, 5, jarak 1, 3 dan Bengkel di 1395×700, 942×472 dan 360×740, lalu alamat 1, 4, 5, periksa-ai 1, 3 dan online 1, 5 di 1395×700 dan 360×740. Semuanya menunjukkan masalah yang disebut soalnya. Untuk Bengkel: kesepuluh jenis kerusakan level Gampang kelihatan di halamannya. Kerusakan level Sedang tidak dibandingkan satu per satu, karena halamannya digambar dari kode yang sama di dalam iframe.
- Skrip pemindah CSS juga sempat membuang bingkai 4 px dan scrollbar tipis yang dipakai ujian. Sudah kembali: 186 elemen di dua ujian dibandingkan di dua ukuran, tidak ada gaya atau letak yang beda.

### Cacat yang ditemukan tes

- Tombol yang ditekan setelah mengetik bisa tidak bereaksi. Daftar target muncul lagi di tengah tekanan dan tombolnya bergeser. Terbukti di Bengkel pada 320×568 dan 375×553 Huruf Besar. Sekarang daftar itu kembali 0,4 detik setelah isian ditinggalkan.
- “Tinggi tombol” di Bengkel masih menampilkan angka lama kalau Gerak dimatikan, karena diukur sebelum ukurannya berubah.
- Menekan pilihan paling bawah mengembalikan daftar ke pilihan pertama. Terjadi di alamat, jarak, online dan periksa-ai pada 375×553 dan 320×568.
- Setelah Enter di kotak kode, kursor berada satu baris di bawah tepi.

### Pengecualian

- Di layar HP setinggi kurang dari 680 px (800 px dengan Huruf Besar), layar 1, 4 dan 5 serta “Jempol kucing” di-scroll seluruhnya, jadi `papan.cjs` tidak menuntut judul dan instruksinya tetap kelihatan di sana. Dilihat di 375×553 dan 320×568: halamannya menempel di atas dan balasannya di bawah. Di “Jempol kucing” hitungan beruntunnya ada di bawah kode, sampai soalnya selesai.
- “Seberapa lebar” di HP setinggi 480 sampai 679 px: setelah dijawab layarnya bergeser sendiri 57 sampai 91 px, karena tanpa itu balasannya menutupi semua pilihan. Judul dan kalimat pengantarnya keluar dari layar, kalimat perintahnya tetap kelihatan. Dilihat di 375×553.
- Petunjuk yang sudah dibuka tetap tersembunyi selagi mengetik di layar setinggi 480 sampai 599 px. Kalau ditampilkan, kotak kodenya tinggal sekitar dua baris.
- Warna pucat di “Bantu Bu Sri” memang isi soalnya. `papan.cjs` melewati kontras hanya untuk tulisan bertanda `data-pale`.

### CSS

- Pindah ke modul: alamat, periksa-ai, online, layar, Bengkel, kartu dan kucing warung, HP kucing, gambar teori jarak dan layar, `Drag`, `Stretch` dan `Mini`. Warnanya memakai token.
- `LEGACY_BASELINE` turun sesuai hasil tes, dan nama yang tidak dipakai lagi keluar dari `globals.json`.
- Yang sengaja tinggal di `style.css` dan diserahkan ke [V08](V08-cleanup.md): kerangka lama, `options`, `stack`, `desk`, `disk`, kartu teori, `code`, `files` dan `editor`. Sebagian masih dipakai ujian dan “Siapa yang menjawab?”.

### Hasil

- **Tes di `29dca9b`** · `cek --semua` di `desain/V07-gabung`: 22 dari 23 lolos, termasuk performa. Yang gagal ada di “Belum selesai”. `papan.cjs` 1.110 tampilan dalam 87 detik, satu browser dengan lima halaman, puncak memori 1,6 GB. Sesudah itu 360×740 huruf biasa ditambahkan lagi untuk semua materi (`2a90fa1`), dan itu belum dijalankan penuh.
- **Ukuran** · Enam untuk tiap materi. Layar dan Bengkel tetap sepuluh, karena 568×320 dan 320×568 Huruf Besar menemukan cacat yang tidak muncul di ukuran lain. Alamat ditambah 942×472 Huruf Besar karena alasan yang sama. `--semua-ukuran` menjalankan sepuluh ukuran untuk semua materi. `cek` tanpa `--semua` hanya memeriksa papan materi yang berubah.
- **Interaksi** · “Tarik sampai lega” di 1395×700 dan 360×740: sekali ketuk + menambah 4 px, ditahan 0,8 detik menambah 20 px dan berhenti saat dilepas, angka bisa diketik, Enter di tombol + menambah 4 px, panah di pegangan mengubah 1 px, dan tarikan 10 px mengubah 10 px.
- **Tayang** · `2a90fa1` di learn.randomparanolep.org, 25 Desember 2026, atas permintaan Bryan. Hanya app belajar yang naik. Diperiksa di browser bersih: menu, `#/skill`, `#/masuk`, `#/catatan`, materi pertama dan `/api/session`, tanpa galat. Jurnal dengan isi, struktur dan alamat lulus tetap utuh, dan materi yang syaratnya terpenuhi terbuka.
- **Mengembalikan** · Versi sebelumnya ada di server sebagai `learn.lama`. Di folder web-nya: `mv learn learn.gagal && mv learn.lama learn`.

### Sesudah tayang

- **“Jempol kucing” yang bantuannya tidak muncul** · Bukan ketukan yang hilang. Dengan angka awal sekitar separuh jempol kena secara kebetulan, dan delapan yang beruntun langsung menyelesaikan soalnya. `jarak.cjs` menunggu sekitar 10 detik sebelum mengetuk, jadi kadang soalnya sudah selesai lebih dulu dan bantuannya memang tidak ada. Dibuktikan di `a59c27f` dengan `Math.random` yang selalu mengenai: galat yang sama muncul, `margin` menjadi 4, dan balasannya bernada benar. Peluang yang dihitung 1,1% dalam 12 kucing. Tesnya sekarang mengetuk langsung.
- **Tombolnya tidak bergeser** · 0 px selama 15 detik di 360×740 dan 375×553, paling banyak 2 px di 360×740 Huruf Besar. Di `4063a02` juga 0 px. Dugaan awal soal panel yang bergeser gugur.
- **Yang memang bergeser sendiri** · Daftar target di empat soal mengetik muncul terlambat dan mendorong kotak kodenya 22 sampai 53 px, sekarang sudah ada sejak awal. “Lanjut” di “Jempol kucing” bergeser 23 px di 375×553, sekarang balasannya punya ruang dua baris, dan semua kalimatnya muat di situ di semua ukuran HP yang diukur, termasuk 320×568 Huruf Besar. Dijaga `keadaan.cjs`.
- **Dibiarkan** · Di Bengkel kodenya bergeser 42 sampai 48 px sekitar 1,8 detik setelah “Buka tokonya”, waktu balasannya muncul. Sebelum papan 36 px. Di “Seberapa lebar” pilihannya bergeser 44 px di 375×553 setelah percobaannya selesai, supaya tidak tertutup balasan.
- **Lulus tanpa disentuh** · Peluangnya 3,7% di huruf biasa selama 26 kucing, dan sudah begitu sebelum papan. Di “Jempol kucing” delapan beruntun sekarang baru dihitung setelah pelajar mengubah angka mana pun minimal sekali. Kucingnya tetap datang dan tetap benar atau meleset dari awal. Angka 8, 20, batas 26, jurnal dan petunjuk tidak berubah. Dijaga `jarak.cjs`, yang gagal di aturan lama. Keputusan Bryan diteruskan sesi penggabungan pada 25 Desember 2026.
- **Tes yang dulu dihentikan** · 40 putaran jarak dengan CPU diperlambat 4 sampai 6 kali: 120 kali menunggu bantuan, tidak ada yang gagal. `papan.cjs --semua-ukuran`: 1.810 tampilan lolos, puncak memori 1,6 GB. `selftest.cjs`: 24 dari 24 kasus lolos, puncak 4,5 GB. Putaran pertamanya menemukan satu perusak yang sudah usang dan mematikan seluruh aplikasi, sudah dibetulkan.

### Belum selesai

- `looks.cjs`, alur akun dengan API, dan HP fisik belum dicoba. Mengetik dengan keyboard HP asli paling perlu.
- Orang yang di versi lama baru setengah jalan di “Rebut halamannya” tidak terkunci: `isOpen` membuka materi yang sudah punya entri di jurnal. Dibaca dari kode, belum dicoba di browser.
