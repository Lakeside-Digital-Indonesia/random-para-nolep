# D06 — Susun komponen visual khas RPN

**Model yang disarankan** · Flash

Ekstraksi ornamen punya referensi visual dan aturan gerak yang sudah disepakati.

**Gelombang 9** · Jalur utama

**Prasyarat** · [D03](../../tickets/design/D03-theme-contract.md), [D04](../../tickets/design/D04-type-layout.md), [P01](../../tickets/performance/P01-lifecycle.md)

**Membuka** · [D07](../../tickets/design/D07-learning-ui.md), [P05](../../tickets/performance/P05-assets.md)

## Masalah

Pita mengulang teks agar tersambung sehingga salinan dekoratif berisiko terbaca berkali-kali.

**Sengaja tidak dikerjakan** · Menggambar aset AI atau mengganti identitas RPN.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/Vectors.tsx](../../../apps/learn/src/Vectors.tsx), [apps/learn/src/Side.tsx](../../../apps/learn/src/Side.tsx).

**Batas edit** · `apps/learn/src/ui/art/`, `apps/learn/src/Vectors.tsx`, `apps/learn/src/Side.tsx`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

Periksa ulang menu V01 terhadap gambar yang dinilai Bryan setelah perubahan.

## Pekerjaan

1. Pisahkan dinding, pita, cap, panel dan cetak mesin.
2. Gunakan data asli untuk label dan sembunyikan salinan dekoratif dari pembaca layar.

## Kriteria selesai

- [x] Pita punya satu label aksesibel.
- [x] Tekstur Mati tetap menyampaikan informasi.
- [x] Uji poster sempit dengan label panjang, kucing proporsional dan tanpa gerak.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Gambar tiga tingkat tekstur dan daftar asal data.

- **Pemilik, branch dan SHA dasar** · Flash 2, branch `desain/D06`, worktree `.worktrees/D06`, basis `desain-codex` SHA `8b8212bcbfde030f0370589f9ebd3ac138425d09`.
- **Komponen baru di `apps/learn/src/ui/art/`** (di-re-export lewat `Vectors.tsx` dan `Side.tsx` dengan `export const` agar ekspor tetap 100% identik dan lolos `catalog.test.ts`; tanpa kelas global baru, tanpa warna mentah baru, tanpa aset/canvas baru):
  - Dinding: `apps/learn/src/ui/art/Wall.tsx` (`Wall`)
  - Pita: `apps/learn/src/ui/art/Strip.tsx` (`Strip`) — satu label aksesibel via `hidden.module.css` (`<div>` agar tidak terkena `.strip span`), sedangkan `<p aria-hidden="true">` menyembunyikan kedua salinan loop dekoratif.
  - Cap: `apps/learn/src/ui/art/Stamp.tsx` (`Barcode`, tetap `aria-hidden="true"` karena kode pelajaran/progres sudah ditulis di teks pendamping seperti `.serial` / `<h1>`).
  - Cetak mesin: `apps/learn/src/ui/art/Machine.tsx` (`Machine`, `Halftone`, seluruh `<svg>` diberi `aria-hidden="true"`).
  - Panel: `apps/learn/src/ui/art/Panel.tsx` (`Side`, `Backdrop`, `Steps`, `type Pose`).
  - Barrel: `apps/learn/src/ui/art/index.ts`.
  - Tes unit: `apps/learn/src/ui/art/Strip.test.ts` (memverifikasi 1 label aksesibel per pita, teks kosong tidak membuat node, tes gagal bila `aria-hidden` dilepas dari loop, `Backdrop` menyembunyikan pita `ghost`, komponen dekoratif `aria-hidden="true"`, dan referensi re-export identik).
  - Galeri dev: hanya bagian **Progres** di `apps/learn/src/dev/Gallery.tsx` mengimpor `Barcode`, `Steps`, `Strip`, `Wall` langsung dari `../ui/art`. Bagian **Menu** tetap memakai `MenuView`/`Side`/`Vectors` yang mere-export `ui/art/`. `catalog.ts` tidak perlu diubah karena daftar ekspor bersama tetap persis sama.

### Asal data setiap pita (`Strip` / `tape`)

