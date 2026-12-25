# Automated Accessibility Testing Harness (`apps/learn/tests/accessibility`)

Harness pengujian aksesibilitas otomatis untuk `apps/learn` (dimulai dari galeri komponen terisolasi `#/gaya`: grup `Menu`, `Formulir`, `Progres`, serta `<dialog class="settings">`) beserta checklist pemeriksaan manual dengan screen reader.

## Struktur Modul

| File | Peran |
|---|---|
| `run.cjs` | Orkestrator CLI: iterasi viewport (`1395x700`, `360x740`), 3 grup × 12 state di `#/gaya`, mode `--screen`, mode `--report-only` vs strict, isolasi rute/storage, dan output JSON + Markdown. |
| `axe-runner.cjs` | `axe-core` (`wcag2a`, `wcag2aa`, `wcag21aa`) ditambah pemeriksaan struktur yang tidak dilihat axe. Tes gagal kalau axe tidak bisa membaca halaman. |
| `keyboard.cjs` | Urutan `Tab`/`Shift+Tab`, visibilitas indikator fokus (termasuk wrapper `:has(:focus-visible)` seperti `.field .entry`), navigasi `ArrowUp`/`ArrowDown`/`Enter` pada Menu, serta focus trap, inertness latar, pencegahan kebocoran listener `window keydown`, dan pemulihan fokus `<dialog class="settings">`. |
| `contrast.cjs` | Menghitung kontras dari CSS untuk teks di atas warna polos, dan menandai sisanya untuk `contrast-pixels.cjs`. |
| `contrast-pixels.cjs` | Teks di atas gambar, gradien, atau canvas: teksnya disembunyikan, layar dipotret, lalu warnanya dibandingkan dengan piksel di belakangnya. Gagal kalau lebih dari sepersepuluh latarnya di bawah batas. |
| `checks.cjs` | Pemeriksaan accessible name pada seluruh kontrol interaktif, `reducedMotion: "reduce"` + `data-motion="off"` (`Gerak: Mati`), dan semantik screen reader (`role="alert"`, `role="status"`, `aria-invalid`, `aria-disabled`, `aria-pressed`, `aria-current`). |
| `manual-checklist.md` | Panduan pemeriksaan manual langkah-demi-langkah untuk Orca, VoiceOver (macOS/iOS), NVDA, dan TalkBack, serta item `needs-manual-review`. |

## Cara Menjalankan

Jalankan dev server `apps/learn` di port khusus harness (`4620` dev / `4621` preview), lalu jalankan `run.cjs`:

```bash
# 1. Mode strict (keluar 1 bila ada finding critical/serious atau kegagalan isolasi)
node apps/learn/tests/accessibility/run.cjs --url http://127.0.0.1:4620 --out /tmp/rpn-f04b-out

# 2. Mode report-only (selalu keluar 0 sambil menulis JSON & Markdown)
node apps/learn/tests/accessibility/run.cjs --url http://127.0.0.1:4620 --out /tmp/rpn-f04b-out --report-only

# 3. Pilih layar aplikasinya sendiri (bawaan: menu, penjawab, skill tree, catatan, masuk)
node apps/learn/tests/accessibility/run.cjs --url http://127.0.0.1:4620 --out /tmp/rpn-f04b-out --screen "#/,#/skill" --report-only

```

Variabel lingkungan yang didukung:
- `RPN_A11Y_URL` (default `http://127.0.0.1:4620`)
- `RPN_A11Y_OUT` (default `/tmp/rpn-f04b-out`)
- `CHROMIUM_PATH` / `CHROMIUM` (default `/usr/bin/chromium`)

## Jaminan Isolasi

- Memblokir seluruh origin eksternal dan `/api` via `page.route(...)` serta menonaktifkan service worker (`serviceWorkers: "block"`).
- Di `#/gaya`, setiap permintaan ke `/api` atau `/lib/(journal|sync|place).ts` tercatat sebagai `isolationErrors` (menggagalkan mode strict).
- Memeriksa `localStorage` agar tidak menyentuh data progres/jurnal pengguna (hanya kunci `rpn.learn.settings.v1` yang diperbolehkan).
- Output laporan ditulis ke `/tmp/rpn-f04b-out` secara default agar tidak mengotori worktree.

## Hasil

Di `desain/F04-revisi`: nol temuan di 36 keadaan galeri dan lima layar aplikasi, pada dua ukuran, termasuk saat perangkat minta gerak dikurangi. Tiga teks yang tertutup dialog pengaturan tersisa untuk dicek orang.
