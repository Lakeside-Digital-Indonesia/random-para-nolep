# D09 — Otomatiskan aturan desain

**Model yang disarankan** · Flash

Aturan token dan fixture positif maupun negatif sudah ditentukan.

**Gelombang 11** · Jalur utama

**Prasyarat** · [D07](../../tickets/design/D07-learning-ui.md)

**Membuka** · [V02](../../tickets/visual/V02-tree.md), [V03](../../tickets/visual/V03-lesson-pilot.md)

## Masalah

Warna literal tersebar termasuk di canvas. Tes kelas saat ini belum menjaga sumber warna.

**Sengaja tidak dikerjakan** · Melarang warna yang memang bagian dari contoh kode pelajar.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/names.test.ts](../../../apps/learn/src/names.test.ts), [apps/learn/src/lib/glitch.ts](../../../apps/learn/src/lib/glitch.ts).

**Batas edit** · `apps/learn/src/design.test.ts`, `apps/learn/src/names.test.ts`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Deteksi warna literal CSS, TSX, SVG dan canvas di UI learn.
2. Dokumentasikan pengecualian sempit seperti contoh halaman pelajar.
3. Inventaris sisa lama per lokasi dan hapus bertahap di V08.

## Kriteria selesai

- [x] Contoh hex, rgb dan warna di canvas yang baru membuat tes gagal.
- [x] Token sah dan contoh pelajar lolos.
- [x] Tes menolak pengecualian basi dan tidak membebaskan satu folder materi.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Jalankan tes secara mandiri dari checkout bersih. Pisahkan alat uji dari bundle produksi dan pastikan build serta tes yang ada tetap lolos. Catat hasil uji di bawah. *(Selesai di tahap akhir, lihat di bawah.)*

## Bukti dan serah terima

**Lampiran** · Daftar pengecualian beralasan serta bukti kontrol negatif dan positif di [design.test.ts](../../../apps/learn/src/design.test.ts).

- **Pemilik, branch dan SHA dasar** — Flash (D09 tahap awal), branch `desain/D09`, SHA dasar `9948394` (`desain-codex`).
- **Daftar pengecualian sempit (`ALLOWLIST` per berkas dan warna)** — total **6 file, 19 pasangan `(file, warna)` unik, 31 kemunculan**:
  1. `apps/learn/src/Gate.tsx` (4 unik / 4 kemunculan: `#ea4335`, `#4285f4`, `#fbbc05`, `#34a853`) — warna merek resmi SVG logo Google sesuai pedoman Google Sign-In.
  2. `apps/learn/src/lessons/ai.tsx` (2 unik / 2 kemunculan: `#17182b`, `#b4b8c9`) — contoh perbandingan kontras warna teks asli vs usulan AI di `InTheSun`.
  3. `apps/learn/src/lessons/kasus-ai.ts` (4 unik / 6 kemunculan: `#17182b`, `#ffffff`, `#3a30e8`, `#b4b8c9`) — sumber HTML/CSS halaman pelajar Warung Bu Sri & diff AI di iframe `Preview`.
  4. `apps/learn/src/lessons/kasus-ketik.ts` (4 unik / 12 kemunculan: `#17182b`, `#ffffff`, `#3a30e8`, `#f1f1f6`) — sumber HTML/CSS halaman pelajar & kasus ketik di iframe `Preview` (pemanggilan fungsi JS `rgb(view.getComputedStyle(...))` tidak dihitung sebagai warna CSS).
  5. `apps/learn/src/lessons/kasus-ujian.ts` (3 unik / 5 kemunculan: `#cfd5ff`, `#ffd3f6`, `#e6e9fb`) — kasus ujian CSS (`SPACED`, `WIDE`) di iframe `Preview`.
  6. `apps/learn/src/lessons/layar.tsx` (2 unik / 2 kemunculan: `#ffd3f6`, `#cfd5ff`) — kode CSS awal pelajar (`TRIP`) di `TypeTheWidth` untuk iframe `Preview`.
  - Catatan: `apps/learn/src/toys/Preview.tsx` (`SHELL`) tidak memiliki literal warna pada `9948394`, sehingga tidak dimasukkan ke allowlist agar tidak menjadi pengecualian basi.
- **Ringkasan inventaris sisa lama (`LEGACY_BASELINE`, hanya boleh menyusut)** — total **7 file, 125 pasangan `(file, warna)` unik, 259 kemunculan**:
  - `apps/learn/src/style.css`: 63 unik / 167 kemunculan
  - `apps/learn/src/skin.css`: 41 unik / 61 kemunculan (60 hex + 1 `color-mix(in srgb,var(--third) 85%,transparent)`)
  - `apps/learn/src/lib/glitch.ts`: 12 unik / 22 kemunculan
  - `apps/learn/src/assets/dinding.svg`: 6 unik / 6 kemunculan
  - `apps/learn/src/Menu.module.css`: 1 unik / 1 kemunculan (`#04040f80`)
  - `apps/learn/src/PhotoPicker.tsx`: 1 unik / 1 kemunculan (`#07081b` di `pen.fillStyle`)
  - `apps/learn/src/toys/Cells.tsx`: 1 unik / 1 kemunculan (`#3a30e8`)
- **Laporan folder yang sedang berubah (dilaporkan tanpa menggagalkan tes)**:
  - `apps/learn/src/comic/`: 1 file (`comic/draw.ts`), 2 warna unik (`#101017`, `#fffef9`), 2 kemunculan.
  - `apps/learn/src/dev/`: 0 file berliteral warna, 0 kemunculan.
  - `apps/learn/src/styles/`: folder belum ada pada `9948394` (0 file, 0 kemunculan).