| Lokasi pemakai | Kelas / slot | Teks pita | Asal data | Catatan |
|---|---|---|---|---|
| `Menu.tsx` (ujian) | `front` / `back` | `Ujian ${exams[next.part].name}` / `Tanpa petunjuk` | Data ujian `kasus-ujian.ts` | Data asli |
| `Menu.tsx` (proyek) | `front` / `back` | `Proyek ${tasks[next.trunk].name}` / `Kirim halamanmu` | Data proyek `proyek.ts` | Data asli |
| `Menu.tsx` (materi) | `front` / `back` | `${lesson.name}` / `${lesson.about}` | Registry materi `lessons` | Data asli |
| `Menu.tsx` (tes ulang) | `front` / `back` | `${due[0].lesson.name}` / `Lewat seminggu` | `progressOf(journal)` | Data asli |
| `Menu.tsx` (skill) | `front` / `back` | `Skill tree` / `${passed.size} dari ${made.length} lulus` | `progressOf(journal)` | Data asli |
| `Menu.tsx` (catatan) | `front` / `back` | `Kukira, ternyata` / `${wrong.length} tebakan meleset` | `wrongGuesses(journal)` | Data asli |
| `App.tsx` (terkunci) | `front` / `back` | `Terkunci` / `${lesson.name}` | Registry materi | Data asli |
| `App.tsx` (tamat) | `front` / `back` | `Lulus ${lesson.name}` / `${lesson.code}` | Registry materi | Data asli |
| `lessons/Ujian.tsx` | `front` / `back` | `Ujian ${name}` / `Tanpa petunjuk`; hasil: `${name} dikuasai` atau `Coba lagi` / `${right} dari ${ASKED} betul` | Hasil ujian | Data asli |
| `SkillTree.tsx` | `status` | `${trunk.name} ${trunk.passed}/${trunk.total}` dipisah ` /// ` | Data `trunks` dari `progressOf` | Data asli; di luar `<Side>`, kini terbaca tepat 1× oleh AT (AX `StaticText` = 1, leak = 0) |
| `dev/Gallery.tsx` (`Progres`) | `status` | `Latihan /// ${at} dari 8 bagian` | State galeri (`Kosong`/`Setengah jalan`/`Tamat`) | Data contoh galeri |
| `dev/MenuExample.tsx` | `front` / `back` | `title` / `about`; `Skill tree` / `summary`; `Kukira, ternyata` / `0 tebakan meleset` | State contoh galeri | Data contoh galeri |
| `Side.tsx` (`Backdrop`) | `ghost` | `word` (`mark`) | Mark besar layar | Dekoratif di dalam `<div className="backdrop" aria-hidden="true">`, 0 teks terekspos |
| **`Form.tsx` (di luar batas edit)** | default `tape.back` | `"Random Para Nolep"` | String statis bawaan `Screen` | **Tindak lanjut**: dipakai di `Gate.tsx` (`masuk`, `daftar`, dll.). Jangan diubah di D06; pertimbangkan V04/D07 mengganti dengan data layar atau mengosongkan pita belakang. |

### Bukti gambar sebelum vs sesudah (di luar git)

Direktori artefak lokal: `/home/harkon666/.gemini/antigravity/brain/e98eb97f-e067-4f80-ab52-1c5d7a2c1264/scratch/`
- Sebelum: `d06-before/` (diambil dari `8b8212b`, port `4710`)
- Sesudah: `d06-after/` (setelah ekstraksi `ui/art/`, port `4712–4713`)
- Diff piksel: `d06-diff/`
- Audit DOM & AX: `d06-after/audit.json` dan `strips-audit.json`

Hasil perbandingan piksel Menu (sebelum vs sesudah):
- `menu-fresh-1395x700-full-off.png`: **0/976500 (0%, maxΔ=0)**
- `menu-fresh-1395x700-light-off.png`: **0/976500 (0%, maxΔ=0)**
- `menu-fresh-1395x700-off-off.png`: **0/976500 (0%, maxΔ=0)**
- `menu-fresh-360x740-full-off.png`: **0/266400 (0%, maxΔ=0)**
- `menu-fresh-360x740-light-off.png`: **0/266400 (0%, maxΔ=0)**
- `menu-fresh-360x740-off-off.png`: **0/266400 (0%, maxΔ=0)**
- `menu-progress-1395x700-full-off.png`: **0/976500 (0%, maxΔ=0)**
- `menu-progress-360x740-full-off.png`: **0/266400 (0%, maxΔ=0)**
- `menu-fresh-1395x700-full-on.png`: **56/976500 (0.0057%, maxΔ=50)** — selisih fase animasi rotasi roda gigi `gear-of` di tepi kanan bawah saat `motion: "on"`.

Bukti poster sempit `320×568` dengan label panjang (`dev/Gallery.tsx` → Menu → Judul panjang):
- `menu-poster-320x568-full-off.png`, `menu-poster-320x568-light-off.png`, `menu-poster-320x568-off-off.png`, `menu-poster-320x568-full-big-off.png`:
  - `overflowX: 0`, `errors: []`, `runningAnimations: []` (tanpa gerak).
  - Kucing proporsional: `naturalWidth: 520, naturalHeight: 520` → `121.89 × 121.89` (`ratioDiff: 0`).
  - Pada Tekstur Mati (`off`), `#detail` tetap memuat `DASAR-01`, judul panjang, `Bagian 2 dari 2`, dan `Steps`.

Bukti aksesibilitas pita (`check-strips.cjs` di Chromium):
- `menu`: 2 strip (`back`, `front`) terverifikasi 1 teks terekspos per pita, loop `aria-hidden="true"`, 2 `<span>`. **Uji mutasi**: menghapus `aria-hidden` pada `<p>` pita depan menaikkan teks terekspos menjadi `3` dan tertangkap sebagai gagal.
- `tree`: 1 strip (`status`) terverifikasi via CDP `Accessibility.getFullAXTree`: `StaticText` = `1` (`CARA KERJA 0/13 /// FRONTEND 0/11 /// BACKEND 0/9 /// FULLSTACK 0/4`), `repeatedLoopLeakCount` = `0`.
- `gate-masuk`: 3 strip (`ghost` tersembunyi oleh `Backdrop` `aria-hidden="true"` → 0 teks; `back` dan `front` masing-masing 1 teks).
- `gallery-menu-long`: 2 strip masing-masing 1 teks.
- `gallery-progres`: 1 strip masing-masing 1 teks (`Latihan /// 4 dari 8 bagian`).

