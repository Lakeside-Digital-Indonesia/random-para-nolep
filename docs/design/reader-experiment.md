# Tema Siang dan mode Baca

Percobaan [R01](../tickets/research/R01-reader-theme.md), 25 Desember 2026, di atas `9489636`. Satu kartu asli, "Tag itu bungkus" dari `teori-isi.tsx`, dalam dua tema (Malam, Siang) dan dua tampilan (Papan, Baca). Kodenya ada di branch `desain/R01` (`b184206`), tidak digabung.

**Keputusan: berhenti di sini,** disetujui Bryan 26 Desember 2026. Jangan dijadikan fitur sebelum ada pelajar yang mengeluh susah membaca. Alasannya di bawah.

## Mencobanya

Dari `apps/learn` di branch `desain/R01`, buka `http://127.0.0.1:4780/?kartu=baca#/gaya`, atau tekan "Mode baca" di galeri.

```sh
RPN_API=http://127.0.0.1:4789 bunx vite --host 127.0.0.1 --port 4780 --strictPort
```

## Yang terukur

Jarak dari atas layar ke contoh yang bisa dipencet, sebelum menggulung. Angka tebal berarti contohnya belum kelihatan sama sekali.

| Layar | Papan | Baca | Papan, huruf besar | Baca, huruf besar |
|---|---:|---:|---:|---:|
| 1395×700 | 177 | 603 | 186 | 656 |
| 942×472 | 144 | **584** | 153 | **637** |
| 360×740 | 476 | 692 | 629 | **930** |
| 320×568 | 533 | **831** | **671** | **989** |

Tinggi palang percobaan ikut terhitung di semua angka, jadi yang dibandingkan selisihnya.

- **Mode Baca menjauhkan contohnya.** Kotak perintahnya berbunyi "Baca, lalu pencet contohnya", tapi di lima dari delapan keadaan contohnya di luar layar. Di Papan hanya satu.
- **Tema Siang terbaca.** Tidak ada pelanggaran kontras menurut axe di 32 keadaan. Yang tidak bisa diputuskan axe, judul dan arti istilah, dilihat di gambar.
- **Tidak ada yang mulai dari awal.** Pilihan di contoh tetap, dan bagian yang sedang dibaca tetap di tempatnya, juga lewat Papan yang memuat semuanya sekaligus.
- **Tidak ada yang disimpan,** dan tema lama kembali saat keluar.
- **Build produksi sama persis** dengan dan tanpa percobaan ini, 1.295.681 byte.

## Kenapa berhenti

1. Kartu teorinya cuma tiga kalimat. Mode baca berguna untuk teks panjang, dan di sini harganya adalah contoh yang justru menjelaskan kartunya.
2. Tema Siang baru mengganti 14 dari 80 token. Skill tree, komik, menu, dan poster belum punya pasangannya.
3. Di Siang, tombol utama dan kotak perintah sama-sama biru, jadi aksinya tidak lagi menonjol sendiri. Cyan tidak terbaca di atas putih, jadi perlu warna aksi baru. Bayangan judul di Papan juga jadi keruh.

## Yang masih dugaan

Belum ada pelajar yang mencobanya, dan belum dicoba di HP asli.

- Teks gelap di latar terang mungkin lebih nyaman di ruangan terang.
- Baris yang lebih longgar di Baca mungkin membantu orang yang susah membaca. Kalau benar, jarak baris itu bisa dipindah ke Papan tanpa mode baru.

## Kalau dibuka lagi

Mulai dari tema, bukan mode. Tentukan dulu warna aksi untuk latar terang, lalu isi semua `TOKENS`. Dua hal yang ditemukan di sini akan muncul lagi:

- Dengan Gerak Mati, ukuran yang dibaca tepat sesudah ganti tampilan masih yang lama. `Reader.tsx` menyelesaikan transisinya dulu.
- Papan menggulung ke contoh yang terakhir dipencet setiap ukurannya berubah, termasuk saat ganti tampilan.
