# Audit visual F01 (`desain-codex` @ `914c8bd`)

> [!IMPORTANT]
> **SHA acuan:** `914c8bd7ef98905bf3df11438dea1e90908a8885` (`desain-codex`, branch `desain/F01`).
> Ini adalah potret **kondisi `desain-codex` saat dipotret** (pasca D01, D02, V01, V03c, dan V03d), **bukan** SHA pra-D01.

- **Tanggal potret:** 25 Desember 2026, menggantikan potret 24 Desember
- **Folder bukti, di luar git:** `~/.gemini/antigravity/brain/4ca303d2-f18c-4ce7-99f6-d76cc78c670c/scratch/f01-screenshots-2/`
- **Indeks:** `index.json` di folder yang sama, berisi berkas, SHA, waktu, ukuran, rute, akun, data, preferensi, overflow dan langkah. SHA di dalamnya `54fee57`. Isi `apps/learn/src` di commit itu sama persis dengan `914c8bd`.
- **Jumlah:** 180 PNG, yaitu 45 keadaan × 4 ukuran (`942×472`, `1395×700`, `360×740`, `320×568`). Tidak ada SKIP atau galat.
- **Overflow horizontal halaman:** 0 dari 180. Angka ini tidak melihat isi yang terpotong di dalam panel yang bisa digulir, lihat U1.
- **Skrip:** [`apps/learn/tests/visual-audit.cjs`](../../apps/learn/tests/visual-audit.cjs), terpisah dari `bun test`, menolak port `4500` dan `4600`.
- **Potret lama** 24 Desember masih ada di `~/.gemini/antigravity/brain/4ca303d2-f18c-4ce7-99f6-d76cc78c670c/scratch/f01-screenshots/`. Jangan dipakai sebagai gambar awal, karena sebagian diambil saat animasi masuk belum selesai.

## Cara mereproduksi

Gunakan database tes terpisah `rpn_tes_f01` lewat `tests/api.sh` dan port `4730–4732` (jangan sentuh DB `rpn` atau port `4500`/`4600`).

```sh
# Terminal 1: API tes + akun contoh di DB rpn_tes_f01
apps/learn/tests/api.sh f01 4731 4730

# Terminal 2: build & preview produksi (rute app)
cd apps/learn
RPN_API=http://127.0.0.1:4731 bun run build
RPN_API=http://127.0.0.1:4731 bunx vite preview --host 127.0.0.1 --port 4730 --strictPort

# Terminal 3: dev server (khusus galeri #/gaya yang dev-only)
cd apps/learn
RPN_API=http://127.0.0.1:4731 bunx vite --host 127.0.0.1 --port 4732 --strictPort

# Terminal 4: ambil semua potret ke folder di luar repo
node apps/learn/tests/visual-audit.cjs \
  --prod-url http://127.0.0.1:4730 \
  --dev-url http://127.0.0.1:4732 \
  --api-port 4731 \
  --out ~/.gemini/antigravity/brain/4ca303d2-f18c-4ce7-99f6-d76cc78c670c/scratch/f01-screenshots-2
```

Kasus ujian diacak, jadi teks soal di `ujian-soal` dan `ujian-hasil` berbeda di tiap pemotretan. Bandingkan tata letaknya.

Matikan seluruh server di port `4730–4732` setelah selesai; `tests/api.sh` otomatis menghapus `rpn_tes_f01` saat dihentikan.

---

## Perbandingan dengan acuan konsep

Acuan berada di `assets-src/learn-concept/styles/`:
- `00-menu-game.png` — **menu game**: sisi gelap bertekstur halftone/piksel dengan daftar bernomor `01–06`, pita aktif putih/kuning miring, transisi tepi piksel bergerigi ke sisi datar terang, angka besar terpotong (`5`) yang terbaca utuh di belakang stiker kucing, pita diagonal berisi nama bidang, dan tombol `MULAI BELAJAR >>>`.
- `01-brutalism.png` — **brutalisme grid**: bingkai garis hitam tebal tanpa sudut bulat, blok cyan datar dengan kata raksasa `LANJUT` terpotong tepi, kartu statistik putih `04 DARI 12`, baris progres penuh-warna (`9/20`, `3/18`, `BELUM`), dan blok pink `SALAH 2X` berisi kucing bertanya.

