# V03 — Uji desain pada dua materi pertama

**Model yang disarankan** · Frontier

Pilot menetapkan pola belajar yang akan direplikasi tujuh materi lain.

**Gelombang 12** · Jalur utama

**Prasyarat** · [D09](../../tickets/design/D09-guardrails.md), [P02](../../tickets/performance/P02-compositing.md), [F01](../../tickets/foundation/F01-visual-audit.md)

**Membuka** · [V04](../../tickets/visual/V04-posters.md), [P06](../../tickets/performance/P06-mobile.md)

## Masalah

Dua materi pertama memakai interaksi berbeda sehingga satu pola instruksi belum tentu cocok untuk keduanya.

**Sengaja tidak dikerjakan** · Integrasi komik ke materi produksi atau perubahan panggilan journal.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/lessons/index.ts](../../../apps/learn/src/lessons/index.ts), [apps/learn/src/lessons/Scene.tsx](../../../apps/learn/src/lessons/Scene.tsx).

**Batas edit** · `apps/learn/src/lessons/penjawab.tsx`, `apps/learn/src/lessons/isi.tsx`, modul CSS terkait. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

**Izin Bryan** · Sebelum bagian yang menyentuh data progres, aturan belajar atau apps/api, tanyakan tindakan spesifik kepada Bryan dan catat persetujuannya.

## Pekerjaan

1. Mainkan empat bagian penjawab dan tujuh bagian isi.
2. Periksa respons salah, teori, petunjuk, instruksi selesai dan mainan sempit.

## Penyesuaian, 25 Desember 2026

- “Siapa yang menjawab?” sudah menjadi manga dan disetujui Bryan di [V03c](V03c-manga-lesson.md), jadi tidak diubah di sini. V03 menggarap tujuh bagian “Rebut halamannya” saja.
- P02 ditunda atas keputusan Bryan, jadi tidak ditunggu.

## Arah yang disetujui Bryan

Bryan melihat gambar sebelum dan sesudah untuk bagian 1 dan 4 di 1395×700 dan 360×740, lalu menyetujui arahnya pada 25 Desember 2026. Gambar teori, “Semuanya jadi teriak”, “Sekarang sendiri” dan “Ingat lagi” menyusul, dan ia setujui di hari yang sama.

| Keputusan | Alasannya |
|---|---|
| Satu papan dari balok yang saling menempel | Lima kotak yang melayang tidak punya titik fokus. DESIGN.md sudah meminta balok yang saling menempel. |
| Kanan berurutan: instruksi, kode, balasan, tombol | Melanjutkan [D10](../design/D10-task-over-answer.md). |
| Menekan baris kode membingkai bagian halaman yang dibuatnya, dengan nama tag-nya | Hubungan kode dan halaman adalah inti materinya. Bentuknya sama dengan inspector di browser. |
| Kode tampil tanpa spasi palsu, dengan nomor baris | `<h1> Raka </h1>` bukan yang tertulis di file. Nomor membuat baris yang melipat tetap terbaca. |
| Pilihan tag dan “taruh sini” berdiri di tempat tag-nya nanti | Yang ditekan langsung menjadi kodenya. |
| Balasan punya balok sendiri yang menyala | Di layar lebar tidak ada yang bergeser waktu balasan muncul. |
| Instruksi punya kotak centang sejak awal | Tulisannya tidak bergeser waktu selesai. |
| Di HP papan memenuhi lebar layar | Sebelumnya kode di “Rebut halamannya” tertutup seluruhnya waktu dibuka. |
| Di HP judul, instruksi, balasan dan tombol diam. Halaman dan kode menggulir sendiri ke bagian yang dipilih | Menggeser layar memotong judul, dan dengan Huruf Besar menghilangkan instruksinya. Bryan memilih tetap memakainya pada 25 Desember 2026. Untuk kode yang panjang susunannya dinilai lagi. |

ENERGY 2, RHYTHM 2, MOTION 1. Cyan tetap untuk satu aksi dan pilihan sekarang. Tidak ada yang bergerak terus. Stempel dan sapuan balasan jalan sekali setelah pelajar menjawab. Kotak instruksi masih menyapu sekali waktu dibuka dan tiap ganti langkah, bawaan lama. Ketiganya berhenti dengan Gerak Mati atau reduced motion di perangkat.

## Untuk V07

1. Tambahkan id materi ke `ON_BOARD` di `src/lessons/Scene.tsx`. Kartu teori, “Kerjain bareng” dan “Ingat lagi” ikut pindah sendiri.
2. Bungkus bagian halaman dengan `Made`, atau `Parsed` untuk HTML yang dibaca browser sungguhan. Beri `hot` ke `Line` yang baru dipilih.
3. Gaya khusus satu materi pindah ke `<id>.module.css`. Hapus yang lama dari `style.css` dan turunkan `LEGACY_BASELINE`.
4. Papan ini baru diuji dengan `Page`, `Code`, kartu teori dan `Recall`. Yang belum: `files` (mengetik), `options`, `stack`, `desk`, `finder`, `stretch`, `shop` dan ujian.
5. Tambahkan jawabannya ke `ANSWERS` di `tests/lessons/papan.cjs`. Tesnya gagal kalau ada materi di papan tanpa isi di sana.
6. Beri `scrolls` ke `Page` yang tidak punya tombol atau isian, supaya bisa digulir dengan keyboard.
7. Hal yang belum punya tempat di papan ada di [V07](V07-lessons.md).

`ON_BOARD` hanya untuk masa peralihan. Setelah semua materi pindah, V08 menghapus daftar itu, prop `board`, `frame` dan `layout` di `Frame`, dan aturan lama kerangka latihan (`.scene`, `.bench`, `.dock`, `.instruction` dan `[data-layout]`) di `style.css` dan `skin.css`. Sekarang aturan itu masih dipakai enam materi, Bengkel dan ujian.

