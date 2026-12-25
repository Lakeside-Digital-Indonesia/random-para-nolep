# F01 — Inventaris visual sebelum perubahan

**Model yang disarankan** · Flash

Daftar layar dan bukti visual bisa diperiksa per rute. Serahkan keputusan arah visual ke Frontier.

**Gelombang 6** · Jalur utama

**Prasyarat** · [F00](../../tickets/foundation/F00-environment.md)

**Membuka** · [V02](../../tickets/visual/V02-tree.md), [V03](../../tickets/visual/V03-lesson-pilot.md)

## Masalah

Tanpa gambar pada data yang sama, perubahan desain sulit dibedakan dari perubahan progres.

**Sengaja tidak dikerjakan** · Merombak layar atau mengisi progres pengguna.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/learn-plan.md](../../../docs/learn-plan.md), [apps/learn/src/App.tsx](../../../apps/learn/src/App.tsx), [apps/learn/src/Gate.tsx](../../../apps/learn/src/Gate.tsx).

**Batas edit** · `docs/design/visual-audit.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

**Izin Bryan** · Sebelum bagian yang menyentuh data progres, aturan belajar atau apps/api, tanyakan tindakan spesifik kepada Bryan dan catat persetujuannya.

Gunakan SHA aplikasi yang dibekukan sebelum D01.

## Pekerjaan

1. Bandingkan layar dengan 00-menu-game.png dan 01-brutalism.png di assets-src/learn-concept/styles.
2. Rekam rute, akun, data dan langkah untuk setiap keadaan.

## Kriteria selesai

- [x] Seluruh jenis layar di matriks punya gambar awal yang bisa diulang.
- [x] Kelompokkan keputusan pertahankan, ubah, buang dengan alasan satu baris per butir.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Batasi diff ke dokumentasi dan bukti. Verifikasi tautan, SHA acuan dan langkah reproduksi tanpa mengubah aplikasi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · [Audit visual](../../design/visual-audit.md) memuat indeks gambar, ukuran, rute, preferensi, langkah dan lokasi folder bukti.

- **REVIEW** · Draf oleh Flash (`54fee57`), diperiksa dan dilengkapi Claude, 25 Desember 2026. Branch `desain/F01`, dasar `914c8bd`.
- **SHA acuan bukan sebelum D01.** Gambarnya memotret `914c8bd`, sesudah D01, D02, V01, V03c dan V03d. Cocok sebagai gambar awal untuk V02 dan V03, bukan untuk membandingkan dengan tampilan sebelum D01.
- **Matriks preferensi tidak penuh.** Semua keadaan punya empat ukuran dengan setelan bawaan. Tekstur Mati dengan Huruf Besar hanya untuk menu, skill tree dan satu materi. Kombinasi lainnya bagian Q01.
- **Potret** · 180 PNG dari 45 keadaan, tanpa SKIP atau galat. Delapan keadaan yang tadinya keliru atau kosong sudah diambil ulang dan dilihat satu per satu.
- **Temuan** · 11 cacat nyata dengan ukuran dan tiketnya, 5 soal selera untuk Bryan, 4 temuan draf dihapus. Kotak instruksi di `materi-isi-teori` dan `ujian-soal` ternyata tidak terpotong. Skrip lama memotret saat animasi masuknya belum selesai.
- **Skrip** · Menunggu animasi yang punya akhir, memeriksa dialog dan teks yang diharapkan, dan memainkan bagian terakhir untuk poster tamat.
- **Lolos** · `tsc`, `bun test` 60 tes, tautan di dua dokumen, dan 555 cek tata letak di port 4730 dan 4732.
- **Belum dijalankan** · `bun run cek`, karena memakai port 4740-4759 dan tugas ini dibatasi ke 4730-4739. Yang belum tercakup: aksesibilitas, tes yang memainkan materi, dan uji bahwa alatnya masih bisa gagal. App tidak berubah.
- **Risiko** · Diukur di Chromium, bukan HP asli. Folder bukti ada di luar git dan hanya di laptop ini. Koordinator perlu memasukkan U1 sampai U11 ke tiketnya.

### F01b, perbaikan cacatnya

Diminta Bryan sesudah auditnya selesai, 25 Desember 2026. Branch `desain/F01b`, berisi F01 dan `desain-codex` `60c0023`. Soal selera S1 sampai S5 tidak disentuh.

- `tests/visual-defects.cjs` menemukan 77 cacat di build lama dan 0 di build ini. Sesudah pengukuran lama itu, pemeriksaan nama dipersempit ke skill yang disarankan.
- Lolos: `tsc`, 65 tes unit, 555 tata letak, aksesibilitas, 8 materi web, `penjawab`, `ramai`, ganti tema, urutan CSS, judul di tiap tekstur, alur akun dengan API tes, uji mandiri alat, dan performa. Pinch dengan CPU 6x tetap p95 33 ms.
- Tes akun diperbaiki: satu pertanyaan sudah lama berubah kata, dan judul status sekarang dicari yang terlihat.
- `bun run cek` belum dijalankan karena port 4740-4759 di luar jatah. Isinya dijalankan satu per satu di 4730-4739.
- Belum dicoba di HP asli.