- **Bukti kontrol negatif & positif di worktree**:
  - Kontrol nyata (negatif): menyisipkan sementara `style={{ color: "#123456" }}` pada `apps/learn/src/Top.tsx`, lalu menjalankan `bun test apps/learn/src/design.test.ts` → **GAGAL** (6 pass, 1 fail) dengan pesan: `Top.tsx: unexpected raw colour #123456 (found 1, allowed 0)`.
  - Kontrol nyata (pemulihan/positif): menghapus sisipan sementara di `apps/learn/src/Top.tsx` (terverifikasi `git diff apps/learn/src/Top.tsx` kosong), lalu menjalankan ulang `bun test apps/learn/src/design.test.ts` → **LOLOS** (7 pass, 0 fail, 18 expect()).
  - Unit test di `design.test.ts` memverifikasi: hex/`rgb()`/`hsl()`/canvas (`fillStyle` hex, `rgb()`, dan named colour), `var(--token)` + komentar + regex + URL fragment + definisi token `packages/design/tokens/`, allowlist per berkas tanpa membebaskan `lessons/`, penolakan baseline/allowlist basi, kekebalan terhadap pergeseran nomor baris, dan pelaporan `comic/`/`dev/`/`styles/`.
- **Perintah, hasil dan pemeriksaan yang dilewati**:
  - `bun test apps/learn/src/design.test.ts` → 7 pass, 0 fail (18 expect()).
  - `bun test apps/learn/src/design.test.ts apps/learn/src/names.test.ts apps/learn/src/dev/catalog.test.ts apps/learn/src/lib/glitch.test.ts apps/learn/src/lib/motion.test.ts` (dengan `NODE_PATH` ke `.worktrees/V03b/apps/learn/node_modules`) → 11 pass, 0 fail (40 expect()).
  - Dilewati / terhalang ketiadaan `node_modules` di `.worktrees/D09`: `apps/learn/src/lib/progress.test.ts` (butuh `react/jsx-dev-runtime`), `.worktrees/V03b/apps/learn/node_modules/.bin/tsc -p apps/learn/tsconfig.json --noEmit` (berhenti pada `TS2688: Cannot find type definition file for 'vite/client'`), dan `bun run build`. `design.test.ts` juga berada di luar bundle produksi (`src/**/*.test.ts` dikecualikan di `apps/learn/tsconfig.json`).
- **Keputusan, risiko dan tindak lanjut**:
  - Penghitungan memakai pasangan `(file, warna)` + batas kemunculan (bukan nomor baris) agar pergeseran baris atau pembersihan parsial pada file legacy tidak memicu kegagalan palsu, namun tetap gagal jika ada kemunculan warna baru atau jika pasangan `(file, warna)` di baseline/allowlist sudah hilang (basi).
  - Setelah D02 memindahkan gaya ke `src/styles/` dan modul CSS, serta setelah D07/V08 menyusutkan sisa warna di `style.css`/`skin.css`/`glitch.ts`/`dinding.svg`, baseline di `design.test.ts` wajib disusutkan dan `src/styles/` dipindahkan dari daftar laporan-saja ke daftar penegakan penuh.

### Tahap akhir, 25 Desember 2026

Branch `desain/D09-akhir`, dari `707eade`. Bagian ini menggantikan uraian di atas kalau berbeda.

- **Semua folder dijaga** · `comic/`, `dev/` dan `styles/` tadinya hanya dilaporkan. Sekarang warna mentah di sana menggagalkan tes seperti di tempat lain. Warna terakhir yang tersisa, `black` di `dev/characters/Sheet.module.css`, diganti token. Dua berkas uji di `styles/check/twins/` dikecualikan per berkas.
- **Jatah tidak boleh longgar** · Kalau sebagian warna lama dibersihkan, angkanya di `LEGACY_BASELINE` harus ikut turun. Sebelumnya sisa jatah itu bisa dipakai lagi tanpa ketahuan.
- **Jatah pengecualian juga harus pas** · Sama seperti warna lama. Kalau contoh kode pelajar berkurang, jatahnya di `ALLOWLIST` ikut turun.
- **Warna bernama** · Sekarang ketahuan juga di ternary, `border`, `outline`, bayangan, gradien dalam template, `addColorStop`, objek gaya di `.ts`, dan `style` di SVG. `hwb()` dan warna di data URI juga.
- **Yang masih lolos** · Nama warna di luar tempat warna, misalnya `const ink = "black"` atau `<Portrait ink="black" />`, dan nama warna dalam CSS yang ditulis sebagai teks. Hex di bentuk yang sama tetap ketahuan.
- **Kalau tes menuduh kata biasa** · Jangan tambah `ALLOWLIST` untuk kata yang bukan warna. Itu bisa terjadi pada variabel yang namanya diawali `fill` atau `outline`. Ganti nama variabelnya, atau betulkan pemindainya.
- **Review** · Sesi terpisah memeriksa `3de8ca7` dan `75cc0bb`. Temuannya sudah dibereskan.
- **Sisa utang** · Tetap di `style.css`, `skin.css`, `Menu.module.css`, `PhotoPicker.tsx`, `toys/Cells.tsx` dan `assets/dinding.svg`. Dihabiskan bertahap di V02 sampai V08.
