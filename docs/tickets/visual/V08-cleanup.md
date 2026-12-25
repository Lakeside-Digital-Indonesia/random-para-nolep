# V08 — Lebur skin.css dan hapus gaya ganda

**Model yang disarankan** · Frontier

Penghapusan CSS global membutuhkan penelusuran lintas layar.

**Gelombang 15** · Jalur utama

**Prasyarat** · [V05](../../tickets/visual/V05-exam-project.md), [V06](../../tickets/visual/V06-account-admin.md), [V07](../../tickets/visual/V07-lessons.md), [P06](../../tickets/performance/P06-mobile.md)

**Membuka** · [Q01](../../tickets/quality/Q01-responsive.md), [Q02](../../tickets/quality/Q02-accessibility.md), [Q03](../../tickets/quality/Q03-playthrough.md), [Q04](../../tickets/quality/Q04-account-flow.md), [G01](../../tickets/documentation/G01-design-guide.md)

## Masalah

Selama dua stylesheet lama aktif, urutan import masih bisa mengubah tampilan komponen baru.

**Sengaja tidak dikerjakan** · Pembersihan logika aplikasi atau penghapusan pengecualian sah.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/main.tsx](../../../apps/learn/src/main.tsx), [apps/learn/src/names.test.ts](../../../apps/learn/src/names.test.ts).

**Batas edit** · `apps/learn/src/style.css`, `apps/learn/src/skin.css`, `apps/learn/src/main.tsx`, modul tujuan dan daftar sementara D09. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Dari V03

- Hapus `ON_BOARD` di `src/lessons/Scene.tsx` dan prop `board`, `frame`, `layout` di `Frame` setelah semua materi, Bengkel dan ujian ada di papan.
- Sejak V07 semua materi web ada di papan. Kerangka lama tinggal dipakai ujian dan “Siapa yang menjawab?”.
- `options`, `stack`, `desk`, `case`, `disk`, kartu teori, `lost` dan `real` hanya dipakai di papan, tapi bentuk dasarnya masih di `style.css` dan ditimpa `Board.module.css`. Satukan di papan.
- Latar dan centang kotak instruksi yang selesai (`.todo[data-done] .instruction`) masih datang dari `style.css`, juga di papan. Pindahkan ke `Board.module.css` dulu sebelum aturan lama dibuang.

## Pekerjaan

1. Pindahkan aturan yang masih hidup ke pemilik akhir.
2. Hapus impor dan file skin.css serta pengecualian migrasi.
3. Cocokkan katalog dengan komponen bersama yang tersisa.

## Kriteria selesai

- [x] Pencarian impor skin.css kosong.
- [x] Tes token dan isolasi kelas lolos tanpa daftar utang sementara. `LEGACY_BASELINE` kosong.
- [x] Bandingkan build CSS dan gambar seluruh keluarga layar.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

- **Pemilik, branch dan SHA dasar** · sesi "Tata letak instruksi dan jawaban soal", `desain/V08`, dari `34c7c81`.
- **P06** · Tercatat sebagai prasyarat, tapi V08 jalan dulu karena pekerjaan performa besar dikerjakan paling akhir. Performa tidak boleh mundur menurut `cek`.
- **Daftar yang dihapus** · [V08-removed.md](V08-removed.md).

### Tahapan

| Commit | Isi |
|---|---|
| `0dfd1ad` | Aturan yang tidak dipakai layar mana pun dan deklarasi yang selalu kalah dihapus |
| `365ad50` | "Kunci jawaban" di ujian memakai `ActionButton`, jadi kursornya ikut menunggu |
| `738465d` | − dan + di kode tetap terbaca waktu disorot atau sesudah diketuk |
| `f2f1b9f` | Warna mentah jadi token dengan nilai yang sama |
| `e174a5d` | Isi `style.css` dan `skin.css` pindah ke pemiliknya, dua berkasnya hilang |
| `cc342d0` | Gaya bersama masuk `@layer shared`, jadi modul selalu menang |
| `43ab95c` | Strip di galeri mendapat gayanya lagi |
| `a43e85b` | Lima beda yang ditemukan sesudah review dikembalikan |

### Perubahan tampilan yang disengaja

− dan + di baris kode. Aturan lama menggelapkan tandanya untuk latar terang, tapi latarnya sudah diambil papan. Kontrasnya 1,18, dan di HP menempel sesudah diketuk. Sekarang 16,16 waktu disorot di laptop dan 15,02 sesudah diketuk di HP. Bryan sudah menyetujui gambarnya. Gambar: `~/.local/share/rpn-bukti/V08/tombol-angka/`.

