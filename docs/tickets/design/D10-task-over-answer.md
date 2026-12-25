# D10 — Letakkan instruksi tepat di atas jawaban

**Asal** · Permintaan Bryan, 25 Desember 2026: instruksi di kiri atas dan jawaban di kanan membuat mata bolak-balik.

**Prasyarat** · [D02](D02-css-modules.md)

**Terkait** · [D07](D07-learning-ui.md) memecah Scene dan harus mempertahankan susunan ini.

## Masalah

Diukur di 1440×900 sebelum perubahan: di 36 latihan dua kolom, instruksi mulai dari tepi kiri, sedangkan jawabannya hampir selalu di kolom kanan. Balasan benar atau salah muncul di kiri bawah, juga jauh dari jawaban.

## Keputusan

Di layar 700 px ke atas, kiri untuk melihat dan kanan untuk mengerjakan. Kolom kanan berurutan: instruksi, jawaban, balasan, tombol. HP tetap satu kolom seperti semula, dan urutan DOM tidak berubah.

- `Scene` punya prop `layout`. Bawaannya `split`. `top` menaruh instruksi di atas kedua kolom.
- Yang memakai `top`: kartu teori (yang dibaca duluan ada di kiri), “Ingat lagi” (satu kolom), “Di HP teman berantakan” dan “Tarik sampai lega” (dikerjakan langsung di halaman kiri), dan Bengkel (mulai dengan memencet bagian yang rusak).
- Materi baru: pakai `top` hanya kalau pekerjaan pertamanya ada di kiri. Tulis judul dan alasannya di `TOP` dalam `tests/lessons/susunan.cjs`.
- Di layar pendek (tinggi sampai 640 px) instruksi naik ke samping judul, kecuali ada tombol HP/Laptop di sana. Nama file di atas kode disembunyikan supaya jawabannya dapat ruang.

**Sengaja tidak dikerjakan** · Isi soal, syarat benar, jurnal, urutan belajar, dan materi komik (tidak memakai `Scene`).

## Batas edit

`src/lessons/{Scene,Teori,Ingat,bengkel,jarak,layar}.tsx`, satu blok di `src/style.css`, `tests/lessons/susunan.cjs`, `tests/README.md`, tiket ini dan catatan di D07. Semua di `apps/learn/` kecuali tiket.

## Kriteria selesai

- [x] Instruksi tepat di atas jawaban dan balasan tepat di bawahnya, di semua latihan `split` dan kedua ujian.
- [x] Tidak ada yang tertutup di 1440×900, 1395×700, 942×472, 360×740 dan 320×568. Satu pengecualian: “Berjajar, tapi tahu diri” dengan Huruf Besar di 942×472 perlu digulir sedikit untuk mencapai tombol.
- [x] Semua materi web bisa dimainkan sampai tamat di 942×472.
- [x] Bryan menyetujui hasilnya dari gambar sebelum dan sesudah, 25 Desember 2026.

## Bukti dan serah terima

- **Pemilik, branch, dasar** · Claude, `desain/D10`, dari `60c0023`. Port 4790–4791.
- **Harga di layar pendek** · Di 942×472 sebagian kolom jawab lebih pendek dari sebelumnya dan lebih sering digulir. Terburuk “Berjajar, tapi tahu diri” dengan Huruf Besar: dari 173 px menjadi minimum 6,5rem. Sebaliknya, halaman di kiri sekarang tampil utuh, padahal dulu bisa tersembunyi sampai 148 px.
- **Temuan lama, tidak diperbaiki** · `Stretch` melebar melewati layar HP selama 1–3 frame pertama saat dibuka. Versi `e0be1f1` di port 4500 sama.
- **Hasil di `791d8a3`** (sesudah D04 digabung) · `bun run cek --tanpa-performa` lolos 10 dari 10. `susunan.cjs` lolos di 300 tampilan, 132 di antaranya `split`. Dengan `--break` tes itu gagal seperti seharusnya (diuji sebelum D04 digabung). Delapan materi web dimainkan utuh di 942×472, dan di 1395×700 sebelum D04 digabung.
- **Belum dijalankan** · Performa (diminta koordinator menunggu), `cek --semua`, perbandingan `looks.cjs`, dan ujian yang dimainkan sampai nilai keluar. `susunan.cjs` hanya memeriksa soal pertamanya.
