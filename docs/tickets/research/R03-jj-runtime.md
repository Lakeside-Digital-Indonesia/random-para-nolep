# R03 — Nilai kebutuhan reuse setelah komik dimainkan

**DITUTUP** · 25 Desember 2026, disetujui Bryan. Kasus keduanya sudah ada: materi `ramai` memakai ulang komponen komik dari `penjawab` tanpa sistem adegan umum. Studi pembanding dan engine tidak dikerjakan. Buka lagi kalau ada adegan yang tidak bisa dibuat dengan komponen itu.

**Model yang disarankan** · Frontier

Perlu menimbang biaya pemeliharaan terhadap kebutuhan yang terlihat dalam permainan.

**Gelombang 5** · Eksperimen opsional

**Prasyarat** · [R02](../../tickets/research/R02-motion-comic.md)

**Membuka** · Akhir jalur

## Masalah

Setelah satu adegan, belum tentu ada biaya nyata yang dapat diatasi oleh abstraksi bersama.

**Sengaja tidak dikerjakan** · Membangun engine, package, editor atau mem-port JJ sebelum ada kasus kedua.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [docs/canvas-2d.md](../../../docs/canvas-2d.md), [apps/learn/src/lib/glitch.ts](../../../apps/learn/src/lib/glitch.ts).

**Batas edit** · `apps/learn/src/dev/jj-study/`, `docs/design/jj-study.md`. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Tinjau hasil main R02 dan masukan Bryan. Identifikasi kasus kedua yang benar-benar memakai pola yang sama. Jika belum ada, catat keputusan menunda dan tutup studi dengan bukti dari R02.
2. Bila ada kasus kedua, bandingkan gambar langsung dan perhitungan posisi terpisah untuk lintasan paket yang sama.
3. Rujuk docs/renderer.md di video-factory bila tersedia.
4. Hindari dependensi lintas checkout.

## Kriteria selesai

- [ ] Jika ada pembanding, uji posisi pada 0, 300 dan 600 ms, seek dan replay.
- [ ] Jika ada pembanding, catat biaya alokasi, draw dan waktu frame di build uji terisolasi.
- [ ] Pilih pendekatan termudah yang memenuhi kebutuhan R02.
- [ ] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Gabungkan contoh dan akses dev sekaligus bila ada kode. Verifikasi build tanpa modul eksperimen dan buka kembali menu serta materi produksi. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Catatan sesi R02, hasil tes determinisme dan trace berpasangan bila studi dilanjutkan dan keputusan fitur JJ yang diambil atau ditunda.

- Pemilik, branch dan SHA dasar — belum diisi
- Commit hasil dan lokasi bukti — belum diisi
- Perintah, hasil dan pemeriksaan yang dilewati — belum diisi
- Keputusan, risiko dan tindak lanjut — belum diisi
