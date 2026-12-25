# P06 — Uji beban dan respons di HP

**Model yang disarankan** · Flash

Jalankan skenario tetap dan catat perangkat. Eskalasi perubahan metode ke Frontier.

**Gelombang 13** · Jalur utama

**Prasyarat** · [V01](../../tickets/visual/V01-menu.md), [V02](../../tickets/visual/V02-tree.md), [V03](../../tickets/visual/V03-lesson-pilot.md), [P05](../../tickets/performance/P05-assets.md)

**Membuka** · [G03](../../tickets/documentation/G03-canvas-guide.md), [V08](../../tickets/visual/V08-cleanup.md)

## Masalah

Throttle CPU desktop tidak mengukur panas, memori dan respons sentuh HP nyata.

**Sengaja tidak dikerjakan** · Menambahkan node sintetis ke data aplikasi atau menyamakan emulasi dengan HP.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/canvas-2d.md](../../../docs/canvas-2d.md), [docs/skill-tree.md](../../../docs/skill-tree.md).

**Batas edit** · `apps/learn/tests/performance/mobile/`, `docs/design/mobile.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Bandingkan data aktual dengan fixture 100 dan 500 node terpisah.
2. Uji scroll, pinch, menu dan bermain lama.
3. Rekam CPU 6× serta perangkat Android nyata kelas rendah dan menengah.

## Kriteria selesai

- [ ] Catat model, DPR, refresh rate, suhu bila tersedia, p95, memori dan frame hilang tiap beban.
- [ ] Pisahkan target data nyata dari batas stress test.
- [x] Jika perangkat belum tersedia, tandai bagian fisik belum terbukti.
- [ ] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Batasi diff ke skrip ukur, dokumentasi dan bukti. Verifikasi tautan, SHA acuan dan langkah reproduksi tanpa mengubah aplikasi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Trace per perangkat, durasi sesi, batas skala dan temuan yang perlu ditindak.

Claude · `desain/P06` dari `5dd43b3`. Bryan tidak punya HP murah, jadi kelas HP ditiru dengan kalibrasi CPU cara DevTools. Hasil dan batasnya di [docs/design/mobile.md](../../design/mobile.md), datanya di `apps/learn/tests/performance/mobile/`.

- **Hasil.** Kelas menengah 60 fps di semua adegan. Kelas bawah lancar kecuali cubit di peta skill: p95 50 sampai 67 ms.
- **Di luar batas edit.** `scenarios.cjs` sekarang mengekspor `openSkillTree`, `getPaneBox`, `measureWindow`, `performFastPan` dan `pinch`, supaya `ukur.cjs` tidak menyalinnya. Aplikasinya tidak diubah.
- **Belum dikerjakan.** Fixture 100 dan 500 node, bermain lama, memori, dan semua yang butuh HP fisik: model, refresh rate, suhu. Tiga kriteria pertama belum terpenuhi.
- **Pemeriksaan.** `bun run cek` di `5dd43b3` ditambah perubahan ini: tautan, `tsc`, `bun test`, selftest performa dan delapan skenario performa lolos. `cek --semua` belum dijalankan.
- **Tindak lanjut.** Butir 3 di [P04](P04-camera.md) sekarang punya bukti. Sasaran `pinch-6x` di `run.cjs` lebih ringan dari HP kelas bawah di laptop ini. Bryan menyetujui keduanya pada 26 Desember 2026, dan dikerjakan di `desain/P04`.
