# V01 — Rancang ulang menu utama

**Model yang disarankan** · Frontier

Menu menetapkan arah visual untuk layar berikutnya.

**Gelombang 3** · Jalur utama

**Prasyarat** · [D08](../../tickets/design/D08-gallery.md)

**Membuka** · [R02](../../tickets/research/R02-motion-comic.md), [V04](../../tickets/visual/V04-posters.md), [P06](../../tickets/performance/P06-mobile.md)

## Masalah

Bryan perlu menilai satu tampilan lengkap sebelum arah visual diterapkan ke seluruh app.

**Sengaja tidak dikerjakan** · Redesign layar lain, perubahan tujuan navigasi atau perhitungan progres.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/Menu.tsx](../../../apps/learn/src/Menu.tsx), [docs/learn-plan.md](../../../docs/learn-plan.md).

**Batas edit** · `apps/learn/src/Menu.tsx`, `apps/learn/src/Menu.module.css`, contoh menu di galeri dev. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Pakai token D01 dan komponen yang sudah ada. Kirim menu berfungsi penuh di #/ beserta contoh keadaan di dev. Biarkan aturan global lama untuk layar lain.
2. Susun hierarki aksi mulai atau lanjut, progres riil dan saran kucing.
3. Gunakan dinding biru dan raster di area gelap.
4. Cek menu tanpa hover.

## Kriteria selesai

- [x] Saat Pengaturan terbuka, ArrowUp dan ArrowDown tidak memindahkan pilihan menu atau mengambil fokus dari dialog. Setelah ditutup, panah kembali berfungsi.
- [x] Tombol Pengaturan memiliki area sentuh minimal 44 × 44 px pada HP dan desktop. Bila perlu, batas edit mencakup aturan .gear di skin.css dan handler menu di MenuView.tsx setelah D08.

- [x] Pengguna baru, setengah jalan dan tamat mendapat tindakan yang sesuai contoh keadaan dalam memori. Jangan mengubah data progres atau logika pemilih aksi.
- [x] Uji sentuhan, fokus, teks panjang dan jendela pendek.
- [x] Isi pita cocok dengan sumber data.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.
- [x] Beri Bryan URL lokal untuk mencoba menu serta gambar berpasangan pada dua ukuran jendelanya dan HP. Catat penilaian Bryan dan revisi sebelum menutup V01.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Pasangan gambar tiap kondisi, tabel progres dan trace idle.

**DONE** · Codex, `desain/V01` dari `desain/D08` pada `e8b3476`, termasuk 63f3711 dan e7e6342. Bryan menyukai dan menyetujui menu ed4e5b0 pada 24 Desember 2026 tanpa meminta revisi. Digabung pada 58ad617. R02 ditunda atas permintaan Bryan.

MenuView memakai Wall dan Side dengan CSS Module khusus menu. Tombol pertama tetap besar saat pilihan berpindah agar sasaran sentuh tidak ikut berpindah. Warna, panah dan fokus membedakan pilihan. Pita dan barcode mengambil data dari pilihan yang sama. Label dan angka berasal dari Menu.tsx. Tidak ada perubahan aturan penentuan aksi, navigasi atau progres.

| Contoh galeri | Aksi pertama | Progres contoh |
|---|---|---|
| Baru | Mulai | 0/9 |
| Setengah jalan | Lanjut | 4/9, bagian 2 dari 2 |
| Tamat | Skill | 9/9 |
| Judul panjang | Lanjut | 4/9 |

**Bukti** · `~/.local/share/rpn/design/V01/index.html` berisi 16 pasangan keadaan dengan kontrol galeri disembunyikan dan 16 pasangan fokus keyboard, termasuk dua ukuran jendela Bryan dan dua HP. Direktori D08 di sisi V01 memuat baseline. `states.log` menyimpan tujuan dan koordinat. `idle.json` adalah trace Chromium 152, kondisi awal menu 1395×700, gerak aktif, 10 detik diam dan CPU 6×. Hanya satu rekaman, tanpa kesimpulan tentang FPS di HP.

**Uji ulang** · Jalankan typecheck, bun test dan build Learn. Dari root gunakan `node apps/learn/tests/texture-headings.cjs`. Gunakan kedua server lokal sesuai D08, lalu jalankan `node apps/learn/src/dev/check-menu.cjs /tmp/rpn-menu` dan `node apps/learn/src/dev/check-gallery.cjs /tmp/rpn-gallery`. Tes menu memeriksa fokus dialog, Escape, panah, 44×44, sentuh satu dan dua kali, isi pita, rute peta dan materi. Untuk perbandingan produksi gunakan `node packages/design/tokens/check.cjs /tmp/rpn-menu/screens menu`.

Preview dev di [menu](http://127.0.0.1:4519/#/) dan [galeri](http://127.0.0.1:4519/#/gaya). Untuk memulai lagi dari apps/learn gunakan `RPN_API=http://127.0.0.1:4617 bun run dev --host 127.0.0.1 --port 4519 --strictPort` setelah memastikan port kosong. Tidak ada API aktif. Pada 320×568 judul panjang bisa memerlukan gulir vertikal. Uji sentuh menggunakan emulasi Chromium.

Verifikasi gabungan pada `58ad617` lulus untuk TypeScript, 16 tes Bun, build Learn dan landing, stiker dan tinta, 16 kondisi menu dan 48 contoh galeri. Bukti lokal di `~/.local/share/rpn/design/integration-58ad617/`. Server review sudah dihentikan setelah persetujuan.
