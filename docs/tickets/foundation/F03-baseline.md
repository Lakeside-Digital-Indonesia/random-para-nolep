# F03 — Ukur biaya rendering awal

**DITUTUP** · 25 Desember 2026, disetujui Bryan. Patokan rendering awal sudah dibuat di F04 dan dipakai P01, P03 dan D03: [patokan performa](../../../apps/learn/tests/performance/baseline.md). Kriteria di bawah tidak dikerjakan terpisah. HP asli tetap belum diukur, itu bagian P06.

**Model yang disarankan** · Flash

Jalankan protokol F04 tanpa mengubah beban uji. Minta Frontier meninjau atribusi biaya GPU.

**Gelombang 7** · Jalur utama

**Prasyarat** · [F04](../../tickets/foundation/F04-browser-tools.md)

**Membuka** · [P01](../../tickets/performance/P01-lifecycle.md)

## Masalah

Angka 12% belum memiliki pembanding yang dapat diulang pada mesin uji sekarang.

**Sengaja tidak dikerjakan** · Mengoptimalkan kode saat merekam baseline.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/canvas-2d.md](../../../docs/canvas-2d.md), [apps/learn/src/lib/glitch.ts](../../../apps/learn/src/lib/glitch.ts), [apps/learn/src/SkillTree.tsx](../../../apps/learn/src/SkillTree.tsx).

**Batas edit** · `docs/design/performance-baseline.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Gunakan SHA aplikasi yang dibekukan sebelum D01.

## Pekerjaan

1. Bekukan commit aplikasi awal.
2. Rekam menu, peta, pan, zoom, materi diam dan interaksi pada build produksi dengan alat F04.
3. Pisahkan kerja JS, layout, paint, raster dan presentasi.

## Kriteria selesai

- [ ] Tiap skenario punya lima run, konfigurasi dan median.
- [ ] Tandai data GPU yang tak tersedia.
- [ ] Bedakan hitungan callback dari frame tampil.
- [ ] Identifikasi tiga biaya terbesar dari trace.
- [ ] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Batasi diff ke dokumentasi dan bukti. Verifikasi tautan, SHA acuan dan langkah reproduksi tanpa mengubah aplikasi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Trace mentah, tabel p95, memori, byte aset dan skrip reproduksi.

- Pemilik, branch dan SHA dasar — belum diisi
- Commit hasil dan lokasi bukti — belum diisi
- Perintah, hasil dan pemeriksaan yang dilewati — belum diisi
- Keputusan, risiko dan tindak lanjut — belum diisi
