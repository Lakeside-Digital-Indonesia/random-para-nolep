# Uji pemahaman pemula dan retensi

Protokol untuk [K15](../tickets/curriculum/K15.md). Dipakai untuk mengamati apakah pelajar dari nol bisa menerapkan isi enam episode NOL pada situasi yang belum pernah ia mainkan, dan apakah itu masih bisa sekitar seminggu kemudian.

**Status: belum pernah dijalankan.** Dokumen ini berisi rencana dan lembar kosong. Tidak ada hasil pengamatan di sini, dan tidak ada angka yang boleh dibaca sebagai bukti bahwa materinya bekerja. Kasus, kunci dan rubrik sudah dicocokkan dengan peta kompetensi K01. Catatannya ada di [Pencocokan dengan K01](#pencocokan-dengan-k01).

Dasar pembacaan: naskah enam episode di [`apps/learn/src/comic/dasar/`](../../apps/learn/src/comic/dasar/), [kamus istilah](../../apps/learn/src/lib/istilah.ts) dan [rencana belajar](../learn-plan.md) pada revisi `27eeab6`, serta [peta belajar NOL](../kurikulum-nol.md) hasil K01 pada commit `b4c40d9`. Pilot RAM (K02), jadwal harian (K12) dan pengingat (K25) dibaca dari cabangnya masing-masing, lihat [Pencocokan dengan K02, K12 dan K25](#pencocokan-dengan-k02-k12-dan-k25).

## Tiga hal yang selalu dipisah

| Label | Isinya | Tempatnya |
|---|---|---|
| **Jadwal** | Apa yang direncanakan, untuk siapa, kapan | Dokumen ini |
| **Hasil** | Apa yang benar-benar diamati pada orang | Di luar repo publik. Di sini hanya lembar kosong |
| **Belum diuji** | Apa yang tidak dicakup atau belum dicoba | [Bagian terakhir](#belum-diuji) dan tiap laporan |

Contoh penilaian di dokumen ini adalah **buatan penulis** untuk melatih penilai. Contoh itu bukan data.

## Yang dijawab dan yang tidak

Protokol ini mencari jawaban atas empat pertanyaan:

1. Di bagian mana pelajar tersangkut saat memainkan materi, dan kata apa yang ia pakai?
2. Sesudah bermain, bisakah ia menyelesaikan kasus baru dan menyebut buktinya tanpa dibantu?
3. Bisakah ia membedakan RAM dan penyimpanan saat dua gejala kelihatan sama?
4. Sekitar seminggu kemudian, tanpa AI, apakah ia masih bisa pada kasus lain?

Yang tidak dijawab: apakah materinya efektif secara umum, apakah cara ini lebih baik daripada cara belajar lain, dan berapa lama orang perlu belajar. Dua atau tiga orang hanya cukup untuk menemukan hal yang membingungkan.

## Susunan sesi

| Kode | Kapan | Siapa | Tujuan | Masuk hitungan pemula? |
|---|---|---|---|---|
| **T0** Uji coba protokol | Sebelum pilot siap, memakai materi yang sekarang | Bryan | Memeriksa kartu, kunci, naskah dan lama waktu | Tidak |
| **T1** Peninjauan ahli | Sebelum peserta pertama, dan tiap kali kasus berubah | Satu orang yang paham cara kerja komputer | Memeriksa kebenaran kunci dan penyederhanaan | Tidak |
| **T2** Sesi pemula | Sesudah pilot siap. Pelaksanaannya menunggu [K03](../tickets/curriculum/K03.md) | 2–3 pemula, satu per satu | Mengamati main, lalu kasus uji | Ya |
| **T3** Ukur ulang | Sekitar 7 hari sesudah T2, boleh 5–9 hari | Peserta T2 yang bersedia | Kasus lain, tanpa AI, tanpa membuka materi | Ya |

Pilot yang dimaksud adalah kasus RAM hasil [K02](../tickets/curriculum/K02.md) dan K03. Sesudah pilot berubah, ulangi T0 sekali untuk memastikan kasus uji tidak menjadi mirip latihan baru di aplikasi.

**T0.** Bryan sudah menguasai isinya, jadi sesi ini tidak mengukur pemahaman. Ia membaca tiap kartu tanpa melihat kunci, menulis jawabannya, lalu mencatat kalimat yang bisa dibaca dua cara, hitungan yang salah dan waktu tiap bagian. Karena Bryan mengerjakannya sendiri, kenetralan naskah belum teruji di T0. Sesi pemula pertama ikut menjadi uji naskah. Jika naskah berubah sesudahnya, hasil peserta pertama dilaporkan dengan versi protokol yang berbeda.

**Urutan T2.** Lamanya adalah perkiraan yang belum diukur. T0 yang mengukurnya.

| Langkah | Isi | Perkiraan |
|---|---|---|
| 1 | Pembukaan dan persetujuan | 5 menit |
| 2 | [Pertanyaan awal](#pertanyaan-awal) | 5 menit |
| 3 | Peserta memainkan NOL-01 sampai NOL-06 sendiri. Fasilitator diam dan mencatat | 25–40 menit |
| 4 | Jeda | 5 menit |
| 5 | Empat kasus inti dari satu bentuk | 15–20 menit |
| 6 | [Penjelasan tanpa analogi](#penjelasan-tanpa-analogi) | 5 menit |
| 7 | [Kasus pelengkap](#kasus-pelengkap) kalau peserta masih mau | 10–15 menit |
| 8 | Penutup dan tawaran T3 | 5 menit |

Tanpa kasus pelengkap jumlahnya 60–80 menit. Berhenti paling lama pada menit ke-90, atau lebih cepat kalau peserta lelah. Kasus yang tidak sempat dibacakan dicatat **tidak dikerjakan**, terpisah dari belum terbukti. Kalau itu terlalu panjang bagi peserta, sesi dibagi dua pertemuan di hari berbeda, yaitu NOL-01 sampai NOL-04 lalu NOL-05, NOL-06 dan kasus uji. Catat susunan yang dipakai.

**Bentuk kasus.** Ada dua bentuk kasus inti yang setara. Peserta bernomor ganjil mendapat Bentuk 1 di T2 dan Bentuk 2 di T3. Peserta bernomor genap sebaliknya. Dengan begitu bentuk yang kebetulan lebih sulit tidak selalu jatuh di minggu kedua. Satu orang tidak pernah mendapat bentuk yang sama dua kali. Di lembar dan laporan, B-1 berarti kasus pertama dari bentuk yang sedang dipakai, yaitu B1-1 atau B2-1. Begitu juga B-2 sampai B-4.

**Membandingkan materi lama dan baru.** Orang yang sudah memainkan versi lama tidak bisa menjadi pemula lagi untuk versi baru. Perbandingan antarversi butuh orang yang berbeda untuk tiap versi, dan dengan 2–3 orang perbandingan itu tidak bisa disimpulkan. Usulan protokol ini: semua pemula memakai versi sesudah pilot, dan versi lama cukup dilewati Bryan di T0. Keputusannya ada pada Bryan.

## Peserta dan data

- Peserta adalah orang yang belum pernah belajar cara kerja komputer, berapa pun umurnya. Peserta di bawah 18 tahun didampingi orang tua atau wali yang ikut menyetujui.
- Ikut serta itu sukarela. Peserta boleh berhenti kapan saja tanpa memberi alasan. Tidak ada hadiah yang bergantung pada jawaban.
- Lembar memakai **kode peserta** seperti P01. Nama, kontak, tempat tinggal, sekolah, tempat kerja dan foto tidak ditulis di lembar mana pun.
- Latar peserta dicatat sebagai kategori kasar saja: rentang umur yang lebar dan pengalaman memakai HP atau komputer.
- Sesi tidak direkam. Fasilitator menulis ucapan peserta sedekat mungkin dengan aslinya.
- **Lembar terisi, catatan dan laporan hasil disimpan di luar repo publik.** Yang boleh masuk repo hanya perubahan materi atau protokol yang lahir dari hasil itu, tanpa kode peserta, tanpa kutipan yang bisa dikenali dan tanpa tanggal sesi.
- Dokumen ini dan tiketnya tidak memuat daftar peserta. Tidak ada orang yang dihubungi sebelum K03 selesai.

## Naskah fasilitator

Kalimat di dalam kutipan diucapkan apa adanya. Sapaan boleh diganti menjadi Bapak, Ibu atau nama panggilan. Isi kalimat tidak diubah.

**Kata yang boleh dipakai fasilitator.** Sebelum sebuah episode dimainkan, pakai kata sehari-hari. Nama asli baru dipakai sesudah episode yang memperkenalkannya.

| Kata | Boleh sesudah | Sebelum itu |
|---|---|---|
| instruksi | NOL-01 | langkah yang dijalankan HP |
| bit | NOL-02 | tanda mati atau nyala |
| CPU | NOL-03 | bagian yang menghitung |
| RAM | NOL-05 | jangan disebut |
| penyimpanan | Kata sehari-hari, dipakai materi sejak NOL-04 | tempat menyimpan |

Fasilitator tidak memakai kata file, folder, browser, server, upload dan kata lain dari kamus yang baru diperkenalkan materi web. Fasilitator juga tidak menyebut "memori" tanpa keterangan, karena dalam percakapan sehari-hari kata itu sering berarti penyimpanan. Kalau peserta yang mengucapkannya, tanyakan: "Memori yang kamu maksud itu yang mana?" Pertanyaan ini tidak dihitung sebagai bantuan.

### Membuka sesi

> Terima kasih sudah mau membantu. Yang sedang dicoba hari ini adalah materinya, bukan kamu. Kalau ada yang membingungkan, artinya materinya yang perlu diperbaiki.
>
> Kamu boleh berhenti kapan saja dan tidak perlu memberi alasan.
>
> Saya akan mencatat apa yang kamu lakukan dan katakan. Namamu tidak saya tulis. Catatannya memakai kode dan tidak diterbitkan.
>
> Selama sesi saya lebih banyak diam. Saya tidak akan bilang jawabanmu benar atau salah sampai semuanya selesai. Begitu aturannya untuk semua orang.
>
> Ada yang mau ditanyakan? Boleh kita mulai?

Mulai hanya kalau peserta menjawab ya.

### Sebelum materi dibuka

> Sebelum membuka materinya, saya punya tiga pertanyaan. Jawab saja menurutmu. "Tidak tahu" juga jawaban.

Bacakan [tiga pertanyaan awal](#pertanyaan-awal). Sesudah tiap jawaban hanya katakan:

> Saya catat.

### Saat peserta bermain

> Sekarang silakan mainkan materinya seperti saat kamu sendirian. Kalau mau, ucapkan apa yang sedang kamu pikirkan. Saya tidak akan membantu selama kamu bermain.

| Kalau peserta | Fasilitator |
|---|---|
| Bertanya soal isi | "Coba seperti kalau saya tidak ada di sini." Catat pertanyaannya |
| Tersangkut karena tombol atau layar, bukan isi | Bantu cara memakainya, lalu catat sebagai bantuan teknis |
| Diam lama | Tetap diam. Catat di bagian mana |
| Ingin berhenti | "Baik, kita berhenti." Jangan membujuk |

### Saat kartu dibacakan

> Sekarang ada beberapa kartu. Isinya kejadian yang belum ada di materi tadi. Saya bacakan, dan kamu boleh membacanya sendiri juga. Boleh mencoret-coret atau menghitung di kertas. HP dan materinya ditutup dulu.

Sesudah membacakan kartu dan pertanyaannya, diam. Untuk **setiap** jawaban, benar atau tidak, ucapkan tiga kalimat ini secara berurutan:

> Apa yang membuatmu menjawab begitu?

> Ada yang mau kamu tambah atau ubah?

> Saya catat.

Jawaban sesudah pertanyaan kedua adalah **jawaban akhir**. Itu yang dinilai.

Yang tidak dilakukan fasilitator:

- Mengucapkan bagus, betul, hampir, sayang sekali atau "yakin?".
- Mengangguk, tersenyum pada jawaban tertentu atau mengulang jawaban dengan nada bertanya.
- Menunjuk angka di kartu atau membacakan sebagian kartu dengan tekanan.
- Mengganti kalimat pertanyaan dengan kata sendiri.
- Menjelaskan jawaban sebelum seluruh sesi selesai.

### Saat meminta penjelasan

> Yang terakhir, saya minta kamu menjelaskan dengan kata-katamu sendiri. Ada dua kata yang tidak boleh dipakai: meja dan kotak.

### Menutup sesi

Kalau peserta bersedia ikut T3:

> Terima kasih. Kira-kira seminggu lagi saya ingin bertanya lagi dengan kartu lain, sekitar dua puluh menit. Ini boleh ditolak. Mau?
>
> Jawaban kartu hari ini saya jelaskan sesudah pertemuan itu, supaya minggu depan kita melihat apa yang kamu ingat sendiri. Sampai saat itu, pakai aplikasinya seperti biasa atau tidak sama sekali. Tidak perlu menyiapkan apa-apa.

Kalau peserta tidak bersedia atau ragu, jangan membujuk:

> Baik, terima kasih. Kalau mau, sekarang saya jelaskan jawaban kartu tadi.

Sepakati satu waktu. Pengingat hanya dikirim kalau peserta memintanya, lewat cara yang ia pilih, dan paling banyak sekali. Kalau peserta tidak datang, catat **tidak kembali** dan jangan dikejar.

### Membuka T3

> Terima kasih sudah kembali. Aturannya sama seperti minggu lalu: saya diam, dan tidak bilang benar atau salah sampai selesai. Hari ini kita tidak membuka materinya. HP disimpan dulu, dan tidak memakai AI atau mencari di internet. Sesudah selesai, semua jawaban saya jelaskan, termasuk yang minggu lalu.

## Bantuan dan rubrik

### Yang tidak dihitung sebagai bantuan

- Membacakan ulang kartu atau pertanyaan kata demi kata, berapa kali pun.
- Tiga kalimat tetap sesudah tiap jawaban.
- "Memori yang kamu maksud itu yang mana?"
- Menerangkan kata sehari-hari di kartu yang tidak dikenal peserta, misalnya radio atau lintasan.
- Kertas, pensil dan kalkulator. Yang diuji bukan kemampuan berhitung.
- Untuk penjelasan tanpa analogi: mengulang sekali larangan memakai kata meja dan kotak.

### Yang dihitung sebagai bantuan

Bantuan diberikan dalam dua keadaan: peserta memintanya atau mengatakan buntu, atau jawaban akhirnya belum memenuhi kunci. Kalau peserta diam selama satu menit, tanyakan sekali: "Mau lanjut berpikir, minta petunjuk, atau lewati?" Angka satu menit adalah nilai awal yang diperiksa di T0.

| Tangga | Yang diucapkan |
|---|---|
| Bantuan 1 | "Coba baca lagi kartunya pelan-pelan, terutama angka dan urutan kejadiannya." |
| Bantuan 2 | Kalimat **pijakan** yang tertulis di tiap kasus |

Paling banyak dua bantuan per kasus. Sesudah itu lanjut ke kasus berikutnya tanpa menjelaskan.

Ini juga dihitung sebagai bantuan, walau tidak direncanakan: fasilitator mengganti kalimat pertanyaan, membenarkan atau menyalahkan sebagian jawaban, atau menerangkan arti RAM, CPU, bit atau instruksi. Kalau peserta melihat materi, HP, AI atau jawaban orang lain, kasus itu **batal**. Kasus juga batal kalau fasilitator tidak sengaja memberi tahu jawabannya. Kasus batal dilaporkan sendiri dan tidak dihitung berhasil maupun gagal.

### Rubrik tiga tingkat

| Tingkat | Syarat |
|---|---|
| **Benar mandiri** | Jawaban akhir pertama memuat hasil yang tepat **dan** bukti minimal di kunci, tanpa bantuan |
| **Benar dibantu** | Hasil dan bukti minimal tercapai sesudah satu atau dua bantuan. Tulis jumlah bantuannya |
| **Belum terbukti** | Sesudah dua bantuan belum tercapai, peserta memilih lewati, atau alasannya tetap bertentangan dengan kunci |

Aturan penilaian:

1. **Yang dinilai adalah alasan dan buktinya, bukan pilihannya saja.** Hasil yang tepat dengan alasan keliru tidak dihitung benar. Beri tanda **HT-AK** (hasil tepat, alasan keliru), lalu lanjutkan ke tangga bantuan seperti jawaban lain yang belum memenuhi kunci.
2. Peserta yang berubah pikiran sebelum menyatakan jawaban akhir tidak dianggap salah. Berpikir keras bukan kesalahan.
3. Sesudah jawaban akhir yang belum memenuhi kunci, tingkat tertinggi yang bisa dicapai adalah benar dibantu.
4. Nama istilah tidak wajib. Peserta boleh menunjuk baris RAM atau Penyimpanan di kartu, atau menyebutnya dengan kata sendiri, asal jelas ruang mana yang dimaksud.
5. Salah hitung dengan cara berpikir yang benar tetap mengikuti tangga bantuan. Beri tanda **SH** supaya terlihat di laporan.
6. Kalau fasilitator ragu apakah bukti minimal sudah tersebut, anggap belum, dan tulis ucapan peserta apa adanya. Penilaian akhir dilakukan sesudah sesi dari catatan itu. Nilai yang berubah sesudah sesi diberi tanda.
7. Bagian "apa yang belum kamu tahu" tidak dinilai. Isinya dicatat sebagai bahan materi berikutnya.
8. Sesudah bantuan, pilihan saja belum cukup. Kartu tidak berganti angka, jadi peserta bisa sampai ke pilihan yang tepat hanya dengan mencoret yang tadi keliru. Benar dibantu baru dicatat kalau ia menyebut bukti minimal untuk pilihan barunya. Kalau tidak, jawabannya belum memenuhi kunci dan tangga bantuan berlanjut seperti biasa.

Menurut [K12](../tickets/curriculum/K12.md), giliran ulang di aplikasi dihitung mandiri kalau dimainkan dari awal sampai tamat tanpa salah dan tanpa bantuan. Satu tebakan keliru, satu petunjuk atau membuka buku teori membuat giliran itu dibantu. Rubrik ini sengaja memakai arti yang sama supaya keduanya bisa dijajarkan. Yang sebanding hanya tingkat mandiri. Sesudah salah, aplikasi mengganti angkanya menurut peta K01, sedangkan kartu tetap, jadi benar dibantu di kartu tidak dijajarkan dengan aplikasi.

## Kasus uji

### Aturan pemisahan dari latihan

Kasus uji tidak pernah dipasang di aplikasi, tidak dipakai sebagai contoh di materi dan tidak diberikan untuk latihan. Kalau sebuah kasus bocor ke materi atau bank latihan, ganti kasusnya.

Naskah pada `27eeab6`, peta K01 dan tiket yang sudah direncanakan memakai tokoh, benda dan angka berikut. Kasus uji menghindarinya:

| Sumber | Yang sudah terpakai |
|---|---|
| Enam episode sekarang | Dini dan Moci, tombol + untuk suara dan kamera, dua lampu, skor 6 dengan bonus atau harga 2, foto dengan bintang dan kumis, kamera, musik dan game di 8 kotak, foto baru yang gagal disimpan, video 4 kotak yang disalin ke laptop |
| Kasus mandiri, Ulang 1 dan Ulang 2 di K01 | Enter, ketukan ganda dan spasi. Penunjuk arah, papan antrean dan lima isyarat. Stok buku, tiket dan lift. Catatan susu dan roti, judul gambar dan simpan salinan. Tab dengan panggilan video, tab dengan rapat, gambar yang perlu 5 kotak RAM. Pemindai yang gambar kameranya hitam dan izin kameranya mati, perekam dengan video, editor poster |
| Contoh pilot RAM di K01 | Game 4 kotak di samping kamera 3, musik 2 dan foto 2, dengan klaim AI "Hentikan musik saja, game pasti muat" |
| Pilot RAM hasil K02 | Kata AI "cukup hentikan musik" untuk game 4 kotak. Panggilan video 6 kotak di RAM 10 kotak, dengan peta, jadwal dan musik yang sedang terbuka. Pemakaian peta dan jadwal berganti tiap kali salah: 3 dan 2, 2 dan 4, 4 dan 2. Pilihan bukti keliru: foto tersimpan hilang, RAM jadi lebih besar, yang dibuka pertama pasti berat, peta dan jadwal sama besar |
| K03 | Panggilan video dan tab peramban |
| [K08](../tickets/curriculum/K08.md) | Izin kamera dan klaim AI yang salah |
| [K14](../tickets/curriculum/K14.md) | Ukuran dua gambar, pemakaian memori sebelum dan sesudah membuka tab di perangkat nyata |
| [K26](../tickets/curriculum/K26.md) | Tab peramban dan editor gambar |

Kasus uji memakai kartu kertas. Peserta tidak diminta membuka pengaturan HP-nya sendiri. Itu wilayah K14.

Tiap kasus punya **kunci**, **bukti minimal** dan **pijakan**. Hanya bagian kartu dan pertanyaan yang diperlihatkan kepada peserta. Satuan "kotak" di kartu sama dengan di simulasi, dengan kapasitas yang sengaja berbeda dari delapan.

### Pertanyaan awal

Dibacakan sebelum materi dibuka, dengan kata sehari-hari. Gunanya untuk tahu apa yang sudah diyakini peserta, supaya keberhasilan sesudahnya tidak salah dibaca sebagai hasil materi. Tidak dinilai dengan rubrik dan tidak ada bantuan. Catat ucapannya, lalu pilih satu: sudah membedakan dua ruang, belum, atau tidak jelas.

| Kode | Pertanyaan |
|---|---|
| A-1 | Kamu sedang menulis sesuatu di HP atau komputer dan belum menyimpannya. Alatnya mati mendadak. Menurutmu apa yang terjadi pada tulisan itu? Kenapa? |
| A-2 | Di iklan HP sering ada dua angka, misalnya 6 dan 128. Menurutmu dua angka itu tentang apa? |
| A-3 | Pernah melihat tulisan "ruang penuh" di HP? Menurutmu apa yang penuh, dan apa yang biasanya kamu lakukan? |

Pertanyaan A-1 bisa membuat peserta lebih memperhatikan bagian itu saat bermain. Kalau itu dianggap mengganggu, lewati pertanyaan awal dan catat bahwa pengetahuan awal tidak diketahui.

### Bentuk 1

#### B1-1 · Dua kejadian di satu tablet

Kasus pembanding RAM dan penyimpanan.

> Tablet ini punya RAM 6 kotak dan penyimpanan 10 kotak.
>
> **Pagi.** Aplikasi pesan (2 kotak RAM) dan aplikasi belanja (3 kotak RAM) sedang berjalan. Pemilik mencoba membuka aplikasi komik, yang perlu 2 kotak RAM. Aplikasi komik tidak terbuka. Penyimpanan terisi 4 dari 10.
>
> **Sore.** Hanya aplikasi komik yang berjalan (2 kotak RAM). Pemilik mencoba menyimpan satu komik ke tablet supaya bisa dibaca tanpa internet. Ukurannya 3 kotak penyimpanan. Gagal. Penyimpanan terisi 8 dari 10.
>
> Di kedua kejadian, tablet menampilkan tulisan yang sama: "Ruang tidak cukup."

1. Pagi: ruang mana yang kurang? Angka mana yang menunjukkannya?
2. Sore: ruang mana yang kurang? Angka mana yang menunjukkannya?
3. Pemilik menghapus dua buku bacaan dari penyimpanan, masing-masing 1 kotak. Kejadian mana yang tertolong dan mana yang tidak? Kenapa?

**Kunci.** Pagi kurang RAM: terpakai 5 dari 6, sisa 1, aplikasi komik perlu 2. Sore kurang penyimpanan: sisa 2, perlu 3, sedangkan RAM sisa 4. Menghapus buku menolong sore saja, karena sisa penyimpanan naik dari 2 ke 4. Pagi tidak tertolong, karena buku yang tersimpan tidak memakai RAM dan sisanya tetap 1.

**Bukti minimal.** Untuk tiap kejadian, peserta menyebut sisa dan kebutuhan di ruang yang benar. Untuk pertanyaan 3, peserta menyatakan bahwa menghapus data tersimpan tidak mengubah sisa RAM.

**Pijakan.** "Untuk kejadian pagi, hitung sisa di tiap ruang: RAM, lalu penyimpanan."

#### B1-2 · Listrik padam di toko

Kasus pembanding lewat apa yang bertahan tanpa listrik.

> Komputer di sebuah toko tidak punya baterai. Aplikasi daftar harganya hanya menyimpan saat tombol simpan ditekan. Kalkulatornya tidak menyimpan apa pun.
>
> Minggu lalu, daftar harga berisi 20 barang disimpan.
>
> Pagi ini pemilik membuka daftar itu dan menghapus 3 barang yang sudah tidak dijual, sehingga di layar tinggal 17. Ia belum menekan simpan. Ia juga membuka kalkulator, dan di layarnya ada hasil hitungan 450.
>
> Listrik padam. Komputer mati seketika. Sejam kemudian listrik menyala dan komputer dihidupkan lagi.

1. Pemilik membuka daftar harga. Berapa barang di dalamnya?
2. Angka 450 di kalkulator: masih ada atau hilang?
3. Sesaat sebelum listrik padam, ada daftar berisi 20 barang dan ada daftar berisi 17 barang. Masing-masing berada di mana?

**Kunci.** Daftarnya berisi 20 barang. Penghapusan baru terjadi pada salinan kerja di RAM dan belum ditulis ke penyimpanan. Angka 450 hilang karena hanya ada di RAM. Daftar 20 barang berada di penyimpanan sepanjang waktu, karena membukanya tidak memindahkannya. Daftar 17 barang hanya ada di RAM.

**Bukti minimal.** Peserta menyatakan perubahan yang belum disimpan tidak sampai ke penyimpanan, dan daftar di penyimpanan tetap utuh walaupun sedang dibuka saat listrik padam.

**Pijakan.** "Penghapusan pagi ini sudah ditulis ke penyimpanan atau belum?"

#### B1-3 · Membuka aplikasi cuaca dengan dua syarat

> HP ini punya RAM 14 kotak. Yang sedang berjalan: radio 2 kotak, aplikasi pesan 5 kotak, aplikasi belanja 5 kotak. Penyimpanannya 16 kotak dan sudah terisi 15.
>
> Pemilik ingin membuka aplikasi cuaca, yang perlu 7 kotak RAM. Radio harus tetap berbunyi. Percakapan di aplikasi pesan harus tetap terbuka.

1. Sebelum berbuat apa-apa, berapa kotak RAM yang kosong?
2. Apa yang kamu sarankan supaya aplikasi cuaca terbuka dan kedua syarat terpenuhi? Tunjukkan hitungannya.
3. Pemilik bertanya: "Kalau saya hapus kumpulan resep lama 3 kotak dari penyimpanan, apa aplikasi cuacanya jadi bisa dibuka?" Apa jawabanmu?

**Kunci.** RAM kosong 14 − 12 = 2. Tutup aplikasi belanja: 2 + 5 = 7, pas untuk aplikasi cuaca, dan kedua syarat terpenuhi. Menutup aplikasi pesan juga menghasilkan 7 tetapi melanggar syarat. Mematikan radio hanya menghasilkan 4 dan melanggar syarat. Menghapus resep tidak menolong: sisa RAM tetap 2, yang naik sisa penyimpanan dari 1 ke 4. Urutan lain yang memenuhi semua syarat diterima.

**Bukti minimal.** Sisa awal 2, sisa sesudah tindakan 7, dan kedua syarat disebut terpenuhi. Untuk pertanyaan 3, peserta menyatakan RAM tidak berubah.

**Pijakan.** "Berapa kotak RAM yang masih kurang untuk aplikasi cuaca?"

#### B1-4 · Kata teman

Kasus dengan bukti yang belum cukup.

> Seorang teman berkata: "HP-ku lambat sekali hari ini. Pasti RAM-nya penuh. Aku hapus saja dokumen-dokumen lama."

1. Apa yang ingin kamu lihat dulu sebelum setuju bahwa RAM-nya penuh?
2. Andai RAM-nya memang hampir penuh, apakah menghapus dokumen lama menolong? Kenapa?
3. Kalau begitu, tindakan apa yang berpengaruh pada RAM?

**Kunci.** Yang perlu dilihat: berapa RAM yang sedang terpakai dan aplikasi apa saja yang berjalan. Lambat saja belum menunjukkan ruang mana yang kurang, atau apakah ini soal ruang sama sekali. Menghapus dokumen tidak menolong RAM, karena dokumen lama berada di penyimpanan. Yang melepas RAM adalah menutup aplikasi yang sedang berjalan.

**Bukti minimal.** Peserta meminta bukti pemakaian sebelum menyimpulkan, dan memisahkan akibat menghapus data tersimpan dari akibat menutup aplikasi. Sebab lain yang masuk akal diterima asal peserta bilang perlu diperiksa dulu.

**Pijakan.** "Dokumen lama itu berada di ruang yang mana?"

Materi pada `27eeab6` belum mengajarkan bahwa kelambatan bisa punya sebab lain. K03 dan K08 yang menambahkannya. Sebelum keduanya terbit, hasil pertanyaan 1 dicatat sebagai keadaan awal, bukan kegagalan.

### Bentuk 2

#### B2-1 · Dua kejadian di satu laptop

Kasus pembanding RAM dan penyimpanan. Urutannya dibalik dari Bentuk 1.

> Laptop ini punya RAM 5 kotak dan penyimpanan 9 kotak.
>
> **Senin.** Aplikasi tulis (2 kotak RAM) dan kamus (1 kotak RAM) sedang berjalan. Seorang pelajar mencoba menyimpan tugasnya, yang berukuran 2 kotak penyimpanan. Gagal. Penyimpanan terisi 8 dari 9.
>
> **Kamis.** Aplikasi tulis (2 kotak RAM), kamus (1 kotak RAM) dan kalender (1 kotak RAM) sedang berjalan. Pelajar itu mencoba membuka aplikasi presentasi, yang perlu 3 kotak RAM. Tidak terbuka. Penyimpanan terisi 5 dari 9.
>
> Di kedua kejadian, laptop menampilkan tulisan yang sama: "Ruang tidak cukup."

1. Senin: ruang mana yang kurang? Angka mana yang menunjukkannya?
2. Kamis: ruang mana yang kurang? Angka mana yang menunjukkannya?
3. Seseorang menyarankan: "Tutup saja aplikasi lain selain aplikasi tulis." Di kejadian mana saran itu menolong dan di mana tidak? Kenapa?

**Kunci.** Senin kurang penyimpanan: sisa 1, perlu 2, sedangkan RAM sisa 2. Kamis kurang RAM: terpakai 4 dari 5, sisa 1, perlu 3. Saran itu menolong Kamis saja: menutup kamus dan kalender menaikkan sisa RAM dari 1 ke 3. Senin tidak tertolong, karena menutup kamus hanya menambah sisa RAM dan sisa penyimpanan tetap 1.

**Bukti minimal.** Untuk tiap kejadian, peserta menyebut sisa dan kebutuhan di ruang yang benar. Untuk pertanyaan 3, peserta menyatakan bahwa menutup aplikasi tidak mengubah sisa penyimpanan.

**Pijakan.** "Untuk kejadian Senin, hitung sisa di tiap ruang: RAM, lalu penyimpanan."

#### B2-2 · Konsol tercabut

Kasus pembanding lewat apa yang bertahan tanpa listrik.

> Sebuah konsol gim tidak punya baterai. Gim balap ini hanya menyimpan saat pemain memilih simpan. Catatan waktu putaran tidak pernah disimpannya.
>
> Kemarin pemain menyimpan permainan dengan 9 mobil di garasinya.
>
> Hari ini ia melanjutkan dari simpanan itu dan membuang 4 mobil dari garasi, sehingga di layar tinggal 5. Ia belum memilih simpan. Di layar juga tampil catatan waktu putaran terakhirnya, 58 detik.
>
> Kabel listrik konsol tercabut. Konsol mati seketika. Kabel dipasang lagi dan gim dibuka.

1. Pemain membuka garasinya. Berapa mobil di dalamnya?
2. Catatan waktu 58 detik: masih ada atau hilang?
3. Sesaat sebelum kabel tercabut, ada garasi berisi 9 mobil dan ada garasi berisi 5 mobil. Masing-masing berada di mana?

**Kunci.** Garasinya berisi 9 mobil. Pembuangan baru terjadi pada salinan kerja di RAM dan belum ditulis ke penyimpanan. Catatan 58 detik hilang karena hanya ada di RAM. Garasi 9 mobil berada di penyimpanan sepanjang waktu, karena melanjutkan dari simpanan tidak memindahkannya. Garasi 5 mobil hanya ada di RAM.

**Bukti minimal.** Peserta menyatakan perubahan yang belum disimpan tidak sampai ke penyimpanan, dan simpanan tetap utuh walaupun sedang dipakai saat kabel tercabut.

**Pijakan.** "Pembuangan mobil hari ini sudah ditulis ke penyimpanan atau belum?"

#### B2-3 · Membuka aplikasi berita dengan dua syarat

> Tablet ini punya RAM 13 kotak. Yang sedang berjalan: aplikasi belajar bahasa 4 kotak, aplikasi pesan 3 kotak, pemutar film 4 kotak. Penyimpanannya 14 kotak dan sudah terisi 13.
>
> Pemilik ingin membuka aplikasi berita, yang perlu 5 kotak RAM. Film harus tetap berputar karena adiknya sedang menonton. Percakapan di aplikasi pesan harus tetap terbuka.

1. Sebelum berbuat apa-apa, berapa kotak RAM yang kosong?
2. Apa yang kamu sarankan supaya aplikasi berita terbuka dan kedua syarat terpenuhi? Tunjukkan hitungannya.
3. Pemilik bertanya: "Kalau saya hapus dua lagu lama dari penyimpanan, masing-masing 1 kotak, apa aplikasi beritanya jadi bisa dibuka?" Apa jawabanmu?

**Kunci.** RAM kosong 13 − 11 = 2. Tutup aplikasi belajar bahasa: 2 + 4 = 6, cukup untuk 5, dan tersisa 1 sesudah aplikasi berita terbuka. Menutup pemutar film juga menghasilkan 6 tetapi melanggar syarat. Menutup aplikasi pesan menghasilkan 5 tetapi melanggar syarat. Menghapus lagu tidak menolong: sisa RAM tetap 2, yang naik sisa penyimpanan dari 1 ke 3. Urutan lain yang memenuhi semua syarat diterima.

**Bukti minimal.** Sisa awal 2, sisa sesudah tindakan paling sedikit 5, dan kedua syarat disebut terpenuhi. Untuk pertanyaan 3, peserta menyatakan RAM tidak berubah.

**Pijakan.** "Berapa kotak RAM yang masih kurang untuk aplikasi berita?"

#### B2-4 · Kata kerabat

Kasus dengan bukti yang belum cukup. Arahnya kebalikan dari B1-4.

> Seorang kerabat berkata: "HP-ku tidak bisa menyimpan lagu baru. Katanya ruang tidak cukup. Aku tutup saja semua aplikasi supaya lega."

1. Apa yang ingin kamu lihat dulu sebelum setuju dengan rencananya?
2. Andai penyimpanannya yang penuh, apakah menutup semua aplikasi menolong? Kenapa?
3. Kalau begitu, tindakan apa yang berpengaruh pada penyimpanan?

**Kunci.** Yang perlu dilihat: ruang mana yang kurang, yaitu sisa penyimpanan dan sisa RAM. Menutup aplikasi melepas RAM, sedangkan lagu baru perlu ruang di penyimpanan. Yang berpengaruh pada penyimpanan adalah menghapus atau memindahkan data tersimpan yang tidak diperlukan. Memastikan salinannya bisa dibuka sebelum menghapus adalah tambahan yang baik dan tidak wajib.

**Bukti minimal.** Peserta meminta bukti ruang mana yang kurang sebelum menyimpulkan, dan memisahkan akibat menutup aplikasi dari akibat menghapus data tersimpan.

**Pijakan.** "Lagu baru itu akan ditaruh di ruang yang mana?"

### Kasus pelengkap

Satu kasus untuk tiap episode lain. Dipakai kalau waktu dan tenaga peserta masih ada, dan menjadi lebih penting sesudah K04 sampai K07 terbit. Belum ada bentuk kedua, jadi kasus ini **tidak diulang di T3** untuk orang yang sama.

#### P-01 · Tombol di remote · NOL-01

> Sebuah TV punya remote dengan tombol panah kanan. Saat siaran sedang ditonton, panah kanan mengganti saluran. Saat menu pengaturan terbuka, tombol yang sama menggeser pilihan ke kanan.

1. Saat tombol itu ditekan, apa yang diketahui TV? Sama atau beda di dua keadaan tadi?
2. Kenapa hasilnya berbeda?
3. Pembuat menu ingin panah kanan menaikkan kecerahan saat menu terbuka. Apa yang harus diubah? Apakah akibatnya terasa saat menonton siaran?

**Kunci.** TV hanya mengetahui bahwa tombol panah kanan ditekan. Itu sama di kedua keadaan, dan TV tidak mengetahui niat penonton. Hasil berbeda karena yang sedang berjalan menentukan instruksi yang dijalankan. Yang diubah adalah instruksi menu untuk tombol itu, bukan tombolnya. Saat menonton siaran, panah kanan tetap mengganti saluran.

**Bukti minimal.** Peserta memisahkan apa yang dideteksi dari apa yang dijalankan, dan menyatakan perubahan hanya berlaku di menu.

**Pijakan.** "Apa yang bisa dirasakan remote: jari yang menekan, atau keinginan orangnya?"

#### P-02 · Dua sakelar di gerbang parkir · NOL-02

> Dua sakelar mengirim pesan ke palang parkir. Tiap sakelar bisa mati (0) atau nyala (1). Pesan dibaca dari kiri ke kanan.

1. Tulis semua pola yang mungkin. Apakah 01 dan 10 pesan yang sama?
2. Di gerbang A, pola 01 berarti buka palang. Di gerbang B, pola 01 berarti nyalakan lampu. Seorang petugas baru berkata salah satu gerbang pasti rusak. Setuju? Kenapa?
3. Gerbang A hanya memakai tiga pesan: buka, tutup, diam. Suatu hari palangnya menerima pola keempat, yang belum diberi arti. Apakah itu tanda sakelarnya rusak? Apa yang perlu ditentukan, dan oleh siapa?

**Kunci.** Ada empat pola: 00, 01, 10, 11. Pola 01 dan 10 berbeda karena letak sakelar yang nyala berbeda. Kedua gerbang tidak rusak: polanya sama, artinya ditentukan kesepakatan tiap gerbang. Pola keempat juga bukan tanda rusak. Dua sakelar selalu punya empat pola, dipakai atau tidak. Yang belum ada adalah artinya, dan itu ditentukan perancang gerbang, misalnya diabaikan.

**Bukti minimal.** Peserta menulis keempat pola, membedakan pola dari artinya, dan menyatakan pola keempat tetap ada walau belum diberi arti.

**Pijakan.** "Tulis dulu semua pola yang bisa dibuat dua sakelar."

#### P-03 · Tiga mesin bus · NOL-03

> Sebuah kartu bus berisi 10. Ongkos sekali naik 4. Seharusnya mesin menghitung sisa 6, mencatat 6 di kartu, lalu menampilkan 6.
>
> Tiga mesin membaca isi kartu dan ongkos dengan benar, tetapi penumpangnya mengeluh angka di layar salah.
>
> Mesin A: hasil hitung 6, catatan di kartu 6, layar 10.
>
> Mesin B: hasil hitung 6, catatan di kartu 10, layar 10.
>
> Mesin C: hasil hitung 14, catatan di kartu 14, layar 14.

1. Untuk tiap mesin, langkah mana yang pertama tidak cocok: menghitung, mencatat, atau menampilkan?
2. Di mesin mana ongkos sudah terpotong dengan benar dari kartu?
3. Layar mesin A dan mesin B menampilkan angka yang sama. Dari layar saja, bisakah penumpang tahu apakah ongkosnya sudah terpotong? Apa yang perlu dilihat?

**Kunci.** Mesin A keliru saat menampilkan: hitungan dan catatan benar, layar belum diperbarui. Mesin B keliru saat mencatat: hitungan benar tetapi hasilnya belum ditulis ke kartu, dan layar menampilkan catatan lama. Mesin C keliru saat menghitung: CPU menjalankan instruksi tambah padahal seharusnya kurang, lalu catatan dan layar mengikuti hasil yang keliru. Ongkos terpotong dengan benar hanya di mesin A. Dari layar saja keduanya tidak bisa dibedakan. Yang perlu dilihat adalah catatan di kartu.

**Bukti minimal.** Peserta menunjuk langkah pertama yang tidak cocok di ketiga mesin, dan menyatakan angka di layar belum tentu sama dengan catatan.

**Pijakan.** "Untuk tiap mesin, bandingkan tiga angkanya dengan 6, mulai dari hasil hitung."

#### P-04 · Surat yang ditimpa · NOL-04

> Seorang pelajar menulis surat untuk toko A di komputer dan menyimpannya dengan nama "surat". Aplikasi tulis ini hanya menyimpan saat diminta dan tidak menyimpan versi lama.
>
> Besoknya ia membuka "surat", mengganti nama toko menjadi B, lalu memilih simpan dengan nama yang sama. Komputer dimatikan.

1. Lusa ia membuka "surat". Toko mana yang tertulis? Kenapa?
2. Masih adakah surat untuk toko A? Kenapa?
3. Ia ingin surat untuk toko A kembali. Temannya menyarankan: "Matikan komputer lalu nyalakan lagi, nanti kembali seperti semula." Apakah itu menolong? Kenapa?

**Kunci.** Yang tertulis toko B. Komputer membaca data terakhir yang selesai disimpan, dan penyimpanan mempertahankannya tanpa listrik. Surat untuk toko A sudah tidak ada karena tertimpa. Mematikan dan menyalakan komputer tidak menolong: yang hilang saat mati hanya yang belum disimpan, dan penyimpanan tetap memuat versi terakhir, yaitu surat untuk toko B.

**Bukti minimal.** Peserta menyatakan versi lama tertimpa oleh penyimpanan dengan nama yang sama, dan mematikan komputer tidak mengubah apa yang sudah disimpan.

**Pijakan.** "Apa yang ada di penyimpanan sesudah ia memilih simpan dengan nama yang sama?"

### Penjelasan tanpa analogi

Ditanyakan di T2 dan lagi di T3. Peserta tidak boleh memakai kata **meja** dan **kotak**. Kalau kata itu terpakai, ulangi larangannya sekali. Kalau masih terpakai, bagian itu belum terbukti.

| Kode | Pertanyaan | Jawaban yang diterima |
|---|---|---|
| J-1 · Apa namanya | RAM itu apa? Penyimpanan itu apa? Apa bedanya? | RAM menampung data yang sedang dipakai dan kehilangan isinya saat listrik mati. Penyimpanan menjaga data tetap ada tanpa listrik sehingga bisa dibaca lagi. Kedua sifat harus tersebut |
| J-2 · Apa buktinya | Kejadian apa, di materi atau di kartu tadi, yang menunjukkan beda itu? | Satu kejadian yang tepat, misalnya perubahan yang belum disimpan hilang saat alat mati, atau menutup aplikasi tidak membuat data baru bisa disimpan. Peserta yang menambahkan bahwa aplikasi lain bisa menyimpan sendiri tidak dianggap keliru |
| J-3 · Kapan tidak berlaku | Kapan menutup aplikasi tidak menolong? Di materi ada delapan kotak. Apakah semua HP begitu? | Saat yang kurang adalah penyimpanan, atau saat gagalnya bukan soal ruang, misalnya izin. Delapan hanya angka di simulasi, dan tiap alat berbeda. Batas lain dari peta K01 juga diterima: sistem bisa mengatur pemakaian RAM sendiri, dan ukuran data saat dibuka bisa berbeda dari ukuran tersimpannya |
| J-4 · Apa yang belum diketahui | Apa yang masih belum kamu tahu atau masih membingungkan soal ini? | Semua jawaban jujur. Dicatat, tidak dinilai |

Bantuan 2 untuk J-1: "Pikirkan dua hal: kapan isinya dipakai, dan apa yang terjadi pada isinya saat listrik mati." Untuk J-2 dan J-3 tidak ada pijakan. Sesudah bantuan 1, lanjut.

Untuk episode lain, satu pertanyaan per istilah dengan patokan arti di kamus: "Tanpa perumpamaan, instruksi itu apa? Sebutkan satu kejadian sebagai buktinya." Hal yang sama untuk bit dan CPU. Ditanyakan hanya kalau kasus pelengkapnya dikerjakan.

## Contoh penilaian

**Semua jawaban di tabel ini buatan penulis. Tidak ada orang yang mengucapkannya.** Gunanya menyamakan cara menilai sebelum sesi pertama.

| Kasus | Jawaban akhir (buatan) | Penilaian | Alasan |
|---|---|---|---|
| B1-2 | "Dua puluh. Yang dihapus itu baru di RAM, belum disimpan, jadi yang di penyimpanan masih utuh. Angka kalkulator hilang, itu cuma di RAM." | Benar mandiri | Hasil tepat. Bukti minimal tersebut |
| B1-2 | "Dua puluh, kalkulatornya hilang. Soalnya komputer selalu kembali satu langkah saat mati." | Belum memenuhi kunci, tanda HT-AK. Lanjut ke bantuan 1 | Hasil tepat, tetapi alasannya bukan soal sudah atau belum ditulis ke penyimpanan. Dengan alasan itu, perubahan yang sudah disimpan pun akan dikira hilang. Alasan keliru ini diambil dari Ulang 1 NOL-04 di peta K01 |
| B1-2, lanjutan | Sesudah bantuan 1: "Oh, penghapusannya belum disimpan, jadi yang di penyimpanan masih yang lama." | Benar dibantu, 1 bantuan | Bukti minimal tercapai sesudah satu bantuan |
| B1-1 | "Pagi itu RAM, sore penyimpanan. Aplikasi yang tidak mau terbuka itu selalu soal RAM." | Belum memenuhi kunci, tanda HT-AK | Hasil tepat, tetapi tidak ada angka yang ditunjuk. Aturan "selalu" itu keliru, karena aplikasi bisa gagal terbuka dengan sebab lain |
| B1-3 | "Tutup aplikasi belanja. Itu yang paling besar, jadi paling melegakan." | Belum memenuhi kunci, tanda HT-AK | Tindakan tepat, tetapi aplikasi pesan sama besarnya. Syarat yang membedakan tidak disebut dan hitungannya tidak ada |
| B1-3 | "Kosongnya 3… eh, 14 kurang 12, jadi 2. Tutup belanja, jadi 7, pas. Radio dan pesan tetap." | Benar mandiri | Peserta membetulkan sendiri sebelum jawaban akhir |
| B2-4 | "Tidak tahu harus lihat apa. Mungkin tutup aplikasi saja dulu." Sesudah dua bantuan jawabannya tetap sama | Belum terbukti | Tidak ada pemisahan antara dua ruang |

## Peninjauan ahli

Peninjau adalah orang yang paham cara kerja komputer dan tidak ikut menulis kasus. Ia memeriksa kasus dan kunci sebelum peserta pertama. Ia tidak menilai apakah pemula paham. Itu tugas sesi.

Yang diperiksa pada tiap kasus:

1. Apakah kuncinya benar di perangkat sungguhan, atau hanya benar di dalam cerita kartu?
2. Adakah jawaban lain yang juga benar tetapi tidak tertulis di kunci?
3. Adakah penyederhanaan yang menanam pengertian keliru? Contoh yang patut dicurigai: sistem yang mengatur RAM sendiri, aplikasi yang menyimpan otomatis, dan kelambatan dengan sebab lain.
4. Adakah kata di kartu yang salah secara teknis?
5. Apakah bukti minimalnya memang membedakan orang yang paham dari orang yang menebak?

Temuan dicatat di [lembar peninjauan](#lembar-peninjauan-ahli). Kasus yang kuncinya berubah diperiksa lagi sebelum dipakai. Kalau peninjaunya Bryan sendiri, tulis "ditinjau pemilik, belum oleh pihak luar".

## Ukur ulang seminggu kemudian

T3 adalah **pengukuran riset yang opsional**. T3 bukan bagian dari jadwal ulang harian, dan keduanya tidak saling mengubah.

| | Jadwal ulang harian | T3 |
|---|---|---|
| Pemilik aturan | K12 dan [K25](../tickets/curriculum/K25.md) | Protokol ini |
| Tempat | Di dalam aplikasi | Di luar aplikasi, dengan kartu kertas |
| Siapa | Semua pelajar yang lulus materi | Hanya peserta yang bersedia |
| Berakhir | Sesudah syarat mengulang terpenuhi | Sesudah satu pertemuan |
| Pengaruh ke pengingat | Menentukan pengingat | Tidak ada |

Aturan T3:

- Dikerjakan dengan kartu dan suara. Peserta tidak membuka latihan di aplikasi selama T3, sehingga tidak ada sesi ulang yang tercatat dan pengingat yang sudah berakhir **tidak aktif lagi**.
- Kalau sesudah T3 peserta ingin berlatih di aplikasi, itu latihan sukarela biasa menurut aturan K25.
- Tanpa AI, tanpa mencari di internet, tanpa membuka materi sebelum kartu selesai.
- Memakai bentuk kasus inti yang belum pernah dilihat peserta, lalu penjelasan tanpa analogi.
- Sesudah selesai, fasilitator menjelaskan semua jawaban, termasuk kartu T2.
- Peserta yang tidak datang dicatat tidak kembali. Sebabnya ditulis hanya kalau peserta sendiri yang menyebutkannya.

### Bukti untuk angka dua hari

Jadwal mengusulkan **dua hari berhasil mandiri** sebagai arti selesai mengulang. Aturannya milik K12 dan tidak diubah di sini. Protokol ini hanya menyediakan baris pengamatan yang bisa mendukung atau melawan angka itu.

Yang dicatat di T3 untuk tiap peserta: aturan jadwal yang aktif saat ia bermain, hitungan ulang NOL-04, NOL-05 dan NOL-06 yang tampil di aplikasinya (masing-masing 0/2, 1/2 atau 2/2), berapa hari ia membuka aplikasi menurut pengakuannya, dan hasil kasus T3. Hitungan ulang dibaca dari layar peserta atas izinnya. Tidak ada data yang disalin dari aplikasi. Hitungan itu milik tiap materi, jadi satu orang punya beberapa angka. Bacalah dari skill tree dengan memilih materinya, yang menulisnya sebagai "1 dari 2 hari berhasil". Jangan menekan tombol yang membuka materi. Layar Tes ulang tidak cukup, karena hanya memuat yang ditawarkan hari itu dan besok. Sesudah dua hari berhasil aplikasi menampilkan label Nempel. Label itu berarti jadwal latihannya selesai, dan di lembar ditulis 2/2. Label itu bukan hasil T3.

Kasus dibaca bersama episode yang diujinya, menurut [tabel cakupan](#cakupan). Satu pasangan baru ditulis 2/2 kalau kedua episodenya 2/2.

| Kasus | Episode yang hitungannya dibaca |
|---|---|
| B-1 | NOL-05 dan NOL-06 |
| B-2 | NOL-04 dan NOL-05 |

| Hitungan ulang | Hasil T3 pada kasus inti | Cara membacanya |
|---|---|---|
| 2/2 | Benar mandiri | Sejalan dengan angka dua. Belum menunjukkan bahwa satu hari tidak cukup |
| 2/2 | Dibantu atau belum terbukti | Melawan angka dua, atau tanda bahwa latihan ulangnya menguji ingatan tombol. Lihat apakah yang gagal alasannya atau hasilnya, lalu teruskan ke K12 dan K26 |
| Di bawah 2/2 | Benar mandiri | Bisa berarti dua hari lebih dari yang perlu bagi orang ini, atau ia sudah tahu sebelumnya. Bandingkan dengan pertanyaan awal |
| Di bawah 2/2 | Dibantu atau belum terbukti | Sejalan dengan aturan. Tidak memberi tahu apa-apa soal angkanya |
| Aturan mingguan lama masih aktif | Apa pun | Tidak memberi bukti soal angka dua |

Satu baris adalah satu orang pada satu kasus. Dengan 2–3 orang, tabel ini hanya bisa memberi alasan untuk meninjau angka itu. Pemicu yang diusulkan: kalau ada peserta yang belum benar mandiri di T3 pada B-1 atau B-2 padahal pasangannya 2/2, catat itu sebagai permintaan tinjau untuk pemilik K12. Keputusan mengubah angka tetap pada Bryan.

Aplikasi menawarkan paling banyak tiga tes ulang per hari. Peserta yang menamatkan enam episode dalam satu hari baru bisa selesai mengulang semuanya sesudah empat hari, kalau tidak ada hari yang terlewat atau dibantu. Karena itu jarak antara pengingat berakhir dan T3 bisa tinggal satu hari, atau pengingatnya masih berjalan saat T3. Catat keadaannya. Kalau ingin ada jeda tanpa pengingat, pilih T3 di hari ke-7 sampai ke-9. Peserta yang tetap berlatih sukarela pada hari-hari itu dicatat, karena hasilnya tidak bisa dibaca sebagai akibat dua hari saja.

## Lembar kosong

Salin bagian ini untuk tiap peserta dan isi **di luar repo**. Jangan mengisi lembar di berkas ini.

### Lembar sesi

| Isian | |
|---|---|
| Kode peserta | |
| Kode sesi (T0, T2, T3) | |
| Tanggal | |
| Versi materi (hash commit) | |
| Versi protokol (hash commit) | |
| Bentuk kasus (1 atau 2) | |
| Aturan jadwal yang aktif (mingguan lama, harian K12, tidak ada) | |
| Alat (HP atau laptop, tegak atau mendatar) | |
| Rentang umur (di bawah 18, 18–40, di atas 40) | |
| Pengalaman (hanya memakai HP, sering main gim, pernah belajar komputer) | |
| Persetujuan lisan (ya atau tidak). Wali hadir kalau di bawah 18 | |
| Susunan (satu pertemuan atau dua) | |
| Sesi berhenti lebih awal? Di langkah mana | |
| Kejadian yang mengganggu sesi | |

### Lembar pertanyaan awal

| Kode | Ucapan peserta | Sudah membedakan dua ruang, belum, atau tidak jelas |
|---|---|---|
| A-1 | | |
| A-2 | | |
| A-3 | | |

### Lembar pengamatan main

Kolom "yang terlihat" hanya berisi apa yang dilakukan dan diucapkan. Tafsiran ditulis di kolomnya sendiri.

| Episode | Mulai | Selesai | Pilihan salah (tantangan ke berapa) | Berhenti lama di mana | Yang terlihat dan ucapan peserta | Pertanyaan ke fasilitator | Bantuan teknis | Tafsiran fasilitator |
|---|---|---|---|---|---|---|---|---|
| NOL-01 | | | | | | | | |
| NOL-02 | | | | | | | | |
| NOL-03 | | | | | | | | |
| NOL-04 | | | | | | | | |
| NOL-05 | | | | | | | | |
| NOL-06 | | | | | | | | |

### Lembar kasus uji

Tingkat ditulis M (benar mandiri), D (benar dibantu), B (belum terbukti), X (batal) atau T (tidak dikerjakan).

| Kasus | Jawaban akhir, ucapan peserta | Alasan, ucapan peserta | Bantuan (0, 1, 2) | Tingkat | HT-AK | SH | Nilai berubah sesudah sesi? | Catatan |
|---|---|---|---|---|---|---|---|---|
| B_-1 | | | | | | | | |
| B_-2 | | | | | | | | |
| B_-3 | | | | | | | | |
| B_-4 | | | | | | | | |
| P-01 | | | | | | | | |
| P-02 | | | | | | | | |
| P-03 | | | | | | | | |
| P-04 | | | | | | | | |

### Lembar penjelasan tanpa analogi

| Kode | Ucapan peserta | Memakai kata meja atau kotak? | Bantuan (0, 1, 2) | Tingkat |
|---|---|---|---|---|
| J-1 | | | | |
| J-2 | | | | |
| J-3 | | | | |
| J-4 | | | Tidak ada | Tidak dinilai |

### Lembar tambahan T3

| Isian | |
|---|---|
| Hari sejak T2 | |
| Hitungan ulang NOL-04 di skill tree (0/2, 1/2, 2/2 atau label Nempel, tidak terlihat) | |
| Hitungan ulang NOL-05 | |
| Hitungan ulang NOL-06 | |
| Pengingat masih tampil? | |
| Hari membuka aplikasi sejak T2, menurut peserta | |
| Berlatih sukarela sesudah pengingat berakhir? | |
| Memakai AI atau sumber lain tentang topik ini sejak T2? | |
| Sesudah T3 selesai: apakah pengingat di aplikasi berubah? | |

### Lembar peninjauan ahli

| Kasus | Kunci benar? | Jawaban lain yang juga benar | Penyederhanaan yang menyesatkan | Kata yang salah | Bukti minimal membedakan? | Usul perbaikan |
|---|---|---|---|---|---|---|
| A-1 sampai A-3 | | | | | | |
| B1-1 | | | | | | |
| B1-2 | | | | | | |
| B1-3 | | | | | | |
| B1-4 | | | | | | |
| B2-1 | | | | | | |
| B2-2 | | | | | | |
| B2-3 | | | | | | |
| B2-4 | | | | | | |
| P-01 | | | | | | |
| P-02 | | | | | | |
| P-03 | | | | | | |
| P-04 | | | | | | |
| J-1 sampai J-4 | | | | | | |

Peninjau: pemilik atau pihak luar. Versi protokol yang ditinjau: hash commit.

## Format laporan

Laporan ditulis di luar repo. Susunannya tetap, dan tiap bagian diisi walaupun isinya "tidak ada".

**Kalimat wajib di baris pertama:**

> Sampel kecil: __ orang. Angka di bawah adalah pengamatan atas orang-orang itu, bukan ukuran efektivitas materi.

Semua angka ditulis sebagai hitungan, misalnya "_ dari _". Jangan memakai persen dan jangan memakai rata-rata.

### 1. Jadwal

Apa yang direncanakan dan apa yang terjadi: sesi mana yang jalan, versi materi, versi protokol, bentuk kasus tiap peserta dan penyimpangan dari naskah.

### 2. Hasil

**Peserta.** Empat hitungan ini selalu ditulis terpisah.

| Hitungan | Jumlah |
|---|---|
| Jumlah awal, yaitu yang memulai T2 | |
| Menyelesaikan T2 | |
| Berhenti di tengah T2 | |
| Bersedia diukur lagi | |
| **Kembali** di T3 | |
| **Tidak kembali** | |
| **Berhasil mandiri** di T3 pada B-1 dan B-2 | _ dari _ yang kembali, dan _ dari _ jumlah awal |

Orang yang tidak kembali tidak dianggap gagal dan tidak dianggap berhasil. Mereka tetap ada di jumlah awal, sehingga hitungan terakhir selalu ditulis dengan dua pembagi.

**Per kasus.** Satu tabel untuk T2 dan satu untuk T3.

| Kasus | Benar mandiri | Benar dibantu | Belum terbukti | Batal | Tidak dikerjakan | HT-AK | SH |
|---|---|---|---|---|---|---|---|
| B-1 pembanding | | | | | | | |
| B-2 listrik | | | | | | | |
| B-3 tindakan | | | | | | | |
| B-4 klaim | | | | | | | |
| J-1 sampai J-3 | | | | | | | |
| P-01 sampai P-04 | | | | | | | |

**Pertanyaan awal.** Berapa peserta yang sudah membedakan dua ruang sebelum bermain.

**Pengamatan main.** Tempat tersangkut tiap episode dan kata yang dipakai peserta. Yang terlihat dipisah dari tafsiran.

**Angka dua hari.** Dua baris tiap peserta yang kembali, satu untuk B-1 dan satu untuk B-2, memakai tabel di [Bukti untuk angka dua hari](#bukti-untuk-angka-dua-hari).

**Sumber bukti.** Tulis terpisah mana yang berasal dari pengamatan pelajar, mana dari tes browser dan mana dari HP fisik. Protokol ini hanya menghasilkan jenis pertama.

### 3. Belum diuji

Apa yang tidak dicakup laporan itu: episode yang kasusnya tidak dikerjakan, kelompok peserta yang tidak terwakili, bentuk kasus yang belum dipakai dan pertanyaan yang tidak bisa dijawab oleh jumlah orang sekecil ini.

### 4. Usul perubahan

Perubahan materi atau protokol yang diusulkan, masing-masing dengan pengamatan yang mendasarinya. Hanya bagian ini yang boleh disalin ke tiket, sesudah kode peserta dan kutipan yang bisa dikenali dihapus.

## Pencocokan dengan K01

Protokol ini dicocokkan dengan [peta belajar NOL](../kurikulum-nol.md) pada commit `b4c40d9`, yang digabung ke cabang ini di `692c089`. Pencocokan pertama memakai `0f6522e`. Peta itu lalu berubah sesudah review di dua tempat, yaitu kasus mandiri NOL-06 dan langkah Tantangan di contoh pilot, dan pencocokan diulang untuk keduanya. **Kalau K01 berubah lagi, pencocokan ini diulang lagi.**

### Cakupan

Peta K01 tidak memberi ID tersendiri untuk tiap kompetensi. Yang ada adalah enam baris episode dengan empat kolom kemampuan, jadi sel disebut dengan episode dan kolomnya. Angka dalam kurung adalah nomor pertanyaan di kasus itu. B-1 berarti B1-1 dan B2-1, dan seterusnya.

| Episode | Mengenali | Menjelaskan sebab | Menerapkan | Menganalisis |
|---|---|---|---|---|
| NOL-01 | P-01 (1) | P-01 (2) | **Belum diuji** | P-01 (3) |
| NOL-02 | P-02 (1) | P-02 (2) | **Belum diuji** | P-02 (2, 3) |
| NOL-03 | **Belum diuji** | P-03 (1, mesin C) | **Belum diuji** | P-03 (1, 3) |
| NOL-04 | **Belum diuji** | B-2 (1), P-04 (1, 2) | B-2 (1), P-04 (3) | B-2 (3) |
| NOL-05 | B-1 (1, 2), B-2 (3) | B-2 (3), J-1 | B-3 (2) | B-3 (2, 3) |
| NOL-06 | B-1 (1, 2) | B-1 (3) | **Belum diuji** | B-4 |

Enam sel belum diuji. Tidak ada kasus yang ditambahkan untuk sel itu. Bryan memutuskan pada 26 Desember 2026 untuk membiarkannya, dan tiap laporan menuliskannya sebagai belum diuji.

### Dugaan keliru yang disasar

Peta K01 menandai semua dugaan sebagai hipotesis yang belum diamati. Tidak ada kasus di sini yang menyasar dugaan yang sudah terbukti muncul pada orang.

| Dugaan keliru di K01 | Kasus yang bisa memperlihatkannya | Jawaban yang menandainya |
|---|---|---|
| NOL-01: tombol selalu melakukan hal yang sama | P-01 | Panah kanan dikira mengubah kecerahan juga saat menonton siaran |
| NOL-02: jumlah lampu nyala sudah menentukan pesan | P-02 (1) | 01 dan 10 disebut pesan yang sama |
| NOL-03: angka di layar pasti hasil hitung terkini | P-03 (2, 3) | Mesin A dikira belum memotong ongkos |
| NOL-04: yang terlihat terakhir pasti tersimpan | B-2 (1) | Menjawab 17 barang atau 5 mobil |
| NOL-05: membuka data memindahkan satu-satunya salinan ke RAM | B-2 (1, 3) | Menjawab daftar atau garasi hilang seluruhnya |
| NOL-06: menutup aplikasi selalu memberi ruang menyimpan | B2-1 (3), B2-4 | Saran menutup aplikasi dikira menolong saat penyimpanan penuh |

Tiga dugaan yang disasar kasus tetapi **tidak ada di kolom dugaan K01**. Ketiganya dugaan penulis protokol dan sama-sama belum diamati:

- Menghapus data tersimpan memberi ruang untuk membuka aplikasi. Ini kebalikan dugaan NOL-06, disasar B1-1 (3), B-3 (3) dan B1-4.
- Menutup aplikasi terbesar selalu jawabannya. Disasar B-3 (2), karena dua aplikasi sama besar dan hanya syarat yang membedakannya.
- Mematikan lalu menyalakan alat mengembalikan versi lama. Disasar P-04 (3). K01 memuat kalimat serupa hanya sebagai contoh alasan keliru di Ulang 1 NOL-04.

### Yang cocok tanpa perubahan

- **Rubrik.** K01 memakai mandiri "tanpa petunjuk atau salah" dan dibantu "bila perlu petunjuk atau koreksi". Artinya sama dengan rubrik di sini, termasuk aturan bahwa sesudah jawaban akhir yang keliru tingkat tertinggi adalah dibantu.
- **Pertanyaan lanjutan.** K01 meminta satu pertanyaan lanjutan untuk jawaban tepat dengan alasan keliru. Di sini dua kalimat tetap ditanyakan pada semua jawaban, jadi syarat itu selalu terpenuhi sebelum menilai.
- **Pijakan.** Contoh pilot K01 memakai "Berapa yang masih kurang?" sesudah dua kegagalan. Pijakan B-3 memakai kalimat yang sama dengan sengaja. Yang terjadi sesudah pijakan tidak sama lagi sejak `b4c40d9`, lihat tabel di bawah.
- **Bukti minimal.** K01 meminta pelajar menunjuk angka sebelum dan sesudah serta tujuan lain yang tetap terpenuhi. Kunci B-1 dan B-3 meminta hal yang sama. Percobaan yang membantah dugaan NOL-04, NOL-05 dan NOL-06 di K01 punya padanan di B-2 dan B-1 (3).
- **Kata terlarang.** K01 menyebut kotak sebagai model kapasitas. Itu sejalan dengan larangan kata kotak di penjelasan tanpa analogi.
- **Klaim.** Klaim AI di contoh pilot K01 keliru soal jumlah kotak. Klaim di B-4 keliru soal ruang yang mana dan soal bukti yang belum ada. Keduanya tidak tumpang tindih.

### Yang diubah karena K01

| Kasus | Sebelumnya | Sekarang | Alasan |
|---|---|---|---|
| B1-2, B2-2 | Perubahan yang belum disimpan berupa tambahan, lalu ditanya masih ada atau hilang | Perubahan berupa penghapusan yang belum disimpan. Ditanya berapa isinya sesudah menyala, dan di mana dua versi itu berada | Kasus mandiri NOL-04 di K01 memakai tambahan yang hilang. Dengan penghapusan, hafalan "yang belum disimpan pasti hilang" menghasilkan jawaban keliru, sedangkan yang diukur tetap sama |
| P-03 | Dua kejadian berurutan pada satu mesin: instruksi keliru, lalu layar tertinggal | Tiga mesin dijajarkan, lalu ditanya apakah layar saja cukup untuk membedakan dua di antaranya | Dua kejadian lama sama susunannya dengan Ulang 1 dan kasus mandiri NOL-03 di K01 |
| P-04 (3) | Andai komputer mati sebelum simpan | Saran mematikan dan menyalakan komputer untuk mengembalikan surat lama | Pertanyaan lama sama susunannya dengan kasus mandiri NOL-04 di K01 |
| P-02 (3) | Cukupkah satu sakelar untuk tiga pesan | Pola keempat yang belum diberi arti | Pertanyaan lama satu keluarga dengan Ulang 2 NOL-02 di K01, yang menanyakan jumlah lampu untuk lima isyarat |
| B1-3 | RAM 12, yang dibuka perlu 6 | RAM 14, yang dibuka perlu 7 | Kasus mandiri NOL-05 di K01 juga berakhir di 6 kotak kosong untuk kebutuhan 6 |
| B2-3 | Membuka aplikasi gambar yang perlu 5 kotak, dari sisa 3 | Membuka aplikasi lain, dari sisa 2 | Ulang 2 NOL-05 di K01 memakai gambar yang perlu 5 kotak RAM, dan kasus mandirinya berangkat dari sisa 3 |
| B2-1 | Aplikasi gambar di antara yang berjalan | Kalender | Menjauh dari gambar di K01 dan editor gambar di K26 |
| B1-1, B1-3 | Rekaman yang dihapus | Buku bacaan dan kumpulan resep | Ulang 1 NOL-06 di K01 memakai perekam dan rekaman |
| B1-4, B2-4 | Foto lama dan foto baru | Dokumen lama dan lagu baru | Episode NOL-06 sendiri memakai foto baru yang gagal disimpan. Ini temuan pemeriksaan ulang terhadap naskah, bukan terhadap K01 |
| J-3 | Dua batas | Ditambah batas model K01 untuk NOL-05 dan NOL-06 sebagai jawaban yang diterima | Kolom "batas model yang perlu dibahas" |
| Contoh penilaian B1-2 | Alasan keliru karangan penulis | Alasan keliru dari Ulang 1 NOL-04 di K01 | Menyasar hal yang sama |
| Aturan penilaian 8 | Tidak ada | Sesudah bantuan, pilihan yang tepat baru dihitung kalau bukti minimalnya disebut | Sejak `b4c40d9` contoh pilot mengganti angka setiap kali pelajar salah, karena mengulang soal yang sama dengan dua pilihan hanya menyisakan satu jawaban. Kartu tidak bisa berganti angka di tengah sesi. Yang paling kena adalah B-3 (2), dengan tiga aplikasi yang bisa ditutup |
| Arti dibantu di kartu dan di aplikasi | Disebut sebanding | Hanya tingkat mandiri yang dijajarkan dengan aplikasi | Alasan yang sama. [Tabel angka dua hari](#bukti-untuk-angka-dua-hari) memang hanya memakai mandiri atau tidak, jadi tabel itu tidak berubah |

### Perbandingan dengan latihan terdekat di K01

| Kasus uji | Latihan K01 terdekat | Yang sama | Yang beda |
|---|---|---|---|
| B-1 | Ulang 2 NOL-06, poster yang perlu RAM dan penyimpanan | Dua ruang dalam satu kartu | Dua kejadian yang masing-masing kurang satu ruang, tanpa tindakan gabungan. Benda dan angkanya lain |
| B-2 | Kasus mandiri NOL-04, susu dan roti | Urutan simpan, ubah, mati | Perubahannya penghapusan, ada data yang hanya di RAM, dan ditanya letak dua versi |
| B-3 | Kasus mandiri dan Ulang 1 NOL-05, serta contoh pilot | Menutup satu aplikasi dengan syarat yang harus tetap terpenuhi | Dua calon sama besar dan hanya syarat yang membedakan. Ada pertanyaan tentang menghapus data tersimpan. Pasangan sisa dan kebutuhan tidak ada yang sama dengan ketiganya maupun dengan Ulang 2 NOL-05 |
| B-4 | Kasus mandiri NOL-06, pemindai yang gambar kameranya hitam | Mencari penyebab sendiri sebelum mengubah apa pun | Latihan memberi tahu apa saja yang bisa diperiksa, yaitu ruang, daftar aplikasi dan izin, dan sebabnya bukan soal ruang. Di B-4 ada ucapan orang beserta rencananya, tidak ada daftar yang bisa diperiksa, dan yang dipersoalkan adalah ruang yang mana |
| P-01 | Kasus mandiri NOL-01, Enter | Aturan diubah di satu tempat, lalu ditanya akibatnya di tempat lain | Alatnya TV dengan remote, dan ada pertanyaan tentang apa yang dideteksi |
| P-02 | Kasus mandiri NOL-02, penunjuk arah | Pola dibedakan dari artinya | Dua penerima dengan tabel berbeda, bukan pengirim yang salah memilih pola |
| P-03 | Kasus mandiri, Ulang 1 dan Ulang 2 NOL-03 | Tiga jenis kesalahannya sama, karena langkahnya memang hanya hitung, catat dan tampil | Tiga jejak dijajarkan dalam satu kartu, dan ditanya apakah layar saja cukup |
| P-04 | Ulang 2 NOL-04, simpan salinan | Dua versi satu dokumen | Menyimpan dengan nama yang sama sehingga versi lama tertimpa |

Empat kemiripan dibiarkan karena yang sama adalah kemampuan yang diuji itu sendiri:

- **B-2.** Urutan simpan, ubah, mati tidak bisa dihilangkan. Tanpa urutan itu, kartu tidak lagi menguji apa yang bertahan tanpa listrik. Menambah titik simpan kedua justru menyamai Ulang 1 NOL-04.
- **B-3.** Sel "bebaskan kapasitas" dan "periksa tujuan lain" di K01 memang berupa menutup aplikasi dengan syarat.
- **P-01 (3).** Sel menganalisis NOL-01 di K01 berbunyi "uji apakah aplikasi lain ikut berubah".
- **B-4.** Pada `0f6522e` latihan NOL-06 menyebut sebabnya di soal, jadi B-4 berbeda karena peserta mencari sendiri. Sejak `b4c40d9` latihan itu juga meminta pelajar mencari sendiri. Jarak keduanya menyempit, dan yang tersisa tertulis di tabel. B-4 tidak diubah: mencari penyebab sebelum bertindak adalah sel menganalisis NOL-06, dan menambah daftar yang bisa diperiksa ke kartu justru menyamai latihannya.

### Yang tidak dijawab K01

Ini pertanyaan terbuka. Protokol tidak mengarang jawabannya.

| Pertanyaan | Untuk siapa |
|---|---|
| Apakah tiap sel kemampuan akan diberi ID tetap? Tanpa itu, lembar dan laporan menyebut sel dengan episode dan kolom | Pemilik K01 |
| Dugaan keliru mana yang pernah terlihat pada orang? K01 menandai semuanya hipotesis | Sesi T2 yang akan menjawab |
| Apakah tiga dugaan tambahan di atas masuk peta? | Pemilik K01 |
| Apakah "meja kerja" dan "ruang kerja" termasuk analogi yang perlu dibongkar? Kolom batas model K01 hanya membahas kotak. Protokol melarang kata meja karena itu judul episodenya, dan tidak melarang "ruang kerja" karena K01 sendiri memakainya sebagai sebutan | Pemilik K01 |
| Latihan K01 mana yang benar-benar dipasang di aplikasi? Semuanya masih usulan. Perbandingan di atas diulang terhadap latihan yang terbit | Pemilik K02, K03 dan K26 |
| K01 mengusulkan guru bertanya "Bagian mana yang membuktikannya?" sesudah percobaan. Protokol memakai "Apa yang membuatmu menjawab begitu?" supaya tidak mengarahkan peserta ke bentuk jawaban tertentu. Perlu disamakan atau tidak? | Bryan |

### Sudah diputuskan Bryan

**Enam sel yang belum diuji, 26 Desember 2026.** Dibiarkan. Sesi sudah 60 sampai 80 menit tanpa kasus pelengkap. Tiap laporan menuliskannya di bagian belum diuji.

**Kemiripan B-2 dan B-4 dengan latihan, 26 Desember 2026.** Diterima. Yang mirip adalah kemampuan yang diuji itu sendiri, seperti dijelaskan di [perbandingan](#perbandingan-dengan-latihan-terdekat-di-k01). Kartu dan latihan K01 tidak diubah.

**Nama tingkat ketiga, 26 Desember 2026.** Namanya **belum terbukti**, sama dengan K01 dan K14. Tiket K15 semula menulis "belum berhasil". Yang dinilai adalah bukti dan alasan, dan jawaban yang hasilnya tepat dengan alasan keliru juga masuk tingkat ini, jadi namanya menunjuk bukti, bukan orangnya. Huruf B di lembar tetap dipakai.

**Kartu tetap sesudah salah, 26 Desember 2026.** Aplikasi mengganti angka setiap kali pelajar salah. Kartu uji tidak, dan aturan penilaian 8 yang menutup celahnya dengan bukti minimal. Kartu kedua dengan angka lain untuk B-3 tidak dibuat, karena menambah dua kartu yang juga harus setara dan memperpanjang sesi. Keputusan ini ditinjau lagi sesudah T0 kalau menebak dengan mencoret ternyata terjadi di B-3 dan aturan 8 sulit diterapkan.

### Yang menunggu tiket lain

| Tiket | Yang perlu diperiksa di protokol ini |
|---|---|
| K02 sampai K08 | Sudah dibandingkan di [Pencocokan dengan materi yang selesai](#pencocokan-dengan-materi-yang-selesai). Ulangi T0 dengan materi yang terbit, dan catat hash materi di lembar sesi |
| K12, K25 | Keduanya selesai lokal dan sudah dibaca di bawah. Tabel angka dua hari baru bisa diisi sesudah jadwal harian terbit. Saat T0, coba sendiri bahwa melihat hitungan ulang di menu tidak mencatat sesi |
| K26 | Sudah dibandingkan di bagian yang sama. Dua belas kasusnya tidak memakai benda dari kartu |

## Pencocokan dengan K02, K12 dan K25

Dibaca pada 26 Desember 2026 dari cabang lokal: `kurikulum/K02` di `8080c06`, `kurikulum/K12` di `81fca68`, `kurikulum/K25` di `625261f` dan `kurikulum/K27` di `bcf3050`. Cabang itu memuat kode aplikasi, jadi isinya hanya dibaca dan tidak digabung ke cabang ini. Semuanya belum terbit. Kalau salah satunya berubah, bagian ini diulang.

| Yang ada di sana | Akibat di protokol ini |
|---|---|
| K02: latihan panggilan video memakai peta dan jadwal yang sedang terbuka | B1-1 dan B1-3 semula memakai peta, dan B2-3 memakai jadwal kereta. Diganti aplikasi komik, aplikasi cuaca dan aplikasi berita. Angka dan kunci tidak berubah |
| K02: angka latihan itu. RAM 10, panggilan perlu 6, dan sisa awal 3, 2 atau 2 menurut putarannya | B1-3 berangkat dari sisa 2 untuk kebutuhan 7, B2-3 dari sisa 2 untuk kebutuhan 5. Tidak ada pasangan sisa dan kebutuhan yang sama. Hitungan 2 + 4 = 6 muncul di putaran kedua pilot dan di kunci B2-3. Itu dibiarkan, karena kapasitas, kebutuhan dan aplikasinya lain |
| K02: pilihan bukti keliru "peta dan jadwal sama besar" | Di B1-3 dua aplikasi memang sama besar, 5 dan 5. Pelajar yang hanya hafal "ukurannya pasti beda" tidak tertolong, dan yang membedakan tetap syaratnya. Tidak diubah |
| K02: dugaan keliru baru "RAM jadi lebih besar" sesudah aplikasi ditutup. K02 menandainya hipotesis | Tidak ada kartu yang menyasarnya. Dicatat sebagai belum diuji |
| K02: petunjuk baru tersedia sesudah dua kali salah | Tangga bantuan di sini dua tingkat dan diberikan sesudah jawaban akhir yang belum memenuhi kunci. Tidak disamakan, karena benar dibantu memang tidak dijajarkan dengan aplikasi |
| K12: giliran ulang dihitung mandiri kalau dimainkan dari awal sampai tamat tanpa salah dan tanpa bantuan. Paling banyak satu hasil per materi per tanggal | [Rubrik](#rubrik-tiga-tingkat) memakai arti mandiri yang sama. Kalimat tentang K12 di sana diperbarui dari rencana menjadi aturan yang sudah ada |
| K12: giliran baru dimulai saat materi dibuka. Keluar di tengah tidak memakai jatah | Menjawab pertanyaan yang dulu dititipkan ke K25: membaca hitungan di menu atau layar Tes ulang tidak mencatat sesi. Ini dibaca dari tiket K12 dan K25, belum dicoba sendiri, jadi dicoba saat T0 |
| K25: hitungan tampil sebagai "1 dari 2 hari berhasil". Sesudah dua hari berhasil muncul label Nempel | Lembar T3 dan aturan membacanya di [Bukti untuk angka dua hari](#bukti-untuk-angka-dua-hari) memakai tulisan itu. Label Nempel dibaca sebagai 2/2, bukan sebagai hasil T3 |
| K25, sejak `625261f`: paling banyak tiga tes ulang ditawarkan per hari. Sisanya tertulis "menyusul" di skill tree dan tidak ada di layar Tes ulang | Hitungan dicatat per materi dan dibaca dari skill tree. Waktu selesai mengulang enam episode menjadi paling cepat empat hari |
| K25: rencana belajar kini memisahkan tes ulang di aplikasi dari pengukuran seminggu, yang sekali, sukarela, di luar aplikasi dan tidak menyalakan pengingat | Sama dengan aturan T3. Tidak ada yang diubah |
| K25: aturan mingguan lama diganti di cabang itu, belum di aplikasi yang terbit | Baris "aturan mingguan lama masih aktif" di tabel angka dua hari tetap ada sampai K12 dan K25 terbit |
| K27: tampilan dugaan, hasil coba, salah, benar dan petunjuk. Kalimat soal tidak berubah | Tidak ada akibat ke kartu |

Rencana belajar di cabang K25 masih memakai angka utama 10 orang dan uji ke sekitar 5 orang. Protokol ini tetap untuk 2–3 pemula, jadi angka utama itu belum bisa dihasilkan.

## Pencocokan dengan materi yang selesai

Dibaca pada 26 Desember 2026 di `a9fe61c`, sesudah K03 sampai K08, K09, K13 dan K26 masuk `main` lokal. Yang dibandingkan adalah naskah yang dimainkan, bukan usulan di K01. Kartu tidak diubah.

| Kartu | Yang sekarang dilatih di materi | Cara membaca hasilnya |
|---|---|---|
| B-1 | Rekaman yang kurang RAM dan penyimpanan sekaligus, lalu poster di tes ulang | Tetap. Kartunya memisahkan dua kejadian dengan tulisan galat yang sama, dan itu tidak dilatih |
| B-2 | Catatan susu dan roti, dengan jam simpan | Tetap. Penghapusan dan data yang hanya ada di RAM tidak dilatih |
| B-3 | Panggilan video dan rapat, menutup satu aplikasi dengan syarat | Kemampuannya sama, bendanya lain. Dua keadaan rapat berangkat dari sisa 2 untuk kebutuhan 5, sama dengan B2-3. Kapasitas, aplikasi dan yang dilepas berbeda, jadi hafalan angka tidak menolong |
| B-4 | Pemindai hitam, dengan tebakan AI yang salah | Tetap. Kartunya memberi ucapan orang tanpa daftar yang bisa diperiksa. Dugaan "lambat pasti RAM penuh" tidak dilatih |
| P-01 | Enter di catatan dan obrolan, lalu spasi di tes ulang | Pertanyaan 3 sudah dilatih dua kali dengan benda lain. Catat sebagai transfer dekat |
| P-02 | Empat pola dua lampu, dan pola 10 yang artinya berbeda di HP Raka | Pertanyaan 1 dan 2 sudah dilatih hampir sama. Yang baru hanya pertanyaan 3, pola yang belum diberi arti |
| P-03 | Dua ronde dengan layar 6 yang salahnya di tempat berbeda, lalu tiket dan lift di tes ulang | Ketiga jenis kesalahan sudah dilatih, dan pertanyaan 3 mirip dengan dua ronde itu. Catat sebagai transfer dekat |
| P-04 | Foto asli yang tertimpa edit, lalu salinan di tes ulang | Tertimpa sudah dilatih. Yang baru adalah saran mematikan komputer di pertanyaan 3 |
| J-3 | Tombol "Lihat RAM asli" menulis bahwa delapan kotak itu satuan buatan | Tanyakan apakah peserta membukanya. Kalau ya, jawaban tentang delapan kotak bisa berasal dari sana |

Kesimpulannya, kartu inti masih bisa dipakai untuk menilai situasi baru. P-01 sampai P-04 adalah pelengkap, dan sekarang lebih tepat dibaca sebagai "bisa mengulang dengan benda lain", bukan bukti transfer jauh. Peserta T3 yang mengerjakan tes ulang di aplikasi sudah melihat pola P-03 lebih sering, jadi hitungan ulangnya dicatat di sebelah hasilnya.

Satu batas aplikasi perlu diketahui penilai. Pelajar yang salah, keluar, lalu memulai tes ulang lagi di hari yang sama bisa tetap berhasil mandiri dengan keadaan lain. Jadi "2 dari 2 hari berhasil" bukan bukti bahwa percobaan pertamanya benar.

## Belum diuji

- Protokol ini belum pernah dijalankan, termasuk oleh Bryan.
- Kunci belum ditinjau ahli.
- Lama tiap langkah, batas 90 menit dan jeda satu menit sebelum menawarkan bantuan adalah perkiraan.
- Belum diketahui apakah Bentuk 1 dan Bentuk 2 sama sulitnya.
- Belum diketahui apakah kartu terbaca jelas oleh peserta yang lebih tua atau yang jarang membaca angka.
- Kenetralan naskah belum teruji pada orang.
- Enam sel kemampuan di tabel cakupan tidak punya kasus uji.
- Dugaan "RAM jadi lebih besar" dari pilot K02 tidak disasar kartu mana pun.
- Belum dicoba sendiri bahwa membaca hitungan ulang di menu tidak mencatat sesi.
- Belum ada bentuk kedua untuk kasus pelengkap.
- Tidak ada bukti browser atau HP fisik dari tiket ini. Protokol ini hanya menyangkut pengamatan pelajar, dan pengamatan itu belum ada.
