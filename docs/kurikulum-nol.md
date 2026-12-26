# Peta belajar NOL · Apa buktinya Dini sudah paham?

Pegangan penulis materi, guru dan penguji untuk [K01](tickets/curriculum/K01.md). Dasar pemeriksaan adalah [daftar pelajaran](../apps/learn/src/lessons/index.ts), [naskah enam episode](../apps/learn/src/comic/dasar/) dan [tes alur komik](../apps/learn/tests/main-dasar.cjs) pada revisi `27eeab6`. Semua kasus mandiri dan putaran harian di bawah adalah **usulan untuk diuji**. Contoh jawaban ditulis untuk guru. Belum ada hasil pengamatan pemula dalam dokumen ini.

## Cara memakai peta

Berikan situasinya saja. Sebelum tombol ditekan, tanya “Menurutmu apa yang akan berubah dan apa yang tetap?” Setelah percobaan, tanya “Bagian mana yang membuktikannya?” Pelajar boleh menunjuk angka, mengulang tindakan, memilih bukti atau menjawab dengan kata sendiri. Simpan kunci jawaban sampai ia sudah mencoba.

Empat kemampuan bisa terlihat dalam satu percobaan. Urutan ini memberi penulis sasaran berbeda untuk empat tantangan tiap episode.

| Episode dan prasyarat langsung | Mengenali benda atau keadaan | Menjelaskan sebab | Menerapkan aturan | Menganalisis perbedaan |
|---|---|---|---|---|
| NOL-01 `nurut` · bebas | Tunjuk tombol yang terdeteksi | Hubungkan tindakan dengan instruksi aplikasi aktif | Ubah fungsi satu tombol | Uji apakah aplikasi lain ikut berubah |
| NOL-02 `data-digital` · `nurut` | Baca dua bit berurutan | Terangkan peran tabel arti | Kirim pola untuk suatu tujuan | Bedakan kesalahan pola dari perbedaan tabel |
| NOL-03 `prosesor` · `nurut` | Tunjuk nilai awal dan perubahan | Hubungkan hasil CPU dengan instruksi | Pilih operasi yang sesuai | Temukan langkah pertama yang salah antara hitung, simpan nilai dan tampilkan |
| NOL-04 `simpan` · `data-digital` | Bedakan layar dan simpanan | Jelaskan kapan perubahan bertahan | Pulihkan versi yang terakhir selesai disimpan | Bandingkan waktu edit, penyimpanan dan mati |
| NOL-05 `memori` · `prosesor`, `simpan` | Tunjuk pemakai RAM dan data tersimpan | Jelaskan mengapa membuka data perlu ruang kerja | Bebaskan kapasitas yang diperlukan | Periksa apakah tujuan lain tetap terpenuhi |
| NOL-06 `misi-hp` · `memori`, `simpan` | Temukan tahap yang gagal | Hubungkan gejala dengan bukti | Lakukan tindakan yang aman | Singkirkan penyebab lain dan uji ulang seluruh tujuan |

### Yang sudah ada dan yang masih perlu dibuktikan

Kolom dugaan berisi **hipotesis yang belum diamati**. Tes otomatis sengaja memilih jawaban keliru untuk mengecek apakah pelajar bisa melanjutkan. Satu salah ketuk belum cukup untuk menyimpulkan apa yang diyakini seseorang.

| Tes episode | Sudah diajarkan, pertahankan | Dugaan keliru | Percobaan yang membantahnya | Batas model yang perlu dibahas |
|---|---|---|---|---|
| [01](../apps/learn/tests/nurut.cjs) | Volume, kamera dan pengaturan pembesaran | Tombol selalu melakukan hal yang sama | Tekan + di kamera lalu musik. Bandingkan jumlah foto dan volume | Aplikasi dan perangkat lain bisa punya aturan berbeda |
| [02](../apps/learn/tests/data-digital.cjs) | Empat pola dan gerakan Moci | Jumlah lampu nyala sudah menentukan pesan | Kirim 01 dan 10 dengan tabel Dini. Gerakan berlawanan | Lampu mewakili dua keadaan. Arti gerak berasal dari kesepakatan |
| [03](../apps/learn/tests/prosesor.cjs) | Skor 6, bonus 2, belanja dan tampilan lama | Angka di layar pasti hasil hitung terkini | Periksa hasil 8 saat layar masih menunjukkan 6 | Titik mewakili nilai. Satu aksi game dapat memerlukan banyak instruksi mesin |
| [04](../apps/learn/tests/simpan.cjs) | Foto Moci, bintang, batal, timpa dan buka ulang | Yang terlihat terakhir pasti tersimpan | Bandingkan edit dengan dan tanpa Simpan sebelum listrik padam | Aplikasi contoh menyimpan manual. Aplikasi lain bisa menyimpan otomatis |
| [05](../apps/learn/tests/memori.cjs) | Delapan kotak, kamera, musik, game, salinan kerja dan edit hilang | Membuka foto memindahkan satu-satunya salinan ke RAM | Buka foto, matikan HP, baca lagi foto asli | Kotak melukiskan kapasitas. Sistem dapat mengatur ulang pemakaian RAM dan ukuran gambar di RAM bisa berbeda dari data tersimpan |
| [06](../apps/learn/tests/misi-hp.cjs) | Dua indikator, salinan video dan musik tetap hidup | Menutup aplikasi selalu memberi ruang menyimpan foto | Hentikan musik saat penyimpanan penuh. Hanya indikator RAM yang berubah dalam simulasi | Kegagalan juga bisa disebabkan izin. Diagnosis perlu bukti dari tahap yang gagal |

