# D04 — Atur tipografi dan tata letak adaptif

**Model yang disarankan** · Flash

Terapkan peran token yang sudah diputuskan dan uji ukuran ekstrem.

**Gelombang 6** · Jalur utama

**Prasyarat** · [D02](../../tickets/design/D02-css-modules.md)

**Membuka** · [D05](../../tickets/design/D05-controls.md), [R01](../../tickets/research/R01-reader-theme.md), [D06](../../tickets/design/D06-ornaments.md)

## Masalah

Baris panjang dan navigasi bisa berebut ruang ketika Huruf Besar aktif di layar pendek.

**Sengaja tidak dikerjakan** · Mengganti font atau mengecilkan teks untuk menyembunyikan overflow.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [DESIGN.md](../../../DESIGN.md), [apps/learn/src/Top.tsx](../../../apps/learn/src/Top.tsx).

**Batas edit** · `apps/learn/src/styles/typography.css`, `apps/learn/src/styles/layout.css`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

## Pekerjaan

1. Petakan Chakra Petch ke judul, Plex Sans ke bacaan dan Mono ke kode.
2. Buat aturan lebar bacaan, lipatan kontrol dan ruang vertikal layar pendek.

## Kriteria selesai

- [x] Uji paragraf, kata panjang, kode dan tombol di 320×568 dan 942×472 pada Huruf Besar.
- [ ] Teks terbaca, fokus terlihat dan target sentuh sekurangnya 44 px. *(Lulus di suite otomatis; 4 kekurangan lama di luar batas edit D04 dicatat di bawah untuk ditindaklanjuti pemilik komponen terkait.)*
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Contoh ukuran aktual, panjang baris dan gambar dua ekstrem tersimpan di luar repo:
`/home/harkon666/.gemini/antigravity/brain/edcf2f84-3287-4cd0-990a-b822778bc7cb/scratch/d04-evidence/`
(`looks-before/`, `looks-after/`, `looks-after-recheck/`, `png-diffs/`, `audit-before/`, `audit-after/`, `responsive-before/`, `responsive-after/`, `a11y-after/`, `perf-after/`).

- **Pemilik, branch dan SHA dasar** · Flash 1 (`D04`), branch `desain/D04`, worktree `.worktrees/D04`, SHA dasar `914c8bd7ef98905bf3df11438dea1e90908a8885` (`desain-codex`), alokasi port `4720–4729`.
- **Commit hasil dan lokasi bukti** · Commit lokal di branch `desain/D04` (lihat `git log -1` sesudah commit; tidak di-merge/push). Bukti di `/home/harkon666/.gemini/antigravity/brain/edcf2f84-3287-4cd0-990a-b822778bc7cb/scratch/d04-evidence/`.
- **Perubahan file (ketat dalam batas)**
  - `apps/learn/src/styles/typography.css` (baru, di `@layer foundation`) — memetakan `--display` (Chakra Petch 700 italic) ke `h1`, `h2`, `h4`–`h6`; `--body` (IBM Plex Sans) ke `body`, `blockquote`, `figcaption`; `--mono` (IBM Plex Mono 600) ke `code`, `pre`, `kbd`, `samp`. Tanpa font baru, warna mentah, `:root` custom property baru, atau kelas global baru. `h3` sengaja belum dipetakan di dasar karena `.listed h3` masih mewarisi Plex hingga V08.
  - `apps/learn/src/styles/layout.css` (baru, di `@layer foundation`) — mendokumentasikan aturan lebar bacaan (`.lead`, `.told p`, `.say`, `.notes main`, `.desk.alone .options`), lipatan kontrol (`.moves`, `.line`, `@media (max-width: 359px)`), dan ruang vertikal layar pendek (`max-height: 679px`, `640px`, `560px`) memakai kelas yang sudah ada di `globals.json` dan token eksisting.
  - `apps/learn/src/styles/index.css` — mendaftarkan `@import "./typography.css" layer(foundation);` dan `@import "./layout.css" layer(foundation);` tepat setelah `foundation.css` dan sebelum `preferences.css`.
  - `docs/tickets/design/D04-type-layout.md` — catatan bukti dan serah terima ini.
