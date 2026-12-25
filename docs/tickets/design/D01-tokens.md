# D01 — Satukan sumber token landing dan learn

**Model yang disarankan** · Frontier

Kontrak lintas dua aplikasi menentukan kompatibilitas visual landing.

**Gelombang 1** · Jalur utama

**Prasyarat** · Tidak ada

**Membuka** · [D08](../../tickets/design/D08-gallery.md), [D02](../../tickets/design/D02-css-modules.md)

## Masalah

Nilai --line berbeda di landing dan learn sehingga menyatukan nama secara buta dapat mengubah landing.

**Sengaja tidak dikerjakan** · Mengganti tampilan landing atau memaksa semua konsumen berpindah sekaligus.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/landing/src/styles/tokens.css](../../../apps/landing/src/styles/tokens.css), apps/learn/src/style.css.

**Batas edit** · `packages/design/tokens/`, `apps/landing/src/styles/tokens.css`, `apps/learn/src/style.css`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Bekukan SHA sebelum perubahan dan ambil gambar landing serta menu. Gunakan alias nama lama agar tiket ini langsung dipakai kedua aplikasi tanpa menunggu D02.
2. Pisahkan nilai dasar dan peran untuk warna, tipografi, jarak, garis, bentuk, bayangan dan gerak.
3. Bedakan peran garis landing dan learn.
4. Pertahankan resolusi URL font dan tekstur.

## Kriteria selesai

- [x] Build kedua app lolos.
- [x] Bandingkan computed style dan screenshot landing sebelum dan sesudah pada kondisi sama.
- [x] Tidak ada perubahan visual landing dan menu learn.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**DONE** · Diterima Bryan dan digabung ke `desain-codex` pada `7b3cf8b08bc7e85cb085719ad12e00774f0b9970`. Codex Frontier di `desain/D01`, langsung dari `ea8368f0d756fae7f8f7af01c32db12fca3de8e9`. Tree sebelum pembaruan tiket ini `7a58431f69eda78971ee0cd3a554959fd276262a`.

### Kontrak CSS

Kedua aplikasi mengimpor entry CSS di [packages/design/tokens](../../../packages/design/tokens/). Setiap entry mengimpor `base.css`. Hanya peran yang digunakan bersama masuk base agar halaman landing tidak membawa token khusus Learn. Tidak ada JS produksi, dependensi baru, selector universal baru atau impor balik dari paket ke aplikasi. URL dan descriptor `@font-face` tetap lokal karena Astro menggunakan public path dan Vite memberi hash pada file. Pengaturan tekstur tetap mengendalikan pemuatan grain.

