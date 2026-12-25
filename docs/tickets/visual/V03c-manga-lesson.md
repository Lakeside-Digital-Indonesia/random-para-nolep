# V03c — Jadikan sisa materi “Siapa yang menjawab?” manga

**DONE · Claude · desain/V03c**

**Prasyarat** · [V03b](V03b-comic-lesson.md)

## Masalah

Setelah bagian “Kejadian”, pelajar pindah dari manga ke diagram. Dini dan Raka hilang, dan HP, laptop serta halamannya berganti bentuk, padahal ceritanya masih sama.

## Izin Bryan · 24 Desember 2026

Bryan mengizinkan V03c menyentuh bagian yang mencatat tebakan dan progres di `apps/learn/src/lessons/penjawab.tsx`, dengan data tes terpisah. ID bagian, isi catatan, aturan lanjut, bentuk simpanan dan `apps/api` tetap.

**Batas edit** · `apps/learn/src/comic/`, `apps/learn/src/lessons/penjawab.tsx`, `apps/learn/src/dev/comic/`, `apps/learn/src/dev/characters/`, `apps/learn/tests/penjawab.cjs`, tiket ini.

## Kriteria selesai

- [x] “Coba sendiri”: Dini dan Raka bereaksi pada tiap percobaan. Keempat susunan laptop dan titipan tetap bisa dicoba.
- [x] “Namanya”: server muncul sebagai penjaga yang selalu terjaga. Kata “server” baru muncul di sini.
- [x] “Kejadian lain”: video, kalkulator dan game punya panel sendiri.
- [x] Pertanyaan, jawaban, petunjuk dan catatan tebakan sama seperti sebelumnya. Orang yang sudah lulus tetap lulus.
- [x] Alat di [apps/learn/tests](../../../apps/learn/tests/README.md) dan `penjawab.cjs` lolos.
- [x] Bryan memainkannya utuh sebelum digabung.

## Hasil

- Benda dan bingkainya digambar satu kali di `src/comic/Props.tsx` dan `Frame.tsx`, dipakai keempat bagian. Penjaga adalah tokoh baru, dan Raka punya pose menguap.
- Dua pilihan di “Coba sendiri” menjadi tombol tindakan: Tutup/Buka laptop dan Titipkan halaman/Ambil titipan. Keempat susunannya tetap ada.
- `penjawab.cjs` memainkan keempat bagian di lima ukuran, dua ukuran huruf dan dua tekstur: tombol terjangkau, tidak ada teks terpotong, axe bersih, dan isi catatan sama dengan versi lama.
- 555 tata letak, 16 selftest, aksesibilitas, 18 tes unit, serta pemeriksaan galeri dan karakter lolos. Saat menunggu pemain tidak ada frame yang digambar.
- `src/toys/Panggung.tsx` dihapus karena tidak dipakai lagi. Gaya `.stage-night` dan kerabatnya di `style.css` menyusul dibuang di V08, karena berkas itu milik D02.
- Bryan memainkannya dan menyukainya pada 24 Desember 2026.
- `tests/performance` belum menghasilkan angka: percobaannya kehabisan waktu saat beban mesin 52. Skenarionya mengukur skill tree, dan tiket ini tidak mengubah kodenya. Jalankan lagi di `desain-codex` ketika sesi lain selesai.
- Belum dicoba di HP asli atau oleh orang awam.