| Aspek | Kondisi sekarang (`914c8bd`) | Dibanding acuan |
|---|---|---|
| Arah menu (`menu-baru__1395x700.png`) | Sisi gelap kisi piksel, transisi gerigi putih, sisi cyan datar, maskot kucing, barcode `DASAR-01`, pita diagonal | **Sangat selaras** dengan `00-menu-game.png`; terasa lebih tenang karena memakai cyan & biru malam sesuai `DESIGN.md`. |
| Baris progres menu (`menu-jalan__1395x700.png`) | Fill tipis di dasar baris `LANJUT` dan `SKILL` | Lebih halus daripada isian penuh-tinggi di `01-brutalism.png`; tetap berfungsi sebagai data. |
| Angka raksasa di belakang kucing (`menu-jalan__1395x700.png`, `proyek-early__1395x700.png`) | `03` dan `FE` sebagian tertutup kucing. Soal selera, lihat S1 | Di `00-menu-game.png`, angka `5` lebih besar dan terpisah dari siluet kucing sehingga tetap terbaca. |
| Pita diagonal putih (`masuk__1395x700.png`, `proyek-early__1395x700.png`) | Bertuliskan `RANDOM PARA NOLEP` (nama brand berulang) | Di `00-menu-game.png` pita memuat label topik nyata. Soal selera, lihat S3. |
| Mode tenang & huruf besar (`menu-calm-big__320x568.png`) | Tekstur dan gerak mati, angka `03` dan kucing berdampingan bersih | Kontras dan keterbacaan meningkat jelas dibanding versi bertekstur. |
| Poster & form (`masuk`, `lupa`, `kenalan`, `akun`) | Rangka brutalist tegas, kontras input baik, stiker judul kuat | Selaras dengan `01-brutalism.png`. Dua garis miring di bawah header soal selera, lihat S4. |

---

## Inventaris layar yang dipotret

Semua 45 entri di bawah memiliki 4 berkas PNG (`__942x472.png`, `__1395x700.png`, `__360x740.png`, `__320x568.png`) di folder bukti.

