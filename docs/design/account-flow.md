# Verifikasi alur akun dan sinkronisasi dua perangkat (Q04)

## Keadaan sekarang, sesudah V05 sampai Q08

Alur akun dengan API dan database asli lolos **17 dari 17** di `128c37e`, dengan dua yang dilewati: HP fisik, dan email verifikasi yang memang tidak dikirim. Sesudah SHA itu, sampai `092022a`, tidak ada kode akun, sync atau API yang berubah.

| Yang berubah | Terbukti dengan API asli | Terbukti dengan server tiruan |
|---|---|---|
| **V05** ujian dan proyek di papan, membatalkan kiriman lewat dua ketukan | `project-withdraw`, `project-return-revision`, `project-accept-device1` di `account/run.cjs` | `ujian.cjs`, `poster.cjs` |
| **V06** akun, foto dan antrean admin | `photo-upload-owner`, dan admin yang mengembalikan lalu menerima | `akun.cjs`: kirim gagal, antrean kosong, ketukan ganda |
| **V06b** catatan admin tetap ada waktu sesinya habis | Belum | `akun.cjs` |
| **Q06** dua tab, dua akun | Belum | `dua-tab.cjs` |
| **Q07** panel sesi habis | Belum. `api.rs` membuktikan sesi yang habis memang ditolak | `akun.cjs` |
| **Q08** progres untuk akun lain ditolak | `progress_meant_for_another_account_is_refused_whole` di `api.rs` | `dua-tab.cjs`, juga dengan API sebelum Q08 |

### Yang belum terbukti

- **Satu akun dari tamu sampai proyek diterima.** Tesnya memakai dua akun. Akun baru membawa progres tamu dan foto, lalu `contoh_siap_proyek`, yang ujiannya sudah dicatat lulus sejak awal, mengirim proyek. Sambungannya terbukti terpisah: `ujian.cjs` melulusi ujian lewat layar, dan `a_project_needs_the_exams_and_real_addresses` membuktikan server memeriksa ujiannya.
- **Sesi yang habis di tengah jalan, dengan API asli.** Halaman dan servernya diuji masing-masing, belum bersama.
- **HP fisik.** Tab yang dibekukan HP dan jaringan yang putus-nyambung belum diuji. Perangkat kedua di tes ini adalah browser kedua di laptop yang sama.
- **Masuk dengan Google.** Belum aktif di server.
- **`account/selftest.cjs`** lolos di `128c37e` bersama alur akunnya: 14 dari 14, termasuk tujuh kerusakan yang harus tertangkap dan penolakan port Bryan.

Bagian di bawah ini laporan tahap awal, sebelum V04. Dibiarkan sebagai catatan, dan angkanya bukan keadaan sekarang.

## Laporan tahap awal

Dokumen ini mencatat hasil pengujian end-to-end **Q04 tahap awal** pada branch `desain/Q04` berbasis `desain-codex` SHA `514d19586cc95be376480a2787fdc969e506f0ba`, menggunakan database tes terpisah `rpn_tes_q04` (`127.0.0.1:4721`) dan Vite preview (`127.0.0.1:4720`).

Alat uji berada di [apps/learn/tests/account/](../../apps/learn/tests/account/README.md), terpisah dari `bun test` dan bundle produksi.

## Hasil utama (`run.cjs`, runId `my1nk921y0f`)

