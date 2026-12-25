# Q05 — Bandingkan hasil akhir dengan baseline

**Model yang disarankan** · Frontier

Validitas rasio dan perbandingan antarperangkat perlu ditinjau menyeluruh.

**Gelombang 17** · Jalur utama

**Prasyarat** · [Q01](../../tickets/quality/Q01-responsive.md), [Q02](../../tickets/quality/Q02-accessibility.md), [Q03](../../tickets/quality/Q03-playthrough.md), [Q04](../../tickets/quality/Q04-account-flow.md)

**Membuka** · [G04](../../tickets/documentation/G04-report.md)

## Masalah

Perbandingan berbeda DPR dan beban kerja dapat menghasilkan klaim percepatan yang menyesatkan.

**Sengaja tidak dikerjakan** · Mengubah kualitas kandidat atau target uji setelah melihat hasil.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/canvas-2d.md](../../../docs/canvas-2d.md), [apps/learn/package.json](../../../apps/learn/package.json).

**Batas edit** · `docs/design/performance-final.md`, `apps/learn/tests/performance/`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Ulang F03 dan P06 pada commit akhir dengan input dan kualitas sama.
2. Jalankan pemeriksaan build roadmap.
3. Pastikan perbaikan QA sudah diuji kembali.

## Kriteria selesai

- [ ] Menu dan skill tree mencapai target 60 fps pada CPU 6× di layar 60 Hz.
- [ ] Laporkan frame hilang, p95, kerja main thread dibanding patokan 12%, memori dan hasil HP fisik.
- [ ] Catat setiap selisih yang belum selesai.
- [ ] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Batasi diff ke dokumentasi dan bukti. Verifikasi tautan, SHA acuan dan langkah reproduksi tanpa mengubah aplikasi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Tabel rasio dengan satuan, trace awal dan akhir, log tiga perintah dan commit.

- Pemilik, branch dan SHA dasar — koordinator, langsung di `desain-codex`, dari `9489636`
- Commit hasil dan lokasi bukti — [laporan akhir](../../design/laporan-akhir.md)
- Perintah, hasil dan pemeriksaan yang dilewati — `bun run cek` untuk tautan. Tidak ada tes baru, atas persetujuan Bryan: angkanya dari P01, P03, dan `cek --semua` di `b524f86`
- Keputusan, risiko dan tindak lanjut — ditutup 26 Desember 2026 dengan angka yang sudah ada. Patokan 60 fps di CPU 6× belum tercapai untuk cubit, dan dilanjutkan di P06. Kerja thread utama dibanding patokan 12% dan memori HP asli tidak diukur
