# V03b — Bawa komik ke bagian “Kejadian” di materi asli

**DONE · Frontier · Codex, Claude · desain/V03b**

[Prototipe R02b](../../design/comic-experiment.md) sudah disetujui di galeri. Tiket ini memakai adegan pertama di `#/penjawab`. Koordinasikan dengan [V03](V03-lesson-pilot.md) karena keduanya menyentuh penjawab.tsx.

## Izin Bryan · 24 Desember 2026

Bryan mengizinkan V03b untuk pencatatan tebakan dan progres di `apps/learn/src/lessons/penjawab.tsx` dengan data tes terpisah. Izin berlaku untuk bagian “Kejadian” di materi “Siapa yang menjawab?”. Pengujian memakai konteks Chromium baru, penyimpanan lokal terpisah dan permintaan API yang diblokir. Tidak ada perubahan format simpanan, aturan belajar atau API.

Bryan lalu menyerahkan penilaiannya ke Claude dan menyetujui penggabungan ke `desain-codex` pada 24 Desember 2026. Lanjutannya di [V03c](V03c-manga-lesson.md).

## Cakupan dan pemeriksaan

- [x] Gunakan komponen adegan tanpa membawa galeri, lembar karakter atau alat uji ke produksi. Pertahankan akses galeri tanpa pencatatan.
- [x] Pertahankan kontrak NoAnswer di apps/learn/src/lessons/penjawab.tsx, ID kok-kosong, isi catatan tebakan dan aturan lanjut. Periksa satu entri per tebakan. Animasi, perubahan ukuran dan navigasi tidak menggandakan entri.
- [x] Verifikasi alur salah, koreksi, lanjut, buka ulang dan progres lama dengan data tes terpisah sesuai izin. Pastikan tiga bagian berikutnya dapat diselesaikan seperti sebelumnya.
- [x] Uji matriks layar, keyboard, sentuhan, Gerak Mati, reduced motion, axe dan waktu diam. Lampirkan bukti dan minta Bryan menilai hasilnya.

Mengubah “Coba sendiri”, “Namanya” dan “Kejadian lain” menjadi manga berada di luar tiket ini. Tidak ada usulan perubahan aturan belajar, format penyimpanan atau API.

## Implementasi dan bukti

Implementasi 94d12b7 dari a356bc8. Pembaruan desain-codex 03a428a diambil ke branch tiket pada 3374d7a. Tidak ada penggabungan V03b ke branch integrasi.

NoAnswer memakai komponen dari src/comic. Hanya materi yang memasok callback pencatatan. Hook useSolved dipisah dari Scene dengan penjagaan satu entri per penyelesaian. Tombol Lanjut memanggil onNext milik materi seperti sebelumnya. Tombol Main lagi di galeri memulai ulang komponen tanpa menulis jurnal.

Bukti lokal tersedia di `~/.local/share/rpn/design/V03b/index.html`. Jalankan dari apps/learn dengan API 4630 kosong, dev di 4530 dan preview di 4531, semuanya di 127.0.0.1. Gunakan terminal terpisah untuk kedua server.

```sh
bunx tsc --noEmit
bun test
RPN_API=http://127.0.0.1:4630 bun run build
RPN_API=http://127.0.0.1:4630 bun run dev --host 127.0.0.1 --port 4530 --strictPort
RPN_API=http://127.0.0.1:4630 bun run preview --host 127.0.0.1 --port 4531 --strictPort
```

```sh
mkdir -p /tmp/v03b
node tests/penjawab.cjs /tmp/v03b
R02_DEV_PORT=4530 R02_PREVIEW_PORT=4531 node src/dev/comic/check.cjs /tmp/v03b/gallery
R02_DEV_PORT=4530 node src/dev/characters/check.cjs /tmp/v03b/characters
node tests/selftest.cjs --url http://127.0.0.1:4530
node tests/responsive/run.cjs --dev-port 4530 --prod-port 4531 --out /tmp/v03b/layout
node tests/accessibility/run.cjs --url http://127.0.0.1:4530 --out /tmp/v03b/axe
node tests/performance/run.cjs --url http://127.0.0.1:4531 --runs 1 --out /tmp/v03b/perf.json
```

- TypeScript, 18 tes Bun dan build Learn lulus. Pemeriksaan galeri dan lembar karakter lulus. Tidak ada label galeri atau lembar karakter di build.
- Chromium 152 lulus 20 kombinasi ukuran, huruf dan tekstur. Dua jawaban salah dan satu benar menghasilkan tiga guess dan satu solved. Posisi berubah setelah Lanjut. Penanda lama tanpa waktu tetap bisa dipakai. Keluar sebelum Lanjut, muat ulang, penyelesaian empat bagian dan satu passed diuji. Saat menunggu pilihan selama 10 detik, kanvas komik tidak digambar ulang.
- Selftest lulus. Tata letak lulus 555 pemeriksaan. Pemeriksaan visual tambahan memperlihatkan karakter terlalu kecil di 568×320. Setelah panel diatur ulang, 13 pemeriksaan tata letak khusus ukuran itu lulus. Tes lanjut di layar pendek semula menunggu judul tersembunyi pada bagian kedua. Tes kini memeriksa tombol “Dititip juga” yang terlihat.
- Audit aksesibilitas tidak menemukan pelanggaran otomatis. Tiga pemeriksaan kontras manual tersisa untuk elemen menu galeri di balik dialog pengaturan. Tidak ada HP fisik atau sinkronisasi lintas perangkat yang diuji.
- Setelah susunan 568×320 berubah, Claude mengulang seluruh tes dari salinan berkas ini: 20 kombinasi, alur penuh, 555 tata letak, 16 selftest, dan aksesibilitas lulus.
