# G04 — Susun laporan akhir dan batas bukti

**Model yang disarankan** · Flash

Gabungkan bukti terverifikasi. Frontier meninjau klaim akhir sebelum ditutup.

**Gelombang 18** · Jalur utama

**Prasyarat** · [G02](../../tickets/documentation/G02-architecture.md), [G03](../../tickets/documentation/G03-canvas-guide.md), [Q05](../../tickets/quality/Q05-benchmark.md)

**Membuka** · Akhir jalur

## Masalah

Tanpa indeks bukti Bryan sulit memastikan layar mana yang sudah diuji dan apa yang masih berisiko.

**Sengaja tidak dikerjakan** · Menerapkan usul di luar brief, push atau deployment.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [DESIGN.md](../../../DESIGN.md), [docs/skill-tree.md](../../../docs/skill-tree.md), [docs/canvas-2d.md](../../../docs/canvas-2d.md).

**Batas edit** · `docs/laporan-codex-desain.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Pasangkan gambar F01 dan Q01 untuk setiap jenis layar.
2. Kelompokkan perubahan, tambahan, penghapusan dan alasan.
3. Pisahkan usul yang menyentuh keputusan Bryan dari implementasi.

## Kriteria selesai

- [ ] Setiap klaim tertaut ke tes atau artefak.
- [ ] Sebut yang belum selesai atau belum terbukti termasuk HP.
- [ ] Catat pembersihan server tes dan hasil build Rust worktree.
- [ ] Tidak ada push.
- [ ] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Batasi diff ke dokumentasi dan bukti. Verifikasi tautan, SHA acuan dan langkah reproduksi tanpa mengubah aplikasi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Laporan, indeks artefak dengan commit, hasil pemeriksaan tautan dan status akhir.

- Pemilik, branch dan SHA dasar — koordinator, langsung di `desain-codex`, dari `9489636`
- Commit hasil dan lokasi bukti — [laporan akhir](../../design/laporan-akhir.md)
- Perintah, hasil dan pemeriksaan yang dilewati — `bun run cek` untuk tautan. Tidak ada tes baru, atas persetujuan Bryan: angkanya dari P01, P03, dan `cek --semua` di `b524f86`
- Keputusan, risiko dan tindak lanjut — diringkas jadi satu halaman. Gambar sebelum dan sesudah tidak dipasangkan ulang, karena ada di tiket masing-masing. Server tes sudah mati, build Rust di worktree sudah dihapus, dan tidak ada yang di-push
