# D02 — Isolasi gaya per komponen

**Model yang disarankan** · Frontier

Urutan cascade lama dan baru berisiko merusak layar lain.

**Gelombang 5** · Jalur utama

**Prasyarat** · [D01](../../tickets/design/D01-tokens.md), [F02](../../tickets/foundation/F02-code-audit.md), [R02](../../tickets/research/R02-motion-comic.md)

**Membuka** · [D03](../../tickets/design/D03-theme-contract.md), [D04](../../tickets/design/D04-type-layout.md)

## Masalah

Selector global materi dan menu bisa mengenai elemen yang namanya sama.

**Sengaja tidak dikerjakan** · Migrasi seluruh CSS dan penghapusan penjaga kelas lama.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/main.tsx](../../../apps/learn/src/main.tsx), [apps/learn/src/names.test.ts](../../../apps/learn/src/names.test.ts).

**Batas edit** · `apps/learn/src/styles/`, `apps/learn/src/main.tsx`, `apps/learn/src/names.test.ts`, `apps/learn/src/style.css`, `apps/learn/src/skin.css`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Tentukan urutan cascade termasuk aturan lama tanpa layer.
2. Batasi global ke fondasi.
3. Migrasikan satu utilitas contoh memakai CSS Modules tanpa melemahkan penjaga kelas lama.

## Kriteria selesai

- [x] Dua modul dengan nama lokal sama tampil independen. `layers.cjs` lolos di dev dan produksi, juga di samping `.card` global yang lama.
- [x] Fixture global yang bertabrakan tetap gagal. `names.test.ts` menangkap bentrok materi dengan halaman, kelas global baru, dan `:global` di modul.
- [x] Periksa prioritas preferensi di dev dan produksi. Gerak Mati, Huruf Besar dan Tekstur menang. Gerak Mati juga menang dari `!important` di luar layer.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Satu cek `fontScale` yang sempat merah sudah dibetulkan saat review, lihat **Perbaikan saat review**.

## Bukti dan serah terima

**Pemilik** · Claude kedua, branch `desain/D02`, dari `9948394`. Hasil di `67c953d`, lalu digabung dengan `desain-codex` `6cdc904` di `b9ad198`. Belum digabung balik dan belum di-push.

### Keputusan

- Urutan gaya ada di [panduan gaya](../../../apps/learn/src/styles/README.md): `calm`, `foundation`, `preferences`, lalu semua CSS tanpa layer. CSS Module tetap tanpa layer sampai V08 supaya tidak kalah dari gaya lama.
- Utilitas contoh adalah teks khusus pembaca layar. Definisinya satu di `sr.css` dan dipakai `hidden.module.css` lewat `composes:sr from global`, jadi elemennya tetap membawa kelas `sr` yang dikenali alat tes. Pemanggil lama tetap memakai `sr`, karena berkas TSX-nya di luar batas tiket. Jadi belum ada layar yang memakai modul barunya.
- Percobaan pertama menaruh `:global(.sr)` di dalam modul. Hasilnya benar di dev tetapi hilang di produksi, karena Vite membuang modul yang namanya tidak dipakai. Sekarang ada tes untuk itu.
- [Daftar global yang diizinkan](../../../apps/learn/src/styles/globals.json) berisi 281 kelas dari CSS lama. Isinya hanya boleh berkurang.
- `LEGACY_BASELINE` milik D09 tidak berubah. Aturan yang pindah tidak memuat warna mentah.

### Tampilan sebelum dan sesudah

`looks.cjs` membandingkan semua properti CSS tiap elemen, termasuk `::before` dan `::after`. Cakupannya 73 layar, yaitu semua bagian materi, menu, catatan, skill tree, ujian dan akun, pada 1395×700, 942×472, 360×740 dan 320×568. Progres dan akun dibuat di memori browser tes. API tidak dijalankan.

