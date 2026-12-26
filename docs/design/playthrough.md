# Main sampai tamat (Q03)

## Keadaan sekarang

Daftar materi sekarang punya 10 materi, 58 bagian. Ke-58-nya dimainkan sampai tamat lewat layar, tanpa menyuntik kelulusan. Yang disiapkan cuma materi prasyaratnya, di browser tes yang terpisah.

| Materi | Bagian | Tes | Ukuran yang dimainkan sampai tamat |
|---|---:|---|---|
| `penjawab` | 5 | `penjawab.cjs` | 5 ukuran, huruf Biasa dan Besar, tekstur penuh dan mati |
| `ramai` | 5 | `ramai.cjs` | Sama |
| `isi` 7, `struktur` 7, `alamat` 7, `jarak` 6, `layar` 7, `periksa-ai` 6, `online` 7, `bengkel` 1 | 48 | `lessons/run.cjs` | 360×740 di `cek --semua`. 320×568, 942×472 dan 1395×700 dimainkan sekali di `092022a` |
| Ujian | - | `ujian.cjs` | 360×740, 942×472 dan 1395×700 |

`cek --semua` di `128c37e` meloloskan keempat tes itu. Tiga ukuran tambahan dijalankan sesudahnya, masing-masing sekitar 36 detik, dan semuanya lolos: 48 dari 48 bagian dan 7 tahap urutan kunci. Cacat `bengkel` di 320×568 dari tahap awal tidak muncul lagi.

```sh
node apps/learn/tests/lessons/run.cjs --url http://127.0.0.1:<port> --viewport 320x568 --out hasil.json
```

### Yang belum terbukti

- **Keluar lalu lanjut di setiap bagian.** Tujuh materi web diuji sekali, di bagian 4. `penjawab` diuji keluar sebelum menekan “Lanjut” di bagian 1, dan dimuat ulang di bagian 2. `ramai` dan `bengkel` cuma diuji muat ulangnya. Semua bagian memakai penyimpanan yang sama, jadi risikonya kecil.
- **Jawaban salah di soal ketik.** “Kumpulkan” baru bisa ditekan kalau semua syaratnya terpenuhi, jadi jawaban salah tidak bisa dikirim. Tiap soal ketik sekarang mencobanya dengan satu teks yang hampir benar dan memastikan tombolnya mati. Yang belum: teks salah yang lain, dan `layar` yang masih punya caranya sendiri.
- **Kotak tugas di `penjawab` dan `ramai`.** Tetapnya kotak sesudah selesai cuma diperiksa di materi web. Komik memakai bingkai lain.
- **HP fisik**, dan mengetik huruf demi huruf. Tesnya mengisi editor sekaligus.

Bagian di bawah ini laporan tahap awal, sebelum materi pertama jadi komik dan sebelum papan latihan. Dibiarkan sebagai catatan: jumlah, nama kelas CSS dan nomor barisnya sudah berubah.

## Laporan tahap awal

Laporan hasil pengujian otomatis berbasis browser untuk **8 materi web** RPN Learn sesuai `docs/roadmap-design.md` (bagian *Batch berjalan*) dan `docs/tickets/quality/Q03-playthrough.md`, sebelum perapian V08. `style.css` yang disebut di bawah sudah tidak ada: gaya sekarang tinggal di modul di sebelah komponennya, lihat [styles/README.md](../../apps/learn/src/styles/README.md).

## Lingkungan & Reproduksi

