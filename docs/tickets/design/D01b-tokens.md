# D01b — Lengkapi token Learn dan bukti visual sebelum V01

**Pemilik** · Codex di `desain/D01b`, dari D01 `7b3cf8b08bc7e85cb085719ad12e00774f0b9970`.

**Urutan** · Gabungkan sebelum V01. D08 boleh berjalan paralel tanpa mengubah `style.css` dan `skin.css`.

## Tujuan

- Beri nama untuk hitam pekat, biru, bingkai 2px dan bayangan keras di kedua stylesheet Learn. Pertahankan seluruh nilai visual dan warna dinamis per komponen.
- Daftarkan playwright-core sebagai dependensi pengembangan dan simpan bukti D01 di luar direktori sementara.
- Tambahkan materi pertama dan skill tree ke matriks perbandingan tanpa menyimpan progres atau memanggil API.

## Peta peran

| Token Learn | Peran |
|---|---|
| `--ink-strong` | #04040f untuk tinta pada bidang terang dan latar paling gelap |
| `--accent-deep` | #3a30e8 untuk blok instruksi, aksen biru, outline dan bayangan |
| `--stroke-thin` | Tebal 2px untuk garis dengan warna atau pola khusus |
| `--border-thin` | Bingkai 2px solid dengan warna `--line` Learn |
| `--shadow-hard-sm`, `--shadow-hard`, `--shadow-hard-lg`, `--shadow-hard-xl` | Offset x/y sama, berturut-turut 6, 7, 8 dan 10px, tanpa blur |

Warna bayangan tetap dipilih di komponen, misalnya `box-shadow:var(--shadow-hard) var(--hue)`. Ini menjaga resolusi warna lokal pada judul, panel dan poster. Warna transparan delapan digit, outline putus-putus dan cincin sorot tanpa offset tetap terpisah.

## Reproduksi dari checkout bersih

1. Jalankan `bun install --frozen-lockfile` di root D01b. `playwright-core` 1.66.1 terkunci sebagai devDependency. Gunakan Node dan Chromium sistem di `/usr/bin/chromium`, setel `CHROMIUM_PATH`, atau pasang Chromium dengan `bunx playwright-core install chromium` bila belum tersedia.
2. Pastikan 4517, 4518 dan 4617 kosong. Jalankan `export RPN_API=http://127.0.0.1:4617`, lalu `bun run --cwd apps/learn build` dan `bun run --cwd apps/landing build` di revisi yang ingin diuji.
3. Sajikan dist dari root revisi tersebut di dua terminal dengan `python -m http.server 4517 -b 127.0.0.1 -d apps/landing/dist` serta `python -m http.server 4518 -b 127.0.0.1 -d apps/learn/dist`. Matikan keduanya setelah pengambilan.
4. Selalu gunakan [runner D01b](../../../packages/design/tokens/check.cjs) dari root D01b untuk kedua versi. Jalankan `node packages/design/tokens/check.cjs ./node_modules/.cache/d01b/base` untuk build D01 lalu ganti direktori keluaran ke `./node_modules/.cache/d01b/candidate` untuk build D01b. Bandingkan dengan `diff -qr ./node_modules/.cache/d01b/{base,candidate}` di Bash. Ulangi kasus yang berbeda dan simpan hasil awal.
5. Setiap kasus menggunakan konteks Chromium baru dengan preferensi di memori. Permintaan API, origin lain dan service worker diblokir. Skrip hanya menekan Tab. Adegan awal `#/penjawab` dan node `#/skill` harus muncul. Semua font diverifikasi sesudah screenshot karena label Mono bisa tersembunyi di HP.

## Hasil · DONE — Diterima dan digabung ke desain-codex pada 8e549d1

- 56 pemakaian hitam, 27 biru, 19 bingkai solid standar, 15 garis khusus dan 9 bayangan keras memakai token. Setelah 8 token baru dijabarkan kembali, kedua stylesheet sumber identik byte demi byte dengan D01.
- Instalasi terkunci, `bunx tsc --noEmit`, `bun test` (15 lulus, 78 assertion), build Learn dan build landing lulus. CSS Learn 88.779 → 90.141 byte, gzip level 9 20.083 → 20.229 byte. Ukuran CSS ketiga halaman landing tetap.
- Chromium 152.0.7977.82 dengan reduced motion dan Gerak Mati. Lima layar × empat viewport D01 × dua tekstur × dua ukuran huruf, ditambah menu Ringan. 81/81 JSON identik, tanpa overflow horizontal. 77/81 PNG identik langsung, termasuk 16 materi dan 16 skill tree. Empat menu Penuh (1395 Normal dan Besar, 942 Normal, 360 Normal) berbeda saat rasterisasi dan masing-masing cocok persis pada pengulangan build sama.
- Awalnya kamera skill tree 320×568 Besar kadang bergeser 13px saat rute dibuka langsung. Kedua posisi muncul pada build yang sama. Runner kini menunggu font menu sebelum navigasi ke tree. Seluruh 16 pasangan tree diambil ulang. Hasil awal disimpan di `initial/`. Tidak ada perubahan kamera aplikasi. Untuk mengulang satu layar, tambahkan argumen `tree` atau `lesson` setelah direktori keluaran.
- Bukti lokal ada di `~/.local/share/rpn/design/D01b-7b3cf8b/index.html`, bersama manifest `comparison.txt`, `revisions.txt`, log dan pemeriksaan sumber `verify.py`. Arsip [D01](D01-tokens.md) sudah disalin utuh dan dibandingkan dengan aslinya di /tmp. Bukti ini lokal pada mesin uji, tidak ikut Git.
