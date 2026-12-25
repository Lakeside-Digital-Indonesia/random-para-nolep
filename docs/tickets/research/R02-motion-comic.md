# R02 — Mainkan satu adegan komik “Siapa yang menjawab?”

**Model yang disarankan** · Frontier

Interaksi harus menjelaskan penyebab kegagalan tanpa mengubah materi yang dimainkan pengguna.

**Gelombang 4** · Jalur utama

**Prasyarat** · [V01](../../tickets/visual/V01-menu.md)

**Membuka** · [F00](../../tickets/foundation/F00-environment.md), [D02](../../tickets/design/D02-css-modules.md), [R03](../../tickets/research/R03-jj-runtime.md)

## Masalah

Referensi manga statis belum membuktikan pengguna paham kenapa HP Dini gagal membuka halaman Raka.

**Sengaja tidak dikerjakan** · Engine umum, editor, format scene, aset baru, skor dan integrasi produksi.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/canvas-2d.md](../../../docs/canvas-2d.md), [apps/learn/src/lessons/penjawab.tsx](../../../apps/learn/src/lessons/penjawab.tsx).

**Batas edit** · `apps/learn/src/dev/comic/`, entri komik di galeri D08, `docs/design/comic-experiment.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Pastikan penilaian menu oleh Bryan tercatat di V01. Gunakan komposisi 02-manga.png dan bagian NoAnswer dari materi sebagai acuan. Gunakan state lokal, bentuk prosedural atau aset yang ada. Hindari memanggil NoAnswer langsung karena jawaban dicatat ke jurnal.
2. Tambahkan tombol **Mainkan Siapa yang menjawab?** di `#/gaya`. Dini membuka halaman dari HP. Setelah pengguna menekan tombol, perlihatkan pesan pergi ke laptop Raka dan balasan kembali.
3. Pengguna menutup laptop Raka dan mencoba lagi dari HP yang sama. Kali ini pesan tidak mendapat jawaban. Tawarkan pilihan penyebab, beri alasan untuk tebakan salah, lalu izinkan pengguna mencoba lagi dan mengulang adegan.
4. Sediakan dialog, instruksi berkotak dan aksi dalam HTML. Buat gerak lokal yang berhenti setiap kali menunggu input. Jangan mengekstrak sistem lintas adegan.

## Kriteria selesai

- [x] Bryan bisa membuka satu tautan dev, bermain dari awal sampai akhir, menjawab salah, memperbaiki jawaban dan mengulang tanpa akun.
- [x] Perlihatkan perbedaan laptop terbuka dan tertutup dengan teks dan visual. Uji sentuh, keyboard, Gerak Mati, reduced motion, jeda tab dan layar 320×568.
- [x] Jurnal dan progres tetap sama. Build produksi bebas dari komik dan rute materi asli tetap bekerja.
- [x] Lampirkan tautan main dengan langkah menjalankan ulang dan bukti interaksi. Screenshot saja tidak cukup.

## Gabung mandiri

- [x] Gabungkan contoh dan akses dev sekaligus bila ada kode. Verifikasi build tanpa modul eksperimen dan buka kembali menu serta materi produksi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Tautan main, rekaman interaksi, gambar awal, tengah, akhir, trace idle dan aktif, biaya aset serta evaluasi penggunaan di HP.

- Codex Frontier · R02 dari 8984a70, dilanjutkan di desain/R02b. Lembar karakter a433894, adegan c544940 dan perbaikan bingkai b5d562f.
- Bryan menyetujui kedua tahap R02b pada 24 Desember 2026, termasuk ekspresi karakter, “KLAK!” dan pose tidur Raka. Persetujuan untuk galeri dev di desain-codex.
- [Mainkan](http://127.0.0.1:4524/?komik=penjawab#/gaya) · [laporan, hasil uji dan bukti](../../design/comic-experiment.md) · [usulan V03b untuk materi asli](../visual/V03b-comic-lesson.md).
- Verifikasi gabungan dengan b328d99 lulus untuk TypeScript, 16 tes Bun, build, 16 kombinasi tampilan, keyboard, simulasi sentuh dan tab, axe dan rute produksi. HP fisik belum diuji.
