# G03 — Verifikasi panduan Canvas 2D terhadap implementasi

**Model yang disarankan** · Flash

Cocokkan contoh, angka dan path dengan kode serta bukti aktual.

**Gelombang 14** · Jalur utama

**Prasyarat** · [P06](../../tickets/performance/P06-mobile.md)

**Membuka** · [G04](../../tickets/documentation/G04-report.md)

## Masalah

Panduan awal berisi angka sintetis dan perlu dicocokkan dengan implementasi setelah optimasi.

**Sengaja tidak dikerjakan** · Menyatakan simulasi sebagai hasil perangkat nyata atau mengubah renderer.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/canvas-2d.md](../../../docs/canvas-2d.md), [apps/learn/src/lib/glitch.ts](../../../apps/learn/src/lib/glitch.ts).

**Batas edit** · `docs/canvas-2d.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Mulai dari versi awal commit 69993ef.
2. Cocokkan jadwal, cache, palet dan koordinat dengan hasil P03 sampai P06.
3. Bedakan praktik JJ native dari Canvas 2D browser.

## Kriteria selesai

- [x] Jalankan ulang contoh posisi paket serta tes idle.
- [x] Tautkan hasil perangkat yang benar-benar diuji dan beri label angka sintetis.
- [x] Periksa petunjuk di DESIGN.md.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Batasi diff ke dokumentasi dan bukti. Verifikasi tautan, SHA acuan dan langkah reproduksi tanpa mengubah aplikasi. Catat hasil uji di bawah.

## Bukti dan serah terima

- **Pemilik, branch dan SHA dasar** · sesi "Tata letak instruksi dan jawaban soal", `desain/G03-akhir`, dari `36dc21d`. Tahap awalnya di `desain/G03`, sudah digabung.
- **Dicocokkan dengan kode** · Laju 12 Hz, syarat berhenti, batas DPR, 13 lebar sprite, batas 14 px dan 150 px, sasaran `--up`, `treeOf([])` di `show()`, `fly()` 320 ms, transisi potret 480 ms, dan skala 248 atau 320. Semuanya masih sama.
- **Yang diubah** · `Crowd.tsx` belum disebut. Jumlah ekspektasi tes naik dari 20 ke 25. Tabel performa sekarang menyebut bahwa kodenya sudah berubah sesudah diukur. Bagian HP ditulis menurut keterangan koordinator: dicoba Bryan, aman, tanpa angka.
- **Dijalankan ulang** · `packetX` menghasilkan `[20, 20, 120, 220, 220]`. `bun test src/lib/glitch.test.ts src/lib/motion.test.ts` 2 lolos. Simulasi `f02c_glitch_compare.ts` pada daftar kosong: `raf: 0`, `clearRect: 0` di loop dan 2 saat inisialisasi.
- **DESIGN.md** · Petunjuk glitch dan rujukannya ke panduan ini cocok.
- **Belum dijalankan** · Pengukuran performa di browser, karena tidak ada kode yang berubah. Angka HP asli menunggu P06.