| Item | Nilai |
|---|---|
| Branch & worktree | `desain/Q03` (`.worktrees/Q03`) |
| SHA dasar | `99483941362c9457f6de428f1f481a5605227e69` (`9948394`, `desain-codex`) |
| Tanggal uji | 2026-12-24 (13:56 UTC) |
| Browser | Chromium `152.0.7977.82` (Arch Linux), `playwright-core` `1.66.1`, `hasTouch: true` |
| Viewport utama | `360x740` (uji tambahan `320x568` pada port `4712`) |
| Server uji | Vite dev `http://127.0.0.1:4710` & Vite preview `http://127.0.0.1:4711`, `RPN_API=http://127.0.0.1:4719` (seluruh `/api` dan origin eksternal diblokir via `page.route`) |
| Isolasi progres | Konteks Playwright terisolasi; prasyarat materi terkunci disiapkan di `localStorage`, **kelulusan materi yang diuji selalu didapat melalui UI** |

### Perintah Reproduksi

Dari `.worktrees/Q03/apps/learn` (dengan `node_modules` terpasang / `NODE_PATH`):

```sh
# 1. Server dev (port 4710) + suite paralel 8 materi + selftest negatif
RPN_API=http://127.0.0.1:4719 bunx vite --host 127.0.0.1 --port 4710 --strictPort
node tests/lessons/run.cjs --url http://127.0.0.1:4710
node tests/lessons/selftest.cjs --url http://127.0.0.1:4710

# 2. Server preview produksi (port 4711)
RPN_API=http://127.0.0.1:4719 bun run build
RPN_API=http://127.0.0.1:4719 bunx vite preview --host 127.0.0.1 --port 4711 --strictPort
node tests/lessons/run.cjs --url http://127.0.0.1:4711

# 3. Menjalankan satu materi saja (contoh: jarak)
node tests/lessons/jarak.cjs --url http://127.0.0.1:4710
```

### Berkas Uji yang Dibuat

- `apps/learn/tests/lessons/common.cjs` — harness bersama, parser registry `src/lessons/index.ts`, guard port, isolasi `/api`, helper sentuhan `.tap()`, pengecekan kotak `.instruction`, dialog teori/brief, keluar-masuk & reload.
- `apps/learn/tests/lessons/isi.cjs`
- `apps/learn/tests/lessons/struktur.cjs`
- `apps/learn/tests/lessons/alamat.cjs`
- `apps/learn/tests/lessons/jarak.cjs`
- `apps/learn/tests/lessons/layar.cjs`
- `apps/learn/tests/lessons/periksa-ai.cjs`
- `apps/learn/tests/lessons/online.cjs`
- `apps/learn/tests/lessons/bengkel.cjs`
- `apps/learn/tests/lessons/run.cjs` — runner paralel 8 materi + verifikasi urutan kunci 6 tahap.
- `apps/learn/tests/lessons/selftest.cjs` — uji negatif dengan menyuntikkan kerusakan pada salinan respons HTTP via proxy lokal.

---

## Ringkasan Registry & Jumlah Bagian

Diturunkan langsung dari `apps/learn/src/lessons/index.ts` (total **9 materi, 52 bagian**):

| Kode | ID | Nama | Prasyarat (`needs`) | Bagian | Status di Q03 tahap awal |
|---|---|---|---|---:|---|
| `DASAR-01` | `penjawab` | Siapa yang menjawab? | `[]` | 4 | **Dikecualikan** (sedang diubah di V03c; `tests/penjawab.cjs` terpisah) |
| `WEB-01` | `isi` | Rebut halamannya | `["penjawab"]` | 7 | Teruji (`360x740` & `320x568`) — **LULUS** |
| `WEB-02` | `struktur` | Pecah yang numpuk | `["isi"]` | 7 | Teruji (`360x740` & `320x568`) — **LULUS** |
| `WEB-03` | `alamat` | Foto yang hilang | `["isi"]` | 7 | Teruji (`360x740` & `320x568`) — **LULUS** |
| `WEB-04` | `jarak` | Tarik sampai lega | `["isi"]` | 6 | Teruji (`360x740` & `320x568`) — **LULUS** |
| `WEB-05` | `layar` | Muat di HP teman | `["jarak"]` | 7 | Teruji (`360x740` & `320x568`) — **LULUS** |
| `WEB-06` | `periksa-ai` | AI-nya yakin banget | `["struktur", "layar"]` | 6 | Teruji (`360x740` & `320x568`) — **LULUS** |
| `WEB-07` | `online` | Link-nya kosong | `["alamat"]` | 7 | Teruji (`360x740` & `320x568`) — **LULUS** |
| `WEB-08` | `bengkel` | Hari ujian | `["layar", "struktur", "alamat"]` | 1 *(2 level)* | `360x740` **LULUS**; `320x568` **GAGAL** (cacat aplikasi `.lane.low`) |
| **Total** | **8 materi web** | *(tanpa `penjawab`)* | — | **48** | **48/48 bagian lulus di `360x740` (dev & preview); 47/48 di `320x568`** |

