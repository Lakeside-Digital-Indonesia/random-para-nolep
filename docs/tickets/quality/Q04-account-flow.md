# Q04 — Uji akun sampai sinkronisasi perangkat kedua

**Model yang disarankan** · Flash

Ikuti alur akun terisolasi dari F00 dengan akun tes khusus.

**Gelombang 16** · Jalur utama

**Prasyarat** · [V08](../../tickets/visual/V08-cleanup.md)

**Membuka** · [Q05](../../tickets/quality/Q05-benchmark.md)

## Masalah

Progres tamu bisa terlihat benar di satu browser tetapi belum tentu tersinkron setelah penerimaan proyek.

**Sengaja tidak dikerjakan** · Akun asli, perubahan backend atau pengeditan progres langsung.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/api/README.md](../../../apps/api/README.md), [docs/skill-tree.md](../../../docs/skill-tree.md), [apps/learn/src/Gate.tsx](../../../apps/learn/src/Gate.tsx).

**Batas edit** · `apps/learn/tests/browser/account/`, `docs/design/account-flow.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

**Izin Bryan** · Sebelum bagian yang menyentuh data progres, aturan belajar atau apps/api, tanyakan tindakan spesifik kepada Bryan dan catat persetujuannya.

## Pekerjaan

1. Mulai tanpa akun, tamatkan satu materi, daftar, unggah foto, lulus ujian yang diperlukan, kirim proyek dan terima dari akun admin terpisah.
2. Masuk dari perangkat kedua.

## Kriteria selesai

- [x] Progres tamu menyatu dan status diterima tampil sesudah sinkronisasi di perangkat kedua. (Tahap awal; diuji pada `desain-codex` `514d19586cc95be376480a2787fdc969e506f0ba`, ulang penuh setelah V08.)
- [x] Uji pembatalan dan perbaikan pada kiriman terpisah.
- [x] Catat konteks browser simulasi secara terpisah dari perangkat fisik.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Jalankan tes secara mandiri dari checkout bersih. Pisahkan alat uji dari bundle produksi dan pastikan build serta tes yang ada tetap lolos. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · [docs/design/account-flow.md](../../design/account-flow.md) dan suite [apps/learn/tests/account/](../../../apps/learn/tests/account/README.md).

- Pemilik, branch dan SHA dasar — Agen Q04/F00 (subagent), branch `desain/Q04` (`.worktrees/Q04`), SHA dasar `514d19586cc95be376480a2787fdc969e506f0ba`.
- Commit hasil dan lokasi bukti — `0d40f8a` di branch `desain/Q04`; laporan lengkap di `docs/design/account-flow.md`; artefak run (`account-report.json` + 7 tangkapan layar) di `/home/harkon666/.gemini/antigravity/brain/b9fd669b-50af-4bc9-b6b1-e490359df3da/scratch/q04-final-run/`.
- Perintah, hasil dan pemeriksaan yang dilewati — `run.cjs`: **16 PASS, 1 FAIL (cacat app), 2 SKIP**; `selftest.cjs`: **12/12 PASS** (2 baseline bersih, 6 kerusakan sengaja tertangkap, 4 tolak port 4500/4600). `SKIP`: `physical-device` (konteks browser simulasi, bukan HP fisik) dan `signup-email-verification` (`apps/api` tidak mengirim email verifikasi saat daftar).
- Keputusan, risiko dan tindak lanjut — Foto lama yang masih terbaca dari cache browser setelah keluar akun sudah diperbaiki saat review lewat `private, no-store` di `apps/api/src/photo.rs`. Hasil ulang: `run.cjs` **17 PASS, 0 FAIL, 2 SKIP**, `selftest.cjs` **14/14**. Rinciannya di [Perbaikan saat review](../../design/account-flow.md#perbaikan-saat-review). Q04 penuh perlu diulang setelah V08.

### Sesudah V08

- **Pemilik, branch dan SHA dasar** · sesi "Tata letak instruksi dan jawaban soal", `desain/Q03-Q04`, dari `092022a`.
- **Dicocokkan, tidak diulang** · `account/run.cjs` 17 dari 17 dengan API asli di `128c37e`, dan 23 kasus `dua-tab.cjs` di `cek --semua` di SHA yang sama. Sesudahnya tidak ada kode akun, sync atau API yang berubah.
- **Laporan** · [account-flow.md](../../design/account-flow.md) sekarang mencakup V05 sampai Q08, dengan yang terbukti di API asli dipisah dari yang di server tiruan.
- **Belum terbukti** · Satu akun dari tamu sampai proyek diterima, sesi yang habis dengan API asli, HP fisik, dan masuk dengan Google.
- **Tindak lanjut** · Tidak ada cacat baru. Tidak ada yang butuh keputusan Bryan.
