# Performa di HP murah (P06)

## Keadaan sekarang

Diukur 25 dan 26 Desember 2026, tanpa HP asli. Di HP kelas menengah semuanya 60 fps. Di HP kelas bawah, buka dan diam lancar, geser di antara 30 dan 60 fps. Cubit zoom di peta skill yang paling berat. [P04](../tickets/performance/P04-camera.md) memangkas kerjanya sepertiga, tapi belum sampai 60 fps: lihat [Sesudah P04](#sesudah-p04).

## Cara mengukurnya

Perlambatan CPU tetap seperti 6x artinya beda di tiap laptop. `ukur.cjs` memakai cara kalibrasi DevTools Chrome: benchmark Lighthouse (BenchmarkIndex) dijalankan di mesin ini, lalu dicari perlambatan yang membuat skornya sama dengan HP acuan.

| Kelas | Skor acuan | HP acuan DevTools |
|---|---:|---|
| Bawah | 264 | Moto G Power 2022 (Helio G37) |
| Menengah | 1000 | Pixel 5 |

Pencarian diulang tiga kali dan diambil mediannya. Layar selalu 360×740 pada DPR 2, Tekstur Penuh, Gerak Nyala, Chromium 152 headless, i5-13500HX.

```sh
# Dari apps/learn, sesudah build dan preview di port tes
node ~/.local/share/rpn-bukti/alat/turn.cjs node tests/performance/mobile/ukur.cjs --url http://127.0.0.1:<port> --out tests/performance/mobile/hasil.json
```

## Hasil

Median tiga kali jalan. Putaran pertama ada di [`hasil-software.json`](../../apps/learn/tests/performance/mobile/hasil-software.json), putaran kedua di [`hasil-auto.json`](../../apps/learn/tests/performance/mobile/hasil-auto.json).

| Putaran pertama | Laptop 1x | Menengah 2,63x | 6x | Bawah 9,82x |
|---|---:|---:|---:|---:|
| Menu muncul penuh (LCP) | 252 ms | 604 ms | 756 ms | 1.248 ms |
| Menu ke peta | 66 ms | 205 ms | 388 ms | 583 ms |
| Diam, p95 antar frame | 16,8 ms | 16,8 ms | 16,7 ms | 16,7 ms |
| Geser, p95 | 16,7 ms | 16,8 ms | 16,7 ms | 16,8 ms |
| Geser, frame telat (>25 ms) | 0 | 0 | 2 dari 593 | 20 dari 820 |
| Cubit, p95 | 16,7 ms | 16,7 ms | 33,3 ms | 50 ms |
| Cubit, frame telat | 0 | 0 | 41 dari 309 | 117 dari 294 |

| Putaran kedua | Laptop 1x | Menengah 3,53x | 6x | Bawah 12,31x |
|---|---:|---:|---:|---:|
| Menu muncul penuh (LCP) | 188 ms | 364 ms | 560 ms | 1.096 ms |
| Menu ke peta | 46 ms | 173 ms | 288 ms | 616 ms |
| Diam, p95 antar frame | 16,7 ms | 16,8 ms | 16,7 ms | 16,8 ms |
| Geser, p95 | 16,7 ms | 16,7 ms | 16,8 ms | 33,4 ms |
| Geser, frame telat (>25 ms) | 0 | 0 | 0 | 133 dari 857 |
| Cubit, p95 | 16,8 ms | 16,8 ms | 16,8 ms | 66,6 ms |
| Cubit, frame telat | 0 | 0 | 6 dari 268 | 141 dari 280 |

Kecepatan laptopnya sendiri berubah di antara dua putaran (skor 2.210 lalu 3.362), jadi perlambatannya ikut berubah. Itu sebabnya angka 6x tidak bisa dibandingkan antarputaran. Sasaran di `run.cjs` sekarang memakai `pinch-low`, yang mencari perlambatannya sendiri tiap kali jalan.

## Kenapa cubit tersendat

Di kelas bawah, thread utama butuh 23 sampai 27 ms per frame saat dicubit. Jatah 60 fps cuma 16,7 ms. Geser butuh 11 sampai 14 ms.

| Putaran pertama, kelas bawah | Geser | Cubit |
|---|---:|---:|
| Frame | 820 | 294 |
| Kerja thread utama | 9.380 ms | 6.684 ms |
| Script | 2.483 ms | 2.035 ms |
| Hitung ulang gaya | 690 ms, 829 kali | 855 ms, 728 kali |
| Layout | 0 | 681 ms, 153 kali |

Saat dicubit, gaya dihitung ulang 2,5 kali per frame dan layout muncul 153 kali. Saat digeser cuma sekali per frame dan tanpa layout. Di `move` pada `SkillTree.tsx`, tiap `pointermove` dari tiap jari memanggil `show()` lalu `zoom()`, yang memanggil `show()` lagi. Tiap `show()` membaca `clientWidth`, `clientHeight`, `offsetLeft` dan `offsetTop` sesudah panggilan sebelumnya menulis style, jadi browser dipaksa menghitung ulang di tengah frame.

Ini butir 3 di [P04](../tickets/performance/P04-camera.md): gabungkan gerakan pointer dan zoom jadi satu `show()` per frame. Butir lain di P04, juga P02 dan P05, tidak ditunjuk oleh ukuran ini.

## Sesudah P04

Build sebelum dan sesudah diukur bergantian, kali demi kali, dalam satu putaran, supaya laptop yang melambat atau mengencang kena ke keduanya. Datanya di [`p04.json`](../../apps/learn/tests/performance/mobile/p04.json): `against` adalah `5dd43b3`, `tiers` adalah perubahan P04. Laptopnya waktu itu sedang kencang (skor 4.404), jadi kelas bawah jatuh di 14,28x.

| Cubit, kelas bawah 14,28x | Sebelum | Sesudah |
|---|---:|---:|
| p95 antar frame | 83 ms | 50 ms |
| Frame telat (>25 ms) | 182 dari 296 | 134 dari 282 |
| Frame di atas 50 ms | 78 | 13 |
| Kerja thread utama | 11.297 ms | 6.983 ms |
| Kerja per frame | 38 ms | 25 ms |
| Hitung ulang gaya | 1.480 ms, 729 kali | 576 ms, 428 kali |
| Layout | 1.023 ms, 153 kali | 495 ms, 78 kali |
| Sentuhan sampai frame, p95 | 47 ms | 18 ms |

Geser tidak berubah: 15 ms per frame di kedua build, p95 33,4 ms. Di kelas menengah dan di 6x cubit sudah 60 fps sebelum dan sesudahnya, dengan kerja thread utama turun sekitar seperlima.

Sisa 25 ms per frame terbagi kira-kira begini: script 7 ms, gaya 2 ms, layout 2 ms, dan 14 ms sisanya untuk melukis dan menyusun layar. Bagian terakhir itu dikerjakan CPU di sini dan GPU di HP, jadi tidak bisa dinilai tanpa HP asli.

## Yang belum terbukti

- **GPU.** Kedua putaran dirender perangkat lunak. `--gpu auto` di Chromium headless laptop ini tetap memakai SwiftShader. Kerja canvas jadi ikut dibebankan ke CPU, padahal di HP dikerjakan GPU.
- **Panas dan memori** HP asli. Yang diperlambat cuma thread utama.
- **Kalibrasinya goyang.** Pencarian kelas bawah memberi 8,61x, 10,02x dan 9,82x di putaran pertama, lalu 6,37x, 12,31x dan 12,85x di putaran kedua. Build yang sama memberi p95 cubit 50 sampai 83 ms di empat putaran. Bandingkan dua build hanya dalam satu putaran, dengan `--against`.
- **Beban 100 dan 500 node** dan bermain lama belum diukur.
- **Safari dan Firefox.**