## Contoh lengkap untuk pilot RAM

[K02](tickets/curriculum/K02.md) bisa memakai tantangan membuka game di bagian Coba. [K03](tickets/curriculum/K03.md) kemudian menerapkan pola yang sama pada pembuka kamera dan kasus mandiri. Semua angka adalah satuan simulasi.

1. **Kejadian.** Dini ingin membuka game sambil melihat foto. Dari 8 kotak, kamera memakai 3, musik 2, foto 2. Game perlu 4. Tampilkan ketiga aplikasi serta sisa 1.
2. **Dugaan.** Tampilkan klaim AI “Hentikan musik saja, game pasti muat.” Minta perkiraan sisa ruang setelah musik berhenti. Biarkan pelajar menunda keputusan sampai melihat pemakaian tiap aplikasi.
3. **Percobaan.** Jika musik dihentikan, tampilkan 1 + 2 = 3. Coba buka game dan perlihatkan kekurangan satu kotak. Pulihkan keadaan awal. Hentikan kamera dan coba lagi. Sekarang 1 + 3 = 4. Game terbuka dan foto masih terlihat. Izinkan urutan lain bila hasilnya memenuhi syarat.
4. **Penjelasan.** Pelajar menunjuk perubahan indikator RAM. Foto tersimpan tetap ada pada kedua percobaan. Jawaban “Tutup kamera karena foto tersimpan ikut dihapus” menghasilkan tindakan yang tepat dengan alasan keliru. Bukti minimumnya adalah tiga kotak kamera kembali bebas, empat terpakai oleh game, dan foto tetap terbuka.
5. **Tantangan.** Gunakan kasus mandiri NOL-05 di bawah tanpa label yang memberi tahu aplikasi mana yang harus ditutup. Jika pelajar gagal dua kali, tanyakan “Berapa yang masih kurang?” Lalu izinkan ia menandai aplikasi yang wajib tetap hidup. Catat pemakaian bantuan. Setiap kali salah, ganti angkanya sehingga jawaban yang benar bisa berpindah. Mengulang soal yang sama dengan dua pilihan hanya menyisakan satu jawaban.
6. **Simpulan.** Tutup dengan empat panel Recap. Tunjukkan ruang awal, akibat menghentikan musik, akibat menghentikan kamera setelah reset, lalu keadaan akhir bersama foto. Minta pelajar menjelaskan kapan menutup musik saja akan cukup.

## Kasus mandiri dan dua putaran harian

**Mandiri** menguji penerapan di akhir episode. **Ulang 1** mulai besok menurut tanggal lokal. **Ulang 2** tersedia pada hari latihan berikutnya setelah keberhasilan pertama. Bila perlu bantuan atau salah, pakai variasi setara esok hari. Ganti angka atau aturan dan hitung ulang kuncinya. Absen tidak menghasilkan utang latihan. Ikuti [K12](tickets/curriculum/K12.md) untuk jadwal dan [K26](tickets/curriculum/K26.md) untuk variasi. Uji seminggu dalam [K15](tickets/curriculum/K15.md) merupakan pengamatan opsional terpisah.

Guru membedakan **mandiri** bila jawaban dan bukti tepat tanpa petunjuk atau salah, **dibantu** bila perlu petunjuk atau koreksi, dan **belum terbukti** bila alasan bertentangan dengan pengamatan atau bukti belum ada. Jawaban tepat dengan alasan keliru memerlukan satu pertanyaan lanjutan. Perlihatkan kolom kedua saja kepada pelajar. Semua tindakan berlangsung dalam simulasi.

