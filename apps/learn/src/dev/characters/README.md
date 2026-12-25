# R02b · Lembar karakter

Tahap 1 tersedia di [galeri dev](http://127.0.0.1:4524/?komik=karakter#/gaya). Dari apps/learn jalankan perintah berikut saat port kosong.

```sh
RPN_API=http://127.0.0.1:4624 bun run dev --host 127.0.0.1 --port 4524 --strictPort
```

Di terminal kedua, jalankan terpisah agar beban pengukuran tidak bercampur.

```sh
node src/dev/characters/check.cjs /tmp/rpn-r02b
node src/dev/characters/check.cjs /tmp/rpn-r02b perf
```

Semua bagian karakter digambar dari koordinat lokal Canvas 2D. Raka memakai headphone dan hoodie, Dini memakai pita dan kerah pelaut. Tinta dan kertas memakai dua warna lokal agar blok hitam dan sorotan mata konsisten di kedua panel. Pola titik dibuat dari dua lingkaran pada tile canvas di memori. Tombol contoh menampilkan potret statis yang digambar dengan fungsi yang sama.

Setiap transisi memakai pose awal, target dan waktu lokal 0–480 ms. Input baru memulai transisi dari pose yang sedang terlihat. Saat diam hanya perubahan ukuran, pengaturan atau input yang dapat memicu gambar baru. Gerak Mati atau reduced motion langsung menyelesaikan transisi.

## Bukti pengukuran lokal

Chromium 152.0.7977.82, 360×740, DPR 2, Tekstur Penuh, CPU 6×. Pada 10 detik diam tercatat nol pemanggilan clearRect di dua kanvas utama. Lima transisi menghasilkan 42, 42, 44, 46 dan 48 gambar ulang total per pasangan. Interval awal gambar pasangan berikutnya memiliki median 21,8 ms dan p95 26,9 ms. Ini satu pengukuran di browser desktop dengan pelambatan CPU. Angka tersebut belum membuktikan 60 fps atau kinerja HP fisik.

Artefak di ~/.local/share/rpn/design/R02b/ mencakup trace.json, samples.json, layout.log dan screenshot. Hentikan server review dengan systemctl --user stop rpn-r02b. Tahap 1 disetujui Bryan. Lihat catatan tahap 2 di bawah.

## R02b · Tahap 2

[Mainkan Halaman Raka](http://127.0.0.1:4524/?komik=penjawab#/gaya). Versi ini memakai karakter Canvas di kedua sisi panel perangkat. Kamera memakai transform CSS pada wadah perangkat. Saat laptop ditutup, layar bergerak ke arah engsel. Saat HP kosong, panel menampilkan reaksi Dini dan ketiga pilihan. Penjelasan lengkap baru muncul sesudah jawaban benar.

Dari apps/learn, jalankan dev seperti di atas. Untuk uji regresi jalankan build dan preview di terminal lain.

```sh
RPN_API=http://127.0.0.1:4624 bun run build
RPN_API=http://127.0.0.1:4624 bun run preview --host 127.0.0.1 --port 4525 --strictPort
```

```sh
node src/dev/comic/check.cjs /tmp/rpn-r02b/scene
node src/dev/comic/check.cjs /tmp/rpn-r02b/scene perf
node src/dev/comic/check.cjs /tmp/rpn-r02b/scene record
```

Bukti lokal di ~/.local/share/rpn/design/R02b/scene/index.html. Rekaman memakai FFmpeg. Chromium 152, 360×740, DPR 2, CPU 6×, Tekstur Penuh, Gerak Nyala. Setelah transisi selesai, tidak ada gambar ulang selama 10 detik di pertanyaan dan 600 ms di setiap titik tunggu lainnya. Untuk reaksi kaget Dini, median interval antarawal gambar 16,5 ms dan p95 19,4 ms dari 29 gambar. Angka ini berasal dari pemanggilan clearRect di satu sesi emulasi, bukan pengukuran presentasi frame di HP fisik.