### Hasil Ringkas Eksekusi Paralel

- **Dev `4710` (`360x740`, `hasTouch: true`):** 6/6 tahap urutan kunci `PASS`, 8/8 materi (48/48 bagian) `PASS` dalam `39318ms`, `0` error runtime/overflow.
- **Preview `4711` (`360x740`, `hasTouch: true`):** 6/6 tahap urutan kunci `PASS`, 8/8 materi (48/48 bagian) `PASS` dalam `36228ms`, `0` error runtime/overflow.
- **Dev `4712` (`320x568`, `hasTouch: true`):** 7/8 materi (`isi`, `struktur`, `alamat`, `jarak`, `layar`, `periksa-ai`, `online`; 47/47 bagian) `PASS` dalam `38344ms`; `bengkel` gagal menyentuh `[data-spot="title"]` setelah `Buka tokonya` karena tertutup `.lane.low` (lihat bagian Cacat).
- **Unit & build check (`apps/learn`):** `tsc --noEmit` lolos, `bun test` 18/18 lolos, `vite build` lolos.

### Verifikasi Urutan Kunci (`needs`)

Diuji di `run.cjs` (`verifyLockOrder`) dengan 6 kombinasi prasyarat pada `localStorage` sebelum membuka setiap URL `#/<id>`:
1. Kosong (`[]`): hanya `isi` terbuka; 7 materi lain menampilkan layar `"masih terkunci"`. Sejak WEB-01 mensyaratkan DASAR-01, kedelapannya terkunci, dan `["penjawab"]` membuka `isi`. `run.cjs` sekarang memeriksa 7 kombinasi.
2. `["isi"]`: `struktur`, `alamat`, `jarak` terbuka; `layar`, `periksa-ai`, `online`, `bengkel` terkunci.
3. `["isi", "jarak"]`: `layar` ikut terbuka; `periksa-ai`, `online`, `bengkel` terkunci.
4. `["isi", "alamat"]`: `online` ikut terbuka; `periksa-ai`, `bengkel` terkunci.
5. `["isi", "jarak", "struktur", "layar"]`: `periksa-ai` ikut terbuka; `bengkel` tetap terkunci (butuh `alamat`).
6. `["isi", "jarak", "struktur", "layar", "alamat"]`: seluruh 8 materi terbuka.

---

## Tabel Hasil Per Bagian (48 Bagian Web)

Legenda aksi yang diverifikasi pada tiap materi: **S** = jawaban salah, **H** = petunjuk (`Colek dikit` / `Tanya pelanggan`) / buka dialog `Teori`, **B** = jawaban benar, **L** = tombol lanjut, **K** = keluar di tengah (`Keluar`) lalu lanjut lagi (`place.v1`), **R** = reload halaman (tengah & sesudah lulus), **I** = kotak tugas `.instruction` tetap berkotak setelah selesai, **T** = sentuhan HP (`hasTouch: true` + `.tap()`).

