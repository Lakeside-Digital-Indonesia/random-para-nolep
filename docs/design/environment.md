# Isolasi lingkungan kerja dan data tes (F00)

Dokumen ini mencatat verifikasi isolasi lingkungan pada worktree Q04/F00 berbasis `desain-codex` SHA `514d19586cc95be376480a2787fdc969e506f0ba`.

## Worktree dan branch

- Checkout utama: `/home/harkon666/Dev/lakeside/random-para-nolep` (branch `learn-kotak`, SHA `11cc489`).
- Worktree tiket: `/home/harkon666/Dev/lakeside/random-para-nolep/.worktrees/Q04` (branch `desain/Q04`, SHA dasar `514d19586cc95be376480a2787fdc969e506f0ba`).
- Dependensi JS dipasang offline tanpa mengubah lockfile: `bun install --frozen-lockfile --offline` (202 paket, 208 ms).
- Binary API (`apps/api/target/debug/rpn-api`) sudah tersedia di checkout utama dan hanya dijalankan lewat `apps/learn/tests/api.sh`.

## Alokasi port dan keadaan sebelum/sesudah

| Port | Peran | Sebelum tes | Selama tes | Sesudah tes |
|---|---|---|---|---|
| `4500` | App milik Bryan (`MainThread`, PID `1859790`) | `LISTEN` | Tidak disentuh | `LISTEN` (PID `1859790`) |
| `4600` | API milik Bryan (`rpn-api`, PID `1859283`) | `LISTEN` | Tidak disentuh | `LISTEN` (PID `1859283`) |
| `5434` | PostgreSQL (`rpn-pg`) | `LISTEN` | Hanya DB `rpn_tes_q04` | `LISTEN` |
| `8025` | Mailpit | `LISTEN` | Hanya membaca email alamat tes | `LISTEN` |
| `4720` | Vite preview app tes (`RPN_API=http://127.0.0.1:4721`) | Kosong | `LISTEN` | Kosong |
| `4721` | API tes (`rpn_tes_q04` via `tests/api.sh`) | Kosong | `LISTEN` | Kosong |
| `4722–4729` | Sisa alokasi Q04/F00 | Kosong | Kosong | Kosong |

## Perintah aman (tanpa rahasia)

1. Menyalakan API tes pada database terpisah:

```sh
apps/learn/tests/api.sh q04 4721 4720
```

Output verifikasi saat startup:

```text
API on 127.0.0.1:4721 with rpn_tes_q04, for the app on 4720
```

`apps/learn/tests/api.sh` selalu memakai database bernama `rpn_tes_<nama>` (`rpn_tes_q04`), menjalankan seed `contoh` (`contoh_baru`, `contoh_jalan`, `contoh_tes_ulang`, `contoh_lulus`, `contoh_siap_proyek`, `contoh_nempel`, dan `admin@admin.com`), lalu menghapus database `rpn_tes_q04` saat menerima `INT`/`TERM`/`EXIT`. Tidak ada perintah `rpn-api`, `cargo`, `docker`, atau `psql` yang dijalankan langsung.

2. Menjalankan preview Vite dengan tujuan proxy eksplisit:

```sh
RPN_API=http://127.0.0.1:4721 bun --cwd apps/learn run build
RPN_API=http://127.0.0.1:4721 bun run --cwd apps/learn preview --host 127.0.0.1 --port 4720 --strictPort
```

Sesuai [vite.config.ts](../../apps/learn/vite.config.ts), `/api` diproksikan ke `process.env.RPN_API ?? "http://127.0.0.1:4600"`.

## Pemeriksaan isolasi yang sudah lolos

- **Proxy mengarah ke `:4721` (`rpn_tes_q04`), bukan `:4600`**:
  - Probe awal: `GET http://127.0.0.1:4720/api/session` -> `{"user":null,"google":false}`.
  - Uji silang sesi di `tests/account/run.cjs`: login langsung ke `http://127.0.0.1:4721/api/login` (`contoh_lulus@contoh.test`), lalu kirim cookie `rpn_sesi` ke `http://127.0.0.1:4720/api/session` (token disamarkan) -> mengembalikan `username: "contoh_lulus"`, kemudian logout lewat `:4720/api/logout`.
- **Akun contoh dari DB tes**: `contoh_baru`, `contoh_lulus`, `contoh_siap_proyek`, dan `admin@admin.com` terbaca dan dipakai tanpa menyentuh DB `rpn`.
- **Pembersihan**: Kedua daemon tes (`vite preview` pada `4720` dan `tests/api.sh` pada `4721`) dihentikan; `ss -ltnp` memastikan tidak ada proses tersisa di `4720–4729`, sementara `4500` (PID `1859790`) dan `4600` (PID `1859283`) tetap sama persis. Saat review, database `rpn_tes_q04` ternyata masih tertinggal. `api.sh` menghapusnya waktu dijalankan lagi, dan setelah dihentikan dengan `SIGTERM` tidak ada `rpn_tes_*` tersisa.

## Cara membersihkan manual bila terhenti paksa

- Hentikan proses di `4720` dan `4721` yang dimiliki sesi tes ini (jangan sentuh `4500` dan `4600`).
- `apps/learn/tests/api.sh` menghapus `rpn_tes_q04` otomatis lewat `trap ... EXIT` ketika dimatikan dengan `Ctrl+C` atau `SIGTERM`.
- Hapus file sementara evidence di folder scratch jika tidak diperlukan lagi.

## Rujukan

- [Tiket F00](../tickets/foundation/F00-environment.md)
- [README API](../../apps/api/README.md)
- [Panduan tes browser](../../apps/learn/tests/README.md)
- [Laporan alur akun Q04](account-flow.md)