### Cara membandingkan

Dua build dibuka berdampingan: `34c7c81` dan yang baru. Keduanya diberi langkah yang sama, lalu posisi, ukuran, dan gaya tiap kotak dicocokkan, termasuk `::before` dan `::after`. Tiap keadaan dilihat biasa, disorot, difokus, ditekan, dan dengan gerak dikurangi.

- **Bukti sebaliknya** · Tiga aturan diubah dengan sengaja di salinan: warna galat digeser satu angka, warna hover tombol, dan jarak daftar tujuan 10 px jadi 11 px. Ketiganya ketahuan.
- **Yang tidak dihitung beda** · `gap`, `align-items` dan sejenisnya di kotak yang tidak menata isinya, `gap:normal` dan `gap:0`, serta warna garis yang tebalnya nol. Ketiganya tidak terlihat.
- **33 beda di putaran pertama tahap 1** · Semuanya hilang waktu diulang, dan tidak satu pun datang dari aturan CSS. Gambarnya diambil sebelum halamannya diam. Centang tujuan baru muncul 350 ms sesudah pratinjau berubah. Skala pratinjau dan layar yang ditarik dihitung skrip dari ukuran wadahnya. Penunjuk di skill tree dipindah skrip lagi sesudah ukuran layar berubah. Beberapa panel sedang di posisi scroll yang berbeda. Sekarang alatnya mengembalikan scroll ke atas, lalu melihat lagi sampai lima kali.
- **Kotak komik** · `margin:auto` sempat dilaporkan 0 di satu build dan 132,5 px di build lain, padahal posisinya sama. Dugaan reviewer benar: itu hitungan tata letak lama yang disimpan Chromium. Sesudah halaman dipaksa menyusun ulang sebelum dibaca, kedua build sama.

### Hasil terakhir

`a43e85b` dibandingkan dengan `34c7c81`.

| Pemeriksaan | Cakupan | Hasil |
|---|---|---|
| Gambar, semua layar | 131 layar, 429 keadaan, 12.012 tampilan. 1395x700, 942x472, 360x740, 320x568, dan enam ukuran tepi. Tekstur Penuh, Ringan, Mati. Gerak Nyala dan Mati. Huruf Biasa dan Besar. | Tiga hal di bawah |
| Gambar, galeri | 6 kelompok, 32 keadaan, 384 tampilan | Cuma − dan + |
| Aturan pemenang, tahap 1 | 131 layar, 165 kombinasi ukuran | Cuma − dan +, tombol ujian, dan penunjuk skill tree yang dimunculkan skrip |
| Aturan pemenang, pemindahan | Sama, terhadap `f2f1b9f` | Tidak ada beda yang terlihat |

Elemen yang gaya akhirnya berubah:

1. Tombol − dan + di kode waktu disorot. Disengaja.
2. Tombol di papan ujian: `max-width` dari `none` jadi `100%`, bawaan `ActionButton`. Posisi dan ukurannya sama.
3. Letak canvas skill tree di 28 tampilan, sebagian besar sesudah memilih skill terkunci. Itu soal waktu, bukan aturan CSS, dan buktinya di bawah.

#### Bukti untuk canvas skill tree

Pembandingnya memaku `.world` ke satu posisi di kedua build sebelum membaca, sedangkan canvas tidak. Jadi node-nya pasti sama, dan cuma canvas yang tercatat. Diukur lagi tanpa dipaku, dengan langkah yang sama, 224 tampilan tiap putaran:

| Putaran | `34c7c81` lawan `34c7c81` | `34c7c81` lawan `a43e85b` |
|---|---|---|
| 1 | 4 beda | 5 beda |
| 2 | 3 beda | 30 beda |
| 3 | 30 beda | 3 beda |

Di putaran dengan 30 beda, `.world` dan canvas selalu bergeser bersama di 28 tampilan sesudah "terkunci". Petanya berhenti di salah satu dari dua tempat, `translate(339.6px, 778.574px)` atau `translate(339.175px, 800.674px)`, dan keduanya muncul di versi lama lawan versi lama. Sisanya tinggi panel, peta, dan letak tombol yang dibaca sebelum halamannya diam, dan itu juga muncul di kedua pasangan. Kenapa petanya bisa berhenti di dua tempat belum dicari. Itu sudah ada sejak `34c7c81`, dan tidak dikerjakan di V08.

### Tes-diri

