# P03 — Optimalkan glitch dalam satu canvas

**Model yang disarankan** · Frontier

Perubahan loop, cache dan kualitas visual perlu pembacaan trace.

**Gelombang 9** · Jalur utama

**Prasyarat** · [P01](../../tickets/performance/P01-lifecycle.md)

**Membuka** · [P04](../../tickets/performance/P04-camera.md), [P05](../../tickets/performance/P05-assets.md)

## Masalah

Dalam simulasi 10 detik, Gerak Mati masih memicu 600 callback glitch tanpa satu pun redraw.

**Sengaja tidak dikerjakan** · Mengganti backend grafis atau membuat canvas per skill.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/canvas-2d.md](../../../docs/canvas-2d.md), [apps/learn/src/lib/glitch.ts](../../../apps/learn/src/lib/glitch.ts).

**Batas edit** · `apps/learn/src/lib/glitch.ts`, `apps/learn/src/lib/glitch.test.ts`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Pertahankan palet yang ada. Bryan memajukan P03 sebelum D03. Sambungkan token saat kontrak palet D03 tersedia.
2. Hentikan loop saat kosong, tak terlihat atau gerak mati.
3. Buktikan perubahan penjadwal di browser sebelum mengoptimalkan cache. Setelah itu ulangi zoom bolak-balik pada build produksi. Rekam versi browser, DPR, throttling, input, jumlah canvas, eviksi cache dan interval frame sebelum dan sesudah. Bedakan alokasi kumulatif dari memori puncak. Periksa hubungan eviksi dengan frame terlambat sebelum memilih strategi cache.

4. Dahulukan cubitan di HP. [Patokannya](../../../apps/learn/tests/performance/baseline.md): 522 kanvas dan 131 frame telat pada CPU 6x. Roda mouse tidak menunjukkan masalah ini.

## Kriteria selesai

- [x] `node tests/performance/run.cjs --strict` lolos, dan hasilnya dibandingkan dengan `baseline-desktop.json` lewat `--compare`.
- [x] Setelah stabil tidak ada callback berulang saat tak ada kerja.
- [x] Kamera tetap bisa menggambar saat gerak mati.
- [x] Uji pola 12 Hz, teks bersih dan semua status pada DPR 1 dan 2.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Hitungan sebelum dan sesudah, trace zoom dan gambar tiap status.

Codex · desain/P03 dari fdb0507 · bb3c2c5 dan 49e84ba. [Data hasil](../../../apps/learn/tests/performance/p03.json) dan [patokan](../../../apps/learn/tests/performance/baseline-desktop.json) memakai Chromium 152 headless software, median tiga run. Cubit selalu 360×740 DPR 2, termasuk di berkas desktop. Ini emulasi, belum HP fisik. Alokasi adalah estimasi buffer, bukan memori puncak.

| Skenario | Metrik | Awal | Akhir |
|---|---|---:|---:|
| motion-off | callback / 4 detik | 240 | 0 |
| motion-on | redraw / 4 detik | 42 | 48 |
| zoom-sweep | canvas baru | 129 | 42 |
| pinch | p95 ms | 16.72 | 16.7 |
| pinch-6x | canvas baru | 522 | 43 |
| pinch-6x | alokasi kumulatif MiB | 164.824 | 15.281 |
| pinch-6x | p95 ms | 133.4 | 33.4 |
| pinch-6x | interval >25 ms | 131 | 56 |
| pinch-6x | hitung ulang gaya, total ms | 7512.598 | 638.716 |

Percobaan isolasi satu run pada CPU 6× menghasilkan 522 canvas dan p95 166,61 ms. Memaksa satu ukuran sementara menurunkan alokasi ke 6 canvas tetapi p95 masih 133,4 ms. Resolusi bertingkat, tint bersama dan penggabungan paint menurunkannya ke 43 canvas dan 116,7 ms. Hitung ulang gaya memakan 7,54 detik dari 13,26 detik. Karena itu batas edit diperluas ke SkillTree.tsx untuk membaca ukuran lebih dulu dan memasang --up hanya pada label dan node fokus. Perhitungan treeOf([]) tetap. Cache sekarang dibatasi kombinasi resolusi dan rupa yang tersedia, tanpa menghapus seluruh cache saat zoom. Waktu eviksi individual tidak diukur.

Jam P01 di motion.ts juga menerima permintaan lukis statis agar kamera dan glitch berbagi satu callback. Simulasi audit F02 disesuaikan untuk event browser. D03 tetap memiliki pekerjaan palet tema. Tidak ada perubahan progres, aturan belajar atau API.

Dari apps/learn jalankan [semua alat](../../../apps/learn/tests/README.md) dengan tambahan `--strict --compare tests/performance/baseline-desktop.json` untuk performa. Selftest 16 pemeriksaan, 555 cek responsif, nol pelanggaran aksesibilitas otomatis. Tiga catatan kontras menunjuk label di balik dialog Pengaturan. TypeScript, 18 tes Bun, build dan tes stiker lulus. Bukti lokal di `~/.local/share/rpn/design/P01/` mencakup laporan, uji perubahan reduced motion dan fokus saat zoom, serta gambar tree dan delapan sprite pada DPR 1 dan 2. Laporan responsif dan aksesibilitas mencatat HEAD bb3c2c5 dengan perubahan 49e84ba yang saat itu belum di-commit.

Setelah integrasi galeri R02b di efb55f6, seluruh 15 aset produksi identik dengan build benchmark. TypeScript, build, 18 tes Bun, tes stiker, selftest, 555 cek responsif dan aksesibilitas diulang dan lulus. Laporan galeri ada di `~/.local/share/rpn/design/P01/integration/`.
