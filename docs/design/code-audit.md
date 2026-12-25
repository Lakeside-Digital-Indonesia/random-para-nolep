# F02 — Hasil review audit Learn

Audit kode memakai `ea8368f`. Angka browser di bawah berasal dari review Claude yang disampaikan Bryan. Tes CSS diulang di Chromium pada build produksi dengan HTML terisolasi.

| Temuan dan batas bukti | Tindak lanjut |
|---|---|
| Selector terpotong di baris 183, kini 189. Stiker Catatan, admin dan daftar hilang di Penuh dan Mati. Tinta materi masih muncul di Ringan. | **Selesai di 63f3711**. [Tes regresi](../../apps/learn/tests/texture-headings.cjs) gagal sebelum perbaikan dan lolos untuk tiga mode sesudahnya. |
| Gerak Mati masih memicu sekitar 60 callback per detik di aplikasi. | **1 · [P03](../tickets/performance/P03-glitch.md)** Hentikan jadwal mountGlitch saat tidak diperlukan. |
| Zoom pada emulasi HP lambat terlambat 31 dari 240 frame. Review browser mencatat 288 canvas dan sekitar 84 MB. Penyebab tersendat masih perlu diukur. | **2 · P03** Ukur cache sprite dan frame terlambat pada jalur zoom yang sama sebelum dan sesudah. |
| Hitung batas kamera sekitar 12 µs per panggilan di laptop. | **Rendah · [P04](../tickets/performance/P04-camera.md)** Tunda cache treeOf([]) sampai ada bukti dampak. |
| Menu menangkap panah saat pengaturan terbuka. Tombol pengaturan setinggi 40 px. | **[V01](../tickets/visual/V01-menu.md)** Jaga fokus dialog dan target sentuh minimal 44 px. |
| Petunjuk mungkin terbawa ke soal berikutnya. Baru terindikasi dari kode. | **[D07](../tickets/design/D07-learning-ui.md)** Reproduksi lalu uji reset saat soal berubah. |
| Delapan halaman yang diperiksa pada lebar 320 px dengan Huruf Besar tidak melebar. | **[Q01](../tickets/quality/Q01-responsive.md)** Lanjutkan cakupan penuh. |

Simulasi 1.557 canvas dan 465,86 MiB menghitung alokasi kumulatif. Rasio sekitar 490× hanya membandingkan dua kalkulasi sintetis. Keduanya tidak mengukur performa aplikasi di HP fisik.

Lampiran audit awal · [CSS](audit-css.md) · [Komponen](audit-components.md) · [Rendering](audit-rendering.md)
