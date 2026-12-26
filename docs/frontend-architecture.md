# Arsitektur frontend learn

Peta `apps/learn/src`: apa tinggal di mana, siapa boleh mengimpor siapa, dan siapa yang memegang keadaan. Tampilan ada di [DESIGN.md](../DESIGN.md), gaya di [styles/README.md](../apps/learn/src/styles/README.md), tes di [tests/README.md](../apps/learn/tests/README.md).

**Dijaga** berarti ada tes yang gagal. **Kebiasaan** berarti cuma disepakati, jadi periksa sendiri.

## Peta folder

| Folder | Isi | Mengimpor |
|---|---|---|
| `*.tsx` di akar | Satu berkas per layar, dan kerangkanya (`Form.tsx`, `Page.tsx`, `Top.tsx`) | `lib`, `ui`, `lessons` |
| `lessons/` | Materi, kasus, dan ujian. Daftarnya di `lessons/index.ts` | Semua, kecuali `dev` |
| `learning/` | Papan latihan dan teori. Cuma menggambar yang diberitahukan | `ui`, `lib`, `Istilah.tsx` |
| `toys/` | Alat di dalam latihan: kode, halaman, editor, gambar yang ditarik | `learning/Pane.tsx` |
| `comic/` | Materi komik, dengan kerangka dan gayanya sendiri | `lib`, `Istilah.tsx` |
| `ui/controls`, `ui/art` | Tombol, kolom isian, papan poster, dan hiasan | `lib`, `toys/Cells.tsx` |
| `lib/` | Progres, akun, pengaturan, warna. Tanpa komponen | `lessons` untuk daftar materi, ujian (`kasus-ujian.ts`), dan proyek (`proyek.ts`) |
| `dev/` | Galeri di `#/gaya`. `main.tsx` memuatnya di dev saja | Semua |

`lib`, `learning`, `toys` dan `ui` tidak mengenal materi atau layar tertentu, dan tidak ada yang mengimpor `dev` selain `main.tsx`. **Dijaga** `imports.test.ts`, yang juga mencatat tiap pengecualian beserta alasannya. Baris lain di tabel **kebiasaan**. `lib/progress.ts` dan `lib/tree.ts` mengimpor `lessons` karena aturan kunci dihitung dari daftar materi.

`App.tsx` memilih layar dari hash alamat. Layar baru berarti satu baris di sana. Materi komputer diunduh satu per satu saat dibuka: `load` di `lessons/index.ts` menunjuk `comic/dasar/<id>.ts`, dan `Fetched.tsx` menunggunya. Berkas yang diimpor langsung dari layar ikut diunduh semua orang. Layar akun didaftarkan di `ROUTES` di `Gate.tsx`.

## Siapa memegang keadaan

Satu keadaan punya satu pemilik. Yang lain membaca atau menghitung darinya.

| Keadaan | Pemilik | Dibaca lewat |
|---|---|---|
| Yang pernah terjadi: tebakan, petunjuk, lulus | `lib/journal.ts` | `useJournal()` |
| Sampai bagian mana di satu materi | `lib/place.ts` | `resumeAt()` |
| Siapa yang masuk | `lib/account.ts` | `useAccount()` |
| Kiriman ke akun, dan sesi yang habis | `lib/sync.ts` | `useSync()`, `useEnded()` |
| Proyek yang dikirim | `lib/projects.ts` | `useProjects()` |
| Tekstur, gerak, huruf | `lib/settings.ts`, dan `index.html` sebelum gambar pertama | `useSettings()`, `isCalm()`, atau `data-*` di CSS |
| Warna untuk canvas | `lib/palette.ts` | `usePalette()` |
| Jawaban yang sedang dikerjakan | Komponen materinya, dengan `useState` | Props |

- **Terkunci, lulus, dan saran berikutnya dihitung**, tidak disimpan. Rumusnya di `lib/progress.ts`, aturannya di [skill-tree.md](skill-tree.md). **Dijaga** `lib/progress.test.ts`.
- **Progres ditulis ke browser dulu**, lalu `lib/sync.ts` mengirimnya. Materi tidak perlu tahu ada akun.
- **Tab lain menulis penyimpanan yang sama.** Jadi `localStorage` cuma disentuh pemiliknya, dan pemilik progres (`journal`, `place`, `sync`) membaca ulang sebelum menulis. **Dijaga** `lib/tabs.test.ts` dan `tests/dua-tab.cjs`. Satu pengecualian: `Posters.tsx` mengingat sendiri bahwa tawarannya pernah ditolak.

## Memutuskan

| Pertanyaan | Jawaban | Penjaga |
|---|---|---|
| Gaya baru di mana? | Modul di sebelah komponennya. `styles/shared/` cuma untuk yang dipakai beberapa layar | `names.test.ts`, `styles/check/layers.cjs` |
| Kapan jadi komponen bersama? | Waktu layar kedua membutuhkannya | `dev/catalog.test.ts` untuk contohnya di galeri |
| Boleh warna mentah? | Cuma isi pelajaran, logo, atau gambar yang tidak bisa membaca token. Tulis di `ALLOWLIST` beserta alasannya | `design.test.ts`: `bun test src/design.test.ts` dari `apps/learn` |
| Canvas, atau elemen biasa? | Elemen biasa, dengan CSS atau SVG. Canvas untuk banyak bentuk yang bergerak bersama, dan tidak pernah untuk teks atau tombol | [canvas-2d.md](canvas-2d.md), `tests/performance` |
| Sesuatu mengikuti jari, roda mouse atau seretan? | Handler cuma menyimpan keadaan, layar digambar sekali per frame. Baca ukuran sebelum menulis style | "Aturan interaksi" di [canvas-2d.md](canvas-2d.md). `pinch-low` di `tests/performance` cuma menjaga cubit di skill tree |

## Antipola

| Jangan | Karena | Contoh |
|---|---|---|
| Menyimpan hasil hitungan di samping sumbernya | Keduanya akan berbeda pendapat | `solved` di `lessons/alamat.tsx` dihitung dari `at` |
| Meminjam gaya komponen lain lewat nama kelas global | Hilang diam-diam waktu gayanya pindah | Strip di galeri, `43ab95c`. Impor modulnya, seperti `Profile.tsx` memakai `SkillTree.module.css` |
| Mengukur sekali sesudah ada perubahan | Ukurannya bisa baru jadi satu frame kemudian | `ResizeObserver` di `learning/useChosenLine.ts` |
| Tes baru tanpa bukti bisa gagal | Lolos padahal tidak memeriksa apa pun | Kasus basi di `tests/lessons/selftest.cjs`, `461de86` |

## Contoh: satu komponen dari awal sampai dijaga

`Pane`, kotak yang bisa di-scroll dan dibaca pembaca layar, masuk lewat `4ad8006`:

1. Komponennya di `learning/Pane.tsx`, karena beberapa materi membutuhkannya.
2. Pemakainya diganti di commit yang sama, jadi tidak ada dua cara.
3. Contohnya di `dev/ExerciseExample.tsx`, namanya di `dev/catalog.ts`, dan berkasnya di daftar `dev/catalog.test.ts`.
4. Pemeriksaannya di `tests/lessons/papan.cjs`, dan kerusakan yang harus tertangkap di `tests/lessons/selftest.cjs`.

## Masih percobaan

- **Tema lain** · Tokennya siap dan ganti temanya dites (`tests/palet.cjs`), tapi belum ada tema kedua dan belum ada pemilihnya.