| ID | Sumber | Rute | Akun / data | Preferensi | Catatan / status |
|---|---|---|---|---|---|
| `menu-baru` | produksi | `/` | tamu, `localStorage` kosong | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `menu-jalan` | produksi | `/` | `contoh_jalan` (2 lulus, `alamat` bagian 4) | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `menu-tes-ulang` | produksi | `/` | `contoh_tes_ulang` | Penuh / Nyala / Biasa | Lengkap 4 ukuran (menampilkan `UJIAN` & `TES ULANG`) |
| `menu-lulus` | produksi | `/` | `contoh_lulus` (9 materi lulus) | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `menu-siap-proyek` | produksi | `/` | `contoh_siap_proyek` | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `menu-calm-big` | produksi | `/` | `contoh_jalan` | Mati / Mati / Besar | Lengkap 4 ukuran |
| `pengaturan-dialog` | produksi | `/` (dialog buka) | tamu | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `skill-baru` | produksi | `/#/skill` | tamu segar | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `skill-jalan` | produksi | `/#/skill` | `contoh_jalan` | Penuh / Nyala / Biasa | Lengkap 4 ukuran, setelah muat ulang (lihat U2) |
| `skill-lulus` | produksi | `/#/skill` | `contoh_lulus` | Penuh / Nyala / Biasa | Lengkap 4 ukuran, setelah muat ulang (lihat U2) |
| `skill-pertama` | produksi | `/#/skill` | `contoh_lulus`, browser baru tanpa muat ulang | Penuh / Nyala / Biasa | Keadaan tambahan, bukti U2 |
| `skill-teks` | produksi | `/#/skill` (Versi teks) | `contoh_jalan` | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `skill-calm-big` | produksi | `/#/skill` | `contoh_jalan` | Mati / Mati / Besar | Lengkap 4 ukuran, setelah muat ulang (lihat U2) |
| `materi-isi-tebak` | produksi | `/#/isi` | tamu (`penjawab` lulus) | Penuh / Nyala / Biasa | Dipotret ulang, dialog sudah ditutup |
| `materi-isi-teori` | produksi | `/#/isi` (`place=1`) | tamu (`penjawab` lulus) | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `materi-isi-brief` | produksi | `/#/isi` (dialog) | tamu (`penjawab` lulus) | Penuh / Nyala / Biasa | Dipotret ulang, dialog `Cara main` terbuka |
| `materi-isi-tamat` | produksi | `/#/isi` (`place=6`) | tamu (`penjawab` lulus) | Penuh / Nyala / Biasa | Dipotret ulang. Skrip menjawab bagian terakhir, karena `resumeAt` memulai dari awal kalau penandanya lewat bagian terakhir |
| `materi-layar-tebak` | produksi | `/#/layar` | tamu (`penjawab`, `isi`, `jarak` lulus) | Penuh / Nyala / Biasa | Dipotret ulang, dialog sudah ditutup |
| `materi-penjawab` | produksi | `/#/penjawab` | tamu segar | Penuh / Nyala / Biasa | Lengkap 4 ukuran (manga) |
| `materi-ramai` | produksi | `/#/ramai` | `contoh_lulus` | Penuh / Nyala / Biasa | Lengkap 4 ukuran (manga) |
| `materi-terkunci` | produksi | `/#/bengkel` | tamu segar | Penuh / Nyala / Biasa | Lengkap 4 ukuran (`Locked`) |
| `materi-isi-calm-big` | produksi | `/#/isi` | tamu (`penjawab` lulus) | Mati / Mati / Besar | Dipotret ulang, dialog sudah ditutup |
| `ujian-door` | produksi | `/#/ujian-isi-halaman` | `contoh_lulus` | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `ujian-soal` | produksi | `/#/ujian-isi-halaman` | `contoh_lulus` (Mulai ujian) | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `ujian-hasil` | produksi | `/#/ujian-isi-halaman` | tamu (6 kasus dikunci kosong) | Penuh / Nyala / Biasa | Lengkap 4 ukuran (`Belum lulus`) |
| `proyek-early` | produksi | `/#/proyek/frontend` | `contoh_lulus` | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `proyek-ready` | produksi | `/#/proyek/frontend` | `contoh_siap_proyek` | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `proyek-waiting` | produksi | `/#/proyek/frontend` | `contoh_siap_proyek` | Penuh / Nyala / Biasa | Dipotret ulang setelah proyek dikirim |
| `proyek-returned` | produksi | `/#/proyek/frontend` | `contoh_siap_proyek` | Penuh / Nyala / Biasa | Dipotret ulang setelah admin meminta perbaikan |
| `masuk` | produksi | `/#/masuk` | tamu | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `daftar` | produksi | `/#/daftar` | tamu | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `lupa` | produksi | `/#/lupa` | tamu | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `atur-ulang` | produksi | `/#/atur-ulang/contoh-token` | tamu | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `kenalan` | produksi | `/#/kenalan` | `f01kenalan@contoh.test` (baru di `rpn_tes_f01`) | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `akun` | produksi | `/#/akun` | `contoh_jalan` | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `akun-off` | produksi | `/#/masuk` (API diblokir) | tamu | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `admin-kosong` | produksi | `/#/admin` | `admin@admin.com` | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `admin-antrean` | produksi | `/#/admin` | `admin@admin.com` | Penuh / Nyala / Biasa | Dipotret ulang, satu kiriman menunggu |
| `catatan-kosong` | produksi | `/#/catatan` | tamu segar | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `catatan-isi` | produksi | `/#/catatan` | `contoh_jalan` | Penuh / Nyala / Biasa | Lengkap 4 ukuran |
| `gaya-menu` | **dev-only** | `/#/gaya` | galeri (Menu / Baru) | Penuh / Nyala / Biasa | Tidak ada di build produksi |
| `gaya-formulir` | **dev-only** | `/#/gaya` | galeri (Formulir / Salah) | Penuh / Nyala / Biasa | Tidak ada di build produksi |
| `gaya-progres` | **dev-only** | `/#/gaya` | galeri (Progres / Setengah jalan) | Penuh / Nyala / Biasa | Tidak ada di build produksi |
| `gaya-komik` | **dev-only** | `/?komik=penjawab#/gaya` | galeri (pratinjau komik) | Penuh / Nyala / Biasa | Tidak ada di build produksi |
| `gaya-karakter` | **dev-only** | `/?komik=karakter#/gaya` | galeri (lembar karakter) | Penuh / Nyala / Biasa | Tidak ada di build produksi |

