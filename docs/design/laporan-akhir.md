# Laporan akhir perombakan desain

24 sampai 26 Desember 2026, dari `9948394` sampai yang tayang sekarang: halaman `b524f86`, API `3d9944b`. Status tiap tiket ada di [roadmap](../roadmap-design.md).

## Yang berubah untuk pelajar

| Bagian | Sekarang | Bukti |
|---|---|---|
| Materi web dan ujian | Satu papan yang sama: tugas, halaman, kode, dan jawabannya selalu di tempat yang sama | [V07](../tickets/visual/V07-lessons.md), [V05](../tickets/visual/V05-exam-project.md) |
| Akun, proyek, admin, catatan | Papan yang sama dengan satu aksi utama. Menerima proyek bertanya dulu | [V06](../tickets/visual/V06-account-admin.md) |
| Progres | Tidak lagi masuk ke akun orang lain atau hilang waktu dua tab dibuka | [Q06](../tickets/quality/Q06-two-tabs.md), [Q08](../tickets/quality/Q08-right-account.md) |
| Sesi habis | Diberi tahu di layar, dan catatan admin tidak hilang | [Q07](../tickets/quality/Q07-session-ended.md) |
| HP sempit, huruf besar, warna paksa, pembaca layar | Bisa dipakai mulai 280 px | [responsive](responsive.md), [accessibility](accessibility.md) |

Yang dihapus: dua berkas gaya lama yang saling menimpa, `style.css` dan `skin.css` ([V08](../tickets/visual/V08-cleanup.md)). Isi skill tree dan bentuk progres yang lama tidak berubah. Satu aturan belajar berubah atas izin Bryan: di “Jempol kucing”, hitungan beruntun baru mulai sesudah angkanya diubah.

## Performa, awal dan sekarang

| Yang diukur | Awal | Sesudah | Sumber |
|---|---:|---:|---|
| Cubit di skill tree, CPU 6×, p95 | 133 ms | 33 ms | [P03](../tickets/performance/P03-glitch.md) |
| Sama, frame telat | 131 | 56 | P03 |
| Sama, memori yang dialokasikan | 165 MiB | 15 MiB | P03 |
| Diam dengan Gerak Mati, callback per 4 detik | 240 | 0 | P03 |

Awalnya di [baseline](../../apps/learn/tests/performance/baseline.md), 24 Desember. Sesudahnya diukur di P03, bukan di rilis terakhir. Rilis terakhir cuma diperiksa dua skenario dengan batas lolos, dan keduanya lolos di `cek --semua`.

Patokan 60 fps di CPU 6× **belum tercapai untuk cubit**. Geser dan diam tercapai. Pengukuran untuk HP murah, dan perbaikan cubitnya, dilanjutkan di P06 (`desain/P06`), belum digabung waktu laporan ini ditulis.

## Yang belum terbukti

- **HP asli.** Dicoba Bryan dan aman, tanpa catatan model, panas, atau angka.
- **Safari, Firefox, Windows asli, dan pembaca layar sungguhan.** Semua tes memakai Chromium.
- **Login Google.** Belum aktif di server.
- **Satu akun dari tamu sampai proyek diterima.** Tesnya memakai dua akun ([alur akun](account-flow.md)).
- **Cadangan database** masih di VPS yang sama.

## Yang diputuskan Bryan

- Berhenti: tema terang dan mode baca ([R01](reader-experiment.md)), dan antrean tes per pemeriksaan.
- Ditunda: materi baru. Tiket performa P02, P04, dan P05 dikerjakan sesudah yang lain selesai.

## Pelajarannya

Tes sebanyak akibatnya kalau rusak: [tes yang cepat dan punya tujuan](../testing-efisien.md). Menyusun layar baru: [DESIGN.md](../../DESIGN.md). Peta kodenya: [arsitektur frontend](../frontend-architecture.md).