| Materi | # | Scene / ID | Tahap | Aksi Teruji | Status (`360x740`) | Status (`320x568`) |
|---|---|---|---|---|---|---|
| `isi` | 1 | `FindTitle` (`cari-judul`) | Tebak dulu | S, H, B, L, I, T | LULUS | LULUS |
| `isi` | 2 | `ReadTheory` (`teori`, 4 kartu) | Teori | Demo pilihan ×4, I, L, T | LULUS | LULUS |
| `isi` | 3 | `FirstTogether` (`kerjain-bareng`) | Kisi-kisi | S, Teori, B, L, I, T | LULUS | LULUS |
| `isi` | 4 | `MakeItYours` (`jadi-punyamu`) | Quiz | K, R, H, edit judul/cerita/foto, I, L, T | LULUS | LULUS |
| `isi` | 5 | `CloseIt` (`penutup-hilang`) | Quiz | S, Teori, H, B, I, L, T | LULUS | LULUS |
| `isi` | 6 | `MissingCat` (`kucing-hilang`) | Quiz | S, Teori, B, I, L, T | LULUS | LULUS |
| `isi` | 7 | `FirstRecall` (`ingat-lagi`, 5 soal) | Ingat lagi | S (antre ulang), Teori, B×5, I, Selesai, R | LULUS | LULUS |
| `struktur` | 1 | `EnterTrap` (`jebakan-enter`) | Tebak dulu | S, B, I, L, T | LULUS | LULUS |
| `struktur` | 2 | `ReadTheory` (`teori`, 4 kartu) | Teori | Demo pilihan ×4, I, L, T | LULUS | LULUS |
| `struktur` | 3 | `Together` (`kerjain-bareng`) | Kisi-kisi | S, Teori, B×6, I, L, T | LULUS | LULUS |
| `struktur` | 4 | `NameTheParts` (`kasih-nama`) | Quiz | K, R, H, S, Teori, B×6, I, L, T | LULUS | LULUS |
| `struktur` | 5 | `DotsOrNumbers` (`titik-nomor`) | Quiz | H, S, Teori, B, I, L, T | LULUS | LULUS |
| `struktur` | 6 | `TypeTheTags` (`ketik-tanda`) | Quiz | H, edit HTML, Kumpulkan, I, L, T | LULUS | LULUS |
| `struktur` | 7 | `Remember` (`ingat-lagi`, 5 soal) | Ingat lagi | S, Teori, B×5, I, Selesai, R | LULUS | LULUS |
| `alamat` | 1 | `WhichAddress` (`alamat-mana`) | Tebak dulu | S, H, B, I, L, T | LULUS | LULUS |
| `alamat` | 2 | `ReadTheory` (`teori`, 4 kartu) | Teori | Demo pilihan ×4, I, L, T | LULUS | LULUS |
| `alamat` | 3 | `AddressTogether` (`kerjain-bareng`) | Kisi-kisi | S, Teori, B×5, I, L, T | LULUS | LULUS |
| `alamat` | 4 | `BeTheBrowser` (`jadi-browser`) | Quiz | K, R, H, S, Teori, 4 berkas (incl. 404), I, L, T | LULUS | LULUS |
| `alamat` | 5 | `SayThePhoto` (`ceritain-foto`) | Quiz | S, Teori, B, I, L, T | LULUS | LULUS |
| `alamat` | 6 | `TypeTheAddress` (`ketik-alamat`) | Quiz | H, edit HTML (`src`, `alt`, `href`), Kumpulkan, I, L, T | LULUS | LULUS |
| `alamat` | 7 | `AddressRecall` (`ingat-lagi`, 5 soal) | Ingat lagi | S, Teori, B×5, I, Selesai, R | LULUS | LULUS |
| `jarak` | 1 | `InsideOrOutside` (`dalam-luar`) | Tebak dulu | S, B, I, L, T | LULUS | LULUS |
| `jarak` | 2 | `ReadTheory` (`teori`, 4 kartu) | Teori | Demo pilihan ×4, I, L, T | LULUS | LULUS |
| `jarak` | 3 | `SpaceTogether` (`kerjain-bareng`) | Kisi-kisi | S, Teori, B×4, I, L, T | LULUS | LULUS |
| `jarak` | 4 | `PullApart` (`tarik-jarak`) | Quiz | K, R, H, slider `.for-pad` & `.for-gap`, I, L, T | LULUS | LULUS |
| `jarak` | 5 | `CatQueue` (`antrean-kucing`) | Quiz | S (`margin`), Teori, Jeda/Buka lagi, 8/8 beruntun, I, L, T | LULUS | LULUS |
| `jarak` | 6 | `SpaceRecall` (`ingat-lagi`, 4 soal) | Ingat lagi | S, Teori, B×4, I, Selesai, R | LULUS | LULUS |
| `layar` | 1 | `FindTheWide` (`cari-pelakunya`) | Tebak dulu | H, slider `<500px`, S, B, I, L, T | LULUS | LULUS |
| `layar` | 2 | `ReadTheory` (`teori`, 4 kartu) | Teori | Demo pilihan ×4, I, L, T | LULUS | LULUS |
| `layar` | 3 | `ScreenTogether` (`kerjain-bareng`) | Kisi-kisi | S, Teori, B×4, I, L, T | LULUS | LULUS |
| `layar` | 4 | `HowWide` (`seberapa-lebar`) | Quiz | K, R, S (`320px`), Teori, B (`100%`), I, L, T | LULUS | LULUS |
| `layar` | 5 | `LetThemWrap` (`boleh-turun`) | Quiz | H, S (`flex+nowrap@360`), Teori, B (`wrap@360 & 640`), I, L, T | LULUS | LULUS |
| `layar` | 6 | `TypeTheWidth` (`ketik-lebar`) | Quiz | H, toggle HP/Laptop, edit CSS, Kumpulkan, I, L, T | LULUS | LULUS |
| `layar` | 7 | `ScreenRecall` (`ingat-lagi`, 4 soal) | Ingat lagi | S, Teori, B×4, I, Selesai, R | LULUS | LULUS |
| `periksa-ai` | 1 | `InTheSun` (`kena-matahari`) | Tebak dulu | Geser cahaya, S, B, I, L, T | LULUS | LULUS |
| `periksa-ai` | 2 | `ReadTheory` (`teori`, 4 kartu) | Teori | Demo pilihan ×4, I, L, T | LULUS | LULUS |
| `periksa-ai` | 3 | `CheckTheClaims` (`buktikan-dulu`) | Kisi-kisi | Cek alat×5, S, Teori, B×5, I, L, T | LULUS | LULUS |
| `periksa-ai` | 4 | `AskAgain` (`minta-ulang`) | Quiz | K, R, S, Teori, B, I, L, T | LULUS | LULUS |
| `periksa-ai` | 5 | `OnYourOwn` (`putuskan-sendiri`) | Quiz | Ronde 1 gagal (`Coba lagi`), Ronde 2 acak 4/4 benar, I, L, T | LULUS | LULUS |
| `periksa-ai` | 6 | `AiRecall` (`ingat-lagi`, 4 soal) | Ingat lagi | S, Teori, B×4, I, Selesai, R | LULUS | LULUS |
| `online` | 1 | `WhichLink` (`kirim-link`) | Tebak dulu | S, B, I, L, T | LULUS | LULUS |
| `online` | 2 | `ReadTheory` (`teori`, 5 kartu) | Teori | Demo pilihan ×5, I, L, T | LULUS | LULUS |
| `online` | 3 | `RequestTogether` (`kerjain-bareng`) | Kisi-kisi | S, Teori, B×4, I, L, T | LULUS | LULUS |
| `online` | 4 | `TraceIt` (`lacak-permintaan`) | Quiz | K, R, H, S + `Kirim lagi`, Teori, 3 keluhan, I, L, T | LULUS | LULUS |
| `online` | 5 | `TypeTheViewport` (`ketik-viewport`) | Quiz | H, edit `<meta name="viewport">`, Kumpulkan, I, L, T | LULUS | LULUS |
| `online` | 6 | `TraceAlone` (`keluhan-sendiri`) | Quiz | S + antre ulang, 3 keluhan acak sekali coba, I, L, T | LULUS | LULUS |
| `online` | 7 | `OnlineRecall` (`ingat-lagi`, 5 soal) | Ingat lagi | S, Teori, B×5, I, Selesai, R | LULUS | LULUS |
| `bengkel` | 1 | `Workshop` (`tiga-kerusakan` & `ketik-sendiri`) | Ujian akhir | Gampang (gagal -> Tanya pelanggan -> Kerusakan baru -> bersih -> Naik ke Sedang) + Sedang (gagal -> Tanya pelanggan -> Kerusakan baru -> bersih -> Selesai), R, I, T | LULUS | **CACAT** *(lihat bawah)* |

