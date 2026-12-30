# Tahu di mana orang bingung

Materi komputer dan internet sudah lengkap, dan materi baru menunggu masukan pelajar. Tiga tiket ini membuat masukan itu bisa datang dan bisa dibaca. Disetujui Bryan pada 27 Desember 2026, termasuk tabel dan endpoint baru di `apps/api`. Penayangannya ditanyakan terpisah.

| Tiket | Prioritas | Hasil | Keadaan |
|---|---|---|---|
| [M01](M01-tombol-bingung.md) | 1 | Pelajar bisa bilang bagian mana yang membingungkan | Tayang 27 Desember 2026, 19.05 |
| [M02](M02-rekap-admin.md) | 2 | Admin melihat di materi mana orang nyangkut | Tayang 27 Desember 2026, 19.05 |
| [M03](M03-kamus.md) | 3 | Istilah yang sudah dipelajari bisa dibuka lagi | Tayang 27 Desember 2026, 19.05 |
| [M05](M05-soal-lebih-jelas.md) | 4 | Soal di semua materi KOM bisa dipahami tanpa menebak maksudnya | Tayang 27 Desember 2026, 19.05 |
| [M06](M06-komik-layar-besar.md) | 5 | Komik mengisi layar besar, termasuk Full HD dan 4K | Tayang 27 Desember 2026, 19.05 |
| [M08](M08-library-tayang.md) | 6 | Library dari L01 sampai L07 ikut tayang | Tayang 27 Desember 2026, 19.05 |
| [M09](M09-petunjuk-dan-segera-hadir.md) | 7 | Petunjuk tidak dikira jawaban, semua soal berwarna sama, dan jalur yang belum lengkap bilang begitu | Dicoba Bryan di laptop |
| [M10](M10-pohon-ringan-dan-cari-materi.md) | 8 | Pohon tidak tersendat dari jauh, dan materi bisa dicari namanya | Dicoba Bryan di laptop, “lumayan nyaman” |
| [M11](M11-donasi.md) | 9 | Orang yang mau bantu biaya server tahu ke mana | Tayang 29 Desember 2026, 16.55 |
| [M12](M12-bahasa-inggris.md) | 10 | Halaman depan dan app belajar bisa dibaca dalam bahasa Inggris | Tayang 30 Desember 2026, 01.16 |
| [M13](M13-bot-discord.md) | 11 | Orang baru di Discord disambut Moci, dan channel terbuka setelah verifikasi | Menyala di VPS sejak 30 Desember 2026, channel belum dikunci |
| [M14](M14-menulis-sebagai-moci.md) | 12 | Admin bisa mengirim pesan resmi atas nama Moci | Kode selesai, belum dipasang di VPS |

## Aturan bersama

- Baca [AGENTS.md](../../../AGENTS.md), [arsitektur](../../frontend-architecture.md), "Putting a screen together" di [DESIGN.md](../../../DESIGN.md) dan [testing efisien](../../testing-efisien.md) sebelum menulis kode.
- Kerjakan di worktree tiketnya saja, commit di cabangnya, jangan merge atau push. Koordinator yang mereview dan menggabungkan.
- Pakai komponen dan token yang ada. Jangan menambah dependensi.
- Jangan menjalankan server dari worktree ke database `rpn` di laptop. Migrasi baru akan tercatat di sana dan server dari `main` menolak menyala. Pakai database lain dan hapus sesudahnya. `bun run api:tes` sudah membuat database sendiri.
- Tes browser yang dijalankan langsung harus antre lewat `node ~/.local/share/rpn-bukti/alat/turn.cjs <perintah>`. Port 4500 tetap milik Bryan.
- Kapan menjalankan tes apa ada di [AGENTS.md](../../../AGENTS.md).