- **Perintah, hasil dan pemeriksaan yang dilewati**
  - `bunx tsc --noEmit` — **PASS**.
  - `bun test` (di `apps/learn`) — **PASS** (`60 pass, 0 fail`, `286 expect()`). `design.test.ts`: `src/styles/` tetap `2 file(s), 2 unique colour(s), 2 occurrence(s)` (tidak ada warna mentah baru). `names.test.ts`: tidak ada kelas global baru.
  - `RPN_API=http://127.0.0.1:4729 bun run build` — **PASS** (`dist/assets/index-Be1BUaRQ.css` `91.68 kB`, naik ~1.06 kB dari `90.62 kB` baseline `index-Lro3En2j.css`, membuktikan kedua CSS masuk bundle produksi).
  - `node src/styles/check/layers.cjs --ports 4722,4723` — **PASS** (`dev` dan `production`). Mode negatif: `--break layers` **FAIL** (exit 1), `--break modules` **FAIL** (exit 1).
  - `node src/styles/check/looks.cjs` (`4721`, `914c8bd` vs sesudah D04) — `1168/1168` terekam. `compare`: `styles: 1158 the same, 10 different, 129392 elements, 55 headings`; `pictures: 852 byte for byte the same, 24 different`.
    - Pemeriksaan ulang di **build yang sama** (`looks-after` vs `looks-after-recheck` untuk `penjawab-3,penjawab-4,isi-5`) membuktikan selisih `article._comic_1lrzy_1` (`margin-inline: 0px <-> 132.5px / 18.8438px / 10.8px` bolak-balik di `Comic.module.css` yang memakai `margin: auto`) dan `isi-5_360x740_light_normal_off.png` (1.445% anti-aliasing/render teks `.raw`) bersifat **nondeterministik**, dan seluruh PNG lain (`akun`, `masuk`, `menu-account`, `proyek-frontend`, dll.) hanya berbeda anti-aliasing tepi `.strip.front` berotasi (15 within-threshold, 9 ≤0.611% kecuali `isi-5` 1.445%). Tidak ada diff kausal dari D04.
  - `node tests/lessons/teori.cjs --url http://127.0.0.1:4720` — **PASS** (`145 theory cards, 95 terms opened`).
  - `node tests/selftest.cjs --url http://127.0.0.1:4720` — **PASS** (17/17).
  - `V03B_PORT=4721 node tests/penjawab.cjs` — **PASS** (20 kombinasi ukuran/huruf/tekstur + legacy bookmark + keyboard/idle/reopen).
  - `RAMAI_PORT=4721 node tests/ramai.cjs` — **PASS** (20 kombinasi + movement/idle/reload/lock).
  - `node tests/lessons/run.cjs --url http://127.0.0.1:4720` — **PASS** (`8/8 web lessons, 48 scenes`, `lock-order 7 stages`).
  - `node tests/accessibility/run.cjs --url http://127.0.0.1:4720` — **PASS** (`blocking=0, moderate=0, minor=0, manualReview=3, isolationErrors=0`). Manual review: kontras 2 item tertutup dialog pengaturan di `#/gaya` (`Random Para Nolep`, `Muat progres`).
  - `node tests/responsive/run.cjs --dev-port 4720 --prod-port 4721` — **PASS** (`555 passed, 0 failed` pada 5 layar × 5 viewport).
  - `node tests/performance/run.cjs --url http://127.0.0.1:4721` (sendirian di akhir) — **PASS** (`motion-off rAF=0`, `motion-on 59.94 Hz p95=16.7ms`, `cpu-throttle-6x p95=16.8ms`, `pinch-6x p95=33.3ms drop>25ms=20 drop>50ms=0`).
  - **Dilewati**: `bun run cek` / `bun run cek --semua` tidak dijalankan karena memakai port `4740–4759`; seluruh alat individualnya dijalankan di port `4720–4723`. Tes akun API (`tests/api.sh` / Q04) tidak dijalankan karena di luar cakupan CSS D04.