---

## Kasus Acak & Non-Deterministik yang Terekam

1. **`jarak` — Bagian 5 (`CatQueue`, `antrean-kucing`):**
   - Posisi sentuhan jempol kucing diacak dengan radius `AIM = 21px` dan toleransi `TOUCH = 8px` (`apps/learn/src/lessons/kucing.tsx:12`).
   - Pada `padding: 12px` (vertikal/horizontal `12px 24px`) dan `gap: 10px`, 8 kucing berturut-turut berhasil menekan `Pesan` tanpa meleset/kepencet `Batal` atau mendorong menu keluar pada kedua viewport `360x740` dan `320x568`.
2. **`periksa-ai` — Bagian 5 (`OnYourOwn`, `putuskan-sendiri`):**
   - Mengundi 4 usulan dari `propose()` (`kasus-ai.ts`). Contoh terekam pada run dev `4710`:
     - `"Alamat baru ini langsung membuka menu."` (`tolak`)
     - `"Saya hapus kode foto yang nggak terpakai."` (`tolak`)
     - `"Saya cuma merapikan tampilan harga."` (`tolak`)
     - `"Saya renggangkan dua kotak menu."` (`terima`)
   - Pada run preview `4711`: `"Saya jadikan Menu sebagai judul bagian."` (`terima`), `"Saya cuma merapikan tampilan harga."` (`tolak`), `"Tulisan abu-abu muda ini tetap mudah dibaca."` (`tolak`), `"Menu lebih lebar dan tetap muat di HP."` (`tolak`).
