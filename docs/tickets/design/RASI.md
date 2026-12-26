# RASI · Komputer & Internet

Cabang `desain/RASI` dari `edb5319`. [Alur dan arti garis](../../skill-tree.md#jalur-komputer--internet).

## Yang bisa dicoba

1. Buka `#/skill`, pilih HP juga komputer? di panel Penyedia web. Ikuti jalur NOL sampai misi HP penuh. ID pelajaran lama, ujian dan proyek tetap sama.
2. Pilih Memori sementara. Cek dua syaratnya, lalu ikuti tautan ke Database. Hubungan ini bisa ditelusuri dari kedua arah dan tidak menambah syarat.
3. Di bagian kedua Siapa yang menghitung?, kirim 6 dan 2 ke CPU lalu tampilkan hasilnya. Gerak Mati langsung memperlihatkan hasil setiap langkah.
4. Di Meja kerja di dalam HP, coba buka kamera saat game masih berjalan. Tutup game lalu buka kamera lagi. Musik tetap berjalan.

## Pemeriksaan manual

- Chromium lokal, 320 × 568 piksel CSS, huruf besar, Gerak Mati dan reduced motion. Tombol CPU dan RAM bisa dijalankan lewat Enter. Angka dan instruksi tetap terbaca tanpa gerak. Di 420 × 860, gerak aktif, delapan titik berpindah ke layar dan tiga kotak kamera terisi.
- Sebelumnya batas kamera memakai kelompok terluar ditambah 200. Akibatnya label di lingkar luar bisa terpotong. Batas sekarang dihitung dari seluruh node sekali saat peta dibuka. Setelah diperbaiki, delapan variasi ukuran dan huruf di tes panel lolos.
- Belum dicoba di HP fisik. Hasil sebelum perubahan peta di Poco F6 tidak dipakai untuk menyimpulkan performa peta baru.
- Chromium 390 × 844, tanpa akun, mulai di peta. Tombol Lanjut membawa pelajar melewati keenam episode sampai kembali ke DASAR-01. Setelah memuat ulang peta, label RAM muncul dan tautan RAM → Database → RAM bisa dipakai dua arah.
- Pemeriksaan akun awalnya masih mengharapkan tiga dari sepuluh materi. Sekarang tiga dari enam belas. Pemeriksaan pilihan yang ditahan saat progres masuk memakai nama Layanan web. Pemeriksaan pilihan Isi web memastikan nama berubah menjadi HTML setelah data kelulusan masuk. Ketiganya lulus ketika diulang terpisah.
- Tes semua kombinasi kelulusan sekarang mencakup 262.144 kombinasi. Daftar skill yang dikuasai dihitung sekali per kombinasi dan dipakai ulang untuk setiap pencarian langkah pertama.
- Teks status menjadi **Segera hadir**. Pada 320 × 568 huruf besar, legenda sempat keluar 32 piksel dari atas peta. Label terakhir sekarang memakai baris sendiri saat ruang sempit. Tes legenda ukuran itu lulus.
- Panah prasyarat mengikuti garis lengkung. Pada jalur panjang ada panah dekat kedua ujung. Dua jalur awal dipisahkan supaya arah keduanya terlihat. Di Chromium 390 × 844, tiga panah terkait aktif sesaat ketika peta dibuka, dan tidak ada animasi panah yang berjalan setelah 1,82 detik. Pada Gerak Mati dan prefers-reduced-motion tidak ada animasi panah.

## Yang digambar ketika peta digeser

- Panah memakai dua chevron dengan lapisan magenta di jalur terpilih. Geraknya dua kali, masing-masing 650 ms. Garis yang berakhir jauh punya penanda di kedua sisi. Penunjuk ke kucing memakai bentuk serupa.
- Canvas sebelumnya sudah melewati node yang jauh. Sekarang pusat awan partikel diperiksa sebelum menghitung tiap partikel. Jangkauan awan memperhitungkan sebaran, simpangan dan lebar partikel.
- Tombol tetap tersedia untuk fokus. Node kecil dan kelompok yang jauh dibuat transparan tanpa melepas elemen dari DOM. Browser tetap mengelola tata letaknya. Induk, penunjuk arah dan kucing tetap tersedia. Garis di luar kamera disembunyikan dengan visibility. Ukuran visual nama induk dan posisi penunjuk berubah lewat transform.
- Kamera melewati garis yang kotak pembatasnya tidak menyentuh layar ditambah 64 satuan peta. Titik kendali kurva ikut menentukan kotak ini, sehingga sebuah garis yang melintasi layar bisa tetap terlihat walaupun kedua ujungnya di luar. Perubahan visibilitas terjadi bersama penggambaran kamera.
- Chromium lokal, 390 × 844 piksel CSS, reduced motion, tanpa akun. Di tampilan awal, 102 dari 115 elemen garis ditandai di luar layar. Dari 96 tombol, 81 memakai opacity nol di luar jangkauan. Saat memilih Semua, keduanya nol. Sesudah memilih Memori sementara dan menekan panah kiri, fokus berpindah ke Dua tanda. Ini hitungan elemen, bukan perbandingan kecepatan.

## Perbaikan setelah pengukuran

Tes awal di build Chromium, pinch-low, 360 × 740 DPR 2, GPU software, perlambatan CPU terkalibrasi 13,55×, tiga putaran, mencatat 163 layout (batas 100). Percobaan dengan content-visibility otomatis dan display none untuk garis ditinggalkan. Pada pengulangan khusus di server dev, menyembunyikan gambar tanpa membuang kotak menghasilkan 114 layout (13,49×). Setelah label dan penunjuk memakai transform, tes khusus lulus dengan 68 layout (13,51×), p95 66,7 ms. Kalibrasi dan build berbeda. Angka ini tidak mengukur percepatan di HP fisik.


## Penjelasan BEDA terhadap edb5319

Pemeriksa bawaan mencatat 754 jenis beda di 1.828 tampilan. Nomor di bawah mengikuti baris laporan lokal `.git/rpn-kaskade/beda-edb5319.txt` saat pengecekan RASI. Nomor dapat berubah bila laporan diganti oleh pengecekan lain.

**Node** (189). Tiga kelompok dan 37 skill tambahan menggeser pasangan elemen yang namanya sama. Statusnya menentukan warna, lapisan heksagon, potongan glitch dan tanda. Label induk dibungkus agar muat. Node di luar batas kamera dibuat transparan. Nama induk memakai transform dengan titik pangkal di tengah atas.

Baris 1–22, 34–35, 38–69, 74–87, 94–95, 108–114, 118–120, 123–127, 131–134, 190, 212, 215–220, 229–238, 241–242, 244–252, 359–365, 425–427, 441–443, 460–462, 489–490, 493–503, 507, 509, 511–514, 522–528, 535, 558–561, 570–577, 579, 601–602, 605–606, 618–621, 623, 658–659, 661–662.

**Legenda** (57). Segera hadir lebih panjang. Ambang legenda sebaris naik dari 56rem ke 60rem. Di panel pendek yang sempit, jarak mengecil dan item ganjil terakhir mendapat dua kolom. Tombol Tanda, penjelasan, bingkai dan ukuran ikon mengikuti mode legenda.

Baris 23–33, 36–37, 152–187, 578, 607, 609, 612–616.

**Panel dan daftar** (86). Posisi penunjuk memakai transform agar pergerakannya tidak memaksa tata letak baru. Skala tulisan petunjuk mengikuti zoom lewat transform. Judul panel mengikuti label skill. Judul cerita pindah ke isi panel. Baris rute pemula, prasyarat dan tautan opsional mengubah urutan, status, warna tanda, posisi tombol dan ruang untuk gambar pendamping. Daftar teks mengikuti kelompok dan status yang sama.

Baris 70–73, 128–130, 191–211, 214, 221–228, 488, 491–492, 508, 510, 515, 529–534, 538, 562–569, 580–600, 604, 608, 610–611, 617, 624, 660.

**Episode baru** (391). Enam alamat NOL di versi lama membuka menu. Di versi baru yang terbuka adalah komik. Perbandingan memasangkan elemen umum dari menu dengan judul, tokoh, dialog dan kontrol pelajaran. Gaya menu lama tidak diubah.

Baris 88–93, 115–117, 121–122, 188–189, 213, 239–240, 243, 253–358, 367–424, 428–440, 444–459, 463–487, 504–506, 516–521, 536–537, 539–557, 603, 622, 625–657, 663–753.

**Profil** (13). Kotak progres disusun mengikuti jumlah dan urutan skill. Elemen yang tadinya berisi skill lulus kini bisa dipasangkan dengan kotak kosong bergaris. Aturan penilaian profil tidak berubah.

Baris 96–107, 366.

**Penunjuk** (17). Dua lapis chevron menuju rekomendasi memakai potongan poligon, lapisan magenta dan pergeseran kecil.

Baris 135–151.

**Panah** (1). pointForward menggerakkan chevron pada jalur yang dipilih, dua kali lalu berhenti.

Baris 754.

Sebanyak 356 tampilan berubah isi. Peta (220) dan halaman yang kembali ke peta (8) memperoleh node, jalur, panah dan baris panel. Akun (12) dan foto (20) memuat daftar progres yang bertambah. Enam materi baru menyumbang 96 tampilan. Elemen tanpa pasangan tidak dibandingkan.

Dua belas aturan belum dibuktikan oleh pembanding. Aturan itu mencakup bentuk, status dan gerak panah, garis yang keluar layar, serta label pada dua tingkat zoom. Aturan lama yang menyembunyikan kedua tingkat sekaligus diganti. Kamera, gerak, dan mode Semua diperiksa terpisah di browser seperti dicatat di atas. Dari rekaman langkah, 27 tidak menghasilkan perubahan tampilan, termasuk menutup panduan di komik yang tidak memakai panduan.

## Hasil akhir `bun run cek`

API sinkronisasi tes tidak aktif. Uji akun menggunakan data simulasi. Pemeriksaan tata letak manual dicatat di atas.

```text
LOLOS tautan di 2 dokumen (0.0 dtk)
LOLOS tsc (0.3 dtk)
LOLOS bun test (4.9 dtk)
LOLOS main materi: nurut (1.3 dtk)
LOLOS main materi: data-digital (1.4 dtk)
LOLOS main materi: prosesor (1.4 dtk)
LOLOS main materi: simpan (1.4 dtk)
LOLOS main materi: misi-hp (1.4 dtk)
LOLOS main materi: memori (1.4 dtk)
LOLOS formulir akun (4.9 dtk)
LOLOS ganti tema saat dipakai (14.1 dtk)
LOLOS semua layar: rebah, zoom, 280 px, huruf browser, keyboard, warna paksa (24.3 dtk)
LOLOS main materi: penjawab (19.7 dtk)
LOLOS skill tree: progres telat datang, isi panel muat (25.5 dtk)
LOLOS poster akun, terkunci, tamat, ujian dan proyek (30.9 dtk)
LOLOS main ujian (33.3 dtk)
LOLOS instruksi di atas jawaban (33.5 dtk)
LOLOS main materi: ramai (29.8 dtk)
LOLOS aksesibilitas: #/, #/skill, #/catatan, #/penjawab, #/masuk (44.3 dtk)
LOLOS akun, admin, catatan dan pengaturan (39.6 dtk)
LOLOS keadaan latihan (36.3 dtk)
LOLOS cacat audit visual (37.6 dtk)
LOLOS main materi: isi, struktur, alamat, jarak, layar, periksa-ai, online, bengkel (40.0 dtk)
LOLOS tata letak: menu, tree, notes, gallery, lesson, masuk (41.5 dtk)
LOLOS papan latihan: terjangkau, terbaca, axe (62.5 dtk)
BEDA  aturan CSS yang menang, dibanding edb5319 (115.3 dtk)
  1828 tampilan, 289176 elemen, 43 media query: 754 jenis beda
  356 tampilan berubah isinya. Elemen yang ada di kedua build tetap dibandingkan, yang baru atau hilang tidak:
LOLOS alatnya masih bisa gagal (75.4 dtk)
LOLOS performa lengkap, sendirian (166.0 dtk)
  [motion-off] rAF=0 (0 Hz) | clearRect=0 | script=0ms | task=1.899ms
  [motion-on] rAF=240 (59.91 Hz) | p50=16.7ms p95=16.8ms max=16.8ms | jitterSD=0.061ms | longTasks=0 | script=52.771ms
  [zoom-sweep] canvasNew=45 (4.849 MiB) | clearRect=124 drawImage=49177 | drop>25ms=0 >50ms=0 | p95=16.7ms max=16.8ms
  [pan-fast] layout=134 (25.905ms) | recalc=550 (76.158ms) | ev2frame p50=1ms p95=1.8ms | frame p95=16.7ms
  [open-close] cycles=5 (gc=true) | heapDelta=447.08 KiB | nodesDelta=-3 | listenersDelta=0 | canvasDelta=0/0
  [cpu-throttle-6x] p50=16.7ms p95=33.3ms max=50.1ms | ev2frame p95=10.175ms | longTasks=3 (168ms) | drop>50ms=2
  [pinch] canvasNew=41 (4.765 MiB) | clearRect=147 drawImage=26357 | drop>25ms=0 >50ms=0 | p95=16.795ms max=16.8ms
  [pinch-low] canvasNew=41 (4.765 MiB) | clearRect=228 drawImage=42926 | drop>25ms=174 >50ms=33 | p95=66.7ms max=83.4ms
Lolos, 1 BEDA harus dijelaskan, 28 pemeriksaan dalam 581 detik di edb5319 ditambah perubahan yang belum di-commit.
Aturan CSS yang menang berubah. Cocokkan daftar di atas dengan yang memang kamu niatkan, lalu salin ke tiket.
Belum dijalankan:
  - Tata letak hasil akhirnya (teks turun baris, overflow, ukuran container): buka layar yang CSS-nya kamu ubah. Caranya di src/styles/README.md
  - Alur akun, butuh API tes: tests/account/README.md
  - Paket lengkap setelah digabung: bun run cek --semua
```

## Lanjutan NOL-01 · HP juga komputer?

Di HP Dini, tombol + menaikkan volume dari 2 ke 3 saat lagu diputar. Di kamera, tombol yang sama mengambil foto Moci. Pelajar mengubah instruksi tombol supaya Moci terlihat lebih besar. Jika memilih “Ambil foto”, pelajar melihat foto tambahan dan bisa mencoba lagi. Empat panel penutup merangkum percobaan. Semua tindakan terjadi dalam simulasi.

Istilah “instruksi” muncul sesudah pelajar melihat kedua hasil. Kamus dan materi CPU mengikuti urutan itu. Tes NOL-01 memeriksa hasil tiap percobaan, termasuk ketika pelajar mengubah pilihannya.

Di Chromium dengan gerakan dikurangi, alur bisa diselesaikan lewat keyboard pada 320 × 568 dengan huruf besar dan 1366 × 768 dengan huruf normal. Panel komik muat di kedua ukuran. Pada layar kecil, poster sesudah selesai bisa digulir vertikal. Belum diuji di HP fisik.

`bun run cek --dari 8927549`

```
LOLOS tsc (0.3 dtk)
LOLOS bun test (5.8 dtk)
LOLOS main materi: prosesor (1.3 dtk)
LOLOS main materi: data-digital (1.3 dtk)
LOLOS main materi: nurut (1.4 dtk)
LOLOS main materi: simpan (1.3 dtk)
LOLOS main materi: memori (1.3 dtk)
LOLOS main materi: misi-hp (1.3 dtk)
LOLOS formulir akun (5.5 dtk)
LOLOS main materi: penjawab (20.0 dtk)
LOLOS semua layar: rebah, zoom, 280 px, huruf browser, keyboard, warna paksa (28.8 dtk)
LOLOS skill tree: progres telat datang, isi panel muat (25.7 dtk)
LOLOS main materi: ramai (32.0 dtk)
LOLOS poster akun, terkunci, tamat, ujian dan proyek (25.0 dtk)
LOLOS skill tree digeser, dizoom, dibuka-tutup (49.3 dtk)
LOLOS main ujian (26.6 dtk)
LOLOS instruksi di atas jawaban (30.6 dtk)
LOLOS keadaan latihan (35.4 dtk)
LOLOS cacat audit visual (37.9 dtk)
LOLOS main materi: isi, struktur, alamat, jarak, layar, periksa-ai, online, bengkel (39.9 dtk)
LOLOS akun, admin, catatan dan pengaturan (38.5 dtk)
LOLOS tata letak: menu, tree, notes, gallery, lesson, masuk (42.0 dtk)
LOLOS aksesibilitas: #/, #/skill, #/catatan, #/penjawab, #/masuk (40.3 dtk)
LOLOS papan latihan: terjangkau, terbaca, axe (63.9 dtk)
LOLOS alatnya masih bisa gagal (75.2 dtk)
Semua lolos, 25 pemeriksaan dalam 619 detik di 8927549 ditambah perubahan yang belum di-commit.
Dari itu 311 detik antre giliran.
Belum dijalankan:
  - Paket lengkap setelah digabung: bun run cek --semua
```

## Empat soal NOL-01

Pelajar membedakan sinyal tombol dari niat Dini, menjelaskan kenapa volume tetap di tingkat 3, mengubah fungsi + di kamera, lalu memprediksi hasil ketika kembali ke pemutar lagu. Indikator suara mengisi kotak keempat. Jawaban keliru memberi petunjuk dan kesempatan mencoba lagi.

Di Chromium pada kedua ukuran di atas, keempat soal dicoba lewat keyboard dengan jawaban keliru lalu benar. Teks panel terakhir dikembalikan ke versi singkat saat tes browser masih mengantre supaya gambar HP tetap terlihat pada 320 × 568.

`bun run cek --dari ac3dee9`

```
LOLOS tsc (0.3 dtk)
LOLOS bun test (6.2 dtk)
LOLOS main materi: nurut (1.8 dtk)
Semua lolos, 3 pemeriksaan dalam 113 detik di ac3dee9 ditambah perubahan yang belum di-commit.
Dari itu 104 detik antre giliran.
Belum dijalankan:
  - Paket lengkap setelah digabung: bun run cek --semua
```

## Lanjutan NOL-02 · Pesan dua lampu

Dini memperlihatkan satu lampu yang membuat Moci diam atau bergerak ke kanan. Setelah lampu kedua muncul, pelajar mengenal bit dan mengatur dua sakelar. Empat tantangan meminta pelajar mengirim 10, 01, 00 dan 11. Pola yang keliru tetap dijalankan sehingga pelajar melihat akibatnya dan bisa memperbaiki pesan. Rekap memperlihatkan keempat pola beserta arti yang dipilih Dini.

Tes materi mencoba kiriman keliru, mengubah lampu dan memeriksa hasil tiap pesan. Di Chromium dengan keyboard, panel dan tombol muat pada 320 × 568 dan 568 × 320 dengan huruf besar dan gerakan dikurangi. Pada 1366 × 768 dengan gerakan aktif, Moci bergerak ke kiri, ke kanan dan melompat. Belum diuji pada HP fisik.

`bun run cek --dari dec921f`

```
LOLOS tsc (0.2 dtk)
LOLOS bun test (4.2 dtk)
LOLOS main materi: prosesor (1.3 dtk)
LOLOS main materi: simpan (1.3 dtk)
LOLOS main materi: data-digital (1.8 dtk)
LOLOS main materi: memori (1.3 dtk)
LOLOS main materi: misi-hp (1.3 dtk)
LOLOS main materi: nurut (2.1 dtk)
LOLOS formulir akun (5.6 dtk)
LOLOS main materi: penjawab (19.8 dtk)
LOLOS poster akun, terkunci, tamat, ujian dan proyek (30.4 dtk)
LOLOS skill tree: progres telat datang, isi panel muat (26.4 dtk)
LOLOS main ujian (31.2 dtk)
LOLOS semua layar: rebah, zoom, 280 px, huruf browser, keyboard, warna paksa (26.0 dtk)
LOLOS instruksi di atas jawaban (31.8 dtk)
LOLOS main materi: ramai (29.4 dtk)
LOLOS keadaan latihan (35.7 dtk)
LOLOS akun, admin, catatan dan pengaturan (41.0 dtk)
LOLOS cacat audit visual (39.2 dtk)
LOLOS aksesibilitas: #/, #/skill, #/catatan, #/penjawab, #/masuk (43.9 dtk)
LOLOS main materi: isi, struktur, alamat, jarak, layar, periksa-ai, online, bengkel (38.1 dtk)
LOLOS tata letak: menu, tree, notes, gallery, lesson, masuk (42.0 dtk)
LOLOS skill tree digeser, dizoom, dibuka-tutup (41.0 dtk)
LOLOS papan latihan: terjangkau, terbaca, axe (60.8 dtk)
Semua lolos, 24 pemeriksaan dalam 230 detik di dec921f ditambah perubahan yang belum di-commit.
Belum dijalankan:
  - Paket lengkap setelah digabung: bun run cek --semua
```

## Lanjutan NOL-03 sampai NOL-06

Setiap materi punya empat tantangan dan rekap empat panel. Jawaban yang keliru memperlihatkan akibatnya. Tombol Coba lagi mengembalikan keadaan awal tantangan. Simulasi tidak mengubah berkas atau aplikasi di perangkat pelajar.

- NOL-03 memperlihatkan skor lama, bonus, proses hitung di CPU, dan hasil di layar. Pembelian topi memakai angka yang sama dengan instruksi berbeda.
- NOL-04 menampilkan layar dan foto tersimpan berdampingan. Bintang yang ditambahkan Dini memperlihatkan versi yang bertahan sesudah HP mati.
- NOL-05 memakai delapan kotak untuk memperlihatkan aplikasi yang berbagi RAM. Foto yang dibuka bisa menempati ruang lebih besar daripada foto yang tersimpan.
- NOL-06 memperlihatkan sisa RAM dan penyimpanan secara terpisah. Rekaman bisa berhasil tetapi musik berhenti jika pelajar memilih aplikasi yang salah.

Di Chromium, semua tantangan dimainkan lewat keyboard dengan huruf besar, termasuk pilihan keliru, pengulangan, dan rekap. Panel komik muat pada 280 × 568, 320 × 568 dan 568 × 320 dengan gerakan dikurangi serta 1366 × 768 dengan gerakan aktif. Belum diuji di HP fisik.

### BEDA terhadap d9e626a

Tidak ada berkas CSS yang diedit. Berikut penjelasan 75 jenis perubahan sesuai nomor baris laporan pembanding.

- 1–5. Keterangan gambar digabung menjadi satu label yang merangkum keadaan. Aturan `span:only-child` memusatkan label dengan empat margin otomatis dan teks rata tengah di layar kecil.
- 6–8. Bagian kedua CPU kini memakai dua pilihan. Atribut `data-tools` mengaktifkan susunan satu baris dengan kolom kontrol 47% saat layar mendatar dan pendek.
- 9–21. Di susunan tersebut, label memakai huruf 0,66 rem, ruang dalam 2 × 6 px dan satu baris agar gambar tetap terlihat.
- 22–26. Pada layar kecil balon Dini memakai ruang dalam 3 × 7 px dan huruf 0,85 rem agar dua pilihan muat.
- 27–33. Panel kontrol di sisi gambar menumpuk teks dan pilihan secara vertikal dengan jarak 6 px, rata tengah vertikal dan lebar penuh.
- 34–46. Kotak status mengikuti tinggi isi dengan ruang dalam 5 × 8 px, huruf 0,82 rem dan tinggi baris 1,2 agar pertanyaan dan tombol terlihat bersama.
- 47–50. Pertanyaan di kotak status memakai jarak atas 2 px, huruf 0,8 rem dan tinggi baris 1,2.
- 51–52. Pada layar lebar, tombol mendapat lebar minimum 40% hingga 380 px. Di kolom sempit batas itu dilepas agar tombol mengikuti kolom.
- 53–55. Di layar mendatar pendek, pilihan memakai huruf 0,85 rem dan tinggi baris 1,15.
- 56–69. Tombol tunggal CPU menjadi pilihan A dan B. Komponen Answers memakai latar token text, teks rata kiri, ruang dalam 5 × 12 px atau 4 × 6 px pada layar kecil.
- 70–75. Flex menyandingkan huruf pilihan dengan jawaban, rata tengah vertikal dengan jarak 10 px atau 6 px pada layar kecil.

`bun run cek --dari d9e626a`

```
LOLOS tsc (0.2 dtk)
LOLOS bun test (4.3 dtk)
LOLOS main materi: misi-hp (1.7 dtk)
LOLOS main materi: memori (1.7 dtk)
LOLOS main materi: simpan (1.8 dtk)
LOLOS main materi: prosesor (1.8 dtk)
LOLOS main materi: data-digital (1.9 dtk)
LOLOS main materi: nurut (2.0 dtk)
LOLOS formulir akun (4.2 dtk)
LOLOS main materi: penjawab (19.5 dtk)
LOLOS skill tree: progres telat datang, isi panel muat (20.3 dtk)
LOLOS semua layar: rebah, zoom, 280 px, huruf browser, keyboard, warna paksa (20.9 dtk)
LOLOS main materi: ramai (29.5 dtk)
LOLOS poster akun, terkunci, tamat, ujian dan proyek (20.9 dtk)
LOLOS main ujian (24.5 dtk)
LOLOS instruksi di atas jawaban (26.3 dtk)
LOLOS keadaan latihan (33.6 dtk)
LOLOS main materi: isi, struktur, alamat, jarak, layar, periksa-ai, online, bengkel (37.0 dtk)
LOLOS cacat audit visual (34.4 dtk)
LOLOS akun, admin, catatan dan pengaturan (34.0 dtk)
LOLOS skill tree digeser, dizoom, dibuka-tutup (41.0 dtk)
LOLOS tata letak: menu, tree, notes, gallery, lesson, masuk (40.0 dtk)
LOLOS aksesibilitas: #/, #/skill, #/catatan, #/penjawab, #/masuk (28.6 dtk)
BEDA  aturan CSS yang menang, dibanding d9e626a (227.3 dtk)
LOLOS papan latihan: terjangkau, terbaca, axe (63.2 dtk)
LOLOS alatnya masih bisa gagal (76.1 dtk)
Lolos, 1 BEDA harus dijelaskan, 26 pemeriksaan dalam 594 detik di d9e626a ditambah perubahan yang belum di-commit.
Aturan CSS yang menang berubah. Cocokkan daftar di atas dengan yang memang kamu niatkan, lalu salin ke tiket.
Belum dijalankan:
  - Tata letak hasil akhirnya (teks turun baris, overflow, ukuran container): buka layar yang CSS-nya kamu ubah. Caranya di src/styles/README.md
  - Paket lengkap setelah digabung: bun run cek --semua
```
