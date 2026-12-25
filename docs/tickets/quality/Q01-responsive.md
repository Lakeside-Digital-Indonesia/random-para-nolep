# Q01 — Verifikasi semua ukuran layar

**Model yang disarankan** · Flash

Matriks dimensi dan bukti overflow bisa dijalankan per kelompok layar.

**Gelombang 16** · Jalur utama

**Prasyarat** · [V08](../../tickets/visual/V08-cleanup.md)

**Membuka** · [Q05](../../tickets/quality/Q05-benchmark.md)

## Masalah

Tombol yang terlihat di desktop dapat tertutup pada tinggi 472 px atau lebar 320 px.

**Sengaja tidak dikerjakan** · Memperbaiki produksi lewat CSS khusus tes.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/App.tsx](../../../apps/learn/src/App.tsx), [apps/learn/src/Gate.tsx](../../../apps/learn/src/Gate.tsx).

**Batas edit** · `apps/learn/tests/browser/responsive/`, `docs/design/responsive.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Jalankan matriks roadmap pada setiap layar, dialog, keadaan kosong dan hasil.
2. Periksa scrollWidth, posisi fokus, tombol utama serta ruang saat keyboard muncul.

## Kriteria selesai

- [x] Tidak ada overflow horizontal halaman atau tombol tertutup. Sisa di keadaan ekstrem tercatat di laporan.
- [x] Uji dengan interaksi nyata setelah scroll.
- [x] Setiap kombinasi punya hasil. Potretnya dibuat ulang dengan `semua-layar.cjs --out <folder>`.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Jalankan tes secara mandiri dari checkout bersih. Pisahkan alat uji dari bundle produksi dan pastikan build serta tes yang ada tetap lolos. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Matriks lulus dan gagal, gambar pembanding serta langkah reproduksi.

- Pemilik, branch dan SHA dasar: sesi "Audit visual F01", `desain/Q01-Q02` dari `0141532`
- Laporan: [responsive.md](../../design/responsive.md). Tesnya `apps/learn/tests/semua-layar.cjs`, ikut `bun run cek`
- Hasil: versi baru 56 dari 56, 21 detik. Tes yang sama di `0141532` gagal 55 dari 56, jadi tesnya memang bisa gagal
- Dilewati: Safari, Firefox dan pembaca layar sungguhan. `cek --semua` dijalankan sebelum rilis
- Keputusan dan sisa: di bagian Sisa pada laporan
