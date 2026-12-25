# V05 — Rapikan ujian dan pengiriman proyek

**Model yang disarankan** · Flash

Terapkan poster ke keadaan ujian dan proyek dengan aturan yang sudah tetap.

**Gelombang 14** · Jalur utama

**Prasyarat** · [V04](../../tickets/visual/V04-posters.md)

**Membuka** · [V08](../../tickets/visual/V08-cleanup.md)

## Masalah

Salah menampilkan tombol pada status proyek atau hasil ujian bisa menawarkan tindakan yang belum sah.

**Sengaja tidak dikerjakan** · Mengubah ambang nilai, bank kasus atau status proyek di server.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/skill-tree.md](../../../docs/skill-tree.md), [apps/learn/src/lessons/Ujian.tsx](../../../apps/learn/src/lessons/Ujian.tsx), [apps/learn/src/Proyek.tsx](../../../apps/learn/src/Proyek.tsx).

**Batas edit** · `apps/learn/src/lessons/Ujian.tsx`, `apps/learn/src/Proyek.tsx`, modul CSS terkait. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

**Izin Bryan** · Sebelum bagian yang menyentuh data progres, aturan belajar atau apps/api, tanyakan tindakan spesifik kepada Bryan dan catat persetujuannya.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

## Pekerjaan

1. Bedakan pintu ujian, soal, hasil dan status proyek.
2. Mainkan jalur cepat, gagal, lulus, kirim, batalkan dan perbaiki.

## Kriteria selesai

- [x] Enam kasus tanpa bocoran hasil sampai akhir.
- [x] Nilai 5 dari 6 lulus dan 4 dari 6 gagal.
- [x] Proyek menunggu, perlu perbaikan dan diterima menampilkan aksi yang sah.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Gambar 14 keadaan sebelum dan sesudah di 1395×700, 360×740, 375×553 dan 568×320, ditambah Huruf Besar, ada di `~/.local/share/rpn-bukti/V05/`, di luar git dan hanya di laptop ini.

- **REVIEW** · Claude, branch `desain/V05`, dasar `d31253c`.
- **Tampilannya belum dinilai Bryan.** Dikerjakan dari arah yang sudah dia setujui di V03 dan V04.

### Keputusan

| Keputusan | Alasannya |
|---|---|
| Soal ujian memakai papan materi, tanpa bantuan dan tanpa nada benar atau salah | Kerangka lama menyembunyikan keluhan pengunjungnya di HP yang pendek, padahal itu soalnya. |
| Pintu, hasil dan proyek memakai `Board` dari V04 | Satu aksi utama yang menempel di bawah jendela. “Mulai ujian” sekarang terlihat di 568×320, dan “Kirim proyek” terlihat dari awal. |
| Di HP, nilai ujian terakhir dan status proyek jadi bagian pertama papan | Dulu tidak tampil sama sekali, termasuk “Diterima” dan “Belum bisa dikirim”. |
| Yang salah di ujian dikumpulkan per skill, dengan link “Ulangi …” di bawahnya | Sebabnya dan jalan mengulanginya jadi satu tempat. |
| Proyek yang menunggu: aksi utamanya “Lihat skill tree”, membatalkan jadi link kecil | Membatalkan bukan jalan maju, jadi tidak pantas jadi tombol paling besar. |
| “Nggak jadi” muncul di tempat “Batalkan kiriman” tadi | Pencetan ganda dulu bisa langsung membatalkan kiriman. Tempatnya selebar tombol lama, jadi ujung kanannya juga aman. |

`kasus-ujian.ts`, batas lulus, jurnal, `projects.ts` dan API tidak diubah.

### Yang ikut dibetulkan

- **Galat halaman yang jarang** · `Pane` masih mengukur sesudah dilepas dari halaman, kalau React terlambat membereskan. Dibuat ulang dengan menunda penjadwalnya 60 ms, dan versi sebelumnya juga begitu. Dijaga `ujian.cjs`.
- **Pesan server di balik palang** · “Kirimannya nggak masuk” di HP tertutup tombol kirim. Sekarang digeser ke tempat yang terlihat.
- **Isi mengintip di bawah palang** poster yang panjang di laptop.
- **Tombol yang tetap putih** sesudah disentuh di papan materi.

### Kerangka lama

`ON_BOARD`, `board`, `frame` dan `layout` dihapus, bersama 61 pemilih CSS `.bench` dan `data-layout` yang tidak cocok dengan apa pun lagi. Posisi, ukuran, warna, huruf dan jarak tiap elemen di 48 bagian materi web dibandingkan di empat ukuran: 192 tampilan, tidak ada yang beda.

**Untuk V08** · Aturan dasar `.scene`, `.ask`, `.toy`, `.dock`, `.say` dan `.moves` di `style.css` dan `skin.css` masih dipakai sebagai alas oleh `learning/Board.module.css`, yang menimpanya. Keduanya baru bisa disatukan bersama urutan layer.

### Hasil

- `ujian.cjs` 9 skenario, dan `--selftest` menangkap 13 kerusakan buatan. Yang menimpa tombol ukuran dipindah ke papan, karena aturan lamanya sudah tidak ada.
- `poster.cjs` 44 dari 44. Bertambah 8 layar di tujuh ukuran dan dua ukuran huruf, mengetik di formulir proyek, aksi per status, membatalkan, dan kiriman yang ditolak.
- `papan.cjs` 1.255 tampilan, `susunan.cjs` 300, `visual-defects.cjs` 51 tanpa cacat, `formulir.cjs` 22 dari 22, `bun test` 81.
- axe: 0 pelanggaran di 84 tampilan ujian dan proyek.
- `selftest.cjs` menangkap semua kerusakan buatan, termasuk status proyek yang hilang di HP.

### Batas

- Alur proyek dengan API asli dijalankan koordinator. Di sini servernya ditiru di browser.
- HP fisik belum dicoba.
- Di HP yang direbahkan (568×320) soal ujian di-scroll seperti materi, jadi “Kunci jawaban” ada di bawah halaman.
