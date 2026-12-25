# D05 — Bangun kontrol dasar yang aksesibel

**Model yang disarankan** · Flash

Migrasi kontrol mengikuti semantik dan matriks interaksi yang eksplisit.

**Gelombang 7** · Jalur utama

**Prasyarat** · [D03](../../tickets/design/D03-theme-contract.md), [D04](../../tickets/design/D04-type-layout.md)

**Membuka** · [D07](../../tickets/design/D07-learning-ui.md)

## Masalah

Form lama dan tombol materi perlu perilaku fokus, validasi dan status sibuk yang konsisten.

**Sengaja tidak dikerjakan** · Mengganti lifecycle autentikasi atau validasi server.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/Form.tsx](../../../apps/learn/src/Form.tsx), [apps/learn/src/Top.tsx](../../../apps/learn/src/Top.tsx).

**Batas edit** · `apps/learn/src/ui/controls/`, `apps/learn/src/Form.tsx`, bagian `Formulir` di `apps/learn/src/dev/catalog.ts` dan `apps/learn/src/dev/Gallery.tsx`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

## Pekerjaan

1. Gunakan kembali Field, Area, Submit dan Alert bila cocok.
2. Pisahkan tautan navigasi dari tombol aksi.
3. Hubungkan label, pesan salah dan status sibuk.

## Kriteria selesai

- [x] Uji Tab, Enter, Space sesuai elemen, submit sekali saat sibuk, fokus terlihat dan pesan salah terbaca.
- [x] Pastikan form lama tetap bekerja (`Gate`, `Admin`, `App`, `Proyek` tanpa mengubah signature).
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja (`8b8212b`). `bun run cek --tanpa-performa` lolos 4/4 (`tsc`, `bun test`, `aksesibilitas: #/masuk`, `tata letak: gallery, masuk`).

## Bukti dan serah terima

**Lampiran** · Bukti dan tangkapan layar tersimpan di luar repo:
`/home/harkon666/.gemini/antigravity/brain/c300b15e-e960-460f-85ec-e794e2eb62a9/scratch/evidence/`
(`before/`, `after/`, `controls/gallery-formulir-salah.png`) dan skrip uji di
`/home/harkon666/.gemini/antigravity/brain/c300b15e-e960-460f-85ec-e794e2eb62a9/scratch/{repro-masuk.cjs,verify-controls.cjs}`.

- **Pemilik, branch dan SHA dasar** · Flash 1 (`D05`), branch `desain/D05`, worktree `.worktrees/D05`, SHA dasar `8b8212bcbfde030f0370589f9ebd3ac138425d09` (`desain-codex`), alokasi port `4700–4709`.
- **Commit hasil dan lokasi bukti** · Commit lokal di branch `desain/D05` (lihat `git log -1` sesudah commit; tidak di-merge/push).
- **Perubahan file (ketat dalam batas)**
  - `apps/learn/src/ui/controls/Controls.module.css` (baru, tanpa layer & tanpa warna mentah/kelas global baru) — menetapkan `grid-template-columns: minmax(0, 1fr)` pada `.form`, `.form form`, dan `.field`, `min-width: 0; max-width: 100%` pada `.field`/`.entry`, `width: 100%; min-width: 0` pada `.control`, aturan tombol toggle sandi (`.toggle`), `.notes`, `overflow-wrap: anywhere` pada `.note`/`.alert`/`.action`/`.link`, dan `cursor: progress` saat `aria-disabled="true"` / `aria-busy="true"`.
  - `apps/learn/src/ui/controls/Field.tsx` (baru) — `Field`, `Area`, dan helper `describedByOf`. `hint` dan `error` dibungkus satu wadah `id="${id}-note"` agar keduanya tetap tampil/terhubung saat validasi gagal dan kompatibel dengan `document.getElementById(desc)` di `tests/accessibility/checks.cjs`; pesan salah memakai `role="alert"`; `aria-invalid={error ? true : undefined}`. Tombol toggle kata sandi memakai `aria-pressed={open}`, `aria-label` yang selaras dengan teks tampak (`"Lihat kata sandi"` / `"Tutup kata sandi"`), dan ikut `disabled` saat input dimatikan.
  - `apps/learn/src/ui/controls/Action.tsx` (baru) — memisahkan tombol aksi (`ActionButton`, strictly `<button>`, default `type="button"`, guard klik saat `busy`/`disabled`/`aria-disabled`, `aria-busy`) dan tautan navigasi (`NavLink`, strictly `<a href={href}>`), ditambah `Submit` (`type="submit"`, `variant="primary"`, tetap focusable saat sibuk) dan `Alert` (`role="alert"`).
  - `apps/learn/src/ui/controls/useForm.ts` (baru) — menjaga signature `useForm(check, send, explain)`, menambahkan kunci sinkron `createSubmitGuard()` (ref, bukan hanya React state) agar klik cepat / `Enter` berulang di tick yang sama hanya memanggil `send` 1×, memindahkan fokus ke `[aria-invalid="true"]` pertama, dan memasang `aria-busy` pada `<form>`.
  - `apps/learn/src/ui/controls/controls.test.ts` (baru) — 3 unit test helper (`describedByOf`, `variantClassOf`, `createSubmitGuard`).
  - `apps/learn/src/Form.tsx` — fasad yang mempertahankan seluruh ekspor lama (`Bar`, `Screen`, `Field`, `Area`, `Submit`, `Alert`, `useForm`) plus `ActionButton` dan `NavLink`, serta memasang `css.form` di `Screen`.
  - `apps/learn/src/dev/catalog.ts` & `apps/learn/src/dev/Gallery.tsx` — hanya bagian `Formulir`: mendaftarkan `ActionButton` dan `NavLink` di `catalog.Formulir.parts` dan menambahkan contoh `Field type="password"`, `ActionButton`, serta `NavLink` di `FormExample`.
