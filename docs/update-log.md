# Update log untuk Discord

Hanya memuat rilis terakhir. Tiap rilis isinya ditimpa, dan riwayatnya ada di [CHANGELOG.md](../CHANGELOG.md).

- Judulnya tanggal dan jam tayang dalam WIB.
- Bagiannya **Materi baru**, **Improvement**, dan **Bug fix**. Yang kosong dibuang. Fitur baru cuma untuk hal yang benar-benar belum pernah ada, bukan perbaikan alur.
- Tulis teknis: kode materi, topiknya, dan angka hasil ukur dibanding versi yang tadinya online.
- Paling panjang 2.000 karakter, batas satu pesan Discord.

```md
**UPDATE LOG · 26 Desember 2026, 19.35 WIB**

**Materi baru**
- `KOM-06` Moci kotak-kotak: piksel, RGB, ukuran mentah dan kompresi
- `KOM-07` Terangkan latarnya: CPU vs GPU, kerja paralel dan berurutan
- `KOM-08` Meong jadi bilangan: sampling audio
- `KOM-09` Sama lama, beda ukuran: sample rate, bit depth, channel
- `KOM-10` Koin salah kotak: alamat memori
- `KOM-11` Bolak-balik ke RAM: cache
- `KOM-12` Ikonnya hilang: ikon, file aplikasi, aplikasi yang berjalan
- `KOM-13` Lagu yang tidak mau diam: proses dan background process
- `KOM-14` Main sambil dengar lagu: core dan scheduling
- `KOM-15` Ikan untuk Moci: program, urutan instruksi, loop

**Improvement**
- Lazy loading per materi komputer. JS aplikasi turun dari 198 KB ke 125 KB (gzip), dan tiap materi diunduh saat dibuka
- Menu tampil 2,5 → 2,0 detik di simulasi jaringan 1,6 Mbps
- Materi komputer yang sudah terbuka tetap jalan saat offline. Kalau gagal diunduh, ada tombol Coba lagi
- Konfirmasi sebelum keluar saat tombol back ditekan di tengah materi, tes ulang, atau ujian

Total 31 materi: https://learn.randomparanolep.org
Nemu bug atau ada materi yang membingungkan? Lapor di sini.
```
