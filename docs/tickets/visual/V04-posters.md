# V04 — Satukan poster akun dan tamat

**Model yang disarankan** · Flash

Gunakan keputusan pilot yang ditinjau Frontier dan pola poster yang sama.

**Gelombang 13** · Jalur utama

**Prasyarat** · [V01](../../tickets/visual/V01-menu.md), [V02](../../tickets/visual/V02-tree.md), [V03](../../tickets/visual/V03-lesson-pilot.md)

**Membuka** · [V05](../../tickets/visual/V05-exam-project.md), [V06](../../tickets/visual/V06-account-admin.md), [V07](../../tickets/visual/V07-lessons.md)

## Masalah

Poster login dan tamat memakai keadaan berbeda yang dapat menyembunyikan aksi utama di jendela pendek.

**Sengaja tidak dikerjakan** · Mengubah redirect, sesi akun atau pemulihan sandi.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/Form.tsx](../../../apps/learn/src/Form.tsx), [apps/learn/src/Gate.tsx](../../../apps/learn/src/Gate.tsx), [apps/learn/src/App.tsx](../../../apps/learn/src/App.tsx).

**Batas edit** · `apps/learn/src/Form.tsx`, `apps/learn/src/Gate.tsx`, komponen Locked dan Done di App.tsx, CSS terkait. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

## Pekerjaan

1. Baca keputusan Bryan di V01 dan hasil uji materi V03 sebelum migrasi.
2. Terapkan poster pada masuk, daftar, lupa, atur ulang, kenalan, terkunci dan tamat.
3. Pertahankan pengalihan akun.

## Kriteria selesai

- [x] Uji koneksi gagal, input salah, menunggu, kembali dan lanjut.
- [x] Saat keyboard virtual terbuka, kolom dan aksi tetap dapat dicapai.
- [x] Poster terkunci menunjuk syarat yang benar.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Gambar sebelum dan sesudah ada di `/home/harkon666/.gemini/antigravity/brain/4ca303d2-f18c-4ce7-99f6-d76cc78c670c/scratch/v04/`, di luar git dan hanya di laptop ini.

- **REVIEW** · Claude, branch `desain/V04`, dasar `7b6c4f5`.
- **Bryan setuju** dengan arahnya, 25 Desember 2026, dari gambar masuk, terkunci dan tamat di 1395×700, 360×740 dan 375×553. Termasuk menjadikan “Lanjut” aksi utama di layar tamat, di atas ajakan bikin akun.

### Keputusan

| Keputusan | Alasannya |
|---|---|
| Satu papan untuk semua poster (`Board`), judulnya jadi tab | Tulisan dulu melayang di atas tekstur tanpa titik fokus. Bentuknya meneruskan menu V01 dan papan V03. |
| Satu aksi utama, palang penuh di bawah papan | Sama dengan baris aktif di menu. Tes menolak poster dengan dua `.go`. |
| Palangnya menempel di bawah jendela | Tombol Masuk tenggelam di 412×500, 375×553 dan 568×320. |
| Gambar di HP mengecil di bawah 620 px dan hilang di bawah 540 px | Memberi ruang ke isian waktu keyboard terbuka. Mata kucing tetap utuh. |
| Terkunci menampilkan daftar syarat dengan tanda V02 | Dulu menyebut semua syarat termasuk yang sudah beres, lalu tombolnya menyuruh ke skill yang tidak disebut. |
| Tamat dibuka dengan “Kamu bisa …” | Di HP kalimat itu dulu tidak tampil sama sekali. |
| Di HP, kotak di samping kucing (`told`) jadi bagian pertama papan | Keputusan F01: status penting tetap tampil. |

`Locked` dan `Done` pindah dari `App.tsx` ke `Posters.tsx`. Pengalihan, sesi, pemulihan sandi, `account.ts`, `sync.ts` dan `place.ts` tidak diubah.

Yang ikut dibetulkan: “Coba lagi” waktu server mati sekarang memberi kabar, isian tertutup palang waktu keyboard terbuka, dan tulisan “Sebentar...” yang nyaris hilang (2,1:1) selama kursor masih di tombolnya.

### Hasil

- `tests/poster.cjs` lolos 27 dari 27, dan ikut `bun run cek`. Delapan layar di tujuh ukuran dan dua ukuran huruf, mengetik sungguhan dengan jendela 412×800 menjadi 412×500 dan 375×812 menjadi 375×553, syarat, tamat, 12 pengalihan, menunggu, sambungan gagal dan sandi salah.
- `tests/formulir.cjs` 22 dari 22 tanpa diubah. Di `tests/visual-defects.cjs`, U9 sekarang memeriksa daftar syarat, karena kalimatnya sudah tidak ada.
- Aturan papan pindah dari `skin.css` ke `Controls.module.css` tanpa mengubah tampilan: 44 gambar dibandingkan.

### Sesudah review

- **Bukti gagal** ada di `tests/selftest.cjs`: palang yang tidak menempel, isian tertutup palang waktu mengetik, dan tombol menunggu yang memutih. Kerusakannya dipasang di salinan halaman, dan ketiganya tertangkap.
- **Tes warna tombol** membaca warnanya setelah 150 ms. Dengan Gerak Mati, warna baru sampai beberapa frame kemudian.
- **Gambar yang mengecil juga berlaku untuk pintu ujian, hasil ujian, proyek dan akun**, karena aturannya memakai `.gate`. Dilihat di 375×553 dan 412×500 dan dibiarkan: isinya naik, mata kucing utuh, dan “Mulai ujian” yang tadinya di bawah lipatan di 412×500 sekarang terlihat. Untuk V06: di bawah 540 px angka `2/10` di akun ikut hilang, dan di HP tidak ada tulisan penggantinya.
- **Tanda di tamat** untuk yang baru lulus memakai centang. Panah memutar di peta berarti sudah waktunya tes ulang.
- **Tes tamat** juga mencakup waktunya ujian, waktunya proyek, dan sudah nempel. Kenalan: nama yang salah memindahkan fokus, dan tiga ketukan cepat mengirim sekali.
- **Tempat pesan yang kosong** tidak lagi memakan jarak. Margin negatif sebelumnya diukur dan memang tidak berpengaruh.
- **Panel induk yang semua isinya sudah dikuasai** mengakuinya, dan tidak lagi menulis “Belum ada yang bisa dikerjakan”. Aturan sarannya tidak berubah.

### Batas

- Keyboard HP ditiru dengan mengecilkan jendela. Belum di HP asli, terutama iPhone, yang menutupi halaman dan tidak mengecilkannya.
- `Proyek.tsx` dan `Ujian.tsx` belum memakai `Board`. Itu bagian V05. Di 568×320 tombol “Mulai ujian” masih di bawah lipatan.
- Alur akun dengan API asli dijalankan koordinator.