## Kriteria selesai

- [x] Tujuh bagian “Rebut halamannya” bisa diselesaikan, di HP dan laptop. Empat bagian “Siapa yang menjawab?” tidak diubah.
- [x] Kontrol tetap terjangkau dengan Huruf Besar.
- [x] Tidak ada animasi otomatis atau perubahan makna dan aturan belajar.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.
- [x] Bryan menyetujui tampilannya dari gambar, 25 Desember 2026. “Kerjain bareng” tidak ada di gambar yang ia lihat, tapi memakai papan yang sama.

## Bukti dan serah terima

- **Pemilik, branch dan SHA dasar** · Claude, `desain/V03`, dari `707eade`, ditambah D09 `55df85c`. Port 4794–4795.
- **Tidak diubah** · Kalimat soal, petunjuk, catatan jurnal dan urutannya. Jawaban benar juga tetap, kecuali satu yang diizinkan Bryan pada 25 Desember 2026: di “Rebut halamannya” spasi di awal dan akhir diabaikan. Sebelumnya “Raka” ditambah spasi sudah dianggap diganti.
- **Enam materi lain** · Dibandingkan dengan build `707eade` di 1395×700 dan 320×568 Huruf Besar, 42 keadaan tiap ukuran: letak instruksi, balasan dan tombol sama semua. Markup berbeda hanya di kartu teori, karena atribut `data-solved` yang baru.
- **Tes baru** · `tests/lessons/papan.cjs`, di sepuluh ukuran, waktu dibuka dan setelah tiap jawaban di `ANSWERS`: judul dan instruksi utuh, kontrol terjangkau dan minimal 44 px, label tidak menutupi tulisan, baris pilihan dan bagian halamannya kelihatan dari atas dan bawah, axe bersih, dan tidak ada yang bergerak saat perangkat meminta reduced motion.
- **Pengecualian** · Di layar setinggi kurang dari 480 px, dan di bawah 680 px dengan Huruf Besar, ruangnya tidak cukup untuk semuanya sekaligus. Di situ seluruh layar menggulir, dan tes tidak menuntut judul tetap kelihatan.
- **Tes yang disesuaikan** · `susunan.cjs` mengukur balasan di papan, yang tidak punya kotak `dock`, dan ikut memeriksa kartu teorinya. `keadaan.cjs` menilai centang dari isi, warna dan bentuknya, karena kotaknya sekarang ada sejak awal, dan memainkan “Numpuk semua” untuk menjaga kerangka lama. Galeri juga punya contoh kerangka lama.
- **Review** · Semua temuan reviewer dikerjakan: stempel yang tetap bergerak saat reduced motion, kerangka lama yang tidak lagi diuji sampai benar, bukti tes bisa gagal di papan, `role=status` yang hilang di HP, dan `max-width` yang tidak berpengaruh.
- **Ditemukan tes itu** · Kotak cerita setinggi 38 px, “Ingat lagi” yang melebar di 320 px dengan Huruf Besar, dan `scroll-margin` lama yang menggulir ke tempat salah waktu pindah fokus dengan keyboard.
- **Token baru** · `--reply-right`, `--reply-wrong`, `--code-number`, `--made`.
- **Temuan di luar batas** · Di 320 px dengan Huruf Besar, tautan “Teori” di bilah atas menumpuk dengan penanda kemajuan. Bilah itu milik `App.tsx`.
- **Judul yang terpotong di HP** · Nyata, bukan karena cara gambarnya diambil. Diukur dengan sentuhan di 360×740 pada `d6be3fe`: layar tergeser 6 sampai 10 px, dan sampai 229 px dengan Huruf Besar, sehingga judul dan instruksinya hilang. Sesudah perbaikan judul, instruksi, balasan dan tombol utuh setelah tiap jawaban di 360×740 dengan kedua ukuran huruf, dan di 320×568 dengan huruf biasa.
- **Mengetik di HP** · Pada `3dc8f0c` kursor hilang dari kotaknya waktu mengetik cerita 109 huruf, paling parah 42 huruf di 375×553, karena kotaknya selalu kembali ke awal bagian. Sekarang kotak tempat mengetik mengikuti kursornya: 0 dari 109 di empat ukuran. Diuji huruf demi huruf, karena `fill` tidak menangkapnya.
- **Keyboard di layar** · App memakai `interactive-widget=resizes-content`, jadi tinggi halaman mengecil. Di 412×800 menjadi 412×500 kotak halaman tinggal 53 px. Sekarang 113 px dan kode 98 px, karena daftar target disembunyikan selagi mengetik di layar rendah. Balasan benar atau salah tidak pernah disembunyikan, dan pembaca layar tetap mendengar daftar targetnya.
- **“Ingat lagi” yang selesai** · Daftarnya bisa di-scroll dengan keyboard. Untuk itu `Ingat.tsx` memberi `tabIndex` pada daftar yang selesai, di semua materi.
- **Hasil** · `papan.cjs` lolos di 200 tampilan dalam sepuluh ukuran. Selftest materi 21 dari 21, sembilan di antaranya untuk papan. `bun run cek --tanpa-performa` lolos 20 dari 20 di `5c416f5`.
- **Belum** · Performa, `cek --semua` di hasil gabungan, `looks.cjs`, alur akun dengan API, dan HP fisik. Bryan mencobanya di mode HP Chrome pada 25 Desember 2026 dan menyetujuinya, termasuk scroll per kotak. Mode itu tidak menampilkan keyboard HP, jadi HP asli tetap perlu dicoba sekali.
