# Q03 — Mainkan sembilan materi sampai selesai

**Model yang disarankan** · Flash

Jalankan langkah per materi sesuai registry dan kumpulkan bukti.

**Gelombang 16** · Jalur utama

**Prasyarat** · [V08](../../tickets/visual/V08-cleanup.md)

**Membuka** · [Q05](../../tickets/quality/Q05-benchmark.md)

## Masalah

Layar pembuka yang benar belum membuktikan 52 bagian dan mainannya dapat diselesaikan.

**Sengaja tidak dikerjakan** · Melewati soal dengan injeksi progres atau mengubah bank kasus.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/lessons/index.ts](../../../apps/learn/src/lessons/index.ts), [docs/skill-tree.md](../../../docs/skill-tree.md).

**Batas edit** · `apps/learn/tests/browser/lessons/`, `docs/design/playthrough.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

**Izin Bryan** · Sebelum bagian yang menyentuh data progres, aturan belajar atau apps/api, tanyakan tindakan spesifik kepada Bryan dan catat persetujuannya.

## Pekerjaan

1. Turunkan daftar bagian dari registry.
2. Mainkan tiap bagian melalui UI, termasuk pilihan salah, bantuan, ulang dan melanjutkan setelah keluar.
3. Rekam kasus acak.

## Kriteria selesai

- [x] Semua 52 bagian awal dan setiap tambahan teruji. Sekarang 58 bagian di 10 materi.
- [x] Laporkan jumlah per materi.
- [x] Pastikan kotak tugas setelah selesai, urutan kunci dan progres setelah reload. Kotak tugasnya cuma diperiksa di materi web, tidak di dua komik.
- [x] Jangan menyuntik kelulusan.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Jalankan tes secara mandiri dari checkout bersih. Pisahkan alat uji dari bundle produksi dan pastikan build serta tes yang ada tetap lolos. Catat hasil uji di bawah.

## Bukti dan serah terima

- **Pemilik, branch dan SHA dasar** · sesi "Tata letak instruksi dan jawaban soal", `desain/Q03-Q04`, dari `092022a`.
- **Tabel dan yang belum terbukti** · [playthrough.md](../../design/playthrough.md).
- **Dicocokkan, tidak diulang** · `lessons/run.cjs`, `penjawab.cjs`, `ramai.cjs` dan `ujian.cjs`, yang lolos di `cek --semua` di `128c37e`.
- **Dijalankan** · `lessons/run.cjs` di 320×568, 942×472 dan 1395×700, karena `cek` cuma memainkan materi web di 360×740. Ketiganya lolos, 48 dari 48 bagian. Kasus acaknya tercatat di `~/.local/share/rpn-bukti/Q03/`, di luar git.
- **Dilewati** · `cek --semua`, karena tidak ada kode yang berubah.
- **Tindak lanjut** · Tidak ada cacat baru. Tidak ada yang butuh keputusan Bryan.

### Ujian dan Gerak Mati

Branch `desain/gerak-mati`, dari `desain-codex` `8b8212b` ditambah tes ujian dari `desain/Q03-ujian` `06445db`.

- **Cacat** · Dengan Gerak Mati, jawaban yang benar ditolak di bagian “Ketik CSS-nya” materi `layar`, dan semua kasus `layar` di Ujian Tampilan dinilai salah. `calm.css` memberi transisi `.01ms` ke semua elemen, jadi `at()` masih membaca lebar lama.
- **Perbaikan** · `apps/learn/src/toys/at.ts` mematikan transisi bingkai selama mengukur.
- **Penjaga** · `tests/lessons/layar.cjs` memainkan bagian itu dengan Gerak Nyala dan Mati, di tampilan HP dan Laptop. `tests/ujian.cjs` memainkan Ujian Tampilan dengan Gerak Mati juga. Kedua selftest menangkap `at()` tanpa perbaikan ini.
- **Hasil** · `bun run cek` lolos, 8 pemeriksaan. `tests/ujian.cjs` lolos 4 skenario dan selftest-nya 11 dari 11, dijalankan terpisah.
- **Belum** · `bun run cek --semua` setelah digabung. Ringkasan hasil terakhir di pintu ujian tersembunyi di HP (`.gate .detail` di `style.css`).

### Review ujian di susunan D10

Branch `desain/ujian-review`, dari `desain/D10-gabung` `dca29e8` ditambah `desain/gerak-mati` `e0beecb`.

- **Penilaian** · Fungsi `ok` semua kasus CSS dicoba dengan jawaban benar dan rusak, Gerak Nyala dan Mati, mulai dari lebar HP dan laptop. Dengan perbaikan `at()` hasil Nyala dan Mati sama. Tanpa perbaikan, yang berbeda hanya jawaban benar kasus `layar`, yang ditolak saat Gerak Mati. Tidak ada jawaban rusak yang jadi diterima.
- **Tes ditambah** · Ujian Tampilan juga dimainkan di 1395×700 dan 942×472, 4 dari 6 lalu 5 dari 6. Skor yang bocor lewat header, `aria-label` atau atribut lain ditangkap, begitu juga `thought` dan `truth` yang salah di jurnal. Selftest 15 dari 15, dengan empat kerusakan baru.
- **`cek`** · Sekarang memainkan ujian kalau ujian, kasusnya, `Scene`, atau bagian yang dipakainya berubah.
- **Diperbaiki** · Kotak judul melar setinggi tombol HP/Laptop di layar lebar, bawaan D10.
- **Hasil** · `bun run cek --tanpa-performa` lolos 14 dari 14 di `21afe26`, termasuk ujian. Percobaan sebelumnya di `056be8e` gagal 5 karena Chromium crash saat memori laptop habis.
- **Belum** · Perilaku di HP fisik, dan mengetik huruf demi huruf. Tesnya mengisi editor sekaligus.
