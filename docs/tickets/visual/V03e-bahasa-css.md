# V03e — Rancangan materi “Bahasa si CSS”

**DITUNDA** · Bryan, 24 Desember 2026: dicatat dulu, tiket roadmap didahulukan. Rancangannya belum dinilai.

**Prasyarat** · [V03d](V03d-ramai.md)

## Masalah

Kurung kurawal, titik dua, titik koma dan `class` tidak pernah diajarkan, tapi Bengkel level Sedang meminta pelajar memperbaikinya. Temuan 6 dan 9 di [audit istilah](../../audit-istilah.md).

## Tempat

WEB-04, sesudah `isi` dan sebelum `jarak`. Materi `jarak` jadi mensyaratkannya, dan nomor sesudahnya bergeser. Orang yang sudah lulus `jarak` tetap lulus.

## Satu ide

Satu aturan CSS menjawab tiga hal: **siapa** yang diatur, **apa** yang diubah, dan **jadi apa**.

## Isi

1. **Kejadian** · Halaman Raka dan halaman Dini isinya sama persis, tapi punya Dini cantik. Pelajar mencabut file `gaya.css` milik Dini, lalu halamannya jadi polos. Apa yang hilang: isinya, atau rupanya?
2. **Coba sendiri** · Satu aturan dengan tiga lubang: siapa, apa, jadi apa. Pelajar mengetuk potongannya dan halaman berubah saat itu juga, digambar browser sungguhan. Tugasnya memenuhi pesanan Dini, misalnya “tombolnya kuning”.
3. **Namanya** · selector/siapa yang diatur, property/apa yang diubah, value/jadi apa, class/nama kelompok. Lalu tanda bacanya: kurung kurawal membungkus, titik dua memisah, titik koma menutup.
4. **Kejadian lain** · Tiga aturan rusak dengan gejala yang kelihatan: titik di depan class hilang, titik koma hilang, kurung tutup hilang. Pelajar menebak penyebabnya.
5. **Kesimpulan** · Empat panel: HTML mengisi, CSS mendandani, satu aturan, satu tanda baca hilang.

## Batas

- Semuanya diketuk, tanpa mengetik. Mengetik CSS baru diminta di “Muat di HP teman”.
- Tiap gejala di bagian 4 dibuktikan di browser, bukan digambar.
- Tidak membahas urutan aturan, id, atau selector bertingkat.
- Menyentuh pencatatan tebakan dan progres materi baru, jadi perlu izin Bryan sebelum dibangun.
