# P04 — Ringankan input dan kamera skill tree

**Model yang disarankan** · Frontier

Matematika transformasi kamera dan urutan input rawan regresi.

**Gelombang 10** · Jalur utama

**Prasyarat** · [P03](../../tickets/performance/P03-glitch.md)

**Membuka** · [V02](../../tickets/visual/V02-tree.md)

## Masalah

Kamera menghitung ulang treeOf([]) dan membaca ukuran berulang selama pan dan zoom.

**Sengaja tidak dikerjakan** · Mengubah isi tree, syarat skill atau koordinat kurikulum.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/SkillTree.tsx](../../../apps/learn/src/SkillTree.tsx), [docs/skill-tree.md](../../../docs/skill-tree.md).

**Batas edit** · `apps/learn/src/SkillTree.tsx`, `apps/learn/src/lib/camera.ts`, tes kamera. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Prioritas rendah untuk cache treeOf([]). Review laptop mencatat sekitar 12 µs per panggilan. Tunda perubahan ini kecuali trace browser menunjukkan biaya yang memengaruhi frame.
2. Baca ukuran sebelum menulis style.
3. Gabungkan gerakan pointer dan zoom per frame tanpa kehilangan posisi akhir.

## Kriteria selesai

- [x] Uji pan, pinch, wheel, fokus node, resize dan buka panel.
- [x] Titik zoom tetap di bawah pointer dan posisi akhir cocok dengan input.
- [x] Ulangi dengan gerak mati.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Trace input, hitungan layout dan tes koordinat.

Claude · `desain/P04` di atas `desain/P06` (`fd5765d`), yang berdasar `5dd43b3`. Disetujui Bryan 26 Desember 2026, sesudah [ukuran kelas HP](../../design/mobile.md) menunjuk cubit sebagai satu-satunya yang berat. Hanya butir 3 yang dikerjakan.

- **Perubahan.** `show()` dipecah jadi `put()`, yang menyimpan posisi kamera, dan `draw()`, yang membaca ukuran lalu menulis style. Jari dan roda mouse memanggil `follow()`: posisinya langsung disimpan, layarnya digambar sekali di frame berikutnya. Tombol, keyboard, terbang ke skill dan resize tetap lewat `show()`.
- **Di luar batas edit.** `draw()` dijalankan oleh jam glitch di `motion.ts` (`first()`), bukan `requestAnimationFrame` sendiri. Dengan callback terpisah, canvas glitch digambar satu frame sesudah petanya bergeser. `glitch.ts` meneruskan `first`. Di alat ukur, `cdp.cjs` sekarang menghitung satu frame sekali walau callback-nya dua.
- **Hasil.** Di kelas bawah (14,28x), cubit turun dari 38 ke 25 ms kerja per frame, p95 dari 83 ke 50 ms, frame di atas 50 ms dari 78 ke 13, layout dari 153 ke 78. Geser tidak berubah. Rinciannya di [docs/design/mobile.md](../../design/mobile.md#sesudah-p04), datanya di `apps/learn/tests/performance/mobile/p04.json`.
- **Posisi akhir.** `tests/performance/camera.cjs` memainkan geser, cubit, roda mouse di luar tengah, trackpad, layar diputar, pilih skill dan panah kanan di build baru dan di `5dd43b3`, dengan Gerak Nyala dan Mati. Ke-18 langkah berakhir di tempat yang sama, dan dengan Gerak Mati isi canvas glitch-nya juga sama.
- **Sasaran.** `GOALS` di `run.cjs` pindah dari `pinch-6x` ke `pinch-low`: p95 paling banyak 100 ms, canvas baru paling banyak 120, layout paling banyak 100. Batas p95 longgar karena build yang sama memberi 33 sampai 67 ms dari jam ke jam. Hitungan layout tidak bergantung pada kecepatan laptop. Kalibrasinya menambah sekitar 25 detik ke pemeriksaan performa.
- **Belum dijelaskan.** Saat geser, hitung ulang gaya naik dari satu ke dua kali per frame. Waktunya sama (794 dan 796 ms) dan tidak ada layout, jadi dibiarkan.
- **Butir 1 dan 2** tidak dikerjakan. `treeOf([])` masih dipanggil tiap `put()`. Ukuran sekarang dibaca sekali per frame sebelum menulis.
- **Belum 60 fps di kelas bawah.** Sisa kerja terbesar adalah melukis, yang di HP dikerjakan GPU. Tidak dikejar tanpa HP asli.
