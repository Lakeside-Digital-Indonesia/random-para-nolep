# M14 · Admin menulis atas nama Moci

Fulvian meminta satu channel khusus supaya admin bisa mengirim pesan resmi yang muncul sebagai Moci, bukan akun pribadi, pada 30 Desember 2026. Menulis langsung di channel tetap memakai akun sendiri.

## Yang dibuat

- Tombol **Write as Moci** di channel admin. Isinya pilihan channel, teks, dan gambar atau berkas.
- Channel admin mencatat siapa yang menulis dan tautan pesannya. Anggota lain cuma melihat Moci.
- Izin diperiksa di setiap tekanan tombol. Kalau pesan gagal dikirim, teksnya dikembalikan ke penulisnya.
- Tombol pintu masuk berganti nama dari Verifikasi jadi **Verify**, mengikuti nama channel yang sekarang berbahasa Inggris. Teks Moci tetap dua bahasa.

Bot tetap nggak membaca chat dan nggak memakai privileged intent.

## Pemeriksaan

- `bun test` di `apps/bot`: 6 lolos, tiga di antaranya baru. `tsc` bersih.
- Di server RPN, dijalankan dari laptop, cuma bagian baru ini: form muncul, lalu teks tebal dan satu gambar terkirim sebagai Moci ke channel admin. Pesan ujinya sudah dihapus.

Belum: `src/index.ts` yang baru belum dijalankan utuh ke Discord, `@everyone` belum dicoba supaya anggota nggak terganggu, dan `bun run cek --semua` untuk koordinator.

## Sesudah direview

Dari pull request #3, dibawa ke `desain/M14`.

- **Berkas dibatasi 25 MB per pesan.** Berkas lewat memori bot, dan sepuluh berkas 10 MB memakai 348 MB, sedangkan kontainernya dibatasi 256 MB. Kalau lewat batas, bot mati dan orang baru ikut tertahan. Sekarang kiriman seperti itu ditolak dan teksnya dikembalikan.
- **Pesan yang sudah terkirim nggak lagi dilaporkan gagal.** Sebelumnya, kalau pencatatan di channel admin gagal, admin diberi tahu pesannya gagal dan bisa mengirimnya dua kali, termasuk `@everyone`.
- Pesan gagal sekarang juga menyebut batas ukuran berkas dari Discord.

Diperiksa di laptop, Bun 1.4.2: `tsc` bersih dan 8 tes bot lolos, dua di antaranya baru. `src/index.ts` dijalankan utuh ke Discord tiruan: kedua panel terkirim sekali dan nggak digandakan saat dinyalakan ulang, form terbuka, teks dan dua berkas terkirim dengan izin `@everyone`, orang tanpa Manage Server ditolak di tombol dan form, channel tanpa izin, form kosong, pencatatan gagal, serta `ADMIN_CHANNEL_ID` salah dan kosong. Verifikasi tetap menjawab. Memori bot paling tinggi 186 MB sesudah enam kiriman 25 MB berturut-turut.

`bun test` di `apps/learn`: 437 lolos. Tes browser dan `bun run cek --semua` tidak dijalankan: `apps/learn`, `apps/landing`, `apps/api` dan lockfile sama persis dengan `1763344`.

Belum: `@everyone` di Discord sungguhan, dan pemasangan di VPS.

Kalau channel admin sudah berisi lebih dari 50 catatan, menyalakan ulang bot mengirim tombol baru di bawahnya. Dibiarkan, karena tombol lamanya sudah jauh di atas.

## Untuk koordinator

- Tambahkan `ADMIN_CHANNEL_ID=1587558767686451343` di setelan bot di server, lalu pasang ulang bot. Tombolnya dikirim sendiri waktu bot menyala.
- Ganti `ASK_CHANNEL_ID` jadi `1587553347836186786`, supaya orang bingung diarahkan ke `ask-for-help`, bukan `general`.
- Bot nggak mengubah panel yang sudah terkirim, jadi nama tombol di panel lama diganti langsung lewat Discord.
- Channel dan izin bot di Discord sudah disiapkan: menulis di `rules` dan `donation`, dan `@everyone` di `announcements`.
