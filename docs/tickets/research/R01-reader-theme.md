# R01 — Coba tema alternatif dan mode baca

**Model yang disarankan** · Flash

Prototype dibatasi satu kartu teori dan empat kombinasi tampilan.

**Gelombang 7** · Eksperimen opsional

**Prasyarat** · [D03](../../tickets/design/D03-theme-contract.md), [D04](../../tickets/design/D04-type-layout.md)

**Membuka** · Akhir jalur

## Masalah

Belum jelas apakah kartu teori tetap nyaman dibaca tanpa kehilangan demo saat tema berubah.

**Sengaja tidak dikerjakan** · Mode baca publik, sinkronisasi preferensi dan tema permanen.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/lessons/Teori.tsx](../../../apps/learn/src/lessons/Teori.tsx), [apps/learn/src/lib/settings.ts](../../../apps/learn/src/lib/settings.ts).

**Batas edit** · `apps/learn/src/dev/reader/`, contoh lokal galeri D08, `docs/design/reader-experiment.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Tampilkan satu kartu teori dengan palet percobaan dan tampilan baca di galeri.
2. Gunakan sumber konten sama dan jaga demo tetap bisa dicoba.
3. Pisahkan pilihan mode dari tema.

## Kriteria selesai

- [x] Uji empat kombinasi tema dan mode, Huruf Besar dan layar sempit.
- [x] Tidak ada reset posisi, penyimpanan baru atau perubahan bundle produksi.
- [x] Catat kenyamanan sebagai hipotesis sampai diuji pengguna.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [x] Gabungkan contoh dan akses dev sekaligus bila ada kode. Verifikasi build tanpa modul eksperimen dan buka kembali menu serta materi produksi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Gambar per kombinasi, ukuran bundle dan rekomendasi lanjut atau hentikan.

- **Pemilik** · Claude, sesi "Sisa tiket", branch `desain/R01` dari `9489636`, port 4780. Hasilnya commit di branch ini yang memuat bagian ini.
- **Laporan** · [Tema Siang dan mode Baca](../../design/reader-experiment.md). 32 gambar, satu per keadaan, di `~/.local/share/rpn-bukti/R01/gambar`.
- **Keputusan** · Berhenti, disetujui Bryan 26 Desember 2026. Laporannya digabung, kodenya tetap di `desain/R01`. Alasannya: di mode Baca contohnya terdorong ke luar layar, dan tema Siang butuh warna aksi baru serta 66 token lagi.

| Yang diperiksa | Hasil |
|---|---|
| `src/dev/reader/check.cjs`: empat kombinasi, empat ukuran layar, dua ukuran huruf | Lolos. Lebar, tombol, kontras, pilihan contoh, posisi baca dengan Gerak Nyala dan Mati, dan tidak ada yang disimpan. |
| `bun run cek --tanpa-performa` | Semua lolos, 4 pemeriksaan: tsc, `bun test`, tata letak galeri, aksesibilitas galeri. |
| Build produksi dengan dan tanpa percobaan | Sama persis, 1.295.681 byte. Karena itu menu dan materi produksi tidak dibuka ulang. |

**Yang tertangkap dan sudah dibetulkan** · Posisi baca meloncat saat ganti tampilan. Tombol contoh terpotong di tengah kata pada 320 px dengan huruf besar. Tombol baru di galeri menambah satu baris di HP dan mendorong contoh lain ke bawah tombolnya.

**Belum dijalankan** · `cek --semua`, bagian koordinator. HP asli, Safari, Firefox, dan pelajar sungguhan.
