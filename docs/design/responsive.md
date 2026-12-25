# Layar dan ukuran yang diuji (Q01)

Diuji di `desain/Q01-Q02`, dari `0141532`, dengan Chromium di laptop. Safari dan Firefox belum dicoba.

## Yang menjaga tiap ukuran

Semua ikut `bun run cek --semua`.

| Kelompok layar | Ukuran | Tekstur dan huruf | Tes |
|---|---|---|---|
| Menu, skill tree, catatan, satu komik, galeri | 1395×700, 942×472, 360×740, 320×568, 568×320 | tiga tekstur, dua ukuran huruf | `responsive/run.cjs` |
| Semua bagian materi web, sebelum dan sesudah dijawab | enam ukuran, sepuluh untuk Muat di HP teman dan Hari ujian | tekstur Penuh, huruf Biasa dan Besar di sebagian ukuran | `lessons/papan.cjs` |
| Letak tugas dan isi palang di semua bagian | delapan ukuran | dua ukuran huruf | `lessons/susunan.cjs` |
| Login, terkunci, tamat, pintu dan hasil ujian, proyek | tujuh ukuran, dan mengetik di atas keyboard HP | dua ukuran huruf | `poster.cjs` |
| Akun, foto, admin, catatan, sesi habis | 320×568, 360×740, 1395×700, sebagian di 640×320 | dua ukuran huruf | `akun.cjs` |
| Kedua komik | HP dan laptop | tiga tekstur, dua ukuran huruf | `penjawab.cjs`, `ramai.cjs` |
| Legenda dan panel skill tree | empat ukuran | dua ukuran huruf | `pohon.cjs` |

Yang dulu bolong sekarang dijaga `semua-layar.cjs`. Tes itu membuka 52 keadaan layar, masing-masing di:

- HP rebah 640×320
- laptop kecil yang di-zoom 200%, jadi 697×350
- 280×653, selebar HP lipat yang ditutup
- huruf browser 150% di HP 360×740
- HP 360×740

Di tiap ukuran, halaman tidak boleh melebar, tulisan tidak boleh terpotong, dan semua tombol harus bisa dipencet dan cukup besar.

## Yang dibetulkan

| Temuan | Sesudahnya |
|---|---|
| Di bawah 300 px halaman bisa digeser ke samping, karena `body` punya lebar minimum | Batasnya dihapus. 280 px bersih |
| Kalau huruf browser di HP dibesarkan, tombol Masuk dan Pengaturan keluar layar | Palang menyusut mengikuti ukuran huruf |
| Tombol Teori cuma 39 px lebarnya | 44 px |
| Tes tidak bisa melihat halaman HP yang melebar. `innerWidth` di mode HP ikut melebar, jadi selisihnya selalu nol. Ini kena `akun`, `poster`, `ujian` dan alat bersama materi | Dibandingkan dengan `clientWidth`. Setelah dibetulkan, keempatnya tetap lolos |

## Sisa, untuk diputuskan Bryan

Tidak ada yang menghalangi pemakaian biasa.

- **Huruf browser 200% di HP.** Hampir semua layar masih bisa dipakai. Di "Tarik sampai lega" bagian 1, tulisan dua pilihannya bertumpuk. Di "Link-nya kosong" dan "Hari ujian" halaman melebar 4 sampai 18 px. Di 150% semuanya bersih.
- **Laptop 942×472 yang di-zoom 200%.** Tinggal 236 px tingginya. Tombol di daftar syarat skill tree tertutup, tapi Versi teks tetap bisa dipakai.
- **Pemberitahuan sesi habis** menutupi sebagian isi di layar yang sangat pendek, sampai salah satu tombolnya dipencet.

## Yang tidak dicoba di sini

- HP asli: menurut Bryan sudah dicoba dan aman, 25 Desember 2026. Model dan browsernya tidak dicatat.
- Safari dan Firefox. Daftar singkatnya ada di [accessibility.md](accessibility.md#kalau-mau-coba-safari-dan-firefox).