3. **`online` — Bagian 6 (`TraceAlone`, `keluhan-sendiri`):**
   - Mengacak 6 keluhan (`deck()` di `kasus-online.ts`). Urutan terekam pada run dev `4710`:
     1. `"Aku ketik nama webnya doang, malah 404."` (diuji salah dulu -> masuk antrean belakang)
     2. `"Muter terus, nggak muncul-muncul."`
     3. `"Halaman promonya kosong."`
     4. `"Domainnya udah kubeli, kok nggak kebuka?"`
4. **`bengkel` — Bagian 1 (`Workshop`, Gampang & Sedang):**
   - Mengacak toko dan 3 kerusakan (`pickThree()` di `kasus.ts` & `kasus-ketik.ts`). Contoh terekam pada run dev `4710`:
     - Gampang (helped): gejala `"Menunya gembung, capek scroll-nya."`
     - Gampang (clean): `"Catatan bawah ditandai <h1>..."`, `"Kalimat pembuka ditandai <h1>..."`, `"padding kartunya kebesaran"`
     - Sedang (helped, toko `Kos Kucing`): gejala `"Tulisan di tombolnya pudar banget."`
     - Sedang (clean, toko `Motor Pak Jo`): `"Kalimat pembuka ada di dalam komentar <!-- -->..."`, `"Nama toko ditandai <p>..."`, `"padding kartunya kebesaran"`

---

## Cacat Aplikasi yang Ditemukan (Tidak Diubah di Q03)

