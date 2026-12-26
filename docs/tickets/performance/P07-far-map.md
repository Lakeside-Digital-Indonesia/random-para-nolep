# P07 — Sederhanakan peta waktu dilihat dari jauh

**Asal** · Bryan, 27 Desember 2026: peta terasa berat di HP murah waktu di-zoom out sampai semua node kelihatan. Disetujui dikerjakan hari itu juga.

**Prasyarat** · [P04](P04-camera.md)

**Batas edit** · `apps/learn/src/SkillTree.tsx`, `SkillTree.module.css`, `lib/glitch.ts` dan tesnya.

## Masalah

Dari jauh tidak ada node yang di luar layar, jadi `cull` tidak menolong. Di skala 0,07 satu skill lebarnya 4,5 px, tapi huruf, tanda dan garisnya tetap digambar lengkap.

## Yang dikerjakan

Detailnya dilepas dua tahap. Batasnya `DOT`, 14 px di layar, yaitu ukuran di mana canvas glitch dari dulu sudah menggambar segi enam sebagai satu gambar polos.

| Tahap | Mulai | Yang dilepas |
|---|---|---|
| `data-dots` | Skill di bawah 14 px (skala 0,22) | Huruf dan tanda di skill |
| `data-bare` | Sub-induk di bawah 14 px (skala 0,13) | Isi sub-induk, garis ke skill, dan garis hubungan yang tidak dipilih |

- Yang sudah lulus biasanya digambar halaman, bukan canvas. Sekarang canvas menggambarnya juga, hanya waktu ia jadi titik.
- Tombolnya tetap di tempat, jadi masih bisa ditekan dan dipilih dari keyboard. Yang sedang dipilih atau mendapat fokus tetap lengkap.
- Bug lama yang ikut beres: dari jauh, nama yang disembunyikan juga hilang dari pembaca layar. Tombol "Instruksi" terbaca ", Waktunya tes ulang". Sekarang namanya ada di `aria-label`.

## Ukuran

Chromium di laptop, 360 × 740 px, dpr 2, CPU 14 kali lebih lambat, tanpa GPU, delapan materi lulus, peta di skala 0,07. Build lama (`d7ce1f6`) dan baru dijalankan bergantian. **Bukan HP fisik.** Melukis dikerjakan CPU di sini dan GPU di HP, jadi angkanya untuk membandingkan, bukan janji.

| | Lama | Baru |
|---|---|---|
| Geser | 15 fps, 67 ms kerja per frame | 24 fps, 41 ms |
| Zoom | 14 sampai 15 fps, 68 sampai 73 ms | 27 sampai 38 fps, 26 sampai 36 ms |

Dicoba dan tidak menolong, jadi tidak dipakai: garis putus-putus jadi garis polos (15 fps), dan `will-change:transform` supaya seluruh peta jadi satu gambar (16 fps).

Sisa kerja per frame waktu digeser terutama melukis dan menyusun layar, sekitar 25 dari 41 ms. Tidak dikejar tanpa HP asli.

## Bukti dan serah terima

Claude · `e5a9e38`, tesnya dibetulkan di `2c41e69`.

- `bun run cek`: 73 pemeriksaan lolos dalam 893 detik, termasuk performa lengkap dan sasaran `pinch-low` (p95 66,7 ms, batasnya 100).
- `BEDA`, 3 jenis, semuanya satu node di tepi layar `pohon-siap-proyek` dengan gerak nyala: ia tidak lagi ditandai di luar layar waktu direkam. Kemungkinan soal waktu, karena beda sejenis di `pohon-jalan` sudah muncul di pemeriksaan `fa313f0`, sebelum perubahan ini. Tidak dibuktikan lebih jauh.
- Tiga aturan CSS barunya tidak terjangkau pembanding itu, karena tidak ada langkahnya yang menjauhkan peta sampai jadi titik. Buktinya foto di 360 dan 1.395 px, dan `tests/pohon.cjs`, yang gagal kalau `aria-label` dicabut.

Belum diuji: HP fisik.
