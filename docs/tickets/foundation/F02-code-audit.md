# F02 — Petakan utang CSS dan komponen

**Model yang disarankan** · Flash

Penghitungan dan pemetaan referensi punya sumber yang bisa dicocokkan langsung.

**Gelombang 1** · Jalur utama

**Prasyarat** · Tidak ada

**Membuka** · [D02](../../tickets/design/D02-css-modules.md)

## Masalah

style.css dan skin.css saling menimpa dan nama kelas pernah merusak dua materi.

**Sengaja tidak dikerjakan** · Memindahkan selector atau menghapus kelas selama audit.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/main.tsx](../../../apps/learn/src/main.tsx), [apps/learn/src/names.test.ts](../../../apps/learn/src/names.test.ts), [apps/landing/src/styles/tokens.css](../../../apps/landing/src/styles/tokens.css).

**Batas edit** · `docs/design/code-audit.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Hitung warna, ukuran huruf, selector lintas layar, animasi dan nilai di canvas.
2. Petakan duplikasi Form, Scene, Panel dan toys ke pemilik yang dituju.

## Kriteria selesai

- [x] Angka bisa dihasilkan ulang dengan perintah tercatat.
- [x] Setiap konflik punya contoh pemakai dan urutan migrasi.
- [x] Bedakan CSS milik pelajar dari UI RPN.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Batasi diff ke dokumentasi dan bukti. Verifikasi tautan, SHA acuan dan langkah reproduksi tanpa mengubah aplikasi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Tabel sumber, pemakai, risiko dan tujuan tiap kelompok.

- Audit awal di ea8368f. Lampiran Flash dari 0c51438, 228fbad dan 400c731 dikonsolidasikan di desain/F02-review.
- [Ringkasan dan bukti](../../design/code-audit.md). Perbaikan CSS 63f3711 diuji sebelum dan sesudah dengan `bun run build && node tests/texture-headings.cjs` di apps/learn.
- Keempat simulasi di docs/design/simulations dijalankan dengan Bun. Angka waktu bervariasi. Review browser berasal dari Claude melalui Bryan. Reproduksi trace zoom dan tes HP fisik masih menjadi tugas P03 dan P06.
