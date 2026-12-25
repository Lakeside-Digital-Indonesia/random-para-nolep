# Patokan sebelum P01 dan P03

Diukur 24 Desember 2026 di `desain/F04-revisi`, yang memuat menu V01. Median tiga kali jalan, Chromium 152 headless dengan perender perangkat lunak, i5-13500HX. Datanya di `baseline-desktop.json` (1395×700) dan `baseline-hp.json` (360×740, DPR 2). Belum diukur di HP asli.

| Skenario | Ukuran | Hasil |
|---|---|---|
| Diam, Gerak Mati | keduanya | 240 callback dalam 4 detik, tanpa menggambar apa pun |
| Diam, Gerak Nyala | keduanya | 60 fps, p95 16,8 ms |
| Geser | keduanya | p95 16,8 ms |
| Zoom roda mouse | 1395×700 | 129 kanvas, 12,6 MiB, tanpa frame telat |
| **Cubit, CPU 1x** | 360×740 | **522 kanvas, 165 MiB**, 2 frame telat |
| **Cubit, CPU 6x** | 360×740 | 522 kanvas, **131 frame telat, p95 133 ms**, terburuk 233 ms |

Zoom di HP adalah masalah terbesar. Skenario `cpu-throttle-6x` di ukuran HP terlihat lancar karena memakai roda mouse, jadi jangan dipakai untuk menilai HP.

Penyebab yang paling mungkin adalah sprite baru untuk tiap ukuran yang dilewati cubitan (`spriteOf` di `src/lib/glitch.ts`). P03 perlu membuktikannya sebelum memilih perbaikan.