- **Reproduksi & perbaikan overflow `#/masuk` (`320×568` Huruf Besar, `/api/session` tiruan)**
  - **Sebelum** (`evidence/before/metrics.json`, `masuk-google-big-320.png`): `homeScrollWidth: 351` (> `320`), `formScrollW: 351`, `.google` `right: 351`, `p.or` `right: 351`, `Email`/`Kata sandi` `fieldW: 335` (`fieldRight: 351`), tombol `"Lihat"` `btnRight: 348` (terpotong menjadi `"Liha"`). Kondisi `nogoogle` juga `351`; `daftar-google-big-320` juga `351`. `masuk-google-normal-320` meluap ke padding kanan (`fieldRight: 311`).
  - **Sesudah** (`evidence/after/metrics.json`, `masuk-google-big-320.png`): `homeScrollWidth: 320`, `formScrollW: 320`, `.google` `right: 304`, `p.or` `right: 304`, `Email`/`Kata sandi` `fieldW: 288` (`fieldRight: 304`), tombol `"Lihat"` `btnRight: 301` (`btnW: 72.4`, utuh dan sejajar). Seluruh 6 kasus (`masuk-google-big-320`, `masuk-nogoogle-big-320`, `masuk-google-normal-320`, `daftar-google-big-320`, `lupa-big-320`, `masuk-google-big-942`) 0 overflow.
- **Matriks kontrol & hasil uji keyboard, fokus, error, dan single-submit**
  - `Field` (email/text/password): `Tab` berurutan, `:focus-visible` terlihat pada `.entry`, `aria-invalid="true"` + fokus otomatis ke field invalid pertama, `aria-describedby` → `id="${id}-note"` memuat `hint` dan `error` (`role="alert"`).
  - Toggle `Lihat`/`Tutup` kata sandi: `Space` membuka (`type="text"`, `aria-pressed="true"`, label `"Tutup"`, `aria-label="Tutup kata sandi"`), `Enter` menutup kembali (`type="password"`, `aria-pressed="false"`, label `"Lihat"`, `aria-label="Lihat kata sandi"`), `:focus-visible` terlihat (`outline: 3px solid var(--accent)`, `outline-offset: -3px`).
  - `Area`: `Enter` menambah baris baru tanpa mengirim form; `hint`/`error` terhubung lewat `${id}-note`.
  - `ActionButton` (`variant="primary" | "quiet" | "text"`): strictly `<button type="button">`, aktif via `Space`/`Enter` saat idle, tidak men-submit form, memblokir klik saat `busy`/`disabled`/`aria-disabled`.
  - `Submit`: strictly `<button type="submit">`, tetap focusable saat sibuk (`aria-disabled="true"`, `aria-busy="true"`, teks `"Sebentar..."`), 3 klik di tick yang sama + `Enter` saat `/api/login` tertunda → hanya **1** request `POST /api/login`; setelah server balas `401`, `Alert` menampilkan `"Email atau kata sandinya nggak cocok."` dengan `role="alert"`.
  - `NavLink` (`variant="primary" | "quiet" | "text"`): strictly `<a href={href}>`, aktif via `Enter`.
  - **Bukti tes bisa gagal** (mutasi sementara lewat `page.route` tanpa mengubah source yang di-commit):
    - `--break overflow` → `exit=1`: `home horizontal overflow: 351 > 320`
    - `--break single-submit` → `exit=1`: `Expected 1 /api/login request while busy, got 4`
    - `--break error-a11y` → `exit=1`: `Field email missing aria-describedby`
    - `--break toggle` → `exit=1`: `Space did not reveal password`
