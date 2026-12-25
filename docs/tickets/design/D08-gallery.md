# D08 — Bangun katalog pengembangan #/gaya

**Model yang disarankan** · Flash

Inventaris komponen dan keadaan bisa diturunkan dari API yang sudah stabil.

**Gelombang 2** · Jalur utama

**Prasyarat** · [D01](../../tickets/design/D01-tokens.md)

**Membuka** · [V01](../../tickets/visual/V01-menu.md)

## Masalah

Saat ini pemeriksaan state UI mengharuskan agen membuka banyak rute dan memicu kondisi belajar.

**Sengaja tidak dikerjakan** · Membuka galeri di produksi, merombak semua komponen atau membuat akun contoh.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/App.tsx](../../../apps/learn/src/App.tsx), [apps/learn/src/main.tsx](../../../apps/learn/src/main.tsx).

**Batas edit** · `apps/learn/src/dev/`, `apps/learn/src/App.tsx`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Pasang rute khusus import.meta.env.DEV.
2. Tampilkan seluruh komponen bersama yang sudah tersedia, termasuk aksi menu, pita dan indikator progres dengan kontrol preferensi dan data contoh terisolasi.
3. Tambahkan uji kelengkapan daftar dan cara mendaftarkan contoh baru di modul masing-masing. Setiap tiket komponen berikutnya membawa contoh sendiri. Gunakan fixture lokal tanpa akses akun dan jurnal.

## Kriteria selesai

- [x] Periksa biasa, disorot, fokus, ditekan, mati, salah, kosong dan memuat sesuai fungsi.
- [x] Di build produksi galeri tidak bisa dibuka dan kodenya tidak ikut bundle.
- [x] Jurnal tidak berubah.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Gabungkan contoh dan akses dev sekaligus bila ada kode. Verifikasi build tanpa modul eksperimen dan buka kembali menu serta materi produksi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Indeks komponen, gambar galeri dan bukti pemeriksaan dist.

**DONE** · Digabung pada `bf64f4e`. Codex · `desain/D08` dari `d478adb`. Bukti lokal di `~/.local/share/rpn/design/D08/`. Lihat `gallery/` untuk 48 tangkapan dan `states/` untuk 16 contoh menu tanpa kontrol galeri.

Di dev buka `#/gaya`. Pilih Menu, Formulir atau Progres lalu keadaan. Panel Komponen memuat indeks dan tombol pengaturan asli mengendalikan preferensi. Aksi contoh menampilkan tujuan lokal. Keluar membuka aplikasi. Data contoh hanya di memori. Untuk menambah contoh, daftarkan ekspor dan keadaan di [catalog.ts](../../../apps/learn/src/dev/catalog.ts), hubungkan renderer di Gallery.tsx, lalu tambahkan modul baru di catalog.test.ts. Inventaris mencakup komponen presentasi bersama, tidak termasuk layar yang membaca jurnal dan akun.

Perluasan batas dilaporkan sebelum edit. main.tsx memilih entri sebelum inisialisasi aplikasi. Menu.tsx tetap memilih data, MenuView.tsx menampilkan menu asli untuk kedua konteks. Tidak ada perubahan kedua CSS global. Impor dinamis memisahkan App menjadi chunk produksi tambahan. Kembali dari galeri memuat ulang aplikasi.

TypeScript, 16 tes dan build lulus. Tidak ada string galeri atau fixture di dist. Jalankan Vite dev pada 127.0.0.1:4519 dengan RPN_API=http://127.0.0.1:4617 dan sajikan dist Learn pada 127.0.0.1:4518. Dari root jalankan `node apps/learn/src/dev/check-gallery.cjs /tmp/rpn-gallery`. Empat viewport × 12 keadaan Besar lulus, termasuk fokus panah, Enter, hover, dialog dan tombol nonaktif. Tidak ada akses modul jurnal, sync, place atau permintaan API dari galeri. Produksi menampilkan menu di #/gaya dan materi #/penjawab bisa dibuka.