- **Commit hasil** · commit lokal di branch `desain/D06` (lihat laporan akhir / `git log -1` pada branch).
- **Perintah, hasil dan pemeriksaan yang dilewati** ·
  - `bun test` (di `apps/learn`): **70 pass, 0 fail, 384 expect() calls** (termasuk `design.test.ts`, `names.test.ts`, `catalog.test.ts`, `istilah.test.ts`, dan `ui/art/Strip.test.ts`).
  - `bun run build` (di `apps/learn`): **LOLOS** (`tsc --noEmit` + `vite build` 705 ms; `index-*.css` 91.06 kB & `App-*.css` 22.32 kB identik dengan dasar).
  - `bun run cek --tanpa-performa` (di akar `.worktrees/D06`):
    - `10 berkas berubah sejak desain-codex (8b8212b).`
    - `LOLOS tsc (1.6 dtk)`
    - `LOLOS bun test (2.7 dtk)`
    - `LOLOS aksesibilitas: #/, #/skill, #/masuk (18.5 dtk)`
    - `LOLOS tata letak: menu, tree, gallery, masuk (83.5 dtk)`
    - `Semua lolos, 4 pemeriksaan dalam 225 detik di 8b8212b ditambah perubahan yang belum di-commit.`
    - Belum dijalankan: `Paket lengkap setelah digabung: bun run cek --semua`.
- **Keputusan, risiko dan tindak lanjut** (file di luar batas edit D06):
  - `Form.tsx`: default `tape.back = "Random Para Nolep"` adalah teks statis; pertimbangkan ganti data spesifik layar atau sembunyikan di V04/D07.
  - `skin.css` baris 183: `[data-texture=off]` menyembunyikan `.strip.status`. Di Menu dan Galeri Progres, info tetap tampil pada `#detail`/`<h1>`; di `SkillTree.tsx`, ringkasan `trunks` bergantung pada `.strip.status` (atau mode daftar). Pertimbangkan ringkasan non-pita di V02/V08.
  - `skin.css` baris 113–115 & `style.css` baris 166–167: cap balasan belajar (`MANTAP`/`BELUM`) dan `.stamp` tetap di CSS global untuk D07.
  - `Side.tsx` (`.stand`): karena tidak `aria-hidden="true"`, pita di dalam `Side` terbaca tepat 1× oleh AT; pada Menu, teksnya sama dengan `#detail`. Perlu penilaian Q02/koordinator apakah `.stand` pada layar yang sudah punya `#detail` lengkap sebaiknya `aria-hidden="true"` untuk menghindari pengulangan dengan `#detail`.
  - `apps/learn/src/dev/catalog.test.ts`: masih memindai 6 file lama dengan regex `^export (?:function|const)`. Wrapper `export const` di `Vectors.tsx` dan `Side.tsx` menjaga kompatibilitas penuh tanpa menyentuh `catalog.test.ts`.

### Review sesi audit F01, 25 Desember 2026

Branch `desain/D06-review`, dasar `4152081` ditambah `desain/D05-review` (`2617384`). Bagian ini menggantikan uraian di atas kalau berbeda.

- **Pita di menu dan poster kembali jadi hiasan.** Versi Flash membuat teksnya dibaca dua kali, karena judul dan kotak detail sudah menyebutnya. Label itu juga hilang saat Tekstur Mati. `Side` dan `Backdrop` sekarang memakai `quiet`.
- **Pita skill tree dibaca satu kali**, tanpa `///`, dan tetap ada saat Tekstur Mati. Labelnya di sebelah pita, bukan di dalamnya.
- **Pembungkus dihapus.** `Side.tsx` dan `Vectors.tsx` cukup mengekspor ulang dari `ui/art`, seperti `Form.tsx`. `catalog.test.ts` membaca `ui/art` langsung. `Halftone` tidak diekspor lagi karena hanya dipakai `Panel.tsx`.
- **Menu sama persis dengan dasar** di 30 keadaan: empat progres, tiga tekstur, 1395×700 dan 360×740 dengan Gerak Mati, ditambah satu progres dengan Gerak Nyala. DOM beda 0 dan gambar beda 0. Dua keadaan baru sama setelah dipotret ulang, karena animasinya tertangkap di posisi lain.
- **Tidak ada CSS baru atau salinan.** Kedua berkas CSS hasil build identik dengan dasar.
- **`bun run cek --tanpa-performa`** lolos 15 dari 15 di `690e712`.
- **Belum** · Performa dan pembaca layar sungguhan. Yang diperiksa pohon aksesibilitas Chromium.
