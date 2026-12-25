# D01c — Stabilkan posisi peta dan lebar balasan saat font terlambat

Tindak lanjut D01b, independen dari D08 dan V01. Pada 320×568 Besar, posisi awal skill tree bisa bergeser 13px. Lebar balasan materi juga bergantung pada metrik font pengganti.

- Pertahankan titik tengah awal peta ketika tinggi panel berubah saat font siap, tanpa membatalkan geser atau zoom pengguna.
- Pertahankan ukuran relatif balasan ketika ukuran teks diubah.
- Buka langsung #/skill dari check.cjs. Uji dengan font cepat, lambat dan gagal, termasuk #/penjawab.
- Batas perubahan mencakup SkillTree.tsx, style.css, pemeriksaan browser di packages/design/tokens dan tiket ini.

## Hasil · DONE — digabung pada 5dd7a21

Codex di `desain/D01c`, dasar `d478adb`. ResizeObserver mempertahankan pusat dunia dan zoom saat ukuran viewport berubah. Saat panel berganti melalui pilihan pengguna, koordinat layar tetap dipegang oleh layout effect. Lebar maksimum .say memakai 39,6em (66 angka Plex × 0,6em), selisih pembulatan sekitar 0,53px saat Besar.

Build Learn, typecheck dan 15 tes lulus. Jalankan `node packages/design/tokens/check.cjs normal tree lesson` lalu `FONT_DELAY_MS=300 node packages/design/tokens/check.cjs slow tree lesson` dengan server statis D01b. Tanpa kunjungan pendahuluan ke menu. Dari 32 pasangan, seluruh JSON identik dan 31 PNG identik. Selisih gambar tree 1395 Penuh Besar terbatas pada satu kolom piksel paling kiri (y 322–343).

Probe tambahan 650ms dan font gagal di `~/.local/share/rpn/design/D01c/`. Pada 320 Besar, pusat peta mengikuti tinggi panel 319 → 345px, hasil akhir translasi Y 1158,5px untuk kedua waktu muat. Saat gagal, panel lebih pendek dan pusat tetap mengikuti panel. Di 1395 Besar, lebar balasan tetap 794,375px termasuk ketika font gagal. Tidak ada perubahan jurnal atau aturan belajar.
