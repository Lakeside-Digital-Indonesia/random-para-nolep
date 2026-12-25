# F00 — Pisahkan lingkungan kerja dan data tes

**Model yang disarankan** · Frontier

Isolasi database dan proses menyangkut akun asli Bryan.

**Gelombang 5** · Jalur utama

**Prasyarat** · [R02](../../tickets/research/R02-motion-comic.md)

**Membuka** · [F01](../../tickets/foundation/F01-visual-audit.md), [F04](../../tickets/foundation/F04-browser-tools.md)

## Masalah

Port bawaan mengarah ke server Bryan dan seed bisa menimpa akun bila DB salah.

**Sengaja tidak dikerjakan** · Mengubah apps/api, memakai DB rpn atau menjalankan seed sebelum izin.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/api/README.md](../../../apps/api/README.md), [apps/learn/vite.config.ts](../../../apps/learn/vite.config.ts).

**Batas edit** · `docs/design/environment.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

**Izin Bryan** · Sebelum bagian yang menyentuh data progres, aturan belajar atau apps/api, tanyakan tindakan spesifik kepada Bryan dan catat persetujuannya.

## Pekerjaan

1. Periksa worktree dan port bebas.
2. Buat DB unik di rpn-pg lalu cek current_database() sebelum migrasi atau seed.
3. Jalankan API dan preview lokal dengan override di roadmap.

## Kriteria selesai

- [x] Buka akun contoh dari DB tes dan periksa tujuan proxy.
- [x] Hentikan proses milik tes lalu periksa 4500 dan 4600 tetap seperti semula.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Batasi diff ke dokumentasi dan bukti. Verifikasi tautan, SHA acuan dan langkah reproduksi tanpa mengubah aplikasi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · [docs/design/environment.md](../../design/environment.md) (nama DB `rpn_tes_q04`, perintah aman tanpa rahasia, port `4720`/`4721`, hasil pemeriksaan proxy silang sesi, dan verifikasi pembersihan).

- Pemilik, branch dan SHA dasar — Agen Q04/F00 (subagent), branch `desain/Q04` (`.worktrees/Q04`), SHA dasar `514d19586cc95be376480a2787fdc969e506f0ba`.
- Commit hasil dan lokasi bukti — `0d40f8a` di branch `desain/Q04`; dokumentasi di `docs/design/environment.md`.
- Perintah, hasil dan pemeriksaan yang dilewati — `apps/learn/tests/api.sh q04 4721 4720` (`rpn_tes_q04`), `RPN_API=http://127.0.0.1:4721 bun run --cwd apps/learn preview --host 127.0.0.1 --port 4720 --strictPort`, `GET :4720/api/session` -> `{"user":null,"google":false}`, uji silang sesi `:4721` -> `:4720` (`PASS`, token disamarkan). Setelah tes dihentikan: `4720–4729` kosong, `4500` (PID `1859790`) dan `4600` (PID `1859283`) utuh.
- Keputusan, risiko dan tindak lanjut — Izin Bryan diberikan untuk DB tes `rpn_tes_q04` lewat `tests/api.sh`. Tidak ada perintah `rpn-api`, `cargo`, `docker`, atau `psql` yang dijalankan langsung, dan DB `rpn` tidak disentuh.