Skrip sekarang menunggu animasi masuk selesai, dan gagal kalau dialog atau teks yang diharapkan tidak cocok. Kedelapan keadaan yang tadinya keliru atau kosong sudah diperiksa di keempat ukuran.

---

## Keputusan: Pertahankan / Ubah / Buang

### Pertahankan

- **Arah visual menu utama** (`menu-baru__1395x700.png`, `menu-baru__942x472.png`, `menu-baru__320x568.png`): perpaduan kisi gelap, tepi gerigi putih, panel cyan datar, maskot kucing, barcode data nyata, dan pita diagonal sudah sangat dekat dengan `00-menu-game.png`.
- **Komposisi manga `penjawab` dan `ramai`** (`materi-penjawab__1395x700.png`, `materi-penjawab__320x568.png`, `materi-ramai__360x740.png`): panel halftone, balon bicara, diagram `HP Dini → Laptop Raka`/`Server`, dan garis putus-putus istilah `request/permintaan` terbaca jernih di desktop maupun `320px`.
- **Dialog Pengaturan tampilan** (`pengaturan-dialog__320x568.png`): kontras status aktif (`Penuh`/`Nyala`/`Biasa`), batas tegas, dan tombol `Selesai` sudah jelas dan ramah sentuhan.
- **Mode Versi teks pada skill tree** (`skill-teks__320x568.png`): struktur daftar vertikal rapi, kontras tinggi, dan mudah dipindai pada layar paling sempit.
- **Form autentikasi & catatan** (`masuk__1395x700.png`, `lupa__942x472.png`, `catatan-isi__1395x700.png`, `catatan-kosong__360x740.png`): input berkontras jelas, tombol `Lihat` sandi tegas, dan kartu `Kukira / Ternyata` bersih.
- **Ujian pada layar mobile** (`ujian-soal__360x740.png`): pratinjau halaman, editor kode gelap, tombol `Rapikan`, dan tombol aksi bawah `Kunci jawaban` tersusun rapi dan terbaca.
- **Lembar karakter dev-only** (`gaya-karakter__360x740.png`): ekspresi Raka dan Dini terbaca baik dan kontrasnya konsisten.
- **Mode tenang & huruf besar di menu** (`menu-calm-big__320x568.png`): teks, angka `03`, dan kucing tetap utuh tanpa tekstur maupun animasi.

### Ubah: cacat nyata

Diukur di app yang jalan, build produksi, 25 Desember 2026. Ukuran dalam px CSS. Urutannya dari yang paling mengganggu.