| Pemakai lama | Sumber sekarang |
|---|---|
| `--bg`, `--surface`, `--text`, `--muted`, `--accent`, `--signal`, `--on-accent` | Nama semantik tetap di `base.css` |
| `--display`, `--body` | Stack Chakra dan Plex di `base.css` |
| Landing `--line` | Alias `--line-quiet` (#8792c1), garis tipis kontrol |
| Learn `--line` | Alias `--line-strong` (#5b63d8), bingkai, header kode dan scrollbar |
| `--split` | Bayangan judul tetap di entry landing |
| `--mono`, `--panel`, `--cut` | Entry Learn, poligon memakai `--corner-cut` 14px |
| `--grain` | Tetap di adapter landing dan skin Learn sesuai preferensi |
| Gap 16px, padding 6px 12px | `--space-16`, `--inset-label` dari `--space-6` dan `--space-12` |
| Bingkai 3px solid, perubahan ukuran kartu, masuknya kucing | `--border-frame`, `--duration-resize` 180ms, `--motion-enter` 420ms ease-out |

Untuk tema berikutnya, timpa peran di root yang mendefinisikan alias. Nilai gabungan seperti `--border-frame` sudah dihitung saat diwariskan. Preview bertema di subtree perlu mendefinisikan kembali alias terkait. Variabel lokal komponen, warna ilustrasi, nilai mentah lain dan `skin.css` tetap untuk migrasi bertahap. Aturan otomatis warna mentah lintas aplikasi masuk D09.

### Hasil aktual

- Learn lulus `bunx tsc --noEmit`, `bun test` (15 lulus, 0 gagal, 78 assertion), dan `bun run build`. Landing lulus `bun run build` (3 halaman). Tidak ada skrip verify.
- Chromium 152.0.7977.82, DPR 1, viewport 1395×700, 942×472, 360×740 dan 320×568. Landing, menu dan `#/catatan` masing-masing 16 kondisi (Penuh/Mati × Normal/Besar × empat ukuran). Tambahan menu Ringan 942×472 Normal. Landing memakai simulasi root 118% untuk Besar karena tidak memiliki kontrol tersebut.
- 49/49 JSON identik untuk 23 properti terpilih, aset, fokus setelah Tab dan pengaturan. Tidak ada overflow horizontal halaman atau respons aset gagal. Tiga WOFF2 termuat di setiap kondisi. Grain hanya diminta pada 24 kondisi Penuh. Gerak Mati dan reduced motion untuk tangkapan. Probe terpisah Gerak Hidup pada CSS build mengonfirmasi transisi kartu dan animasi kucing tetap sama.
- Pengambilan awal paralel (`before`, `after`) menghasilkan 45/49 PNG identik. Pengujian ulang berurutan dari build ulang kedua revisi (`base`, `candidate`) menghasilkan 47/49 PNG identik byte demi byte. Menu Penuh 1395 Normal berbeda 1.130 piksel dan 942 Besar 820 piksel. Empat pengulangan menu Penuh pada build kandidat yang sama menunjukkan variasi raster dan menghasilkan kecocokan persis untuk keduanya di `repeat1`. Tidak ditemukan regresi visual yang konsisten. Tidak ada piksel yang dimasker.
- Tidak diuji pada HP fisik, seluruh materi, alur akun atau animasi WebGL aktif. Tidak ada pengukuran waktu style recalculation atau klaim peningkatan performa.

| CSS produksi | Byte awal → akhir | Gzip level 9 awal → akhir |
|---|---:|---:|
| Landing / | 35.909 → 35.946 | 8.352 → 8.361 |
| Landing /tentang/ | 7.051 → 7.088 | 2.372 → 2.383 |
| Landing 404 | 7.703 → 7.740 | 2.555 → 2.565 |
| Learn | 88.339 → 88.779 | 19.967 → 20.083 |

Landing dihitung dari isi seluruh tag style per halaman, Learn dari berkas CSS. Gzip dihitung pada CSS saja.

### Bukti dan reproduksi

Indeks lokal `~/.local/share/rpn/design/rpn-D01-ea8368f/index.html` memuat gambar dan JSON berpasangan. `comparison.txt` berisi jumlah piksel berbeda dan SHA-256 PNG, `revisions.txt` mencatat commit. Arsip lokal ini sudah diverifikasi terhadap salinan asli di /tmp. Untuk skrip dengan dependensi terkunci dan dua layar tambahan, lihat [D01b](D01b-tokens.md). Skrip [check.cjs](../../../packages/design/tokens/check.cjs) disimpan di Git.

1. Simpan skrip di luar direktori build. Jalankan `bun install --frozen-lockfile` lalu build kedua aplikasi pada setiap revisi dengan `RPN_API=http://127.0.0.1:4617`. Pastikan 4517, 4518 dan 4617 kosong sebelum mulai.
2. Dari root, jalankan `python -m http.server 4517 -b 127.0.0.1 -d apps/landing/dist` dan `python -m http.server 4518 -b 127.0.0.1 -d apps/learn/dist` di terminal terpisah. Server statis tanpa proxy. Browser menggunakan konteks baru, memblokir /api, origin lain dan service worker. Tidak ada API atau DB yang dijalankan.
3. Gunakan Node dengan `playwright-core` 1.66.1 tersedia melalui NODE_PATH dan `/usr/bin/chromium`. Jalankan `node check.cjs /tmp/d01-base` lalu `node check.cjs /tmp/d01-candidate` dari folder salinan skrip untuk revisi masing-masing. Bandingkan dengan `diff -qr /tmp/d01-base /tmp/d01-candidate`. Ulangi kasus yang berbeda pada build sama. Matikan kedua server setelah pengujian.

**D08** · Gunakan stylesheet Learn yang sudah dimuat. Tampilkan kontrol dan menu asli dengan fixture lokal, state fokus keyboard, Tekstur dan Huruf Besar. Jangan salin palet ke galeri. Pastikan contoh dev tidak masuk bundle produksi.
