# V06 — Rapikan profil, admin, catatan dan pengaturan

**Model yang disarankan** · Flash

Migrasi formulir dan dialog mengikuti pola serta validasi D05.

**Gelombang 14** · Jalur utama

**Prasyarat** · [V04](../../tickets/visual/V04-posters.md)

**Membuka** · [V08](../../tickets/visual/V08-cleanup.md)

## Masalah

Unggah foto, antrean dan pengaturan punya keadaan gagal dan kosong yang perlu tetap dapat dioperasikan di HP.

**Sengaja tidak dikerjakan** · Mengubah peran admin, endpoint foto atau bentuk localStorage.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/Top.tsx](../../../apps/learn/src/Top.tsx), [apps/learn/src/App.tsx](../../../apps/learn/src/App.tsx), [apps/learn/src/Admin.tsx](../../../apps/learn/src/Admin.tsx).

**Batas edit** · Profile.tsx, PhotoPicker.tsx, Admin.tsx, Top.tsx dan Notes di apps/learn/src/App.tsx beserta CSS lokal. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

## Pekerjaan

1. Uji foto valid dan gagal, antrean kosong dan panjang, catatan panjang, serta penggantian preferensi saat dialog terbuka.

## Dari V04

- Di layar HP setinggi kurang dari 540 px gambarnya hilang, jadi angka materi lulus di `#/akun` ikut hilang dan tidak ada tulisan penggantinya.
- Skill yang dikuasai lewat ujian lalu sedang dimainkan setengah jalan tertulis “Bisa”, padahal dihitung beres. Hitungan dan labelnya sama di poster terkunci dan panel skill, jadi betulkan keduanya bersama.

## Kriteria selesai

- [x] Fokus kembali ke pemicu setelah dialog ditutup.
- [x] Admin harus mengisi alasan perbaikan.
- [x] Tekstur, gerak dan ukuran huruf bertahan setelah reload tanpa mengubah bentuk simpanan.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Gambar layar sempit, tes validasi dan hasil reload.

- Pemilik: sesi "Audit visual F01". Branch `desain/V06`, dari `f0aa8a7`.
- **Tampilannya disetujui Bryan**, 25 Desember 2026. Tiap layar satu commit, supaya gampang diubah.

| Layar | Commit |
|---|---|
| Akun, dan label skill yang dikuasai lewat ujian | `Put the account on one board` |
| Foto | `Give the photo dialog the same board` |
| Admin | `Lay the admin queue out for deciding` |
| Catatan | `Put what was thought beside what is true` |
| Pengaturan | `Hang the choices about looks` |

### Keputusan

- **Akun** jadi satu bingkai bersekat garis tebal, dengan username sebagai tabnya. Di HP “3 dari 10 materi lulus” tertulis di bawah nama, jadi tetap ada waktu gambarnya hilang. Angka `3/10` di gambar sekarang utuh; tadinya terbaca `3/1` karena tertutup kucing. Badge yang sudah didapat naik ke depan, dan tiap materi memakai tanda yang sama dengan peta.
- **Skill yang dikuasai lewat ujian lalu ditinggal setengah jalan** sekarang “Lewat ujian” di akun, poster terkunci, panel dan peta. Aturan sarannya tidak berubah: yang ditinggal setengah jalan tetap ditawarkan untuk dilanjutkan.
- **Foto**: judul, geser, lalu Batal dan Pakai di palang bawah. Setelah foto dihapus, fokus pindah ke “Pilih foto”. Sebelumnya hilang karena tombolnya ikut hilang.
- **Admin**: karya di kiri, syarat di kanan, dan dua jawaban di palang bawah. Di HP daftar syaratnya dibuka dengan ketukan. Alasan perbaikan tetap wajib: tanpa isi, fokus pindah ke kolomnya dan tidak ada yang terkirim. Sesudah diputuskan ada kalimat hasilnya dan fokus pindah ke sana. Pesan gagal tidak lagi menabrak judul.
- **Catatan** dikelompokkan per materi, “Kukira” di samping “Ternyata”, dengan jalan balik ke materinya. Tebakan salah yang sama digabung dan diberi jumlah. Jurnalnya sendiri tidak berubah.
- **Pengaturan** memakai tab dan palang yang sama. “Selesai” selalu terlihat, juga di 640×320 dengan huruf Besar.
- **Bug lama yang ketemu dari tes**: tiga ketukan cepat di “Minta perbaikan” mengirim keputusan lebih dari sekali. Keputusan dan foto sekarang memakai pengaman yang sama dengan formulir akun.

### Hasil

- `tests/akun.cjs` (baru) lolos 17 dari 17. Isinya foto rusak, kebesaran dan kekecilan, kirim gagal lalu diulang, antrean kosong, 30 kiriman, server mati, bukan admin, 150 catatan, file progres, serta pilihan tampilan yang diganti waktu dialog terbuka lalu dimuat ulang. Tiap layar juga diperiksa luapannya dan dengan axe di 320×568, 360×740 dan 1395×700, huruf Biasa dan Besar.
- Bukti gagalnya ada di `selftest.cjs`: “Selesai” yang ikut tergulir, dan pesan gagal di bawah judul.
- Kelas `notes`, `admin`, `queue`, `played`, `story`, `trunks`, `badges`, `bars`, `mail`, `picker`, `crop`, `lead`, `empty` dan `file` hilang dari CSS global. `LEGACY_BASELINE` turun tiga warna.
- Alat yang memakai nama kelas lama disambungkan ke `data-page`, `data-picker`, `data-queue`, `data-decided` dan `data-trunks`: `account/run.cjs`, `visual-defects.cjs`, `responsive/checks.cjs`, `texture-headings.cjs`.
- Gambar sebelum dan sesudah: `/home/harkon666/.gemini/antigravity/brain/4ca303d2-f18c-4ce7-99f6-d76cc78c670c/scratch/v06/`, kiri sebelum dan kanan sesudah.
- `bun run cek` pertama menemukan tiga cacat, dan ketiganya sudah dibetulkan: nama badge keluar batas di huruf Besar, contoh halaman menutupi kepala galeri, dan dua belas link contoh yang namanya sama. SHA dan hasil ulangnya ada di laporan serah terima.