| ID | Cacat | Bukti | Tiket |
|---|---|---|---|
| U1 | **Badge status di panel skill keluar dari tombolnya di HP.** Dua kolom terlalu sempit untuk nama ditambah badge. Panel ikut bisa digeser ke samping. | Badge `Rebut halamannya` lewat 18 di 360 dan 38 di 320. Dengan Huruf Besar 45 dan 65. Di 320 isi panel 342, dan 369 dengan Huruf Besar. `skill-baru__360x740.png`, `skill-baru__320x568.png`, `skill-calm-big__320x568.png` | [V02](../tickets/visual/V02-tree.md) |
| U2 | **Skill tree membuka skill yang salah kalau `#/skill` dibuka langsung di browser yang belum punya progres akunnya.** Pilihan awal ditentukan sebelum progres tiba, lalu tidak diperbarui. | `contoh_lulus` membuka `Siapa yang menjawab?`. Setelah muat ulang baru `Isi halaman`, yang memang langkah berikutnya. Sama di 4 ukuran. `skill-pertama__1395x700.png` dibanding `skill-lulus__1395x700.png` | [V02](../tickets/visual/V02-tree.md) |
| U3 | **Status penting di layar proyek dan akun hilang di HP.** `.gate .detail` disembunyikan, padahal sebagian isinya tidak ada di tempat lain. | Di 360 dan 320, `Lagi diperiksa` dan `Hasilnya dikirim ke emailmu` tidak tampil. Di atur ulang sandi, `Semua perangkat keluar` juga tidak. `proyek-waiting__360x740.png`, `atur-ulang__360x740.png` | [V05](../tickets/visual/V05-exam-project.md) untuk proyek, [V04](../tickets/visual/V04-posters.md) untuk akun |
| U4 | **Panah penunjuk menutup nama skill.** | Kotak 52×52 menimpa `Siapa yang menjawab?` pada tamu di 360 dan 320, dan `Cara Kerja` di 1395 saat U2 terjadi. `skill-baru__360x740.png`, `skill-pertama__1395x700.png` | [V02](../tickets/visual/V02-tree.md) |
| U5 | **Tombol `-` dan `Semua` menutup nama skill saat peta baru dibuka.** Peta bisa digeser, jadi namanya masih bisa dibaca. | Di 320 menimpa `Yang menjawab` pada tamu dan `Isi halaman` pada `contoh_lulus`. Di 360 menimpa `Pecah yang numpuk`. `skill-lulus__320x568.png` | [V02](../tickets/visual/V02-tree.md) |
| U6 | **Nama badge di profil berdempetan, lalu bertabrakan dengan Huruf Besar.** | Jarak `Frontend` dan `Backend` 1 di 320. Dengan Huruf Besar bertumpuk 12 di 320 dan 2 di 360, dan `Fullstack` berakhir di 322,6 pada layar 320. Irisan glitch `FE` dan `BE` bertumpuk 10. `akun__320x568.png` | [V06](../tickets/visual/V06-account-admin.md) |
| U7 | **Celah glitch lewat di belakang tanda `?` skill aktif.** Hurufnya tetap di atas, tapi gelap di atas celah gelap. Melanggar aturan glitch di `DESIGN.md`. | 58 dari 360 sampel selama 30 detik, paling lama sekitar 1,5 detik. Tidak selalu tampak di satu potret. | [V02](../tickets/visual/V02-tree.md), koordinasikan `src/lib/glitch.ts` yang di luar batas filenya |
| U8 | **Pita depan memotong mata kucing pose fokus, dan bagian bawah teksnya sendiri terpotong tepi banner.** Terjadi di HP. | Banner 150 tinggi, gambar kucing 233. Di `daftar` dan `proyek-ready` matanya utuh. `atur-ulang__360x740.png`, `proyek-returned__360x740.png` | [V04](../tickets/visual/V04-posters.md) |
| U9 | **Daftar syarat memakai `dan` dua kali.** | `“Pecah yang numpuk” dan “Foto yang hilang” dan “Muat di HP teman”`, dari `join(" dan ")` di `App.tsx`. `materi-terkunci__942x472.png` | [V04](../tickets/visual/V04-posters.md) |
| U10 | **Galeri dev ketinggalan data dan boros tempat.** Tidak sampai ke pelajar. | Galeri menulis `0/9`, produksi `0/10`. Toolbar 280 dari 568 di layar 320. `gaya-menu__320x568.png` | [D08](../tickets/design/D08-gallery.md), sudah DONE, perlu tindak lanjut |
| U11 | **Ekspresi di lembar karakter tersusun 3, 2, 1.** Aturan `nth-child(4)` dibuat untuk lima ekspresi, sekarang ada enam. Tidak sampai ke pelajar. | `gaya-karakter__360x740.png` | [D08](../tickets/design/D08-gallery.md), sudah DONE, perlu tindak lanjut |