### NOL-01 · Satu tindakan, aturan berbeda

| Giliran | Pertanyaan untuk pelajar | Contoh jawaban | Bukti minimal | Hasil tepat, alasan keliru |
|---|---|---|---|---|
| Mandiri | Enter membuat baris baru di catatan dan mengirim di obrolan. Ubah obrolan agar Enter membuat baris baru. Apa akibatnya di kedua tempat? | Keduanya membuat baris baru. Hanya aturan obrolan yang berubah. | Tunjukkan hasil Enter di dua aplikasi sebelum dan sesudah. Jumlah pesan tetap. | “Keduanya membuat baris karena tombolnya diganti untuk semua aplikasi.” |
| Ulang 1 | Ketukan ganda menandai lagu favorit di pemutar dan memperbesar foto di galeri. Aktifkan galeri lalu ketuk dua kali. Apa yang berubah? | Foto membesar. Daftar favorit tetap. | Tunjuk aplikasi aktif, ukuran gambar dan jumlah favorit. | “Foto membesar karena HP tahu aku ingin melihatnya.” |
| Ulang 2 | Di game, spasi dipakai untuk lompat. Di catatan, spasi menyisipkan jarak. Setelah game mengganti fungsi spasi menjadi jongkok, apa yang terjadi saat mengetik? | Teks tetap mendapat jarak. Aturan baru berlaku di game. | Tekan spasi di kedua tempat dan tunjukkan dua hasil berbeda. | “Teks mendapat jarak karena spasi tidak pernah bisa melakukan hal lain.” |

### NOL-02 · Pola dan kesepakatan

| Giliran | Pertanyaan untuk pelajar | Contoh jawaban | Bukti minimal | Hasil tepat, alasan keliru |
|---|---|---|---|---|
| Mandiri | Penunjuk arah membaca 01 sebagai kiri dan 10 sebagai kanan. Dini mengirim 01 untuk ke kanan. Apa yang diterima dan bagaimana memperbaikinya? | Penunjuk bergerak ke kiri. Kirim 10 agar ke kanan. | Tunjuk dua baris tabel penerima dan urutan kedua lampu. | “Kirim 10 karena lampu kiri selalu berarti kanan.” |
| Ulang 1 | Papan antrean memakai 00 untuk tunggu dan 11 untuk maju. Apa beda 00 yang sudah dikirim dan belum menekan Kirim? | Saat 00 dikirim ada pesan tunggu. Sebelumnya tidak ada kiriman baru. | Tunjuk penghitung kiriman bertambah satu walau kedua lampu mati. | “Papan menunjukkan tunggu karena mati berarti papan rusak.” |
| Ulang 2 | Dini perlu lima isyarat berbeda. Setiap kiriman hanya boleh satu pola. Berapa lampu tambahan dari dua yang ada? | Satu lagi. Dua lampu memberi empat pola, tiga memberi delapan. | Susun 00, 01, 10, 11 lalu tunjukkan lima pola tiga lampu yang berbeda. | “Tambah satu karena setiap lampu baru hanya menambah satu pola.” |

### NOL-03 · Jejak nilai

| Giliran | Pertanyaan untuk pelajar | Contoh jawaban | Bukti minimal | Hasil tepat, alasan keliru |
|---|---|---|---|---|
| Mandiri | Toko menerima 3 buku. Stok awal 7, hasil hitung 10, stok tercatat 10, layar 7. Apa yang diperbaiki? | Perbarui layar dengan 10 tanpa menambah stok lagi. | Cocokkan stok tercatat 10 dengan layar 7. Menambah lagi menghasilkan 13. | “Tampilkan 10 karena angka di layar itulah yang menentukan stok tersimpan.” |
| Ulang 1 | Ada 9 tiket, 2 terjual. Jejak menunjukkan tambah 2, hasil 11, layar 11. Di mana kesalahan pertama? | Ganti tambah dengan kurang dan hitung dari 9. Sisa 7. | Layar cocok dengan hasil hitung. Operasi tidak cocok dengan penjualan. | “Kurangi 2 karena CPU selalu mengurangi angka kecil dari angka besar.” |
| Ulang 2 | Lift mulai di lantai 3, naik dua lantai. Hasil hitung 5, lantai tercatat 3, layar membaca catatan dan menampilkan 3. Apa yang perlu diubah? | Perbarui catatan ke 5 lalu baca kembali. | Tunjuk perbedaan pertama antara hasil 5 dan catatan 3. | “Isi catatan dengan 5 karena layar salah menghitung lantai.” |