### Cacat #1 — `.lane.low` di `bengkel` menghalangi sentuhan pratinjau halaman setelah `Buka tokonya`

- **Severity:** Tinggi di `320x568` (seluruh pratinjau tidak bisa diketuk); Sedang di `360x740` (bagian bawah pratinjau tertutup).
- **Lokasi kode:** `apps/learn/src/style.css:661` (`.lane.low`) dan `apps/learn/src/lessons/bengkel.tsx:117`, waktu laporan ini ditulis. Aturan `.lane.low` dihapus di `aaeaea4`. Jalur kucing sekarang `.lane` di `apps/learn/src/lessons/kucing.module.css`.
- **Langkah reproduksi:**
  1. Buka `#/bengkel` pada viewport `320x568` (atau `360x740`) dengan prasyarat `isi, struktur, alamat, jarak, layar` lulus.
  2. Ketuk `Paham` jika dialog briefing terbuka.
  3. Ketuk `Buka tokonya` sementara toko masih rusak. Kucing berjalan dan berhenti dengan `"Masih ada yang bikin pelanggan kabur"`; `visit` tetap aktif hingga kode diubah (`opening.leave()`).
  4. Ketuk bagian judul toko pada pratinjau (`[data-spot="title"]`) untuk menginspeksi baris kodenya.
- **Hasil aktual & pengukuran:**
  - `.lane.low` memiliki `position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; height: 88px;` dan `pointer-events: auto` (default), meski `aria-hidden="true"`.
  - Di **`320x568`**, tinggi `.shop.broken` menyusut menjadi `55.72px` (`top: 242.14px`–`297.86px`), lebih pendek dari `.lane.low` (`height: 88px`, `top: 209.86px`–`297.86px`), sehingga `.lane.low` dan ikon kucing `<i>` di dalamnya menutupi **seluruh** pratinjau toko termasuk `[data-spot="title"]` (`document.elementFromPoint` di tengah `[data-spot="title"]` mengembalikan `I.` di dalam `.lane.low`). Aksi tap gagal (`subtree intercepts pointer events`).
  - Di **`360x740`**, `.shop.broken` setinggi `147.16px` (`top: 210.94px`–`358.09px`); `.lane.low` (`88px` di bawah, `top: 270.09px`–`358.09px`) masih menutupi ~60% bagian bawah pratinjau (area menu bawah, tombol, dan catatan).
- **Saran perbaikan (untuk pemilik layar / V07–V08):** Tambahkan `pointer-events: none;` pada `.lane.low` (dan pertimbangkan ruang minimum `.shop.broken` atau menyembunyikan `.lane.low` setelah animasi pemeriksaan selesai pada layar pendek `320x568`).

### Catatan Observasi Lain (Non-blocking)

1. **`jarak` (`CatQueue`) di `320x568` (dulu `apps/learn/src/style.css:115,272`, sekarang `.phone` di `apps/learn/src/lessons/kucing.module.css`):** Pada tinggi `< 680px` (`320x568`), `.phone` hanya setinggi `212px` dengan `padding-block: 12px` (ruang dalam `188px`, vs `210px` di `360x740`). Nilai tombol yang longgar seperti `padding: 18px` + `gap: 12px` (yang berhasil di `360x740`) mendorong menu keluar ke atas pada `320x568` (`"Tombolnya mendorong menu sampai keluar layar."`), sehingga di `320x568` pelajar harus memilih nilai lebih ringkas (mis. `padding: 12px`, `gap: 10px`).
2. **Reload setelah Tamat (`apps/learn/src/App.tsx:59-61`):** Setelah menyelesaikan materi (`place.clear` menyetel `at: 0`, `passed` tersimpan di `journal.v1`), jika pengguna menekan reload di URL `#/<materi>`, halaman membuka ulang materi dari bagian 0 dan langsung memunculkan dialog `Cara main` (karena `journal.all().length > 0`), bukan bertahan di layar Tamat. (Progres `passed` tetap tersimpan aman.)

