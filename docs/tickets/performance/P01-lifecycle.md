# P01 — Hentikan animasi yang tidak diperlukan

**Model yang disarankan** · Frontier

Penjadwalan, pembatalan dan resume harus bebas kondisi balapan.

**Gelombang 8** · Jalur utama

**Acuan** · Bryan mendahulukan P01 dan P03 memakai [baseline F04](../../../apps/learn/tests/performance/baseline.md) dan preferensi yang ada. F03 dan D03 tetap tiket terpisah.

**Membuka** · [D06](../../tickets/design/D06-ornaments.md), [P03](../../tickets/performance/P03-glitch.md)

## Masalah

Loop yang tetap terjadwal saat gerak mati membuang kerja dan bisa hidup ganda saat mount ulang.

**Sengaja tidak dikerjakan** · Scheduler global untuk semua layar atau perubahan aturan progres.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/canvas-2d.md](../../../docs/canvas-2d.md), [apps/learn/src/lib/settings.ts](../../../apps/learn/src/lib/settings.ts).

**Batas edit** · `apps/learn/src/lib/motion.ts`, `apps/learn/src/lib/motion.test.ts`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Buat mekanisme kecil untuk visibility, reduced motion dan izin gerak.
2. Batalkan frame yang tertunda saat berhenti.
3. Pisahkan izin gerak dari pembaruan statis karena input.

## Kriteria selesai

- [x] Uji mulai dua kali, pause, tab tersembunyi, ganti preferensi, resume dan unmount.
- [x] Jam uji membuktikan maksimal satu jadwal aktif dan nol callback berulang saat dihentikan.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Hitungan callback, listener dan hasil uji waktu lokal.

Codex · desain/P01 dari b328d99 · implementasi 11d614d. Jam sintetis 600 langkah 60 Hz menghasilkan 120 draw, maksimal satu frame terjadwal dan nol setelah pause atau stop. Setelah stop, kedua event tidak menggambar lagi. TypeScript, 17 tes Bun, build dan tes stiker Chromium lulus. P01 hanya menambah fungsi dan tes. P03 menghubungkan fungsi ke canvas dan menguji perubahan tampilan di browser.