### NOL-04 · Versi yang bertahan

| Giliran | Pertanyaan untuk pelajar | Contoh jawaban | Bukti minimal | Hasil tepat, alasan keliru |
|---|---|---|---|---|
| Mandiri | Catatan “susu” selesai disimpan. Dini menambah “roti” lalu baterai habis sebelum menyimpan lagi. Simpan otomatis mati. Apa yang muncul besok? | “susu”. Perubahan terakhir belum disimpan. | Urutkan simpan, tambah kata dan mati. | “Hanya susu karena HP selalu menyimpan kata pertama.” |
| Ulang 1 | Dini mengubah judul gambar dari Pagi menjadi Sore. Simpan otomatis selesai. Dini mengetik Malam dan HP mati sebelum penyimpanan berikutnya dimulai. Judul apa yang pulih? | Sore. Penyimpanan terakhir yang selesai sudah memuat perubahan pertama. | Tunjuk tanda selesai yang muncul sebelum Malam diketik. | “Sore karena HP selalu kembali satu langkah saat mati.” |
| Ulang 2 | Gambar A disimpan. Dini menambahkan topi, lalu memilih Simpan salinan dengan nama B. Setelah menutup aplikasi, gambar mana yang bertopi? | B saja. A tetap asli. | Buka A dan B serta tunjukkan kedua nama dan isi. | “B saja karena setelah menutup aplikasi, gambar A terhapus.” |

### NOL-05 · Ruang kerja

| Giliran | Pertanyaan untuk pelajar | Contoh jawaban | Bukti minimal | Hasil tepat, alasan keliru |
|---|---|---|---|---|
| Mandiri | Dari 10 kotak, dua tab memakai 3 dan 2. Musik memakai 2. Panggilan video butuh 6. Tutup satu tab agar panggilan dan musik berjalan. | Tutup tab 3. Sisa 3 menjadi 6. | Tunjuk angka sebelum dan sesudah. Menutup tab 2 hanya memberi 5. | “Tutup tab 3 karena tab yang dibuka pertama selalu paling berat.” |
| Ulang 1 | Tiga tab halaman memakai 2, 2 dan 3 dari 9 kotak. Tab 3 memuat tugas yang harus tetap terbuka. Untuk rapat perlu 4. Apa yang boleh ditutup? | Tutup salah satu tab 2. Keduanya sah. | Sisa awal 2 menjadi 4 dan tugas tetap ada. | “Tutup tab 2 karena semua tab membebaskan ruang sama banyak.” |
| Ulang 2 | Gambar yang tersimpan memakai 2 kotak penyimpanan. Saat dibuka, gambar perlu 5 kotak RAM. RAM sisa 4 dan penyimpanan sisa 8. Apakah menutup pemutar musik yang memakai 1 kotak RAM cukup? | Cukup. Sisa RAM menjadi 5. | Tunjuk perubahan RAM 4 ke 5 serta penyimpanan yang tetap 8. | “Cukup karena ukuran tersimpan 2 pasti sama dengan kebutuhan RAM.” |

### NOL-06 · Diagnosis dengan lebih dari satu syarat

| Giliran | Pertanyaan untuk pelajar | Contoh jawaban | Bukti minimal | Hasil tepat, alasan keliru |
|---|---|---|---|---|
| Mandiri | Aplikasi pemindai terbuka, tetapi gambar kameranya hitam. Kamu bisa memeriksa ruang, daftar aplikasi dan izin tiap aplikasi. Cari penyebabnya sebelum mengubah apa pun. | RAM dan penyimpanan cukup. Izin kamera untuk pemindai mati. Nyalakan izin itu dalam simulasi lalu coba lagi. | Tunjuk dua ruang yang cukup dan izin yang mati. Kamera terbuka setelah izin berubah. Tidak ada aplikasi ditutup atau data dihapus. | “Beri izin karena izin kamera menambah kapasitas RAM.” |
| Ulang 1 | Perekam sudah terbuka. Rekaman butuh 3 kotak penyimpanan, tersisa 1. Ada video 2 kotak. Bagaimana menjaga video dan menyimpan rekaman? | Salin ke laptop simulasi, cek salinan, hapus versi HP sampai ruang kembali, lalu simpan rekaman. | Tunjukkan salinan yang bisa diputar, sisa naik dari 1 ke 3 dan rekaman tersimpan. | “Pindahkan video karena menyalin langsung mengosongkan HP.” |
| Ulang 2 | Untuk membuat poster, editor perlu 4 kotak RAM dan hasilnya perlu 2 kotak penyimpanan. Masing-masing sisa 1. Game memakai 3 RAM, unduhan contoh yang boleh dibuang memakai 1 penyimpanan. Musik harus tetap hidup. Apa rencanamu? | Tutup game dan hapus unduhan contoh dalam simulasi. Kedua urutan sah sebelum membuka dan menyimpan. | Periksa 4 RAM, 2 penyimpanan, poster tersimpan dan musik hidup. | “Tutup game dan buang unduhan karena semua kotak digabung dalam satu ruang.” |

