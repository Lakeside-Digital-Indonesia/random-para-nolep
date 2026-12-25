# R02b · Halaman Raka

Bryan menyetujui karakter dan adegan pada 24 Desember 2026. Persetujuan mencakup galeri pengembangan. [Mainkan komik](http://127.0.0.1:4524/?komik=penjawab#/gaya) atau [buka lembar karakter](http://127.0.0.1:4524/?komik=karakter#/gaya). Kedua contoh juga tersedia di [galeri](http://127.0.0.1:4524/#/gaya).

## Yang bisa dimainkan

Pemain membuka halaman Raka dari HP Dini, menutup laptop lalu mencoba lagi. Panel mengikuti kejadian. Kamera mendekati laptop, layar terlipat dan muncul tulisan “KLAK!”. Raka tidur. Saat layar HP kosong, Dini kaget. Pilihan salah ditandai × dan warna merah muda, disertai petunjuk. Dini terlihat bingung dan tanda tanyanya tetap di dalam panel. Setelah jawaban benar, pemain bisa mengulang.

Lingkupnya hanya “Kejadian”, bagian pertama materi “Siapa yang menjawab?”. Tiga bagian berikutnya tetap memakai tampilan lama. Prototipe menyimpan tebakan di memori dan tidak memanggil NoAnswer, jurnal atau API. [V03b](../tickets/visual/V03b-comic-lesson.md) mencatat izin terpisah dari Bryan untuk [materi asli](http://127.0.0.1:4531/#/penjawab). Di branch V03b, materi memakai adegan bersama dengan tombol Lanjut dan pencatatan progres, sedangkan galeri tetap memakai Main lagi tanpa pencatatan.

## Cara kerja

R02 awal memakai empat gambar AVIF. R02b mengganti semuanya dengan karakter Canvas 2D dari koordinat vektor dan pose numerik. Tidak ada berkas gambar karakter yang dimuat oleh adegan. Biaya aset gambar karakter baru 0 byte. Dialog, instruksi, pilihan dan umpan balik tetap HTML. Perangkat digambar dengan SVG, kamera memakai transform CSS pada wadah panel. Gerak Mati dan reduced motion menampilkan hasil akhir tanpa menunggu. Saat menunggu pemain tidak ada loop gambar.

## Uji ulang

Dari apps/learn dengan dependensi terpasang, pastikan port 4524, 4525 dan 4624 kosong sebelum menyalakan server. Gunakan terminal terpisah untuk dev dan preview. Biarkan port API 4624 kosong.

```sh
bunx tsc --noEmit
bun test
RPN_API=http://127.0.0.1:4624 bun run build
RPN_API=http://127.0.0.1:4624 bun run dev --host 127.0.0.1 --port 4524 --strictPort
RPN_API=http://127.0.0.1:4624 bun run preview --host 127.0.0.1 --port 4525 --strictPort
```

Jalankan skrip berikut secara berurutan. Gunakan R02_DEV_PORT untuk mengganti port dev pada tes adegan. Rekaman membutuhkan FFmpeg Playwright.

```sh
node src/dev/characters/check.cjs /tmp/rpn-r02b
node src/dev/comic/check.cjs /tmp/rpn-r02b/scene
node src/dev/comic/check.cjs /tmp/rpn-r02b/scene perf
node src/dev/comic/check.cjs /tmp/rpn-r02b/scene record
```

## Bukti

- Hasil gabungan diuji di Chromium 152 pada 320×568, 360×740, 942×472 dan 1395×700, dengan huruf biasa/besar dan Tekstur Penuh/Mati. Tes mencakup dua tebakan salah, koreksi, ulang, keyboard, sentuhan simulasi, Gerak Mati, reduced motion, simulasi tab tersembunyi dan rute produksi. Pemeriksaan axe WCAG 2 A/AA dan 2.1 AA mencakup enam keadaan pada empat ukuran.
- Hasil pengukuran R02b sebelum koreksi bingkai ada di [catatan teknis](../../apps/learn/src/dev/characters/README.md). Pada 360×740, DPR 2 dan CPU 6× tidak ada gambar ulang selama sepuluh detik menunggu jawaban. HP fisik belum diuji.
- Bukti lokal di ~/.local/share/rpn/design/R02b/scene/ memuat index.html, main.mp4, gambar dan trace. Screenshot setelah koreksi tanda tanya ada di ~/.local/share/rpn/design/R02b/integration/.