| Perbandingan | Gaya | Gambar |
|---|---|---|
| Produksi, `9948394` dan D02 | 1.154 dari 1.168 sama. 14 sisanya `jarak-5`, antrean kucing yang berjalan menurut waktu. | 864 gambar selain `jarak-5` cocok persis dengan build lama, sebagian setelah diulang |
| `jarak-5` dengan jam ditahan | 14 dari 16 sama. Sisanya margin otomatis yang kadang terbaca 0, juga terjadi antar dua rekaman build lama. | 11 dari 12 sama. Satu sisanya juga berbeda antar dua rekaman build lama. |
| Dev, `9948394` dan D02, dua ukuran layar | 583 dari 584 sama. Sisanya margin otomatis yang sama. | Tidak diambil |
| `6cdc904` dan hasil gabungan, komik dan bengkel | 74 dari 80 sama. Sisanya margin otomatis pada komik, bolak-balik di kedua arah. | 60 dari 60 sama |

Hover, fokus dan tombol nonaktif tidak direkam. Perubahan yang mungkin hanya pada `cursor` dan `outline`, dan daftar aturannya sudah dibaca tanpa menemukan yang berbalik.

### Pemeriksaan

Dijalankan pada hasil gabungan `b9ad198`, Chromium 152, port 4700–4707 dan 4716.

| Perintah dari `apps/learn` | Hasil |
|---|---|
| `bunx tsc --noEmit`, `bun test`, `bun run build` | Lolos, 30 tes |
| `node src/styles/check/layers.cjs` | Lolos di dev dan produksi. `--break layers` dan `--break modules` gagal seperti seharusnya. |
| `node tests/selftest.cjs` | 16 dari 16 |
| `node tests/responsive/run.cjs` | 554 lolos, 1 gagal. Lihat tindak lanjut nomor 1. |
| `node tests/accessibility/run.cjs` | Tanpa temuan yang memblokir. 3 hal ditandai untuk dicek manual dan belum dicek. |
| `node tests/lessons/run.cjs` | 8 materi, 48 bagian |
| `node tests/performance/run.cjs --strict`, sendirian | Lolos. Cubitan CPU 6x p95 33,3 ms. |
| `node tests/texture-headings.cjs` | Lolos |

CSS produksi 90,41 menjadi 90,46 kB (gzip 20,48 menjadi 20,53). HP fisik belum diuji. Rekaman mentah ada di folder sementara dan tidak disimpan. Ulangi dengan `looks.cjs`.

### Perbaikan saat review

- `tests/responsive/checks.cjs` sekarang membaca aturan di dalam `@layer`. Sebelumnya judul Catatan di 568×320 dianggap tidak ikut membesar. `selftest.cjs` punya kasus untuk ini.
- `hidden.module.css` dulu mengambil `sr` dari berkasnya, sehingga kelasnya menjadi `_sr_…` dan aturannya terbit dua kali. Alat tata letak melewati teks tersembunyi lewat `.sr`, jadi layar yang pindah akan salah dilaporkan. `layers.cjs` sekarang memeriksanya.

Setelah perbaikan, semua dijalankan ulang di atas `5a63708`: `tsc`, `bun test` (30), build, `layers.cjs`, `selftest.cjs` (17 dari 17), tata letak (555 dari 555), aksesibilitas (0 memblokir, 3 cek manual belum dikerjakan), 48 bagian materi, `penjawab.cjs`, tekstur judul dan performa `--strict`. Semua lolos. `looks.cjs` tidak direkam ulang karena belum ada layar yang memakai modulnya.

### Tindak lanjut

1. Pemanggil `className="sr"` di `MenuView`, `Profile`, `SkillTree`, `Editor` dan materi bisa pindah ke `hidden.module.css` saat berkasnya digarap.
2. Penjaga nama kelas sejak dulu melewatkan kelas di dalam template bertingkat seperti `` `x ${on ? "card" : ""}` ``. Berkurang sendiri saat layar pindah ke modul.