- **Perintah dan hasil `bun run cek --tanpa-performa`** (dijalankan dari akar `.worktrees/D05`, di atas `8b8212b` + perubahan D05):
  - `LOLOS tsc (0.2 dtk)`
  - `LOLOS bun test (0.3 dtk)` (`67 pass, 0 fail, 382 expect()` termasuk `design.test.ts`, `names.test.ts`, `catalog.test.ts`, `controls.test.ts`)
  - `LOLOS aksesibilitas: #/masuk (11.1 dtk)`
  - `LOLOS tata letak: gallery, masuk (73.0 dtk)`
  - Ringkasan: `Semua lolos, 4 pemeriksaan dalam 74 detik di 8b8212b ditambah perubahan yang belum di-commit.`
  - **Belum dijalankan / dilewati**:
    - `Alur akun, butuh API tes: tests/account/README.md`
    - `Paket lengkap setelah digabung: bun run cek --semua`
    - (Catatan: tidak ada perubahan di file bergerak/performa sehingga `cek` tidak menjadwalkan tes performa.)
- **Keputusan, risiko dan tindak lanjut di luar batas D05**
  - `tests/accessibility/checks.cjs` memeriksa `aria-describedby` lewat `document.getElementById(desc)` (hanya satu ID). D05 menjaga kompatibilitas dengan membungkus `hint` + `error` dalam satu wadah `id="${id}-note"`; tindak lanjut koordinator bila ingin mendukung multi-ID di `checks.cjs`.
  - `apps/learn/src/dev/check-gallery.cjs` memakai selector elemen tunggal (`locator("form button").isDisabled()` dan `locator('[aria-invalid="true"]').waitFor()`) yang akan gagal di Playwright strict mode jika dijalankan terhadap `Formulir` baru yang memiliki lebih dari satu tombol/field invalid. Tidak disentuh karena di luar batas edit D05.
  - Migrasi pemakai lama (`Gate.tsx`, `Admin.tsx`, `App.tsx`, `Proyek.tsx`) dari class mentah `go`/`quiet`/`textlink` ke `ActionButton`/`NavLink` ditunda ke V04/V05/V06 sesuai batas file D05.
  - Kebersihan port `4700–4709`: tidak ada listener tersisa (semua server Vite uji dijalankan di dalam proses Node dan ditutup di blok `finally`).

### Review koordinator, 25 Desember 2026

Branch `desain/D05-review`, di atas D10. Bagian ini menggantikan uraian di atas kalau berbeda.

- **Pesan salah** · Kembali menggantikan petunjuk, seperti sebelum D05. Flash menampilkan keduanya, jadi form bertambah tinggi. `role="alert"` di tiap field dibuang, karena fokus sudah pindah ke field itu dan membacakannya. Alert untuk seluruh form tetap.
- **Tombol Lihat** · Namanya berganti antara “Lihat kata sandi” dan “Tutup kata sandi”, tanpa `aria-pressed`. Keduanya sekaligus saling bertentangan.
- **Form.tsx** · Meneruskan ekspor langsung, dan tetap membawa `told` dari F01b.
- **Tes** · `tests/formulir.cjs` ikut `bun run cek`. Di build sebelum D05, form terkirim tiga kali kalau ditekan cepat dan meluap di HP. Build Flash gagal di 2 dari 22, hasil review lolos semua.
- **`check-gallery.cjs`** · Selektornya disesuaikan dengan contoh Formulir yang baru, tapi belum dijalankan.
- **Belum dijalankan** · Alur akun dengan API sungguhan.