---

## Bukti Selftest Negatif (`apps/learn/tests/lessons/selftest.cjs`)

Selftest menyuntikkan kerusakan hanya ke salinan respons HTTP via proxy lokal tanpa menyentuh source code:

```text
PASS clean isi lesson passes
PASS catches broken right answer in isi FindTitle
PASS catches broken recall answer in teori-isi
PASS refuses port 4500
PASS refuses port 4600
PASS refuses port 4690
PASS refuses port 4700
```

- Saat halaman tidak dirusak: `isi.cjs` keluar dengan kode `0` (`PASS`).
- Saat jawaban benar `FindTitle` (`picked === "judul"`) atau jawaban recall `teori-isi` (`answer: "h1"`) dirusak pada respons proxy: `isi.cjs` gagal keluar dengan kode non-zero (`FAIL`).

---

## Status Kriteria

### Sudah Terpenuhi
- Daftar materi & bagian diturunkan langsung dari registry `apps/learn/src/lessons/index.ts` (8 materi web, 48 bagian; `penjawab` 4 bagian terverifikasi dikecualikan).
- Satu berkas tes per materi (`isi.cjs` .. `bengkel.cjs`) dan runner paralel (`run.cjs`) berjalan bersamaan dan per materi tanpa menyentuh kode app.
- Tiap bagian dimainkan lewat UI: jawaban salah, petunjuk / dialog teori, jawaban benar, lanjut, keluar di tengah & lanjut lagi (`rpn.learn.place.v1`), reload tengah & pasca-lulus, verifikasi kotak `.instruction` tetap berkotak, urutan kunci 6 tahap, dan sentuhan HP (`hasTouch: true` + `.tap()`).
- Kelulusan materi yang diuji tidak pernah disuntikkan; hanya prasyarat pembuka kunci yang disiapkan di konteks browser tes terisolasi dengan `/api` diblokir.
- Selftest negatif membuktikan tes benar-benar gagal saat jawaban dirusak dan lolos kembali saat normal.
- Kasus acak/non-deterministik dan cacat aplikasi tercatat lengkap.

### Belum Terpenuhi (Cakupan Tahap Awal)
- **`penjawab` (`DASAR-01`, 4 bagian):** sengaja dikecualikan di Q03 tahap awal karena sedang diubah di V03c; total cakupan Q03 tahap awal adalah **48 dari 52 bagian**.
- **`bengkel` di `320x568` setelah `Buka tokonya`:** inspeksi ketuk `[data-spot="title"]` di pratinjau gagal karena cacat aplikasi pada `.lane.low` (membutuhkan perbaikan dari pemilik kode layar sebelum Q03 penuh pasca-V08).
- **Integrasi pasca-V08 (`Q03` penuh):** perlu dijalankan ulang setelah V03c (`penjawab`) dan V08 selesai digabungkan ke `desain-codex`.

## Tinjauan koordinator · 24 Desember 2026

- Cacat `.lane.low` di bengkel terbukti: di 320×568 pelanggan menutupi seluruh toko setelah percobaan pertama, dan di 360×740 delapan dari sepuluh titik. Diperbaiki di `bengkel.tsx`. Pelanggan yang kabur sekarang pergi, jadi toko terlihat lagi.
- `run.cjs --only` dulu mencetak PASS untuk urutan kunci yang tidak diperiksa. Sekarang tertulis SKIP, dan bisa dipilih dengan `--only kunci`.
- Jumlah materi tidak lagi dipatok sembilan. Yang dihitung adalah materi berkode `WEB-`.
- Kerusakan tambahan yang tertangkap: kelulusan tidak tercatat, posisi lanjut hilang, kotak instruksi hilang setelah selesai, tombol Lanjut aktif sebelum selesai, dan materi terkunci terbuka.
