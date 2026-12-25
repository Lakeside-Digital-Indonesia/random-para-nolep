# D03 — Pisahkan tema dari preferensi perangkat

**Model yang disarankan** · Frontier

Perubahan tema menyentuh paint awal, palet canvas dan preferensi.

**Gelombang 6** · Jalur utama

**Prasyarat** · [D02](../../tickets/design/D02-css-modules.md)

**Membuka** · [D05](../../tickets/design/D05-controls.md), [R01](../../tickets/research/R01-reader-theme.md), [P01](../../tickets/performance/P01-lifecycle.md), [D06](../../tickets/design/D06-ornaments.md)

## Masalah

Warna sprite tersimpan di cache sehingga perubahan palet berisiko meninggalkan warna lama.

**Sengaja tidak dikerjakan** · Theme picker publik, tema baru permanen dan perubahan skema preferensi.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/index.html](../../../apps/learn/index.html), [apps/learn/src/lib/settings.ts](../../../apps/learn/src/lib/settings.ts), [apps/learn/src/Top.tsx](../../../apps/learn/src/Top.tsx).

**Batas edit** · `packages/design/themes/`, `apps/learn/src/styles/preferences.css`, `apps/learn/src/lib/palette.ts`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

## Pekerjaan

1. Definisikan palet Original dan token wajib.
2. Pasok palet ke canvas saat berubah.
3. Pertahankan pembacaan preferensi sebelum paint dan data saver tanpa mengubah format simpanan.

## Kriteria selesai

- [x] Uji palet kurang satu token, penggantian palet saat bermain, ukuran besar, gerak mati dan tekstur mati.
- [x] Tidak ada reset input atau warna lama tertinggal di cache.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Daftar token wajib, uji preferensi dan gambar sebelum serta sesudah pergantian.

- **Pemilik** · Claude (koordinator), branch `desain/D03` dari `914c8bd`, port 4690–4699. Hasilnya commit di branch ini yang memuat bagian ini.
- **Token wajib** · `TOKENS` di `apps/learn/src/lib/palette.ts`. Warna khas learn pindah ke `packages/design/themes/original.css`. Warna bersama landing tetap di `tokens/base.css`.
- **Pemakai** · Glitch, potret komik dan antrean “Seribu orang bareng” membaca palet yang sama dengan CSS status skill. `glitch.ts` dan `draw.ts` tidak lagi menulis warna langsung, dan `LEGACY_BASELINE` turun.
- **Preferensi** · `index.html` dan `settings.ts` tidak diubah. Tema dipasang lewat `data-theme`, tanpa pemilih dan tanpa disimpan.

### Hasil uji

| Yang diperiksa | Hasil |
|---|---|
| Kode gambar lama dan baru dengan jam buatan | 240 gambar sama persis: semua status skill, empat zoom, DPR 1 dan 2, bergerak dan mati, semua ekspresi dan tekstur. Satu warna digeser satu angka: 72 beda. |
| `looks.cjs`, semua layar, 1.168 rekaman | Gaya sama di 1.161. Tujuh sisanya margin `penjawab-4`, yang juga berubah kalau build lama dibandingkan dengan dirinya sendiri. |
| Screenshot, 876 gambar | 849 sama persis. Untuk 27 sisanya, rekaman ulang menemukan gambar yang sama persis di kedua build. Pada layar yang direkam ulang, lama lawan lama dan lama lawan baru sama-sama beda di 18 gambar. |
| `tests/palet.cjs` | Lolos: ganti tema di skill tree yang bergerak, yang diam dengan huruf besar tanpa tekstur, komik di tiga tekstur, antrean yang sedang jalan, isian login, dan satu token hilang. |
| Tesnya bisa gagal | Lima kerusakan di salinan terpisah tertangkap: sprite lama, titik halftone lama, antrean mengulang, pesan token hilang, isian terhapus. |

`bun run cek --tanpa-performa` · Semua lolos, 12 pemeriksaan dalam 111 detik. Isinya tautan, tsc, `bun test`, build landing, urutan CSS, judul, ganti tema, tata letak, aksesibilitas, dan sepuluh materi dimainkan utuh. `src/dev/characters/check.cjs` juga lolos.

**Performa** · Dijalankan sendirian dengan `--strict` pada build `5a977aa` dan `914c8bd`, delapan skenario, tiga kali. Keduanya memenuhi semua sasaran.

| Median | `914c8bd` | D03 |
|---|---:|---:|
| Callback saat Gerak Mati | 0 | 0 |
| Cubitan CPU 6x, p95 | 33,4 ms | 16,8 ms |
| Canvas dibuat saat satu cubitan CPU 6x | 47 | 47 |

Pada CPU normal p95 keduanya sekitar 16,7 ms. Selisih di CPU 6x bukan bukti D03 lebih cepat: saat diulang, build D03 juga mencatat 33,4 ms. Ini emulasi, bukan HP asli.

**Belum dijalankan** · Alur akun, yang butuh API tes. `cek --semua` di hasil gabungan.

### Catatan

- Token yang hilang digambar dengan warna teks dan ditulis di console, supaya app tidak mati. `bun test` menggagalkan tema yang tokennya kurang.
- `looks.cjs` sekarang menyebut token yang hanya ada di satu sisi di akhir laporan, bukan menghitungnya sebagai perbedaan di setiap elemen.
- `cek` menjalankan `palet.cjs` untuk berkas yang memakai palet. Pilihan `--tanpa-performa` ditambahkan karena agen lain sedang bekerja.
- `PhotoPicker.tsx` tetap menulis `#07081b`, karena warna itu ikut tersimpan di foto dan tidak boleh berubah mengikuti tema. `Cells.tsx` masih punya satu warna, bagian D06.
- Warna tulisan di atas sel (`--ink`) dan warna lain di `style.css` serta `skin.css` masih langsung. R01 dan V08 perlu melanjutkannya sebelum tema kedua bisa dipakai sungguhan.
