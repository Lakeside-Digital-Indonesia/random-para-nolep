# Q07 — Kasih tahu kalau sesinya habis

**Prasyarat** · [Q06](Q06-two-tabs.md)

## Masalah

Sesi A bisa habis tanpa ia menekan Keluar. Sesudah itu app menganggapnya tamu, dan yang ia mainkan ikut ke siapa pun yang masuk berikutnya di browser itu. Di layar tidak ada yang bilang begitu.

**Izin** · Bryan, 25 Desember 2026: "boleh deh sesuai saranmu", untuk saran memberi tahu di layar sebagai tiket kecil.

**Sengaja tidak dikerjakan** · Aturan progres, `account.load()`, id akun di `Push`, dan API. Hook di `sync.ts` cuma membaca.

## Keputusan

- Panel kecil di bawah palang atas, di semua layar kecuali layar akun. Isinya: "Kamu sudah keluar dari akun. Yang kamu mainkan sekarang tersimpan di browser ini, dan ikut ke akun yang masuk berikutnya."
- Kalimatnya tidak menjanjikan progresnya aman untuk orang itu, karena itu baru benar kalau ia sendiri yang masuk berikutnya.
- Panelnya menumpang di atas halaman. Kalau halamannya didorong turun, jawaban di layar pendek keluar dari layar.
- Orangnya tidak dipindahkan dan fokusnya tidak direbut. Pembaca layar membacakannya lewat `role="status"`.
- Di materi dan ujian, "Masuk di tab baru" membuka tab lain, jadi jawaban yang sedang dikerjakan tidak hilang. Sesudah masuk di sana, panelnya hilang sendiri. Di layar lain "Masuk lagi" pindah biasa.
- "Nanti saja" menutupnya di tab itu. Panelnya muncul lagi kalau halamannya dimuat ulang, orangnya mampir ke halaman Masuk, servernya sempat tidak menjawab, atau sesinya habis lagi. Fokus pindah ke tombol pengaturan.
- Tandanya: pemilik progres di browser masih tercatat, dan sisa miliknya sudah disisihkan (lihat Q06). Itu cuma terjadi waktu server bilang sesinya tidak ada. Jadi panelnya diam kalau akun itu belum pernah berhasil menyimpan di browser ini.

## Kriteria selesai

- [x] Muncul waktu sesinya habis, di menu, peta, Catatan, materi, komik dan ujian.
- [x] Diam waktu server mati, orangnya menekan Keluar, tamu, sedang memuat, dan akunnya berganti.
- [x] Jawaban dan tempat di materi tetap, juga sesudah masuk lagi.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Bukti dan serah terima

- Pemilik: sesi "Audit visual F01". Branch `desain/sesi-habis`, dari `e70909d`.
- `tests/akun.cjs`: delapan tes "sesi habis". Enam layar di 320×568, 360×740, 640×320 dan 1395×700, huruf Biasa dan Besar, dengan axe. Tes "silent" gagal kalau syarat sisa miliknya atau syarat menunggu jawaban server dicabut.
- Gambar, kiri sebelum dan kanan sesudah: `/home/harkon666/.gemini/antigravity/brain/4ca303d2-f18c-4ce7-99f6-d76cc78c670c/scratch/sesi-habis/`.
- **Tampilannya disetujui Bryan**, 25 Desember 2026: "tampilannya sudah ok". `cek --tanpa-performa` lolos 20 dari 20 di `90906d5`.

### Susulan

Dari review, di `desain/susulan-q07`. Tiap hal punya tes yang gagal di `1344191`.

- Panelnya bisa muncul untuk orang yang sengaja keluar, kalau tab lain bertanya ke server selama logout belum dijawab. Sekarang ikut mendengar status sync, jadi hilang begitu keluarnya selesai.
- Di browser yang menolak menyimpan, panelnya tidak lagi bilang "tersimpan di browser ini".
- Admin: keputusan di kiriman lain menutup pertanyaan "Terima" tanpa memindahkan fokus. Di Safari, tombol yang diklik tidak mendapat fokus, jadi halamannya dulu melompat.
- Di palang materi, garis bagian menimpa tulisan "Teori": di 320 px dengan huruf Biasa, dan sampai 344 px dengan huruf Besar. Terlihat waktu mengambil gambar Q07. `lessons/susunan.cjs` sekarang memeriksanya di semua materi.

### Batas

- Orang lain yang membuka browser itu sebagai tamu juga melihat panelnya sampai ada yang masuk.
- Belum dicoba dengan API asli, HP fisik dan pembaca layar.
