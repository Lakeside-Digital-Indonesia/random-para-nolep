# F04 — Sediakan tes browser yang dapat diulang

**Model yang disarankan** · Frontier

Isolasi target, alat ukur dan hasil negatif menjadi dasar seluruh QA.

**Gelombang 6** · Jalur utama

**Prasyarat** · [F00](../../tickets/foundation/F00-environment.md)

**Membuka** · [F03](../../tickets/foundation/F03-baseline.md)

## Masalah

Skrip lama di direktori sementara memakai dependency dari proyek lain.

**Sengaja tidak dikerjakan** · Mengganti test runner aplikasi atau menambah dependensi produksi.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/package.json](../../../apps/learn/package.json), [apps/learn/vite.config.ts](../../../apps/learn/vite.config.ts), [docs/canvas-2d.md](../../../docs/canvas-2d.md).

**Batas edit** · `apps/learn/tests/browser/`, `apps/learn/tests/performance/`, `apps/learn/package.json`, bun.lock. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Siapkan Playwright, axe, capture dan trace dengan URL lokal yang eksplisit.
2. Gunakan dependency repo.
3. Pisahkan tes browser dari penemuan otomatis bun test.

## Kriteria selesai

- [x] Dari checkout bersih, rekam menu dan skill di dua ukuran.
- [x] Tes gagal jika fixture melebar atau punya tombol tanpa nama.
- [x] Tolak target port Bryan dan bersihkan konteks tes.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Jalankan tes secara mandiri dari checkout bersih. Pisahkan alat uji dari bundle produksi dan pastikan build serta tes yang ada tetap lolos. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Perintah instalasi, run, contoh kegagalan dan struktur artefak.

- **DONE** · Flash membuat F04-A, F04-B dan P03-A dari `e8b3476`. Claude merevisinya di `desain/F04-revisi` dari `8984a70`, atas permintaan Bryan. Dikerjakan sebelum F00, dengan API yang diblokir dan `localStorage` tiruan.
- Cara menjalankan ada di [apps/learn/tests](../../../apps/learn/tests/README.md). Lokasinya `apps/learn/tests/`, bukan `tests/browser/`.
- `selftest.cjs` memasang delapan kerusakan sengaja dan memastikan alatnya gagal, memastikan halaman sehat lolos, dan memastikan port 4500 serta 4600 ditolak.
- Hasil: 555 cek tata letak di lima ukuran lolos, dan nol temuan aksesibilitas di 36 keadaan galeri serta lima layar. Perbaikan app yang ikut: tombol pengaturan 44 px di semua layar, tautan header minimal 44 px, tulisan di panggung materi dan "sambil main" ikut Huruf Besar, dan panggung materi berhenti bertransisi saat perangkat minta gerak dikurangi.
- Belum: HP asli, pembaca layar sungguhan, dan kontras saat glitch bergerak.