U1 lolos dari tes tata letak karena tes itu hanya mengukur lebar halaman, sedangkan panel punya gulirannya sendiri. [Q01](../tickets/quality/Q01-responsive.md) perlu memeriksa isi di dalam panel juga.

#### Status perbaikan

U1 sampai U12 diperbaiki di branch `desain/F01b`, 25 Desember 2026. U1 dan U2 memakai solusi dari `desain/F01-perbaikan`. Angka dan gambar di tabel atas adalah keadaan sebelumnya.

| ID | Yang diubah |
|---|---|
| U1 | Badge turun ke bawah nama kalau tidak muat sebaris. Ternyata juga terjadi di 942×472, sampai 24. |
| U2 | Skill tree mulai lagi dari progres yang baru tiba, selama belum ada yang disentuh. Progres lama tidak dirayakan seperti baru lulus. |
| U3 | `Screen` punya `told`. Kotak yang tersembunyi di HP tampil di bawah judul pada proyek menunggu, proyek dikembalikan, atur ulang sandi dan kenalan. |
| U4, U5 | Peta dibuka dengan kucing, skill yang disarankan dan namanya utuh. Tombol zoom di HP menjadi kolom di kanan. Nama skill lain masih bisa lewat di bawah tombol, terutama di tepi peta. |
| U6 | Badge profil dua kolom di bawah 480. |
| U7 | Celah glitch hanya muncul di atas dan di bawah huruf. |
| U8 | Kucing di banner HP 180, dan pita lebih landai serta lebih kecil. |
| U9 | Daftar syarat memakai koma dan satu `dan`. |
| U10 | Galeri memakai jumlah materi sekarang, dijaga tes unit. Toolbar di 320 lebih pendek. |
| U11 | Ekspresi tersusun 3 dan 3. |
| U12 | Ditemukan saat memperbaiki: tautan `Bikin akun` di layar Masuk masuk 11 ke bawah tombol pengaturan pada layar 360. Nama situs sekarang disembunyikan di bawah 390 pada layar itu. |

`node tests/visual-defects.cjs --url <preview>` mengukur U1 sampai U7 dan U9. U12 tidak diukur lagi sejak 26 Desember 2026: tautan `Bikin akun` pindah dari palang ke bawah form, jadi aturan yang menyembunyikan nama situs ikut dihapus. `node tests/pohon.cjs --url <preview>` membuka setiap skill untuk U1 dan U2. Keduanya ikut `bun run cek`.

### Buang

Tidak ada yang terbukti harus dibuang. Ketiga usulan di draf pindah ke soal selera.

### Soal selera, keputusan Bryan

Semua ini bekerja sebagaimana dirancang. Jangan dikerjakan sebagai perbaikan tanpa keputusan Bryan.