### Sesudah review

- **Ketukan kedua bisa memutuskan kiriman orang berikutnya.** Dibuktikan di `b8efda2`: klik dua kali di titik layar yang sama, 30 sampai 250 ms sesudah bloknya naik, di 1395×700 dan 360×740. Kiriman berikutnya ikut diputuskan 8 dari 8 kali. Sekarang pengamannya satu untuk seluruh antrean dan baru lepas 600 ms sesudah daftarnya tergambar ulang. Selama itu semua tombol jawaban redup. Hasilnya 0 dari 8. Tesnya mengeklik titik yang sama, dan gagal kalau titik itu bukan lagi tombol jawaban.
- **Fokus tidak direbut** dari admin yang sudah menulis di blok lain. Kalimat hasilnya cuma mengambil fokus yang sudah jatuh ke halaman.
- Fokus ke kolom catatan pindah sesudah pesannya tergambar. Status kosong di Catatan tetap ada untuk pembaca layar.
- **Penggelap dialog** punya nilai cadangan `CanvasText`, yaitu hitam selama app tidak memasang `color-scheme: dark`. Belum dicoba di browser lama.

- **Catatan yang sedang ditulis bertahan** waktu daftarnya gagal dimuat ulang. Galatnya muncul di atas antrean, dulu menggantikannya. Kiriman yang baru diputuskan tetap keluar dari antrean. Kalau server bilang bukan admin, daftarnya ditutup.
- **Jawaban server yang hilang** tidak lagi disebut “belum terkirim”. Sesudah 409 daftarnya dimuat ulang. Kalau kirimannya sudah tidak menunggu, hasil sebenarnya tertulis di atas antrean. Kalau masih menunggu, pesannya tetap di bloknya.
- Tes untuk kedua hal itu gagal di `4b1d010`.
- **409 dibandingkan dengan yang barusan dikirim.** Keputusan dan catatan yang sama berarti jawabannya saja yang hilang, jadi kalimat suksesnya yang biasa. Kalau berbeda, tertulis siapa cepat: “sudah diterima lebih dulu”. Catatannya dirapikan seperti `words()` di server.
- **Sesi yang mati (401)** bilang sudah keluar dan menyuruh masuk lagi di tab baru. Catatannya tetap ada. **Batas**: kalau orangnya kembali ke tab ini sebelum masuk lagi, `sync.ts` memuat ulang akunnya dan `Gate.tsx` memindahkan layar ke Masuk, jadi catatannya hilang. Dibetulkan di [V06b](V06b-admin-session.md).

### Keputusan Bryan

25 Desember 2026, sesudah melihat gambar sebelum dan sesudah V05 dan V06: "dah bagus sih itu yang sesudah, sama ikut saranmu".

1. Tampilan kelima layar disetujui.
2. Konfirmasi untuk "Terima": ya. Hasilnya di bawah.
3. Celah sesi: ya, di tiket terpisah, [V06b](V06b-admin-session.md).

### Konfirmasi "Terima"

Menerima itu final: email terkirim dan proyeknya lulus.

- "Terima" tidak langsung mengirim. Palangnya berganti jadi pertanyaan: "Terima proyek raka? Dia langsung dapat email, dan ini nggak bisa dibatalkan."
- Jawabannya "Ya, terima" di kiri dan "Nggak jadi" di kanan. Fokus pindah ke "Nggak jadi", dan pembaca layar membacakan pertanyaannya sebagai nama grup. Esc atau "Nggak jadi" mengembalikan fokus ke "Terima".
- "Minta perbaikan" tetap tanpa konfirmasi, karena alasannya sudah wajib.
- **Letaknya saja tidak cukup.** Kalau "Terima" ada di dekat tepi bawah layar, halaman bergeser waktu fokus pindah. Jari yang meleset 12 px ke kiri lalu mendarat di "Ya, terima". Karena itu tombol itu baru menyala sesudah 600 ms.
- Kalau kirimnya gagal, pertanyaannya tetap terbuka, jadi mengulanginya satu ketukan.
- Tesnya mengetuk dua kali di 320, 360, 640 dan 1395 px, huruf Biasa dan Besar, pada enam jarak dari tepi bawah. Tes itu menuntut ada ketukan yang memang mendarat di "Ya, terima". Tanpa jeda, keempatnya gagal.
- `tests/account/run.cjs` sekarang menekan dua tombol itu.
- Gambar: `admin-konfirmasi-1395x700.png` dan `admin-konfirmasi-360x740.png` di folder yang sama, kiri sebelum ditekan dan kanan sesudah.

### Batas

- `Gate.tsx` ikut berubah, hanya susunan layar akun. Logika keluar, sinkronisasi dan pengalihan tidak disentuh.
- Aturan `.bar`, `.top` dan `.brand` tetap di `skin.css`, karena materi memakai palang yang sama. `.wrongs` tetap, karena hasil ujian memakainya. Keduanya untuk V08.
- Belum dijalankan: alur akun dengan API asli, HP fisik dan pembaca layar.
