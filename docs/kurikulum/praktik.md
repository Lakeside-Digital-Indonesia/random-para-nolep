# Praktik · Misi pengamatan di perangkat nyata

Status: **draf K14, sudah dicocokkan dengan K01**. Ditulis 26 Desember 2026. Belum dicoba ke pelajar, dan jalur HP belum dicoba di HP mana pun.

Dua misi untuk pelajar yang sudah menamatkan NOL-04 sampai NOL-06. Di sana mereka mengatur kotak di HP Dini. Di sini mereka mencari bukti yang sama di perangkat sendiri: berapa besar sebuah gambar di penyimpanan, dan berapa RAM yang sedang terpakai.

Dokumen ini dibaca tiga pihak. Penyusun dan fasilitator membaca semuanya. K24 membaca [bahan](#bahan) dan [jalur yang dicoba](#jalur-yang-dicoba-dan-yang-masih-contoh). Bagian berjudul **Lembar misi** ditulis untuk pelajar. Kata yang belum muncul di episode NOL dicatat di tabel [istilah](#istilah).

## Pencocokan dengan K01

Dicocokkan dengan [peta belajar NOL](../kurikulum-nol.md) pada commit `b4c40d9`. Pencocokan pertama memakai `0f6522e`. Peta itu lalu berubah sesudah review di dua tempat, yaitu kasus Mandiri NOL-06 dan langkah Tantangan di contoh pilot, dan pencocokan diulang untuk keduanya. Kalau peta berubah lagi, pencocokan ini diulang lagi.

K01 tidak memberi ID per kompetensi. Rujukan di bawah memakai episode dan kolom kemampuan di matriksnya: mengenali, menjelaskan sebab, menerapkan, menganalisis.

### Yang cocok

| Butir | Di K01 | Di dokumen ini |
|---|---|---|
| Pemanasan | NOL-05, mengenali: tunjuk pemakai RAM dan data tersimpan. NOL-06, sudah diajarkan: dua indikator | Empat angka di perangkat sendiri: dua total dan dua terpakai |
| Misi 1, sebagian | Batas model NOL-05 menyebut ukuran gambar di RAM bisa berbeda dari data tersimpan. Tidak ada sel untuk ukuran tersimpan yang bergantung pada isi | Misi 1 bersandar pada naskah NOL-05 (foto dipadatkan jadi satu kotak) dan menyiapkan pertanyaan 5 Misi 2. Sisanya ada di pertanyaan terbuka |
| Misi 2 | NOL-05, menjelaskan sebab: membuka data perlu ruang kerja. NOL-06, menganalisis: singkirkan penyebab lain dan uji ulang | Bacaan sebelum dan sesudah, goyangan, lalu apa yang bisa dan tidak bisa didukung catatan |
| Batas analogi kotak | Batas model NOL-05: kotak melukiskan kapasitas, sistem dapat mengatur ulang pemakaian RAM, dan ukuran gambar di RAM bisa berbeda dari data tersimpan | Tabel Dari kotak ke angka dan penjelasan Misi 2 mengatakan hal yang sama dengan angka nyata |
| Kunci disimpan dulu | Kunci jawaban disimpan sampai pelajar sudah mencoba | Penjelasan tiap misi baru diberikan setelah interpretasi ditulis |
| Tugas mandiri dan kasus ulang | Mandiri, Ulang 1 dan Ulang 2 semuanya berlangsung dalam simulasi | Kedua misi tidak masuk hitungan itu dan tidak ikut jadwal harian |
| Izin | Batas model NOL-06 menyebut izin. Di kasus Mandiri NOL-06 pelajar menemukan sendiri izin yang mati, lalu menyalakannya dalam simulasi | Misi tidak menyentuh izin nyata. Setiap permintaan izin ditolak |
| Memeriksa sebelum mengubah | Sejak `b4c40d9` kasus Mandiri NOL-06 tidak lagi menyebut sebabnya. Pelajar memeriksa ruang, daftar aplikasi dan izin, dan mencari penyebabnya sebelum mengubah apa pun | Aturan aman memakai urutan yang sama di perangkat nyata: pelajar hanya membaca angka. Misi 2 berhenti di apa yang bisa didukung catatan dan tidak meminta pelajar mendiagnosis perangkatnya |

### Yang diubah karena K01

| Butir | Di K01 | Yang diubah |
|---|---|---|
| Tingkat kemampuan | Di matriks, menerapkan untuk NOL-05 dan NOL-06 berarti membebaskan kapasitas dan melakukan tindakan | Draf awal menulis kedua misi meminta menerapkan dan menganalisis. Misi melarang tindakan di perangkat nyata, jadi sekarang pemanasan disebut mengenali, Misi 1 menjelaskan sebab, dan Misi 2 menganalisis. Tidak ada bagian yang menguji menerapkan |
| Tab | Dipakai di kasus NOL-05. Cukup menunjukkan dua halaman yang bisa dipilih bergantian, tanpa mewajibkan materi web. Pilot RAM hasil K02 (`8080c06`) membuang kata tab karena belum dikenalkan, dan memakai peta dan jadwal yang sedang terbuka | Misi 2 menunjukkan hal itu dulu, menyebut namanya sekali, lalu memakai tab. Kalau K03 juga tidak mengenalkan tab, lembar misi inilah tempat pertama pelajar bertemu kata itu |
| Petak warna | Piksel ada di cabang pilihan K19, dengan benda satu petak warna dalam gambar | Lembar misi dan halaman contoh mengganti kata titik dengan petak warna, supaya K19 nanti menamai benda yang sama |
| Klaim AI | Ulang 2 NOL-05 sudah memakai "ukuran tersimpan pasti sama dengan kebutuhan RAM" sebagai alasan keliru. Pilot RAM memberi klaim AI yang memakai kata pasti | Klaim lama di Misi 2 menanyakan hal yang sama dengan angka lain, jadi diganti. Pertanyaan 6 sekarang menanyakan bagian mana dari sebuah klaim yang bisa diperiksa dengan catatan pelajar. Pengetahuan dari NOL-05 jadi pijakan dan tidak diuji ulang |
| Yang berubah dan yang tetap | Guru bertanya apa yang akan berubah dan apa yang tetap sebelum mencoba, lalu bagian mana yang membuktikannya | Prediksi Misi 2 menanyakan total RAM lebih dulu, pengamatan mencatat total di awal dan di akhir, dan interpretasi meminta pelajar menunjuk baris catatannya |
| Nama tingkat penilaian | Mandiri, dibantu, belum terbukti. Hasil tepat dengan alasan keliru mendapat satu pertanyaan lanjutan | [Cara menilai](#cara-menilai) memakai tiga tingkat dan aturan itu |
| Byte | Cabang pilihan K17 | Kalimat tentang tulisan B atau bytes hanya meminta pelajar menyalinnya apa adanya |
| Mengulang sesudah meleset | Sejak `b4c40d9` contoh pilot meminta angka diganti setiap kali pelajar salah, supaya jawaban yang benar bisa berpindah. Mengulang soal yang sama dengan dua pilihan hanya menyisakan satu jawaban | Pertanyaan 4 Misi 2 menawarkan tiga kalimat. [Cara menilai](#cara-menilai) sekarang meminta pelajar yang mengulang memakai bacaan baru: membaca ulang di perangkat nyata, atau pindah ke perangkat lain di data pengganti. Draf sebelumnya menulis data pengganti tidak perlu varian kedua. Itu dicabut untuk Misi 2, dan tiga perangkat P, Q dan R yang arahnya berbeda sudah cukup sebagai variannya. Misi 1 tidak diubah, karena pilihannya hanya ada di prediksi, yang tidak dinilai |

### Tiket lain yang sudah dikerjakan

Dibaca pada 26 Desember 2026 dari cabang lokal `kurikulum/K02` di `8080c06`, `kurikulum/K12` di `81fca68`, `kurikulum/K25` di `625261f` dan `kurikulum/K27` di `bcf3050`. Cabang itu memuat kode aplikasi, jadi hanya dibaca dan tidak digabung ke sini. Semuanya belum terbit.

| Yang ada di sana | Akibat di dokumen ini |
|---|---|
| K02 mengubah tantangan ketiga di episode RAM. Kalimat "foto dipadatkan jadi satu kotak, dan memakai dua kotak RAM saat dibuka" tetap ada | Penjelasan Misi 1 dan Misi 2 yang bersandar pada kalimat itu tetap berlaku |
| Pembuka episode RAM masih "tutup game supaya kamera muat". K01 dan K02 menyerahkan penyelarasannya ke K03 | Kalimat pertama lembar Misi 2 memakai adegan itu. Kalau K03 menggantinya, kalimat itu ikut diganti |
| K02 membuang kata tab dari pilot | Lihat baris Tab di atas |
| K02 dan K27 menyediakan kerangka `Experiment` dengan keadaan dugaan dan hasil coba yang tidak dinilai | Bahan untuk K24 kalau lembar misi dipasang di aplikasi: prediksi dan pengamatan misi tidak perlu komponen baru |
| K12 dan K25 mengatur tes ulang harian | Tidak ada akibat. Misi tidak ikut jadwal itu |

### Dugaan keliru yang disasar

Semua baris adalah hipotesis yang belum diamati pada pelajar, termasuk yang berasal dari K01.

| Kode | Dugaan | Di K01 | Yang membantahnya di misi |
|---|---|---|---|
| D1 | Dua gambar yang sama lebar dan sama tinggi pasti sama besar di penyimpanan | Tidak ada. Baru dari K14 | Misi 1: Gambar B sekitar 53 kali Gambar A |
| D2 | Ukuran tersimpan sama dengan RAM yang dipakai saat dibuka | Ada, sebagai alasan keliru di Ulang 2 NOL-05 dan di batas model NOL-05 | Tidak diuji ulang sebagai soal. Pertanyaan 5 Misi 2 hanya memperlihatkan bentuk nyatanya: satuannya berbeda jauh |
| D3 | Angka di kardus atau iklan HP (misalnya 8 GB) adalah yang sedang terpakai | Tidak ada. Baru dari K14 | Pemanasan dan pertanyaan 1 Misi 2: total tidak berubah, terpakai berubah |
| D4 | Kata Memori di menu selalu berarti RAM | Kerabatnya ada: dugaan NOL-06 bahwa menutup aplikasi selalu memberi ruang menyimpan foto, dan alasan keliru Ulang 2 NOL-06 bahwa semua kotak digabung dalam satu ruang. Bentuk ini baru dari K14 | Pemanasan: cek totalnya dan apakah angkanya bergerak |
| D5 | Kalau angkanya naik sesudah aku membuka sesuatu, itulah sebabnya | Tidak ada sebagai dugaan. Kemampuan lawannya ada di NOL-06, menganalisis. Baru dari K14 | Misi 2: tiga bacaan sebelum sudah bergeser sendiri |
| D6 | RAM yang banyak terpakai berarti ada yang rusak dan harus dibersihkan | Tidak ada. Baru dari K14 | Catatan penilai Misi 2. Misi tidak pernah menyuruh menutup atau membersihkan |

### Istilah

Kamus `apps/learn/src/lib/istilah.ts` tidak diubah.

| Kata | Keadaan di kamus dan di K01 | Di lembar misi |
|---|---|---|
| RAM, bit, CPU, instruksi | Dikenalkan di NOL-01 sampai NOL-05 | Dipakai langsung |
| penyimpanan, aplikasi, kotak, kapasitas, sistem | Kata biasa di naskah NOL dan di K01 | Dipakai langsung |
| terpakai, tersedia | K01 menulis pemakaian dan sisa. Tersedia adalah tulisan yang tampil di layar perangkat | Dikenalkan lewat tabel kotak |
| tab | Dipakai K01 di kasus NOL-05. Belum ada di kamus | Dua halaman yang bisa dipilih bergantian ditunjukkan dulu, lalu disebut tab |
| piksel | Cabang pilihan K19. Bendanya satu petak warna | Ditulis petak warna |
| B atau bytes | Byte ada di cabang pilihan K17 | Disebut sekali sebagai tulisan yang mungkin tampil dan disalin apa adanya. Tidak ada langkah yang butuh tahu artinya |
| KB, MB, GB | Tidak dipetakan K01 dan tidak ada di kamus | Dikenalkan sebagai tulisan di layar, dengan tangga satuan. Tidak masuk kamus, diputuskan pemilik proyek pada 26 Desember 2026 |
| file | Kamus mengenalkannya di WEB-01. Kasus K01 menulis data tersimpan dan gambar yang tersimpan | Dihindari. Ditulis gambar contoh dan ukuran tersimpan |
| browser | Kamus mengenalkannya di WEB-01. K01 tidak menyebutnya | Ditulis aplikasi pembuka web, kata sehari-harinya di kamus |
| proses | Cabang pilihan K22 | Tidak dipakai |

Nama menu seperti Task Manager atau Activity Monitor hanya muncul di tabel contoh untuk fasilitator, sebagai tulisan yang tampil di layar.

### Yang tidak dijawab K01

Pertanyaan ini tetap terbuka. Kolom kedua menyebut siapa yang bisa menjawabnya.

| Pertanyaan | Untuk |
|---|---|
| Inti Misi 1, yaitu ukuran tersimpan bergantung pada isi gambar, tidak punya sel di matriks. Yang terdekat adalah batas model NOL-05 serta node `simpan-foto` dan `ukuran` di cabang pilihan. Apakah misi ini pendalaman NOL-05 atau pembuka cabang K19? | Pemilik K01 |
| D1, D3, D5 dan D6 tidak ada di K01. Apakah masuk kolom dugaan di peta, atau tetap hanya di sini? | Pemilik K01 |
| Kata tab dipakai K01 tetapi belum ada di kamus. Siapa yang menambahkannya, dan bagian mana yang memperkenalkannya? | Pemilik K01 dan K03, disatukan K24 |
| K01 tidak menyebut browser. Apakah aplikasi pembuka web cukup untuk jalur NOL? | Pemilik K01 |
| K01 tidak menempatkan misi ini di urutan belajar atau di peta. Usulan di sini: pilihan sesudah NOL-06, tidak mengunci materi lain | K24 |
| Pemetaan ke lembar observasi K15 belum dibuat karena hasil K15 belum ada di cabang ini | Pemilik K15 |

## Bahan

Tiga berkas kecil di samping panduan ini. Tidak ada yang mengambil sesuatu dari jaringan.

| Berkas | Isi | Ukuran |
|---|---|---|
| [praktik-gambar-a.png](praktik-gambar-a.png) | Langit sore, matahari, dua bukit. Bidang warna besar dan rata | 1.107 byte |
| [praktik-gambar-b.png](praktik-gambar-b.png) | Bintik acak dari 64 warna | 58.598 byte |
| [praktik-contoh.html](praktik-contoh.html) | Halaman yang menampilkan kedua gambar. Tanpa skrip, tanpa huruf atau gaya dari luar | 1.509 byte |

Kedua gambar 320 × 240 dan sama-sama PNG 8-bit dengan palet. Yang berbeda hanya isinya.

![Gambar A: langit sore, matahari, dan dua bukit gelap](praktik-gambar-a.png) ![Gambar B: bintik warna acak memenuhi gambar](praktik-gambar-b.png)

Di laptop, bahan ini bisa dipakai sekarang dari folder ini. Di HP belum, karena pelajar tidak punya jalan membuka berkas dari repo. Jalur HP baru berjalan setelah bahan dipasang di aplikasi (usulan untuk K24 ada di tiket). Sampai saat itu pelajar HP memakai data pengganti.

## Aturan aman

Bagian ini dibacakan atau ditampilkan sebelum misi mana pun.

> Di misi ini kamu hanya membaca angka.
>
> - Tidak ada yang perlu dipasang, dikirim, atau difoto. Tangkapan layar tidak diminta.
> - Kalau perangkatmu meminta izin, tolak. Lalu pakai data pengganti. Misinya tetap bisa selesai.
> - Jangan tekan tombol yang menutup atau membersihkan sesuatu, misalnya Bersihkan, Clean, End task, atau Force quit. Yang boleh kamu tutup hanya halaman contoh yang kamu buka sendiri.
> - Tulis angka saja. Nama aplikasi, nama foto, dan isi perangkatmu tidak perlu ditulis.
> - Kalau layarnya tidak ketemu dalam lima menit, berhenti mencari dan pakai data pengganti. Itu bukan gagal.

## Dari kotak ke angka

Lembar ini untuk pelajar, dibaca sebelum Misi 1.

> Di HP Dini kamu melihat dua baris kotak. Di perangkatmu tidak ada kotak. Yang ada angka.
>
> | Di HP Dini | Di perangkatmu |
> |---|---|
> | Baris RAM berisi 8 kotak | Total RAM, misalnya 8 GB. Ini **kapasitas**: berapa yang muat. Angkanya tetap |
> | Kotak yang sedang terisi huruf | **Terpakai**. Angkanya berubah terus |
> | Sisa kotak | **Tersedia** |
> | Baris Simpan | Penyimpanan. Juga punya total dan terpakai |
> | Satu kotak | Tidak ada padanannya. Ukuran ditulis dengan angka dan huruf: KB, MB, GB |
>
> KB, MB, dan GB itu tangga satuan. Tiap naik satu anak tangga, besarnya kira-kira seribu kali. Jadi 1 MB kira-kira 1.000 KB, dan 1 GB kira-kira 1.000 MB. Kalau yang tertulis hanya B atau bytes, itu anak tangga di bawah KB. Salin saja apa adanya.
>
> Hati-hati dengan kata Memori. Di sebagian perangkat kata itu berarti RAM, di sebagian lain berarti penyimpanan. Dua petunjuk untuk membedakannya:
>
> - Total RAM biasanya kecil, misalnya 4, 8, atau 16 GB. Total penyimpanan biasanya jauh lebih besar, misalnya 64, 128, atau 256 GB. Ini petunjuk, bukan kepastian.
> - RAM terpakai berubah dari menit ke menit walau kamu diam. Penyimpanan terpakai baru berubah kalau ada yang disimpan atau dihapus.
>
> **Pemanasan.** Cari empat angka di perangkatmu: total penyimpanan, penyimpanan terpakai, total RAM, RAM terpakai. Yang tidak ketemu, tulis "tidak ketemu".
>
> | | Total (kapasitas) | Terpakai |
> |---|---|---|
> | Penyimpanan | | |
> | RAM | | |
>
> Dari empat angka itu, mana yang menurutmu akan berbeda kalau kamu cek lagi lima menit dari sekarang?

Jawaban yang diharapkan untuk pertanyaan terakhir: RAM terpakai. Kedua total tidak berubah. Penyimpanan terpakai bisa bergeser sedikit kalau ada aplikasi yang sedang menulis, dan jawaban itu diterima kalau alasannya disebut.

## Misi 1 · Dua gambar yang sama lebar dan sama tinggi

### Lembar misi

> Gambar di layar tersusun dari petak-petak kecil. Tiap petak punya satu warna.
>
> Gambar A dan Gambar B sama lebar dan sama tinggi: 320 petak warna ke samping, 240 ke bawah. Jumlah petaknya sama. Isinya berbeda.
>
> **Prediksi.** Tulis sebelum melihat angka apa pun.
>
> 1. Di penyimpanan, mana yang memakai ruang lebih banyak: A, B, atau sama saja?
> 2. Kenapa menurutmu begitu?
>
> **Pengamatan.** Cari ukuran tersimpan tiap gambar. Salin angkanya persis seperti tertulis, termasuk hurufnya.
>
> | Gambar | Ukuran yang tertulis | Kubaca di mana |
> |---|---|---|
> | A | | |
> | B | | |
>
> **Interpretasi.**
>
> 1. Prediksimu cocok atau meleset? Kalau meleset, di bagian mana?
> 2. Jumlah petak kedua gambar sama. Apa yang berbeda dari isinya, sampai ukurannya jadi begitu?
> 3. Apa yang belum bisa kamu simpulkan dari dua gambar ini saja?
> 4. Tebakan untuk misi berikutnya: saat keduanya tampil di layar, mana yang memakai RAM lebih banyak?

Penjelasan ini diberikan setelah pelajar menulis interpretasinya, bukan sebelumnya.

> Gambar disimpan sebagai pola bit. Sebelum ditulis ke penyimpanan, polanya dipadatkan. Menulis "200 petak berikutnya warnanya sama" jauh lebih pendek daripada menulis 200 petak satu per satu.
>
> Gambar A penuh bidang yang warnanya rata, jadi banyak yang bisa dipadatkan. Di Gambar B hampir tidak ada dua petak bersebelahan yang sama, jadi hampir tidak ada yang bisa dipadatkan.
>
> Kamu sudah melihat ini di HP Dini: foto Moci dipadatkan jadi satu kotak di penyimpanan, lalu memakai dua kotak RAM saat dibuka.

### Yang dicari

Layar rincian sebuah gambar. Biasanya memuat nama, ukuran (angka dengan B, KB, atau MB), dan kadang lebar × tinggi. Namanya di tiap perangkat lain-lain: Info, Detail, Properti, atau tanda (i).

Gambar harus tersimpan di perangkat supaya alat di perangkat itu bisa menunjukkan ukurannya. Di laptop, kedua gambar sudah ada di folder bahan. Di HP, menyimpan dua gambar contoh itu pilihan. Kalau HP meminta izin saat menyimpan, pelajar menolak dan memakai data pengganti.

| Perangkat | Tempat yang mungkin | Status |
|---|---|---|
| Laptop Linux, terminal | `ls -l` atau `stat` pada kedua berkas. Untuk fasilitator, bukan jalur pelajar | Dicoba, hasil di bawah |
| Laptop Linux, aplikasi pengelola berkas | Klik kanan gambar, lalu Properti | Contoh, belum dicoba |
| Laptop Windows | Klik kanan gambar, lalu Properties. Ada dua angka: Size dan Size on disk | Contoh, belum dicoba |
| Laptop macOS | Pilih gambar di Finder, lalu Get Info | Contoh, belum dicoba |
| HP Android | Buka gambar di aplikasi galeri atau pengelola berkas, lalu cari Detail atau Info | Contoh, belum dicoba |
| iPhone atau iPad | Simpan ke aplikasi Files, tekan lama gambarnya, lalu Get Info | Contoh, belum dicoba |

Hasil yang dicoba di satu laptop Linux pada 26 Desember 2026, hanya dengan perintah baca:

| Gambar | `ls -l` dan `stat` | `du` (ruang yang ditempati) | `file` |
|---|---|---|---|
| A | 1.107 byte | 4,0 K | PNG 320 × 240 |
| B | 58.598 byte | 60 K | PNG 320 × 240 |

Dua hal dari hasil itu perlu diketahui fasilitator. Alat yang berbeda membulatkan dengan cara berbeda, jadi A bisa tertulis 1.107 byte, 1,1 kB, atau 4 KB, dan B bisa tertulis 57 KB, 58,6 kB, atau 60 KB. Sebagian alat juga memberi dua angka, yaitu ukuran isi dan ruang yang ditempati. Semua itu diterima selama pelajar menyalin angka dan hurufnya, lalu memakai jenis angka yang sama untuk A dan B.

Gambar yang dikirim lewat aplikasi chat bisa dipadatkan ulang oleh aplikasinya. Ukurannya lalu berbeda dari tabel. Itu bukan kesalahan pelajar. Minta mereka menulis lewat mana gambar itu sampai ke perangkat.

### Data pengganti Misi 1

Untuk pelajar yang alatnya tidak ada, yang menolak izin, atau yang memakai HP sebelum bahan dipasang di aplikasi. Angka ini hasil ukur saat gambar dibuat, bukan rekaan.

> | Gambar | Ukuran tersimpan |
> |---|---|
> | A | 1,1 KB |
> | B | 58,6 KB |
>
> Tulis di kolom "Kubaca di mana": data pengganti.

### Catatan penilai Misi 1

Jawaban yang diharapkan untuk interpretasi 2 menyebut pengulangan: di A banyak petak bertetangga yang warnanya sama, di B tidak. Pelajar tidak perlu memakai kata dipadatkan.

Untuk interpretasi 3, contoh yang diterima: baru dua gambar, belum tahu apakah foto sungguhan berlaku sama, belum tahu apakah cara menyimpan lain memberi hasil lain.

Untuk interpretasi 4, tidak ada jawaban yang dinilai. Tebakannya dipakai lagi di Misi 2.

## Misi 2 · RAM sebelum dan sesudah halaman contoh dibuka

### Lembar misi

> Di HP Dini kamu memberi kamera ruang dengan menutup game. Sekarang kamu membaca angka RAM di perangkatmu sendiri, tanpa menutup apa pun.
>
> **Prediksi.** Tulis sebelum membuka apa pun.
>
> 1. Sesudah halaman contoh dibuka, total RAM akan berubah atau tetap?
> 2. RAM terpakai akan naik, turun, atau tetap?
> 3. Kira-kira seberapa besar perubahannya? Tulis dengan satuannya.
> 4. Kenapa menurutmu begitu?
>
> **Pengamatan.** Pilih satu angka untuk diikuti, terpakai atau tersedia. Pakai angka yang sama sampai selesai.
>
> 1. Catat total RAM.
> 2. Baca angkamu tiga kali, jeda kira-kira sepuluh detik. Jangan sentuh apa pun di antaranya.
> 3. Buka halaman contoh di aplikasi pembuka web. Kalau di sana sudah ada halaman lain yang terbuka, sekarang ada dua halaman yang bisa kamu pilih bergantian. Tiap halaman yang terbuka seperti itu disebut tab. Jangan tutup tab lain.
> 4. Baca tiga kali lagi dengan jeda yang sama.
> 5. Kalau mau: tutup tab halaman contoh, hanya itu, lalu baca tiga kali lagi.
> 6. Catat total RAM sekali lagi.
>
> Total RAM di awal: ...... Total RAM di akhir: ...... Angka yang kuikuti: terpakai / tersedia.
>
> | Saat | Baca 1 | Baca 2 | Baca 3 |
> |---|---|---|---|
> | Sebelum | | | |
> | Sesudah dibuka | | | |
> | Sesudah ditutup lagi (pilihan) | | | |
>
> **Interpretasi.**
>
> 1. Total RAM di awal dan di akhir sama atau berbeda? Cocok dengan prediksimu?
> 2. Lihat tiga angka di baris Sebelum. Berapa jarak dari yang terkecil ke yang terbesar? Itu goyangan angkamu saat kamu tidak melakukan apa-apa.
> 3. Urutkan tiga angka di baris Sebelum dan ambil yang di tengah. Lakukan hal yang sama untuk baris Sesudah dibuka. Berapa selisih kedua angka tengah itu? Lebih besar atau lebih kecil dari goyangan tadi?
> 4. Kalimat mana yang bisa kamu dukung dengan catatanmu? Boleh menulis kalimat sendiri. Tunjuk baris catatan yang mendukungnya.
>    - Angkanya berubah lebih besar dari goyangan. Ini cocok dengan dugaan bahwa tab halaman contoh memakai RAM, tetapi belum membuktikannya.
>    - Perubahannya tidak lebih besar dari goyangan. Dari catatan ini aku belum bisa bilang apa-apa.
>    - Angkanya bergerak ke arah yang tidak kuduga. Ada hal lain yang terjadi pada saat yang sama.
> 5. Di Misi 1, Gambar B besarnya 58,6 KB. Selisih yang kamu catat tadi berapa, dan satuannya apa? Mirip atau jauh?
> 6. Sebuah AI bilang: "RAM terpakai naik sesudah tab itu dibuka. Selisihnya pasti RAM yang dipakai kedua gambar." Bagian mana dari klaim itu yang bisa kamu periksa dengan catatanmu, dan bagian mana yang tidak?
> 7. Apa yang bisa kamu lakukan supaya lebih yakin?

Penjelasan ini diberikan setelah pelajar menulis interpretasinya.

> Angka RAM tidak pernah diam. Banyak aplikasi dan sistem perangkatmu bekerja di belakang layar, mengambil dan melepas ruang setiap saat.
>
> Saat kamu membuka halaman contoh, yang butuh ruang bukan hanya gambarnya. Tab itu sendiri butuh ruang kerja. Pada saat yang sama, sistem bisa melepas ruang dari tempat lain. Karena itu satu selisih angka belum menunjuk satu sebab.
>
> Di HP Dini tiap aplikasi memakai jumlah kotak yang tetap. Di perangkat nyata jumlahnya berubah-ubah, dan sistem yang mengaturnya.
>
> Ukuran tersimpan juga tidak memberi tahu berapa RAM yang dipakai, seperti foto Moci di HP Dini. Di penyimpanan, Gambar A jauh lebih kecil dari Gambar B karena dipadatkan. Saat tampil di layar, keduanya dibentangkan lagi jadi 320 × 240 petak, sama banyak.

### Yang dicari

Satu layar yang menampilkan RAM dengan dua angka: total, dan terpakai atau tersedia. Tandanya sama dengan di [pemanasan](#dari-kotak-ke-angka): totalnya kecil dibanding penyimpanan, dan angka terpakainya bergerak sendiri.

Sebagian alat menampilkan tiga angka: terpakai, kosong, dan tersedia. Kosong sering jauh lebih kecil dari tersedia, karena sistem memakai ruang yang menganggur untuk mempercepat kerja dan melepasnya saat dibutuhkan. Pelajar cukup memilih satu label dan tidak berganti di tengah jalan.

Di HP, berpindah dari layar angka ke aplikasi pembuka web lalu kembali lagi ikut menggeser angkanya. Itu tidak bisa dihindari. Minta pelajar mencatatnya sebagai hal lain yang terjadi pada saat yang sama.

| Perangkat | Tempat yang mungkin | Status |
|---|---|---|
| Laptop Linux, terminal | `free -m`. Untuk fasilitator, bukan jalur pelajar | Dicoba tanpa membuka halaman contoh, hasil di bawah |
| Laptop Linux, aplikasi pemantau | Pemantau Sistem, bagian Sumber Daya | Contoh, belum dicoba |
| Laptop Windows | Task Manager, bagian Performance, lalu Memory. Ada In use dan Available | Contoh, belum dicoba |
| Laptop macOS | Activity Monitor, bagian Memory. Ada Physical Memory dan Memory Used | Contoh, belum dicoba |
| Chromebook | Aplikasi Diagnostics | Contoh, belum dicoba |
| Aplikasi pembuka web di laptop | Sebagian punya daftar pemakaian memori per halaman. Jangan tekan tombol yang mengakhiri sesuatu | Contoh, belum dicoba |
| HP Android | Berbeda tiap merek. Coba kolom cari di Pengaturan dengan kata RAM atau Memori. Kalau hanya ada di menu tersembunyi yang harus diaktifkan dulu, lewati | Contoh, belum dicoba |
| iPhone atau iPad | Setahu penyusun tidak ada layar bawaan yang menampilkan RAM terpakai. Pakai data pengganti | Contoh, belum dicoba |

Layar RAM di HP sering punya tombol pembersih yang besar. Aturan aman melarang menekannya. Fasilitator mengulang larangan itu tepat sebelum pelajar membuka layarnya.

Hasil yang dicoba di satu laptop Linux pada 26 Desember 2026: `free -m` dibaca lima kali dengan jeda lima detik, tanpa membuka apa pun. Laptop itu sedang sibuk dengan pekerjaan lain. Total sekitar 15,7 ribu MiB dan tidak berubah di kelima bacaan.

| Baca | Terpakai (MiB) | Kosong (MiB) | Tersedia (MiB) |
|---|---|---|---|
| 1 | 11.294 | 1.380 | 4.405 |
| 2 | 11.167 | 1.406 | 4.532 |
| 3 | 11.649 | 910 | 4.050 |
| 4 | 11.224 | 1.325 | 4.474 |
| 5 | 10.874 | 1.667 | 4.825 |

Dalam dua puluh detik angka terpakai bergeser 775 MiB sendiri. Itu hampir empat belas ribu kali ukuran Gambar B. Di laptop yang sedang sibuk, membuka satu halaman kecil tidak akan terbaca dari angka ini. Bacaan sebelum dan sesudah halaman contoh dibuka belum dilakukan di perangkat mana pun.

### Data pengganti Misi 2

Untuk pelajar yang tidak menemukan layar RAM, termasuk pengguna iPhone. **Angka di bawah rekaan untuk latihan. Bukan hasil ukur perangkat mana pun.** Pelajar memilih satu perangkat, atau fasilitator memilihkan, lalu mengerjakan interpretasi yang sama. Semua angka adalah RAM terpakai dalam GB.

> | Perangkat | Total | Sebelum | Sesudah dibuka |
> |---|---|---|---|
> | P, laptop | 8 | 5,21 · 5,24 · 5,19 | 5,30 · 5,33 · 5,29 |
> | Q, HP | 6 | 4,4 · 4,5 · 4,4 | 4,5 · 4,4 · 4,4 |
> | R, laptop | 16 | 11,82 · 11,86 · 11,80 | 11,52 · 11,49 · 11,55 |
>
> Total tiap perangkat sama di awal dan di akhir. Tulis di lembarmu: data pengganti, perangkat P, Q, atau R.

Ketiganya sengaja berbeda arah. Di P angkanya naik 0,09 GB dengan goyangan 0,05. Di Q angka tengahnya tetap 4,4 dan alatnya hanya menampilkan satu angka di belakang koma. Di R angkanya turun 0,30 GB dengan goyangan 0,06.

### Catatan penilai Misi 2

Naik, turun, dan tetap sama-sama bisa jadi jawaban yang baik. Yang dinilai adalah apakah kesimpulannya mengikuti catatan.

Pelajar yang melihat RAM-nya hampir penuh sering menyimpulkan ada yang rusak (D6). Tanggapannya bukan menyuruh membersihkan. Tanya: angka mana di lembarmu yang menunjukkan ada yang tidak berjalan? RAM yang terisi belum tentu masalah, dan lambat belum tentu karena RAM.

Untuk pertanyaan 6, bagian yang bisa diperiksa adalah naik atau tidaknya angka di catatan pelajar sendiri, dibanding goyangannya. Pelajar yang angkanya turun atau tetap boleh membantah kalimat pertama klaim itu dari catatannya. Bagian yang tidak bisa diperiksa adalah bahwa selisihnya milik kedua gambar. Alatnya hanya memberi satu angka untuk seluruh perangkat, tabnya sendiri butuh ruang, dan hal lain terjadi pada saat yang sama. Jawaban yang memakai NOL-05 juga diterima: ukuran tersimpan tidak memberi tahu berapa RAM gambar itu saat dibuka, jadi 58,6 KB tidak bisa dipakai untuk membenarkan atau membantah besarnya.

Pertanyaan 6 sengaja tidak mengulang kasus Ulang 2 NOL-05 di K01. Kasus itu menanyakan apakah ruang cukup, dengan alasan keliru bahwa ukuran tersimpan sama dengan kebutuhan RAM. Di sini pelajar sudah membawa pengetahuan itu, dan yang ditanyakan adalah apa yang bisa dibuktikan oleh bacaannya.

Untuk pertanyaan 7, contoh yang diterima: mengulang beberapa kali, mencoba di waktu lain, membaca lebih dari tiga kali, mencoba dengan halaman lain.

## Cara menilai

Arah angkanya tidak dinilai. Yang dinilai alasan dan bukti.

| Bagian | Cukup kalau | Belum cukup kalau |
|---|---|---|
| Prediksi | Ditulis sebelum mengamati dan punya alasan | Diisi setelah melihat angka, atau tanpa alasan |
| Pengamatan | Ada angka, satuan, label (total, terpakai, atau tersedia), dan dari mana dibaca | Angka tanpa satuan, total tertukar dengan terpakai, atau labelnya berganti di tengah |
| Interpretasi | Kesimpulan mengikuti catatan, goyangan diperhitungkan, dan ada satu hal yang diakui belum diketahui | Satu selisih langsung dijadikan satu sebab, atau kesimpulan tidak bisa ditunjuk di catatan |

Hasil satu misi dicatat dengan tiga tingkat dari K01. Nama tingkat ketiga, belum terbukti, diputuskan pemilik proyek pada 26 Desember 2026 dan dipakai juga di K15.

| Tingkat | Di misi ini |
|---|---|
| Mandiri | Ketiga bagian cukup tanpa petunjuk dan tanpa koreksi |
| Dibantu | Ketiga bagian cukup setelah petunjuk, koreksi, atau satu pertanyaan lanjutan |
| Belum terbukti | Kesimpulan bertentangan dengan catatan, atau buktinya belum ada |

Jawaban yang hasilnya tepat tetapi alasannya keliru mendapat satu pertanyaan lanjutan, sesuai K01. Catat setiap kali bantuan dipakai.

Prediksi yang meleset tidak dihitung salah dan tidak menurunkan tingkat. Yang dihitung interpretasinya. Pelajar yang memakai data pengganti dinilai dengan cara yang sama.

Pelajar yang mengulang Misi 2 memakai bacaan baru, bukan lembar yang tadi. Di perangkat nyata ia membaca ulang dari langkah 1 pengamatan. Dengan data pengganti ia pindah ke perangkat lain di antara P, Q dan R. Kalimat yang cocok di pertanyaan 4 lalu bisa berbeda, jadi tidak bisa didapat dengan mencoret pilihan yang tadi keliru. Ini mengikuti aturan contoh pilot di K01.

Contoh jawaban berikut ditulis penyusun dari data pengganti, bukan diambil dari pelajar.

| Jawaban | Penilaian |
|---|---|
| "Sebelum 5,19 sampai 5,24 GB, sesudah 5,29 sampai 5,33 GB. Naik kira-kira 0,09 GB, lebih besar dari goyangan 0,05. Cocok dengan halaman contoh memakai RAM, tapi aku baru coba sekali." | Mandiri kalau tanpa bantuan. Hasil naik |
| "Turun 0,30 GB, jauh di atas goyangan 0,06. Kukira membuka halaman menambah yang terpakai, jadi mungkin ada hal lain yang melepas ruang pada saat yang sama. Catatanku tidak menunjukkan apa." | Mandiri kalau tanpa bantuan. Hasil turun |
| "Angka tengahnya sama, 4,4. Alatnya cuma satu angka di belakang koma, jadi perubahan kecil tidak kelihatan. Aku belum bisa bilang apa-apa." | Mandiri kalau tanpa bantuan. Hasil tetap |
| "Naik 0,09 GB karena Gambar B besarnya 58,6 KB." | Angkanya tepat, alasannya keliru (D2, sama dengan alasan keliru Ulang 2 NOL-05). Satu pertanyaan lanjutan: 0,09 GB itu berapa KB? Jawabnya sekitar 90.000 KB, lebih dari seribu kali ukuran gambarnya. Kalau alasannya lalu diperbaiki, dibantu |
| "Naik, berarti halaman contoh penyebabnya." | Belum terbukti (D5). Tanya: berapa goyangan angkamu sebelum halaman dibuka? |
| "B lebih besar karena petaknya lebih banyak." | Hasilnya tepat, alasannya keliru (D1). Satu pertanyaan lanjutan: berapa lebar dan tinggi kedua gambar? |
| "RAM-ku terpakai 80 persen, berarti HP-ku harus dibersihkan." | Belum terbukti (D6). Lihat catatan penilai Misi 2 |

## Jalur yang dicoba dan yang masih contoh

| Jalur | Status |
|---|---|
| Laptop Linux, perintah baca di terminal: ukuran kedua gambar | Dicoba 26 Desember 2026 |
| Laptop Linux, perintah baca di terminal: angka RAM lima kali tanpa membuka apa pun | Dicoba 26 Desember 2026 |
| Angka RAM sebelum dan sesudah halaman contoh dibuka | Belum dicoba di perangkat mana pun |
| Halaman contoh dibuka di aplikasi pembuka web | Dicoba 26 Desember 2026 di Chromium laptop tanpa jendela, lebar 360 dan 1366. Kedua gambar tampil 320 × 240, tidak ada gulir ke samping dan tidak ada permintaan ke jaringan. Angka RAM tidak dibaca. Belum dicoba di HP |
| Laptop Linux lewat menu grafis, Windows, macOS, Chromebook | Contoh, belum dicoba |
| HP Android, iPhone, iPad | Contoh, belum dicoba. Tidak ada HP fisik saat draf ditulis |
| Pelajar | Belum ada. Lembar misi belum dibaca pemula mana pun |

Jalur terminal bukan jalur pelajar. Pelajar dari nol memakai menu grafis, dan semua jalur menu grafis masih contoh.

## Latar untuk penyusun

Bagian ini bukan untuk pelajar. Tiap klaim diberi tanda asalnya.

- Kedua gambar dibuat dengan skrip Python bawaan (hanya `zlib` dan `struct`), 320 × 240, PNG 8-bit berpalet. A memakai 27 warna dalam bidang besar. B memilih satu dari 64 warna secara acak untuk tiap titik dengan benih tetap. Diukur: 1.107 dan 58.598 byte.
- PNG memadatkan tanpa membuang isi. Cara yang membuang sebagian isi, seperti JPEG, memberi angka lain untuk gambar yang sama. Pengetahuan umum, tidak diukur di sini.
- Saat ditampilkan, gambar dibentangkan kembali petak demi petak, jadi dua gambar yang sama lebar dan tingginya memakai ruang yang kira-kira sama, berapa pun ukuran tersimpannya. Pengetahuan umum, tidak diukur di sini. Untuk 320 × 240 ruangnya terlalu kecil untuk terbaca di angka RAM perangkat.
- Membuka halaman baru memakai RAM jauh lebih banyak untuk halamannya sendiri daripada untuk dua gambar ini. Hipotesis, belum diukur.
- Goyangan 775 MiB dalam dua puluh detik diukur di satu laptop yang sedang sibuk. Laptop atau HP yang diam mungkin jauh lebih tenang. Belum diukur.
- Penjelasan "200 petak berikutnya warnanya sama" menyederhanakan cara PNG memadatkan. Cukup untuk misi ini. K19 bisa membongkarnya.
