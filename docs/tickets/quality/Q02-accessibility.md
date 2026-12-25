# Q02 — Verifikasi aksesibilitas dan gerak

**Model yang disarankan** · Flash

Jalankan axe dan skenario keyboard terstruktur. Eskalasi masalah fokus lintas layar.

**Gelombang 16** · Jalur utama

**Prasyarat** · [V08](../../tickets/visual/V08-cleanup.md)

**Membuka** · [Q05](../../tickets/quality/Q05-benchmark.md)

## Masalah

Pemeriksaan visual saja tidak menemukan fokus terjebak, label hilang atau kontrol khusus pointer.

**Sengaja tidak dikerjakan** · Mengabaikan pelanggaran axe atau mengubah aplikasi dalam commit QA.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [DESIGN.md](../../../DESIGN.md), [apps/learn/src/lib/settings.ts](../../../apps/learn/src/lib/settings.ts).

**Batas edit** · `apps/learn/tests/browser/accessibility/`, `docs/design/accessibility.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Jalankan axe setelah setiap keadaan stabil.
2. Selesaikan navigasi, modal, drag, peta dan soal dengan keyboard.
3. Uji preferensi sistem saat aplikasi terbuka.

## Kriteria selesai

- [x] Nol pelanggaran axe di seluruh cakupan.
- [x] Fokus terlihat dan kembali dengan benar.
- [x] Kontrol canvas punya alternatif HTML.
- [x] Gerak Mati dan reduced motion sama-sama menghentikan efek.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Jalankan tes secara mandiri dari checkout bersih. Pisahkan alat uji dari bundle produksi dan pastikan build serta tes yang ada tetap lolos. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Versi axe, daftar layar, hasil keyboard manual dan rekaman pergantian gerak.

- Pemilik, branch dan SHA dasar: sesi "Audit visual F01", `desain/Q01-Q02` dari `0141532`
- Laporan: [accessibility.md](../../design/accessibility.md). Tesnya `apps/learn/tests/semua-layar.cjs`, ikut `bun run cek`
- Hasil: versi baru 56 dari 56, 21 detik. Tes yang sama di `0141532` gagal 55 dari 56, jadi tesnya memang bisa gagal
- Dilewati: Safari, Firefox dan pembaca layar sungguhan. `cek --semua` dijalankan sebelum rilis
- Keputusan dan sisa: di bagian Sisa pada laporan
