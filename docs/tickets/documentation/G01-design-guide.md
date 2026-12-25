# G01 — Tulis panduan menyusun layar

**Model yang disarankan** · Frontier

Guideline perlu menyelesaikan perbedaan antara desain dan hasil migrasi.

**Gelombang 16** · Jalur utama

**Prasyarat** · [V08](../../tickets/visual/V08-cleanup.md)

**Membuka** · [G02](../../tickets/documentation/G02-architecture.md)

## Masalah

DESIGN.md masih mengarahkan perubahan tekstur ke skin.css yang akan dilebur.

**Sengaja tidak dikerjakan** · Mengirim materi tiruan ke jalur belajar produksi.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [DESIGN.md](../../../DESIGN.md), [docs/learn-plan.md](../../../docs/learn-plan.md).

**Batas edit** · DESIGN.md, contoh materi tiruan di apps/learn/src/dev/. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Dokumentasikan kapan memilih komponen, contoh benar dan salah, aturan teks serta cara menambah komponen.
2. Susun materi tiruan hanya dari dokumen dan galeri.

## Kriteria selesai

- [x] Materi tiruan punya instruksi, interaksi, respons dan lanjut tanpa aturan gaya duplikat.
- [x] Uji di galeri dan pastikan tidak masuk rute produksi. Galeri sudah punya `dev/ExerciseExample.tsx`, yang cuma dimuat di dev, jadi materi tiruannya tidak dimasukkan ke repo. Diputuskan koordinator.
- [x] Catat alasan perubahan panduan lama.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Gabungkan contoh dan akses dev sekaligus bila ada kode. Verifikasi build tanpa modul eksperimen dan buka kembali menu serta materi produksi. Tidak ada kode yang berubah, jadi build dan rute produksinya sama.

## Bukti dan serah terima

- **Pemilik, branch dan SHA dasar** · sesi "Tata letak instruksi dan jawaban soal", `desain/G01`, dari `0141532`.
- **Hasil** · Tidak ada dokumen baru. `DESIGN.md` mendapat bagian "Putting a screen together". `src/styles/README.md` mendapat jebakan dan kapan warna jadi token. `tests/README.md` mendapat daftar yang dijaga `bun test`.

### Yang diubah dari panduan lama

| Dulu | Kenapa diubah |
|---|---|
| Ujian memakai panel lepas dengan bayangan keras | Sejak V05 ujian ada di papan yang sama |
| Warna didefinisikan di `apps/landing/src/styles/tokens.css` | Berkas itu cuma mengimpor `packages/design`, dan warna learn ada di tema sendiri |
| `a.primary` ada di `base.css` | Tidak ada di sana, dan app belajar memakai `ActionButton` dan `NavLink` |
| Cetakan mesin di `Vectors.tsx` | Berkas itu cuma meneruskan `ui/art` |
| Cara glitch digambar | Sudah ada di `docs/canvas-2d.md`, jadi cukup dirujuk |

### Uji dengan materi tiruan

Satu agent yang belum melihat kodenya menyusun satu latihan cuma dari tiga dokumen itu, galeri, dan berkas yang disebut di dalamnya. Latihannya memakai komponen yang ada, tanpa CSS baru, dan lolos `tsc` pada percobaan kedua. Belum pernah ditampilkan di browser, dan tidak dimasukkan ke repo karena galeri sudah punya contoh latihan (`dev/ExerciseExample.tsx`).

Yang tadinya tidak terjawab dan sekarang ditulis: siapa yang mencatat tebakan, kapan `miss` dan kapan `card`, `.choice` atau `.options`, cara menghubungkan kode dan halaman, cara menulis istilah, dan dari mana mengimpor kontrol. Contoh yang dirujuk juga diganti, dari `WhichAddress` ke `MissingCat` yang memakai lebih banyak bagian.

### Pemeriksaan

`bun run cek` memilih tautan saja, karena cuma dokumen yang berubah, dan tautannya hidup semua. `bun test` 93 lolos. Tidak ada tes browser.

### Tindak lanjut

- **Tiga jebakan belum dijaga tes**: aturan yang separuhnya kalah, `:hover` yang menempel, dan `padding-block` lawan `padding`.

### Susulan, `desain/susulan-G01`

- **Tombol** · Enam berkas (`Ketik.tsx`, `Ingat.tsx`, `Brief.tsx`, `ai.tsx`, `online.tsx`, `bengkel.tsx`) memakai `ActionButton` atau `Submit`. Tujuh layar yang memuatnya dicocokkan dengan `97d368b`: 39 keadaan, 468 tampilan di 1395x700 dan 360x740, dengan hover, fokus, dan tekan. Posisi, ukuran, dan gayanya sama. Yang berbeda cuma dua nilai bawaan komponennya, `max-width:100%` dan `overflow-wrap:anywhere`, dan keduanya tidak mengubah apa pun di layar itu.
- **Link di halaman putih** · Warnanya jadi `--accent-deep`, juga garis fokusnya. Kontras 1,23 jadi 7,59. Contohnya sekarang ada di galeri, Latihan, "Pilihan jawaban". Belum ada materi yang menampilkan link di sana, jadi pelajar belum melihat bedanya. Gambar: `~/.local/share/rpn-bukti/G01/link-banding-hp.png` dan `link-banding-laptop.png`. Bryan menyetujui warnanya, 25 Desember 2026.
- **Belum dijalankan** · `bun run cek`, karena satu baris di `styles/shared/lesson.css` membuatnya memilih semua layar. Itu ikut `cek --semua` sebelum rilis.