Ringkasan: **16 PASS, 1 FAIL, 2 SKIP** pada run awal. Cacatnya sudah diperbaiki, lihat [Perbaikan saat review](#perbaikan-saat-review).

| Pemeriksaan | Status | Bukti ringkas |
|---|---|---|
| `proxy-target-isolation` | `PASS` | Sesi `contoh_lulus` yang dibuat di `:4721` dikenali lewat `:4720/api/session` dan di-logout (token disamarkan). |
| `guest-complete-lesson` | `PASS` | Tamu menamatkan materi nyata `isi` lewat UI (`Bisa. Hari ini.`, passed event `f6128069...`, 13 entri tamu, `/api/session` `user: null`). |
| `signup-merge-guest-progress` | `PASS` | Daftar akun baru `q04_nk921y0f` (`q04-my1nk921y0f@contoh.test`) di `#/daftar` (`Simpan progresmu`) + `#/kenalan`; event lulus tamu `f6128069...` tetap di `localStorage` dan muncul via `POST /api/sync` dari server (13 event). |
| `signup-email-verification` | `SKIP` | Backend `apps/api` tidak mengirim email verifikasi saat pendaftaran akun (tidak ada alur verifikasi email signup). Email yang diuji di Mailpit adalah reset kata sandi dan keputusan proyek. |
| `mailpit-forgot-email` | `PASS` | Mailpit `127.0.0.1:8025` menerima email `"Atur ulang kata sandi"` untuk `q04-my1nk921y0f@contoh.test` (ID `1su1q87YbtVdbkWSzphe0A`, tautan `/#/atur-ulang/`, token disembunyikan). |
| `photo-upload-owner` | `PASS` | Unggah PNG 256×256 lewat dialog crop `#/akun`; pemilik menerima `HTTP 200 image/jpeg` (74.490 B), `Cache-Control: private, max-age=86400, immutable`, `X-Content-Type-Options: nosniff`. |
| `photo-isolation-guest` | `PASS` | Tamu ditolak membuka `/api/photo/726f7d44-2d88-45d5-b824-c65c19b1799a` (`HTTP 401`). |
| `photo-isolation-other-user` | `PASS` | Akun lain (`contoh_lulus`) ditolak membuka `/api/photo/726f7d44-2d88-45d5-b824-c65c19b1799a` (`HTTP 404`). |
| `device2-guest-progress-sync` | `PASS` | Konteks browser kedua (simulasi) melihat event lulus tamu `f6128069...` dan URL foto yang sama setelah masuk. |
| `photo-browser-cache-after-logout` | `FAIL` | **Cacat aplikasi** — lihat bagian [Cacat aplikasi](#cacat-aplikasi) di bawah. Server menolak dengan `HTTP 401` saat `cache: "no-store"`, tetapi HTTP cache browser tetap mengembalikan `HTTP 200` setelah keluar. |
| `logout-and-account-switch` | `PASS` | Setelah keluar dari `q04_nk921y0f`, sesi `null`, `journal` 0, `places` 0, `sync.account` `null`. Saat `contoh_baru` masuk di browser yang sama: 0 materi lulus, foto kembali ke `/kucing.png`, dan server menolak foto lama (`cache: "no-store"`). |
| `sample-contoh-lulus` | `PASS` | `contoh_lulus` memiliki 9 materi lulus dan `#/proyek/frontend` masih terkunci (`Belum bisa dikirim`) karena ujian belum lulus. |
| `project-withdraw` | `PASS` | Kiriman 1 (`contoh_siap_proyek`) dikirim lalu dibatalkan (`Batalkan kiriman` -> `Ya, batalkan`); status kembali ke `Siap dikirim`. |
| `mailpit-project-returned` | `PASS` | Mailpit menerima email `"Proyek Frontend kamu perlu diperbaiki"` untuk `contoh_siap_proyek@contoh.test` (ID `7PaH01lTBGaGrjw9dS4MyD`). |
| `project-return-revision` | `PASS` | Admin terpisah (`admin@admin.com`) meminta perbaikan pada Kiriman 2 dengan catatan; UI pelajar menampilkan `Perlu diperbaiki` dan catatan admin. |
| `mailpit-project-accepted` | `PASS` | Mailpit menerima email `"Proyek Frontend kamu diterima"` untuk `contoh_siap_proyek@contoh.test` (ID `11PjkzKK9feBrtYJjlLLch`). |
| `project-accept-device1` | `PASS` | Admin menerima Kiriman 3 dengan catatan; perangkat 1 menampilkan `Diterima` dan catatan admin. |
| `device2-project-accepted-sync` | `PASS` | Konteks browser kedua (simulasi) menerima event `proyek-frontend` lewat `sync` dan menampilkan `Diterima` beserta catatan admin. |
| `physical-device` | `SKIP` | Pengujian dua perangkat memakai dua `browser.newContext()` Playwright terpisah (simulasi), bukan perangkat HP fisik. |

## Bukti tes bisa gagal (`selftest.cjs`)

Seluruh **6 kerusakan sengaja** (disuntikkan lewat proxy lokal, tanpa mengubah kode app) dan **4 cek tolak port** tertangkap bersih (**exit 0**):

| Kasus | Hasil | Bukti error yang tertangkap |
|---|---|---|
| Baseline bersih (`guest,signup,photo,switch,lulus`) | `PASS` | Exit `0` |
| `progress-not-synced` (body `events` dikosongkan di proxy `POST /api/sync`) | `PASS` | `FAIL guest-progress-merged-on-server: event never appeared on server via /api/sync (status=200, count=0)` |
| `guest-progress-lost-on-signup` (menghapus `rpn.learn.journal.v1` saat membuka `#/daftar`) | `PASS` | `FAIL Expected signup heading "Simpan progresmu" when guest has progress, got "Bikin akun"` |
| `other-user-photo-readable` (proxy mengubah `401/404` pada `GET /api/photo/*` menjadi `200 image/jpeg`) | `PASS` | `FAIL SECURITY: Guest could open owner photo! status=200, bytes=139` |
| `session-leak-on-switch` (proxy memblokir `POST /api/logout` dengan `204` tanpa menghapus sesi) | `PASS` | `FAIL Session leaked after logout: {"id":"af58e670-...","username":"q04_nounqwa7",...}` |
| `project-status-wrong-after-return` (proxy mengubah `status: "returned"` menjadi `"waiting"` di `GET /api/projects`) | `PASS` | `FAIL locator.waitFor: Timeout 10000ms exceeded.` (menunggu `Perlu diperbaiki`) |
| Baseline bersih (`project lifecycle`) | `PASS` | Exit `0` |
| `accepted-status-missing-on-device2` (proxy menghapus event `proyek-*` dari respons `POST /api/sync`) | `PASS` | `FAIL page.waitForFunction: Timeout 15000ms exceeded.` (menunggu `proyek-frontend`) |
| Tolak port `4500` dan `4600` (baik `--url` maupun `--api-port`) | `PASS` | 4/4 ditolak dengan pesan `belongs to Bryan` |

## Cacat aplikasi

1. **Foto profil masih terbaca dari cache browser setelah keluar akun. Sudah diperbaiki saat review.**
   - Penyebab: `apps/api/src/photo.rs` mengirim `Cache-Control: private, max-age=86400, immutable`. Server sudah menolak dengan `401`, tetapi browser memakai salinannya sendiri.
   - Perbaikan: `private, no-store`, jadi browser tidak menyimpan foto. Akibatnya foto diunduh lagi tiap halaman dimuat, sekitar 75 KB.
   - Penjaga: `a_photo_is_redrawn_and_private` di `apps/api/tests/api.rs`, dan `photo-browser-cache-after-logout` di `run.cjs`.
   - Foto yang tersimpan sebelum perbaikan bisa bertahan di browser paling lama sehari.

## Perbaikan saat review

Tabel di atas adalah hasil awal. Yang berubah sesudahnya:

- `run.cjs` dulu keluar dengan kode 0 walau mencatat `FAIL`. Sekarang kodenya 1.
- `--api-port` sekarang wajib. Tanpa itu, app yang tersambung ke 4600 akan membuat akun tes di database Bryan.
- `selftest.cjs` dulu menerima timeout apa pun sebagai bukti untuk dua kerusakan proyek. Sekarang tiap kasus mencari pesannya sendiri, dan ada kerusakan ketujuh untuk cache foto.
- Batas waktu `waitForFunction` dulu tidak terbaca Playwright.
- `tests/api.sh` memakai API hasil build checkout sendiri kalau ada.

Hasil ulang di `desain/Q04`: `run.cjs` 17 PASS, 0 FAIL, 2 SKIP. `selftest.cjs` 14 dari 14. `cargo test` 26 lolos. `tsc`, build dan 25 tes `bun` lolos.

## Perbedaan simulasi vs perangkat fisik

- Semua uji dua perangkat di laporan ini memakai dua `browser.newContext()` Playwright terpisah pada mesin Linux yang sama (cookie jar, `localStorage`, dan HTTP cache terpisah).
- Perilaku sinkronisasi latar belakang di browser HP asli (tab dibekukan OS, jaringan seluler putus-nyambung, perubahan `visibilitychange` asli) **belum terbukti** dan ditandai `SKIP` (`physical-device`).

## Lampiran bukti run

Lokasi artefak lokal (di luar commit repo): `/home/harkon666/.gemini/antigravity/brain/b9fd669b-50af-4bc9-b6b1-e490359df3da/scratch/q04-final-run/`
- `account-report.json`
- `01-guest-tamat-isi.png`
- `02-account-photo.png`
- `03-switch-user-contoh-baru.png`
- `04-project-waiting.png`
- `05-admin-review.png`
- `06-project-returned.png`
- `07-device2-project-accepted.png`
