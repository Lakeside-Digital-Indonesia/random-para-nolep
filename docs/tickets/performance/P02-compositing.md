# P02 — Kurangi layout dan paint saat bergerak

**Model yang disarankan** · Frontier

Perubahan compositing memerlukan penilaian lintas GPU, layout dan visual.

**Gelombang 11** · Jalur utama

**Prasyarat** · [D07](../../tickets/design/D07-learning-ui.md)

**Membuka** · [V02](../../tickets/visual/V02-tree.md), [V03](../../tickets/visual/V03-lesson-pilot.md)

## Masalah

Animasi padding, margin, top dan left berpotensi memicu layout pada setiap frame.

**Sengaja tidak dikerjakan** · Menghapus efek khas hanya demi angka FPS.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan apps/learn/src/skin.css, apps/learn/src/style.css.

**Batas edit** · `apps/learn/src/ui/art/`, `apps/learn/src/styles/motion.css`, aturan animasi lama terkait. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

Periksa ulang menu V01 terhadap gambar yang dinilai Bryan setelah perubahan.

## Pekerjaan

1. Profil pita, roda gigi, guide-cat, cap dan transisi kartu.
2. Bandingkan transform dengan top, left, padding dan margin.
3. Pertahankan will-change hanya bila terbukti membantu.

## Kriteria selesai

- [ ] Tidak ada layout berulang dari dekorasi idle.
- [ ] Pita dan roda gigi tetap memakai transform.
- [ ] Uji Gerak Mati dan reduced motion saat efek berlangsung.
- [ ] Ukur jumlah layer dan bandingkan visual.
- [ ] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Trace per efek, ukuran layer, alasan mempertahankan atau membuang tiap optimasi.

- Pemilik, branch dan SHA dasar — belum diisi
- Commit hasil dan lokasi bukti — belum diisi
- Perintah, hasil dan pemeriksaan yang dilewati — belum diisi
- Keputusan, risiko dan tindak lanjut — belum diisi
