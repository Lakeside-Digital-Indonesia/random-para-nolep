# G02 — Dokumentasikan arsitektur frontend dan antipola

**Model yang disarankan** · Flash

Dokumentasikan pola yang sudah diputuskan dan cek semua contoh.

**Gelombang 17** · Jalur utama

**Prasyarat** · [G01](../../tickets/documentation/G01-design-guide.md)

**Membuka** · [G04](../../tickets/documentation/G04-report.md)

## Masalah

Agen baru bisa mengulang pola selector global dan state duplikat tanpa contoh dari kode hasil migrasi.

**Sengaja tidak dikerjakan** · Menambah framework atau lapisan abstraksi melalui tiket dokumentasi.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/main.tsx](../../../apps/learn/src/main.tsx), [apps/learn/src/names.test.ts](../../../apps/learn/src/names.test.ts), [docs/canvas-2d.md](../../../docs/canvas-2d.md).

**Batas edit** · `docs/frontend-architecture.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Petakan arah impor, CSS Modules, token, cascade, preferensi dan kepemilikan state.
2. Gunakan contoh konkret dari hasil migrasi.
3. Bedakan pola wajib dari eksperimen.

## Kriteria selesai

- [x] Pembaca bisa menentukan lokasi gaya baru, kapan mengekstrak komponen, cara menguji pengecualian warna dan kapan menggunakan canvas.
- [x] Semua path dan perintah diverifikasi.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Batasi diff ke dokumentasi dan bukti. Verifikasi tautan, SHA acuan dan langkah reproduksi tanpa mengubah aplikasi. Catat hasil uji di bawah.

## Bukti dan serah terima

- **Pemilik, branch dan SHA dasar** · sesi "Tata letak instruksi dan jawaban soal", `desain/G02`, dari `desain/susulan-G01`.
- **Hasil** · [frontend-architecture.md](../../frontend-architecture.md). Peta foldernya diambil dari impor yang benar-benar ada di `apps/learn/src`, bukan dari rencana. Contoh komponennya `Pane`, dari `4ad8006`.
- **Pemeriksaan** · Tiap path dan SHA di dokumen itu dicari di repo, dan semuanya ada. Perintah `bun test src/design.test.ts` dijalankan dari `apps/learn`. `bun run cek --dari desain/susulan-G01` memeriksa tautannya. Tidak ada tes browser, karena tidak ada kode yang berubah.
- **Belum diuji** · Belum ada agen baru yang mencoba bekerja cuma dari dokumen ini.
- **Arah impor** · Sejak review dijaga `src/imports.test.ts`, tanpa browser, sekitar 10 milidetik. Dibuktikan bisa gagal di kode asli, dua arah: impor `lessons` di `ui/controls/Field.tsx`, dan pengecualian yang tidak dipakai lagi. Keduanya dikembalikan.
