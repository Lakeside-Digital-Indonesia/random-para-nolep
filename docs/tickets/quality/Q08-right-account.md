# Q08 — Server menolak progres untuk akun yang salah

Susulan dari [Q06](Q06-two-tabs.md).

**Izin Bryan** · 25 Desember 2026, dijawab langsung. Cakupannya `apps/api` dan `account.ts`. Penayangannya ditanyakan terpisah.

## Yang berubah

1. **`Push` membawa id akun.** Kalau cookie-nya ternyata milik orang lain, server membalas 409 `other_account` sebelum menulis apa pun. Browser nggak menandai apa-apa sebagai terkirim, lalu bertanya siapa yang sedang masuk. Progresnya disisihkan sampai pemiliknya kembali.
2. **Jawaban session yang terlambat nggak membatalkan login.** `account.load()` mengabaikan orang di jawabannya kalau tab ini sudah masuk atau keluar sejak bertanya, atau kalau pertanyaan yang lebih baru sudah dijawab.
3. **Status "Menyimpan progres..."** muncul sejak login, bukan sesudah server ditanya lagi.
4. **Formulir proyek dipasang ulang waktu akunnya berganti**, jadi tulisan A nggak tampil untuk B.
5. **Penyederhanaan dari reviewer.** `claim()` dilebur ke `ask()`, jadi pemilik browser nggak bisa diganti tanpa bertanya ke server.

## Urutan rilis

Id-nya opsional, jadi urutannya bebas:

- **Halaman lama, server baru:** nggak mengirim id, tetap bisa menyimpan.
- **Halaman baru, server lama:** server mengabaikan id-nya, dan perlindungannya sama seperti Q06.

Database nggak berubah, jadi server bisa dikembalikan ke versi sebelumnya kapan saja.

## Yang tersisa

Aturan sesi habis di dua jendela tetap berlaku: yang dimainkan sesudahnya milik tamu. Pemberitahuannya ada di Q07.

## Bukti

- `apps/api/tests/api.rs`: `progress_meant_for_another_account_is_refused_whole`.
- `tests/dua-tab.cjs`: kiriman yang ditolak lalu sampai ke pemiliknya, dan jawaban session yang terlambat.
