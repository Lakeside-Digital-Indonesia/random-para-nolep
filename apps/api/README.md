# Server `learn.`

Rust (axum, sqlx) dan PostgreSQL. Mengurus akun, foto, dan progres.

## Menjalankan di laptop

Pertama kali: salin `.env.example` ke `.env`, lalu ganti kata sandinya di dua tempat.

| Perintah (dari akar repo) | Gunanya |
|---|---|
| `bun run api` | Menyalakan database dan server di 4600 |
| `bun run learn` | Build app dan membukanya di **4500** |
| `bun run api:contoh` | Membuat ulang enam akun contoh |
| `bun run api:tes` | Tes integrasi ke Postgres, sekaligus menulis tipe TypeScript |
| `apps/api/lihat.sh <username>` | Melihat isi satu akun di database |

Menjadikan akun lain admin: `cd apps/api && cargo run -- admin <email>`. Di server, ini satu-satunya cara.

Email nggak keluar dari laptop. Bacanya di http://127.0.0.1:8025.

Masuk dengan Google nyala kalau `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` terisi di `.env`. Di laptop, Google baru mau mengembalikan orang kalau `http://127.0.0.1:4500/api/google/callback` ikut didaftarkan sebagai redirect URI. Tesnya nggak butuh itu: `tests/api.rs` memakai Google tiruan.

Aturannya di `src/google.rs`:

- Yang diambil dari Google cuma email dan ID-nya. Nama dan foto nggak disimpan.
- Email yang belum punya akun langsung dibuatkan akun tanpa kata sandi.
- Email yang sudah punya akun berkata sandi nggak dibuka oleh Google saja, karena email waktu daftar nggak pernah dibuktikan. Orangnya diminta menulis kata sandi akun itu sekali, lalu Google-nya tersambung. Waktunya 10 menit.
- Atur ulang kata sandi membatalkan sambungan yang masih menunggu. Sambungan yang sudah jadi tetap ada.

| Port | Isi |
|---|---|
| 4500 | App. Alamat ini tetap, karena progres di browser terikat padanya |
| 4600 | Server Rust |
| 5434 | Postgres |
| 1025, 8025 | Mailpit |

## Akun contoh

Kata sandi semuanya `kucing suka ngoding`. Alamatnya `<nama>@contoh.test`.

`contoh_baru`, `contoh_jalan` (berhenti di tengah), `contoh_tes_ulang`, `contoh_lulus` (semua materi lulus, dua sub-induk siap ujian), `contoh_siap_proyek` (tinggal kirim proyek), `contoh_nempel` (dua ujian juga lulus).

Untuk coba-coba bebas: `admin@admin.com`, kata sandi `admin123`. `api:contoh` nggak mengosongkan akun ini. Di laptop akun ini memang admin, jadi bisa memeriksa proyek di `#/admin`. Semua akun ini cuma bisa dibuat kalau `APP_ENV=lokal`.

## Cara progres disimpan

- App menulis ke browser dulu, lalu `apps/learn/src/lib/sync.ts` mengirimnya ke `/api/sync`. Main tetap jalan tanpa internet.
- Yang disimpan kejadian, bukan skor. ID-nya dari browser, jadi kirim dua kali aman.
- `since` dan `seq`: perangkat lain cuma mengambil yang belum dia punya.
- Posisi di tengah materi: yang paling baru menang.
- Keluar dari akun mengosongkan browser itu, setelah semuanya tersimpan.
- Tipe di `apps/learn/src/lib/api/` dibuat oleh `cargo test`. Jangan diedit tangan.