Di `edd0691`, paket ujian dan paket alat lolos. Paket materi punya dua kesalahan sengaja yang basi sejak V05 (`16fe864`): teks yang digantinya di `useChosenLine.ts` sudah tidak ada, jadi tidak ada yang rusak. Keduanya disesuaikan di `desain/susulan-V08`, dan tes-dirinya sekarang menyebut sendiri kesalahan yang tidak lagi cocok dengan sumbernya. Ke-23 kasusnya lolos, dijalankan dalam dua bagian karena batas memori 3 GB.

Kombinasi tekstur, gerak, dan huruf di pencocokan gambar adalah tiga pasangan, bukan kedua belasnya: Penuh, Nyala, Biasa; Mati, Mati, Besar; dan Ringan, Mati, Biasa. Alasannya waktu, dan ketiga tekstur sudah ikut dihitung di pemeriksa aturan.

### `bun run cek` di `a43e85b`

22 pemeriksaan dalam 512 detik, 21 lolos. Yang gagal "judul di tiap tekstur": halaman contohnya memuat `.listed h1`, judul yang tidak ada di app. Versi teks skill tree cuma punya judul untuk pembaca layar, di luar `.listed`. Contoh itu dihapus dari `texture-headings.cjs`, dan tesnya lolos lagi. Waktu aturan yang menyembunyikan tinta di Ringan dan Mati dicabut dari salinan build, tesnya gagal seperti seharusnya.

Performa lolos semua: tidak ada tugas panjang di Gerak Nyala, dan p95 tiap frame 16,7 sampai 16,8 ms.

Belum dijalankan: alur akun dengan API tes, dan `bun run cek --semua` di hasil gabungan.

### Ukuran CSS

| | `34c7c81` | V08 |
|---|---|---|
| Aturan | 1.930 | 1.741 |
| Deklarasi | 5.008 | 4.600 |
| CSS build | 155,6 kB, gzip 32,9 kB | 155,4 kB, gzip 31,0 kB |
| Kelas global | 199 | 121 |

Angka V08 dihitung di `cc342d0`. Build-nya hampir tidak mengecil karena nama kelas modul lebih panjang.

### Yang ditemukan sesudah review

Reviewer menghitung dua beda dari kaskade yang belum kulaporkan di `cc342d0`. Tidak ada penyaring yang membuangnya: layar atau ukurannya memang belum kubuka. Sesudah dibuka, pembanding menemukan keduanya, dan masih ada tiga lagi. Semuanya sudah dibetulkan supaya sama dengan `34c7c81`.

| Beda | Di mana | Sebab |
|---|---|---|
| Jarak tawaran "Simpan progres ini?" 12 jadi 8 px | Poster tamat sebagai tamu | Sejak ada lapisan, `.offer` di modul menang dari aturan bersama |
| Jarak poster 14 jadi 8 px | Lebar 700 px ke atas, tinggi 520 px ke bawah | `.gate .form` digabung ke tempat pertamanya, jadi aturan jendela pendek sesudahnya hidup lagi |
| Hal yang sama di semua formulir akun | Ukuran yang sama | Sama |
| Palang jawaban menempel dan menutupi soal | Lebar 699 px ke bawah, tinggi 479 px ke bawah, misalnya HP rebah | Aturan media berdiri sebelum aturan biasa dengan pemilih yang sama |
| Kepala halaman contoh muncul lagi | Lebar 700 px ke atas, tinggi 640 px ke bawah | Sama |

Karena sepuluh ukuran contoh tidak cukup, ada pemeriksa kedua. Ia tidak menggambar apa pun. Untuk tiap elemen ia menghitung aturan mana yang menang, di 165 kombinasi lebar dan tinggi, satu untuk tiap celah di antara batas media, dengan hover, fokus, dan tekan, ditambah dua dengan gerak dikurangi. Yang tidak dihitungnya: `@container`, dan `hover:none`.

### Tidak terjangkau

- Animasi di tengah jalan. Semua animasi dibatalkan sebelum dilihat, jadi yang dicocokkan nama, lama, dan jedanya.
- Browser selain Chromium, dan HP asli.
- Aturan yang tidak pernah tampil di keadaan mana pun, jadi disimpan tanpa bukti tampilan: `.warn`, `.world .light.join`, `.world[data-far] .name`, kucing di samping bagian, `.proven`, `.about .quiet`, `.address .path [data-done] b`, `.try .real` di HP, `.tease`, kepala panel "Tes ulang" untuk bagian, dan kotak "Lewat ujian" di deretan kepala panel.
