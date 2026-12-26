# Random Para Nolep

![Moci si kucing menyapa dari samping tulisan Belajar IT dari Nol](apps/learn/public/og.jpg)

Tempat belajar IT gratis dan non-profit, buat orang yang lebih nyaman di kamar tapi nggak mau belajar sendirian.

- [Mulai belajar](https://learn.randomparanolep.org), tanpa akun juga bisa
- [Tentang RPN](https://randomparanolep.org/tentang/)
- [Discord](https://discord.gg/GnqSsaBNtV), kalau bingung atau mau bahas bareng

Materinya mulai dari sebabnya dulu, baru kodenya. Kamu menebak hasil, mencari yang keliru, lalu membuktikan jawabanmu. Alasannya: AI bisa menulis kode dengan cepat, tapi kamu tetap harus tahu kalau hasilnya salah.

Yang sudah bisa dimainkan: cara kerja HP dan komputer dari nol, siapa yang menjawab waktu kamu membuka halaman, isi dan tampilan halaman web, memeriksa kode buatan AI, dan menaruh halaman online. Backend dan Fullstack sebagian besar masih berupa rencana, dan di skill tree kelihatan mana yang belum ada.

Yang baru dan yang diperbaiki ada di [catatan perubahan](CHANGELOG.md).

## Menjalankan di laptop

Butuh [Bun](https://bun.sh).

```sh
bun install
bun run learn   # app belajar, di http://127.0.0.1:4500
bun run dev     # halaman depan
```

App belajarnya jalan tanpa server, cuma tanpa akun. Kalau butuh akun, siapkan Rust dan Docker, lalu ikuti [panduan server](apps/api/README.md).

## Isi repo

| Folder | Isi |
|---|---|
| `apps/learn` | App belajar, React dan Vite |
| `apps/landing` | Halaman depan, Astro |
| `apps/api` | Akun dan progres, Rust dan PostgreSQL |
| `packages/design` | Warna dan ukuran yang dipakai bersama |
| `docs` | Rencana, keputusan, dan hasil uji |

Mau ikut mengubah kodenya? Mulai dari [peta kode](docs/frontend-architecture.md) dan [aturan tampilan](DESIGN.md). Ada yang rusak atau penjelasannya bikin bingung? Tulis di [Issues](https://github.com/Lakeside-Digital-Indonesia/random-para-nolep/issues).

## Lisensi

Kode dan materinya memakai [lisensi MIT](LICENSE): boleh dipakai, diubah, dan dibagikan, asal pemberitahuan lisensinya ikut.

Moci dan logo RPN dikecualikan, dan [tetap milik Random Para Nolep](LICENSE-MOCI.md). [Font](apps/landing/public/fonts) dan [alat ukur dari Lighthouse](apps/learn/tests/performance/LICENSE-lighthouse.txt) memakai lisensinya masing-masing.

Gambar, contoh soal, dan sebagian teks di sini dibuat dengan bantuan AI.
