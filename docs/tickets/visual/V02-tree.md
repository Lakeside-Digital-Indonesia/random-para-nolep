# V02 — Perjelas status dan navigasi skill tree

**Model yang disarankan** · Frontier

Hierarki, kamera, sentuhan dan status skill harus dinilai bersama.

**Gelombang 12** · Jalur utama

**Prasyarat** · [D09](../../tickets/design/D09-guardrails.md), [P04](../../tickets/performance/P04-camera.md), [P02](../../tickets/performance/P02-compositing.md), [F01](../../tickets/foundation/F01-visual-audit.md)

**Membuka** · [V04](../../tickets/visual/V04-posters.md), [P06](../../tickets/performance/P06-mobile.md)

## Masalah

Empat status skill harus tetap terbaca saat glitch dimatikan dan sidebar menyempit.

**Sengaja tidak dikerjakan** · Mengubah kunci, urutan, isi pohon atau aturan ujian.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/skill-tree.md](../../../docs/skill-tree.md), [apps/learn/src/Panel.tsx](../../../apps/learn/src/Panel.tsx).

**Batas edit** · `apps/learn/src/SkillTree.tsx`, `apps/learn/src/Panel.tsx`, modul CSS keduanya. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Susun ulang peta, legenda, daftar dan panel syarat.
2. Pertahankan alias #/peta.
3. Pastikan acuan kamera dan petunjuk kucing tetap akurat setelah perubahan panel.

## Kriteria selesai

- [x] Uji terkunci, terbuka, lulus, segera hadir, tes ulang, nempel dan lulus lewat ujian.
- [x] Status bisa dibedakan tanpa warna dan gerakan.
- [x] Navigasi daftar dapat dipakai lewat keyboard.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Gambar tiap status, sebelum dan sesudah, serta JSON performa ada di `/home/harkon666/.gemini/antigravity/brain/4ca303d2-f18c-4ce7-99f6-d76cc78c670c/scratch/v02/`. Di luar git dan hanya di laptop ini.

- **REVIEW** · Claude, branch `desain/V02`, dasar `707eade`, lalu digabung dengan `desain-codex` `55df85c`.
- **Bryan setuju** dengan arahnya dari gambar 1395×700 dan 360×740, 25 Desember 2026. P02 dan P04 ditunda atas keputusannya, jadi tiket ini jalan tanpa keduanya.

### Yang berubah

- **Tanda.** Tiap status punya bentuk sendiri: segitiga main, gembok, centang, centang dua, panah memutar, dan centang dalam kotak. Dipakai sama di peta, legenda, panel dan daftar (`Sign` di `Sign.tsx`). Segera hadir tidak punya tanda.
- **Lewat ujian.** Skill yang dikuasai lewat ujian dulu tampak retak seperti belum disentuh. Sekarang utuh dengan tandanya sendiri. Ini hanya tampilan (`lookAt`). Aturan di `progress.ts` dan `tree.ts` tidak disentuh, dan materinya tetap bisa dimainkan.
- **Legenda.** Selalu tampil di peta yang lebar. Selain itu dibuka lewat tombol Tanda, dan ditutup dengan Escape, menekan peta, atau memilih skill. Peta yang pendek hanya memuat katanya.
- **Segera hadir** hitam dan diam, supaya yang bisa dimainkan menonjol. `DESIGN.md` disesuaikan.
- **Panel** menulis berapa syarat yang sudah beres. Baris yang mengulang badge dihapus.
- **Versi teks** dibuka dengan tombol lanjut, menyebut apa yang ditunggu skill terkunci, dan meringkas bagian yang belum dibuat jadi satu kalimat.
- **Kamera.** Semua cara memilih memakai satu perhitungan, `framed`, yang dijalankan sesudah panel mengambil ruangnya. Nama yang dipilih selalu bebas dari tombol, legenda dan tepi peta.

Cacat lama yang ikut dibetulkan: peta tertinggal sekitar 4 frame saat Gerak Mati karena transisi 0,01 ms dari `calm.css`, dan panah penunjuk tertimpa tombol `+` di 320.

### Hasil

- `tests/pohon.cjs` lolos 27 dari 27. Yang baru: tujuh status punya bentuk dan kata berbeda, legenda muat di 4 ukuran dan 2 ukuran huruf, daftar lewat keyboard, `#/peta`, dan nama tiap spot terlihat setelah dipilih.
- `tests/visual-defects.cjs` lolos 51 dari 51, sekarang juga menghitung legenda sebagai penghalang.
- Performa, dua kali bergantian saat laptop sepi. Kecepatan frame sama, 60 fps. Yang turun adalah kerjanya:

| Skenario | Sebelum | Sesudah |
|---|---|---|
| Zoom, jumlah `drawImage` | 60.018 | 37.403 |
| Cubitan CPU 6x, `drawImage` per gambar | 308 dan 307 | 231 dan 232 |
| Cubitan CPU 6x, p95 antar frame | 16,8 dan 16,8 ms | 16,8 dan 20,1 ms |
| CPU 6x, p95 input ke frame | 12,0 dan 10,6 ms | 7,7 dan 7,9 ms |

Pengukuran pertama build sebelumnya terganggu `cek` sesi lain, jadi angka cubitannya (50,1 ms) tidak dipakai.

### Sesudah review

- **Regresi di versi pertama (`ab12e5b`).** Saat Gerak Mati, heksagon lepas dari namanya sampai 8,5 px di 40 dari 57 frame selama peta digeser. Perbaikan keterlambatan peta hanya dipasang di `.world`, sedangkan kanvas `.tears` masih tertinggal. Sekarang keduanya. Tesnya mengukur tiap frame selama digeser, dan gagal di `ab12e5b`.
- **Legenda** menutup di semua cara memilih, karena semuanya lewat satu fungsi `choose`.
- **Sel di kepala panel** memakai status yang sama dengan petanya. Yang lewat ujian digambar lebih tipis, karena angka di sebelahnya hanya menghitung materi yang lulus.
- **Zoom** berakhir tepat di tujuannya. Pembulatan yang dikhawatirkan tidak muncul waktu dites, jadi ini pencegahan.
- `Sign`, `WORDS`, `lookAt` dan `noteOf` pindah ke `Sign.tsx`, supaya `Panel` dan `SkillTree` tidak saling mengimpor.
- Tes tanda juga memastikan tandanya terlihat. Terbukti gagal saat ukurannya dibuat nol dan saat warnanya disamakan dengan latar.

### Saran sesudah lulus ujian

Keputusan Bryan, 25 Desember 2026, lewat koordinator: tombol saran di panel induk dan sub-induk melewati skill yang sudah dikuasai lewat ujian. Skill yang sedang dimainkan di tengah tetap disarankan, dan materinya tetap bisa dibuka dari panelnya sendiri. Yang berubah hanya `toDo` di `Panel.tsx`.

### Batas

- Diukur di Chromium dengan ukuran layar HP. Belum di HP asli, dan pembaca layar baru diperiksa lewat teksnya.
- CSS lama skill tree masih global di `style.css` dan `skin.css`. Yang baru ada di `SkillTree.module.css`. Peleburannya bagian V08.
- S2 dan S5 dibiarkan atas keputusan Bryan.