## Cabang pilihan K16–K23

Gunakan ID rencana di [peta](../apps/learn/src/lib/tree.ts). Ini usulan prasyarat **pelajar** yang langsung dibutuhkan saat episode dibuat. Prasyarat pengerjaan di [indeks tiket](tickets/curriculum/README.md) mengatur waktu kerja penulis. Contohnya, K22 menunggu K08 untuk menggunakan simulasi, tetapi pelajar dapat mulai mengenali aplikasi sesudah `nurut`.

| Tiket | ID node | Prasyarat langsung yang diusulkan | Tunjukkan dahulu → istilah pertama |
|---|---|---|---|
| [K16](tickets/curriculum/K16.md) | `io` | `nurut` | Sentuhan dan suara yang keluar → masukan dan keluaran |
| K16 | `hardware` | `io` | Bagian fisik HP dan perubahan keadaan listrik → perangkat keras |
| [K17](tickets/curriculum/K17.md) | `biner` | `data-digital` | Sakelar berbobot 1, 2, 4, 8 → bilangan biner |
| K17 | `byte` | `biner` | Delapan bit yang dibaca bersama → byte |
| [K18](tickets/curriculum/K18.md) | `teks` | `byte` | Huruf dan urutan byte untuk membacanya → pengodean teks, lalu UTF-8 |
| [K19](tickets/curriculum/K19.md) | `simpan-foto` | `byte`, `simpan` | Satu petak warna dalam gambar → piksel |
| K19 | `grafis` | `simpan-foto`, `prosesor` | Banyak petak gambar diolah bersama → GPU |
| [K20](tickets/curriculum/K20.md) | `audio` | `byte` | Tinggi gelombang pada satu waktu → sampel |
| K20 | `ukuran` | `audio` | Banyak byte dari seluruh sampel → ukuran data mentah |
| [K21](tickets/curriculum/K21.md) | `lokasi` | `memori` | Nomor tempat yang tetap saat isinya berubah → alamat memori |
| K21 | `cache` | `lokasi` | Salinan kecil yang bisa dibaca lagi lebih dekat ke CPU → cache |
| [K22](tickets/curriculum/K22.md) | `aplikasi` | `nurut` | Ikon yang membuka alat untuk bekerja → aplikasi |
| K22 | `proses` | `aplikasi`, `memori` | Pekerjaan yang muncul di RAM saat alat dijalankan → proses |
| K22 | `ganda` | `proses` | Dua tugas bergantian memakai satu inti → penjadwalan oleh sistem operasi |
| [K23](tickets/curriculum/K23.md) | `kode` | `prosesor` | Urutan perintah untuk menggerakkan Moci → program, lalu kondisi dan pengulangan |

Untuk K16, jelaskan dua keadaan listrik dengan bahasa sehari-hari jika pelajar belum membuka `data-digital`. Untuk K22, istilah “aplikasi” sudah dipakai di NOL-01. Tunjukkan dulu perbedaan ikon, alat yang dibuka, dan pekerjaan yang sedang berjalan. Saat menulis naskah, cek [kamus](../apps/learn/src/lib/istilah.ts) serta urutan pengenalan lintas cabang. Jangan mewajibkan materi web untuk mengenali tab terbuka. Cukup tunjukkan dua halaman yang bisa dipilih bergantian.

**Jalur web tetap mandiri.** Pertahankan `penjawab` (DASAR-01) tanpa syarat dan `isi` (WEB-01) dengan satu syarat `penjawab`. Uji dengan progres kosong, selesaikan DASAR-01 lalu buka WEB-01 tanpa menyentuh jalur NOL atau cabang pilihan. Gunakan tautan dua arah untuk topik terkait yang tidak diperlukan sebagai prasyarat.
