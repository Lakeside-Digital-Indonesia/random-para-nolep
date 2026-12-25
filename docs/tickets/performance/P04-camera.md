# P04 — Ringankan input dan kamera skill tree

**Model yang disarankan** · Frontier

Matematika transformasi kamera dan urutan input rawan regresi.

**Gelombang 10** · Jalur utama

**Prasyarat** · [P03](../../tickets/performance/P03-glitch.md)

**Membuka** · [V02](../../tickets/visual/V02-tree.md)

## Masalah

Kamera menghitung ulang treeOf([]) dan membaca ukuran berulang selama pan dan zoom.

**Sengaja tidak dikerjakan** · Mengubah isi tree, syarat skill atau koordinat kurikulum.

## Sebelum mulai

Cek status, pemilik, aturan lingkungan dan matriks uji di [roadmap](../../roadmap-design.md). Baca [panduan desain](../../../DESIGN.md) dan [apps/learn/src/SkillTree.tsx](../../../apps/learn/src/SkillTree.tsx), [docs/skill-tree.md](../../../docs/skill-tree.md).

**Batas edit** · `apps/learn/src/SkillTree.tsx`, `apps/learn/src/lib/camera.ts`, tes kamera. Catat hasil di tiket ini. Koordinasikan perubahan di luar batas dengan integrator.

## Pekerjaan

1. Prioritas rendah untuk cache treeOf([]). Review laptop mencatat sekitar 12 µs per panggilan. Tunda perubahan ini kecuali trace browser menunjukkan biaya yang memengaruhi frame.
2. Baca ukuran sebelum menulis style.
3. Gabungkan gerakan pointer dan zoom per frame tanpa kehilangan posisi akhir.

## Kriteria selesai

- [ ] Uji pan, pinch, wheel, fokus node, resize dan buka panel.
- [ ] Titik zoom tetap di bawah pointer dan posisi akhir cocok dengan input.
- [ ] Ulangi dengan gerak mati.
- [ ] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Gabung mandiri

- [ ] Uji perubahan ini di atas prasyaratnya saja. Jalankan tiga pemeriksaan learn di roadmap dan uji rute terdampak serta satu layar lama. Pertahankan pemakai lama tanpa patch lanjutan. Catat hasil uji di bawah.

## Bukti dan serah terima

**Lampiran** · Trace input, hitungan layout dan tes koordinat.

- Pemilik, branch dan SHA dasar — belum diisi
- Commit hasil dan lokasi bukti — belum diisi
- Perintah, hasil dan pemeriksaan yang dilewati — belum diisi
- Keputusan, risiko dan tindak lanjut — belum diisi
