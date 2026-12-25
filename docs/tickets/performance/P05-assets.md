# P05 — Batasi unduhan dan memori aset

**Model yang disarankan** · Flash

Audit aset dan optimasi pemuatan dibatasi hasil ukur serta kontrak cache P03.

**Gelombang 10** · Jalur utama

**Prasyarat** · [D06](../../tickets/design/D06-ornaments.md), [P03](../../tickets/performance/P03-glitch.md)

**Membuka** · [P06](../../tickets/performance/P06-mobile.md)

## Masalah

Aset hasil decode dan sprite berbagai ukuran bersaing memakai memori HP saat navigasi berulang.

**Sengaja tidak dikerjakan** · Object storage, CDN, upload aset atau pipeline produksi gambar.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/Side.tsx](../../../apps/learn/src/Side.tsx), [docs/canvas-2d.md](../../../docs/canvas-2d.md).

**Batas edit** · `apps/learn/src/assets/`, `apps/learn/src/lib/assets.ts`, pemuat aset terkait. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Sertakan contoh galeri lokal untuk setiap komponen bersama yang ditambah atau berubah.

## Pekerjaan

1. Catat byte transfer dan ukuran hasil decode.
2. Muat ilustrasi sesuai kebutuhan dan batasi cache dengan anggaran byte dari pengukuran.
3. Uji aset hilang dan data saver.

## Kriteria selesai

- [ ] Tekstur Mati tidak mengunduh tekstur opsional pada kunjungan baru.
- [ ] Gambar terlambat tidak menggeser tombol.
- [ ] Setelah 20 siklus navigasi cache tetap dalam batas yang dicatat.
- [ ] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Waterfall jaringan, tabel byte cache, screenshot fallback.

- Pemilik, branch dan SHA dasar — belum diisi
- Commit hasil dan lokasi bukti — belum diisi
- Perintah, hasil dan pemeriksaan yang dilewati — belum diisi
- Keputusan, risiko dan tindak lanjut — belum diisi
