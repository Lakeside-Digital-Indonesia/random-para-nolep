# D07 — Satukan pola instruksi dan respons belajar

**Model yang disarankan** · Frontier

Kontrak Scene menyentuh semua materi dan perilaku fokus.

**Gelombang 10** · Jalur utama

**Prasyarat** · [D05](../../tickets/design/D05-controls.md), [D06](../../tickets/design/D06-ornaments.md)

**Membuka** · [P02](../../tickets/performance/P02-compositing.md), [D09](../../tickets/design/D09-guardrails.md)

## Masalah

Kotak instruksi pernah hilang saat soal selesai. Perubahan Scene bisa menyebar ke sembilan materi.

**Sengaja tidak dikerjakan** · Mengubah syarat benar, jurnal, skor atau urutan belajar.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/lessons/Scene.tsx](../../../apps/learn/src/lessons/Scene.tsx), [apps/learn/src/lessons/Teori.tsx](../../../apps/learn/src/lessons/Teori.tsx).

**Batas edit** · `apps/learn/src/learning/`, `apps/learn/src/lessons/Scene.tsx`, `apps/learn/src/lessons/Teori.tsx`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

## Dari D10

[D10](D10-task-over-answer.md) sudah menentukan letaknya: di layar lebar instruksi, jawaban, balasan dan tombol berurutan di kolom kanan. `Scene` punya prop `layout`, bawaannya `split`. Pertahankan prop dan urutan itu waktu Scene dipecah, lalu jalankan `tests/lessons/susunan.cjs`.

## Pekerjaan

1. Pisahkan kotak tugas, petunjuk, respons, navigasi dan dialog teori dari aturan soal.
2. Pertahankan props Scene untuk pemakai lama selama migrasi.

## Kriteria selesai

- [x] Reproduksi dugaan petunjuk terbawa pada dua soal berurutan yang memakai Scene sama. Uji bahwa soal berikut mulai tanpa petunjuk terbuka dan render ulang soal yang sama mempertahankan petunjuk. Perbaiki reset tampilan bila terbukti, tanpa mengubah pencatatan hint.
- [x] Uji belum dijawab, salah, benar, selesai dengan tantangan sisa dan kembali dari teori.
- [x] Kotak instruksi terlihat di semua keadaan.
- [x] Tanpa gerak otomatis atau pencatatan ganda.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Susunan

| Berkas | Isi |
|---|---|
| `src/learning/Frame.tsx` | `Frame`, `Task`, `Reply`, `Moves`: kerangka, kotak tugas, balasan dan tombol. Hanya menggambar, tidak menyentuh jurnal. |
| `src/learning/useHints.ts` | Berapa petunjuk yang terbuka |
| `src/learning/cards.ts`, `Theory.tsx` | Kartu teori, contohnya, dan isi dialognya |
| `src/lessons/Scene.tsx` | Aturannya: arti jawaban, jurnal, kapan teori ditawarkan. Props untuk materi tidak berubah. |
| `src/lessons/Teori.tsx` | Kartu teori sebagai bagian materi. Meneruskan ekspor lama. |

- Kelas dan CSS lama tetap dipakai, tanpa salinan. Memindahkannya ke CSS Module bagian V08.
- Tombolnya memakai `ActionButton` dari D05.
- Bingkai `<dialog>` teori masih di `App.tsx`, di luar batas edit tiket ini. Isinya sudah terpisah.
- Contohnya di galeri, grup **Latihan**.

## Bukti dan serah terima

- **Pemilik, branch dan SHA dasar** · Claude, `desain/D07`, dari `091ea38`. Port 4794–4796.
- **Petunjuk terbawa, terbukti** · Di “Berhenti di mana?” (`online` bagian 4) tiga keluhan memakai satu `Scene`. Di build `091ea38`, petunjuk “Lihat kotak yang berubah pink” dari keluhan pertama langsung terbuka di keluhan kedua, saat belum ada kotak pink, dan tombol “Colek dikit” hilang.
- **Perbaikan** · Keluhan yang beres menarik petunjuknya (`hints` kosong), dan di situ hitungannya kembali ke nol. Render ulang keluhan yang sama tetap membiarkannya terbuka. Satu tekan tetap satu catatan. Akibatnya, pelajar bisa minta petunjuk lagi di keluhan berikutnya, dan itu dicatat sebagai petunjuk baru. Tidak ada aturan belajar yang membaca catatan petunjuk.
- **Sengaja dibiarkan** · “Sekarang kamu browsernya” juga punya empat permintaan dalam satu `Scene`, tapi petunjuknya berlaku untuk semuanya, jadi tetap terbuka.
- **Tampilan lama tidak berubah** · CSS build sebelum dan sesudah sama persis. Markup semua 48 bagian materi web, ditambah satu keadaan salah, sama di luar kelas pengenal `ActionButton`. Letak instruksi, balasan dan tombol juga sama, di 1395×700 dan di 320×568 dengan Huruf Besar.
- **Tes baru** · `tests/lessons/keadaan.cjs` memeriksa 20 keadaan di 1395×700 dan 360×740: kotak instruksi, warna balasan, tombol dan urutannya, fokus ke judul dan kembali dari teori, tidak ada yang terus bergerak, dan jurnal tidak tercatat ganda. Ikut `bun run cek`. Selftest-nya menangkap petunjuk terbawa, kotak yang hilang setelah selesai, dan petunjuk yang tercatat dua kali.
- **Penjaga yang ikut diperluas** · `names.test.ts` membaca `src/learning/`, karena kelas yang pindah ke sana tadinya lolos dari pemeriksaan bentrok. Tes tata letak, aksesibilitas dan `check-gallery.cjs` mengambil grup dari galeri, bukan daftar tetap. `check-gallery.cjs` sekarang sudah dijalankan: 17 contoh di empat ukuran.
- **Hasil** · `bun run cek --tanpa-performa` di `b7b6fbb`: 14 lolos, 1 gagal. Yang gagal tata letak galeri grup Latihan, 30 pemeriksaan: latar `.play::before` yang `position:fixed` menutupi bilah alat galeri. Hanya di galeri dev. Dibetulkan dengan `contain:layout` di pembungkus contohnya, tanpa mengubah `.play` atau tesnya. Sesudahnya tata letak galeri lolos 105 dari 105 di tiap pemeriksaan isi, `check-gallery.cjs` lolos 17 contoh di empat ukuran, dan `bun test` 73 dari 73.
- **Belum dijalankan** · Cek lengkap sesudah perbaikan galeri (koordinator menjalankannya di hasil gabungan), performa, `cek --semua`, dan HP fisik.
