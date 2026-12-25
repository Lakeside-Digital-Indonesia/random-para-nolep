# Aksesibilitas dan gerak yang diuji (Q02)

Diuji di `desain/Q01-Q02`, dari `0141532`, dengan axe-core 4.14.1 di Chromium. Belum didengar dengan pembaca layar sungguhan.

## Yang menjaga tiap hal

| Yang dijaga | Tes |
|---|---|
| Axe, kontras piksel, nama tombol, urutan Tab dan tanda fokus di menu, komik, skill tree, catatan, login dan galeri | `accessibility/run.cjs` |
| Axe di tiap bagian materi web, sebelum dan sesudah dijawab | `lessons/papan.cjs` |
| Axe di akun, admin, foto dan sesi habis. Fokus kembali setelah dialog atau pertanyaan ditutup | `akun.cjs` |
| Keluhan formulir: fokus pindah, terikat ke kolomnya, disebut sekali | `formulir.cjs` |
| Skill tree lewat Versi teks, dari keyboard | `pohon.cjs` |
| Gerak Mati dan permintaan perangkat, waktu layar dibuka | `accessibility/run.cjs`, `lessons/papan.cjs` |

`semua-layar.cjs` menambah yang bolong:

- axe dan kontras piksel di 52 keadaan layar, termasuk pintu, soal dan hasil ujian, proyek, terkunci, dan dialog
- ujian dari pintu sampai hasil, cuma dengan keyboard
- judul tab dan letak fokus tiap pindah layar, juga sesudah login
- gerak berhenti kalau setelan perangkat diganti saat aplikasi terbuka
- warna paksa (Kontras Tinggi di Windows), terang dan gelap

Sekali jalan, tiga tekstur juga diperiksa dengan axe di HP dan laptop. Hasilnya sama, jadi tesnya cukup memakai tekstur Penuh.

## Yang dibetulkan

| Temuan | Sesudahnya |
|---|---|
| Sesudah login dan waktu membuka menu atau skill tree, fokus tidak di mana-mana. Pembaca layar tidak menyebut apa pun | Fokus ada di judul layarnya |
| Judul tab "Belajar" di semua layar | Mengikuti layar atau materinya |
| Tiap soal ujian ganti, yang terdengar cuma judul yang sama | Judulnya diikuti soal yang baru |
| Warna paksa: pilihan aktif, bagian yang sedang dikerjakan, batas tombol, dan warna halaman latihan hilang | Terlihat lagi, lewat `styles/forced.css` |

## Sisa

- Halaman hasil ketikan di ujian dan "Muat di HP teman" memakai bingkai sendiri. Dengan warna paksa tulisannya terbaca, tapi warna kotaknya tidak tampil.
- Urutan yang dibacakan diperiksa dari pohon aksesibilitas Chromium, bukan dari suaranya. Langkah untuk mencobanya ada di [daftar manual](../../apps/learn/tests/accessibility/manual-checklist.md).

## Kalau mau coba Safari dan Firefox

Tidak wajib, sekitar 10 menit untuk keduanya.

1. Buka menu, lalu skill tree. Geser dan zoom petanya.
2. Mainkan "Siapa yang menjawab?" sampai selesai.
3. Buka "Tarik sampai lega" bagian 4, lalu tarik jaraknya.
4. Mulai satu ujian. Ketik di kotak kode, lalu lihat halamannya ikut berubah.
5. Masuk, ganti foto, lalu keluar.
6. Di Pengaturan, pilih huruf Besar dan Gerak Mati.

Yang dicari: tombol yang tertutup, tulisan yang terpotong, dan gambar atau huruf yang tidak muncul.