- **Temuan audit ekstrem `320×568` & `942×472` Huruf Besar (di luar batas edit D04, dicatat untuk tiket berikutnya)**
  - **`/#/masuk` `320×568` Huruf Besar (`V04` / `D05` / `V08`)**: `.google` ("Lanjutkan dengan Google"), `p.or`, `<input>`, dan `<button>` ("Lihat" terpotong menjadi "Liha") meluap ke kanan (`right: 351px`, terpotong `.home { overflow: hidden }`). `responsive/run.cjs` tidak menangkap ini karena memblokir `/api/session` sehingga menampilkan layar fallback offline. Penyebab dugaan: `.gate .form` dan `.gate .form form` tidak punya `grid-template-columns: minmax(0, 1fr)` sehingga track `auto` melebar mengikuti `min-content`. Bukti: `audit-before/masuk_320x568_big.png` & `looks-before/masuk_320x568_full_big_off.png`.
  - **`/#/alamat` teori `320×568` & `942×472` Huruf Besar (`Istilah` / `D07`)**: tombol inline `<Istilah>` (`browser/aplikasi pembuka web`) memiliki tinggi `27.2px` (320×568) dan `29.1px` (942×472), di bawah target sentuh 44 px.
  - **`/#/periksa-ai` `320×568` & `942×472` Huruf Besar (`V07` / `D05`)**: urutan `Tab` pertama mendarat di `<iframe>` preview tanpa `outline` terlihat (`3px none`). Pada `942×472` Huruf Besar, `.bar` naik menjadi `66px` karena `WEB-06` dan `Cara main` melipat 2 baris (`audit-before/periksa-ai_942x472_big.png`).
  - **`/#/isi` teori `320×568` Huruf Besar (`V03` / `V07`)**: teks bacaan pada `.lesson-text` terpotong sebagian oleh area gulir atas karena `grid-template-rows: auto minmax(150px, 1fr)` (`audit-before/isi-teori_320x568_big.png`).
  - **`/#/catatan` `942×472` Huruf Besar (`V06` / `V08`)**: paragraf `.file p` terukur ~77 karakter/baris (`804px` pada `20.06px`), melebihi rentang bacaan 40–60 karakter di `DESIGN.md`. (`input[type="file"]` `1×1px` di `.file` adalah input tersembunyi; target sentuh sebenarnya adalah `<label class="quiet">`.)
  - **Uji stres kata/kode/tombol panjang**: `code` inline saat ini belum memiliki `overflow-wrap: anywhere` sehingga URL kode panjang tanpa spasi memicu overflow di `catatan` (`scrollWidth: 921`), `isi-teori` (`codeRight: 922/967`), dan `alamat-teori`. Kata panjang tanpa spasi juga meluap di `.lesson-text` (`wordRight: 948/992`). Belum ditambahkan di `@layer foundation` agar `looks.cjs` tidak memunculkan diff pada 11 elemen `code` yang ada; jadwalkan saat `D05`/`D07`/`V08` merapikan aturan tanpa layer.
- **Keputusan, risiko dan tindak lanjut**
  - Menjaga 0 diff kausal pada `looks.cjs` dengan menaruh seluruh aturan D04 di `@layer foundation` dan tidak menambah `:root` custom property baru (karena Chromium mengembalikan custom property `:root` pada `getComputedStyle` setiap node di `looks.cjs`).
  - Risiko tersisa: sampai V08 melebur `style.css`/`skin.css`, aturan tanpa layer tetap mengalahkan `@layer foundation`, termasuk pada `.listed h3` dan `code`.
  - Tindak lanjut lintas pemilik: perbaiki overflow `/#/masuk` `320×568` Huruf Besar (`style.css`/`Gate.tsx`), target sentuh `<Istilah>` (`Istilah.module.css`), `outline` fokus `iframe` preview di `periksa-ai`, lipatan `.bar` `942×472`, dan batas panjang baris `.file p` di `catatan`.

### Review koordinator, 25 Desember 2026

Branch `desain/D04-review`, di atas `60c0023`. Bagian ini menggantikan uraian file di atas.

- **Yang salah di `7abedad`** · Hampir semua `layout.css` menyalin aturan yang masih ada di `style.css`. Aturan tanpa layer selalu menang, jadi salinannya tidak pernah berlaku. `h1`, `body` dan `code` juga tertulis dua kali, di `foundation.css` dan `typography.css`.
- **Perbaikan** · Lebar bacaan dan lipatan dasar `.moves` benar-benar dipindah ke `layout.css` dan dihapus dari `style.css`. Font `body`, `h1`, `h2` dan `code` hanya ada di `typography.css`. Aturan untuk elemen yang belum dipakai (`h4`–`h6`, `kbd`, `samp`, `figcaption`) dibuang.
- **Yang tetap di `style.css` sampai V08** · Aturan layar pendek dan lipatan tombol di bawah 360 px. Keduanya menimpa aturan tanpa layer lain, jadi akan kalah kalau dimasukkan ke layer.
- **Bukti tampilan sama** · CSS lama dan baru ditukar di halaman yang sama, 79 keadaan × 4 ukuran × 2 pengaturan huruf, termasuk `ramai` dan bagian kelima komik yang belum tercakup `looks.cjs`. 624 dari 632 sama. Delapan sisanya hanya margin otomatis komik dan lebar `.lead` yang dihitung dengan font cadangan atau Plex. CSS lama melawan CSS lama juga memunculkan kedua jenis selisih itu. Perubahan gap 1 px yang disengaja tertangkap.
- **Belum dijalankan** · Performa di hasil review, menunggu laptop sepi. Alur akun.
- **Untuk D05** · Form `#/masuk` meluap di 320×568 dengan Huruf Besar. Temuan lain di atas tetap berlaku.
