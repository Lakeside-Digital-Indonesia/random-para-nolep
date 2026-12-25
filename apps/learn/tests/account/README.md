# Tes alur akun Q04

Alat ini menguji alur akun lengkap di atas API asli dengan database terpisah (`rpn_tes_q04`), terpisah dari `bun test` dan bundle produksi. Skrip menolak port `4500` dan `4600` milik Bryan.

## Cara menjalankan

1. Nyalakan API tes pada database sendiri (`rpn_tes_q04`):

```sh
apps/learn/tests/api.sh q04 4721 4720
```

2. Di terminal lain, build dan jalankan preview app dengan proxy ke API tes:

```sh
cd apps/learn
RPN_API=http://127.0.0.1:4721 bun run build
RPN_API=http://127.0.0.1:4721 bunx vite preview --host 127.0.0.1 --port 4720 --strictPort
```

3. Jalankan suite utama:

```sh
node apps/learn/tests/account/run.cjs --url http://127.0.0.1:4720 --api-port 4721 --out /tmp/rpn-q04-out
```

`--api-port` wajib. Sebelum menulis apa pun, tes memastikan app itu tersambung ke API tes, bukan ke 4600.

Satu database cukup untuk satu kali jalan, karena proyek contohnya berakhir diterima. Matikan dan nyalakan lagi `api.sh` sebelum mengulang atau sebelum langkah 4.

4. Buktikan tes bisa gagal (7 kerusakan sengaja di salinan respons/proxy, tidak mengubah kode app) pada database `rpn_tes_q04` yang segar:

```sh
node apps/learn/tests/account/selftest.cjs --url http://127.0.0.1:4720 --api-port 4721
```

## Yang diuji

- **F00 proxy**: sesi yang dibuat langsung di `:4721` dikenali lewat proxy `:4720/api/session` (token disamarkan).
- **Tamu**: menamatkan materi `isi` lewat layar UI.
- **Daftar & sinkronisasi**: progres tamu menyatu setelah daftar di `#/daftar` + `#/kenalan` dan tersimpan di server. Email reset kata sandi dibaca di Mailpit (`http://127.0.0.1:8025`) hanya untuk alamat tes.
- **Foto & isolasi**: unggah foto lewat crop dialog; pemilik mendapat `200 image/jpeg` (`private, no-store`, `nosniff`), tamu dan akun lain (`contoh_lulus`) ditolak.
- **Akun contoh `contoh_lulus`**: 9 materi lulus dan `#/proyek/frontend` masih terkunci (`Belum bisa dikirim`).
- **Proyek `contoh_siap_proyek` & admin terpisah**: kiriman 1 dibatalkan, kiriman 2 diminta perbaikan oleh admin (+ email Mailpit), kiriman 3 diterima admin (+ email Mailpit), lalu konteks browser kedua (simulasi perangkat kedua, bukan HP fisik) melihat status `Diterima` sesudah sinkronisasi.
- **Keluar & ganti akun**: keluar membersihkan sesi, `localStorage`, dan akses foto; masuk sebagai `contoh_baru` di browser yang sama tidak mewarisi progres atau foto akun pertama.

## Catatan batas

- `api.sh` memakai API hasil build di checkout ini, atau milik checkout utama kalau belum ada. Setelah mengubah `apps/api`, jalankan `cargo build` di sana dulu.
- Pengujian dua perangkat memakai dua `browser.newContext()` terpisah (simulasi), bukan HP fisik (`SKIP`).
- Pendaftaran akun di `apps/api` belum mengirim email verifikasi (`SKIP`).