| ID | Pilihan | Catatan | Kalau mau diubah |
|---|---|---|---|
| S1 | Angka besar tertutup kucing (`menu-jalan`, `ujian-hasil`, `proyek-early`) | Hiasan, dan `DESIGN.md` memang mau tanda besar yang terpotong. Menu ini sudah disetujui di V01. Di laptop datanya diulang di kotak bawah. | [D06](../tickets/design/D06-ornaments.md) |
| S2 | Logo dan avatar bawaan sama-sama kucing di header `320` (`menu-lulus__320x568.png`) | Terjadi selama pengguna belum memasang foto. Nama pengguna tetap tampil di sebelahnya. | [V06](../tickets/visual/V06-account-admin.md) |
| S3 | Pita belakang bertuliskan `RANDOM PARA NOLEP` (`masuk`, `lupa`, `proyek-early`) | Bawaan `Screen` yang disengaja, tertulis di komentar `Form.tsx`. Nama situs itu data asli, walau kurang informatif dibanding nama topik. | [D06](../tickets/design/D06-ornaments.md) |
| S4 | Garis miring di header dan garis hazard di bawahnya (`materi-terkunci`, `ujian-door`, `ujian-hasil`) | Dua hiasan bertumpuk, tidak menutup apa pun. | [D06](../tickets/design/D06-ornaments.md) |
| S5 | Kucing kedua di panel skill tree (`skill-baru__1395x700.png`) | Posenya mengikuti status skill yang dipilih, sedangkan kucing di peta menunjuk langkah berikutnya. | [V02](../tickets/visual/V02-tree.md) |

Keputusan Bryan, 25 Desember 2026:

- **S1** · Dibiarkan.
- **S3** · Pita belakang di layar akun dan proyek diisi judul kotak detail layar itu, misalnya `Lagi diperiksa`.
- **S4** · Garis hazard di bawah header dibuang. Garis miring di header tetap.
- **S2 dan S5** · Dibiarkan. Logo dan avatar bawaan tidak lagi kembar begitu orangnya memasang foto, dan kucing kedua di panel mengikuti status skill.

S3 dan S4 dikerjakan di branch `desain/S3-S4`, sesudah D05 dan D06 digabung. Bryan sudah melihat gambar sebelum dan sesudahnya.

- Judul kotak detail sekarang ditulis di `head` milik `Screen`. Kotak dan pita memakainya bersama, jadi isinya tidak bisa berbeda. Tanpa `head`, pita belakang tidak digambar. Saat ini cuma contoh Formulir di galeri dev yang begitu.
- Yang berubah hanya layar laptop dengan tekstur. Menu, skill tree, 360×740 dan Tekstur Mati sama persis di 15 layar yang dipotret.

### Temuan draf yang dihapus

| Temuan | Kenapa salah |
|---|---|
| Kotak instruksi terpotong di `materi-isi-teori` dan `ujian-soal` | Kotaknya sedang dibuka animasi `call`, 0,36 detik dalam 7 langkah. Tepi di gambar lama tepat di langkah itu: 353 = 122 + 269 × 6/7, dan 400 = 122 + 389 × 5/7. Setelah selesai, teks berakhir 12 sebelum tepi kotak dan `scrollWidth` sama dengan `clientWidth`, di 4 ukuran dan 2 ukuran huruf. |
| Pita skill tree terpotong di huruf pertama | Pitanya sedang berjalan. Dengan Gerak Mati posisinya 0 dan terbaca `CARA KERJA` utuh. |
| Pita kartu progres di galeri terpotong | Sama, pitanya sedang berjalan. Dengan Gerak Mati tepinya pas. |
| Banner memotong mata kucing di `proyek-ready` dan `daftar` | Matanya utuh, yang tertutup mulut dan badan. Hanya pose fokus yang matanya kena, lihat U8. |

---

## Tindak lanjut

- Roadmap belum diubah. Koordinator perlu mencatat bahwa U1 sampai U12 sudah diperbaiki lebih awal dari tiketnya, supaya V02, V04, V05 dan V06 tidak mengerjakannya lagi.
- V03 tidak punya cacat dari audit ini. Kotak instruksinya sehat.
- Semua diukur di Chromium dengan ukuran layar HP, bukan di HP asli.
