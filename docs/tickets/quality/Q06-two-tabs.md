# Q06 — Progres nggak tertukar di dua tab

Ditemukan waktu mengerjakan V06b, dan ada juga di versi yang tayang (`feedcb2`).

**Izin Bryan** · 25 Desember 2026, dijawab langsung: "boleh, perbaiki bug progresnya dulu". Cakupannya `sync.ts`, `journal.ts` dan `place.ts`, di sisi browser. API nggak berubah.

## Masalah

Tiap tab menyimpan salinan progresnya sendiri di memori dan menulis ulang semuanya ke `localStorage`. Tab lama juga nggak tahu kalau akunnya sudah berganti di tab lain, padahal cookie-nya dipakai bersama.

- A keluar dan B masuk di tab kedua. Tab lama lalu mengirim progres A ke akun B.
- Tamu main di dua tab. Tab yang menulis terakhir menghapus progres tab satunya.
- Sesi A habis waktu masih ada progres yang belum terkirim. B masuk, dan sisa itu dianggap punya tamu lalu ikut masuk ke akun B. Ini terjadi juga dengan satu tab.

## Cara kerjanya sekarang

1. `localStorage` jadi satu-satunya sumber. Tiap tab membacanya lagi sebelum menulis, dan mendengarkan perubahan dari tab lain.
2. Sebelum mengirim, tab bertanya ke server siapa yang sedang masuk. Itu dilakukan setiap kali kembali ke tab, dan setiap kali pemilik progres di browser berubah. Kalau orangnya beda, nggak ada yang dikirim, dan tab itu pindah ke akun yang benar.
3. Mengirim dan keluar bergiliran antar tab lewat `navigator.locks`. Kalau gilirannya nggak datang dalam 20 detik, tab bertanya lagi ke server lalu jalan terus.
4. Waktu sesi A ketahuan habis, progres A yang belum terkirim dicatat sebagai milik A. Yang dimainkan sesudahnya tetap milik tamu. Kalau B masuk, sisa milik A disimpan di browser itu dan digabung lagi waktu A masuk.

Bentuk ketiga kunci lama tetap sama. Ada satu **kunci baru**, `rpn.learn.left.v1`, berisi sisa progres per id akun. Kunci itu cuma terisi kalau memang ada yang belum terkirim. Di komputer yang dipakai bergantian, isinya bisa dibaca lewat DevTools sampai pemiliknya masuk lagi.

## Celah yang tersisa

- Tab yang masih membuka versi lama tetap punya bug ini sampai dimuat ulang.
- Progres yang telanjur masuk ke akun lain nggak ikut dibetulkan.
- Sesi A habis, lalu B masuk di jendela kedua. Kalau jendela A mengirim persis di antara cookie B terpasang dan tab B selesai memuat, isinya masuk ke B, dan karena ditandai sudah terkirim, A kehilangan catatan itu. Ini cuma bisa ditutup server: `Push` membawa id akun yang diharapkan, dan server menolak kalau beda. Dikerjakan di [Q08](Q08-right-account.md).
- Tab yang sudah pindah ke akun B mencatat apa pun yang dimainkan di situ sebagai milik B, siapa pun yang duduk di depannya.
- Yang disimpan untuk A cuma catatan jurnal. Penanda belajar A yang belum terkirim hilang kalau B masuk, sama seperti sebelumnya.
- Sesi A sudah habis lalu A menekan Keluar: orangnya mendarat di halaman Masuk, tapi progresnya masih kelihatan di browser itu. Sama seperti sebelumnya. Usul: sisihkan yang belum terkirim, lalu kosongkan.
- Kalau penyimpanan browser penuh, progres yang gagal disimpan hilang waktu akunnya berganti. Pelajar sudah diberi tahu lewat peringatan di panel.
- Sesi A habis dan satu tab sudah tahu, sedangkan A masih main di tab lain. Tab itu baru tahu setelah satu jawaban dari server, biasanya puluhan sampai ratusan milidetik, paling lama 15 detik. Yang dimainkan di jeda itu dianggap milik tamu, jadi ikut ke B kalau B yang masuk berikutnya.
- Sesi A habis, lalu orangnya kembali ke halaman Masuk dan login sebelum pertanyaan yang lama terjawab. Layarnya bisa tampak belum masuk sampai tab itu dibuka lagi. Progres aman. Dibetulkan di [Q08](Q08-right-account.md).
- Waktu sesi A habis, tab A yang lain ikut jadi tamu tanpa memberi tahu. Yang dimainkan sesudahnya milik tamu, dan A bisa nggak sadar. Usul: beri tahu di layar.
- Dua tab yang menulis dalam hitungan milidetik yang sama masih bisa saling menimpa, karena `localStorage` nggak punya kunci.
- Kalau tab lama sama sekali nggak bisa menghubungi server waktu akunnya berganti, layarnya masih menampilkan A, dan yang dimainkan di situ tercatat di browser sebagai milik B.

## Bukti

- `src/lib/tabs.test.ts`: aturan jurnal dan penanda di dua tab.
- `tests/dua-tab.cjs`: dua tab sungguhan di satu browser, dengan server tiruan. Ikut `bun run cek`.

## Review

Review pertama (`e265e3c`) menemukan dua hal yang menahan, dan keduanya sudah dibetulkan serta punya tes yang gagal di versi itu:

1. Catatan milik A dilepas sebelum server memastikan sesinya masih ada, jadi yang dimainkan tamu sesudahnya bisa dianggap milik A.
2. Tab yang tertidur persis sesudah bertanya ke server bisa bangun waktu akunnya sudah berganti, lalu mengirim ke akun yang salah.

Review kedua (`9e56959`) menyetujui, dengan dua perbaikan yang diambil: sisa milik A dilepas segera sesudah server memastikan sesinya, dan tab yang gagal menyimpan nggak menimpa progres orang berikutnya.

Percobaan membobol di browser (`9e56959`) menemukan satu celah lagi: kalau B masuk lewat muat halaman penuh, browser baru dicatat milik B sesudah gilirannya datang. Yang dimainkan B di jeda itu dianggap milik A. Sekarang batasnya dicatat begitu server bilang orangnya B, dan pemiliknya diganti sesudah server ditanya sekali lagi, karena jawaban pertama bisa sudah basi kalau tabnya sempat tertidur.

Review ketiga juga menemukan bahwa Keluar bisa membuang yang dimainkan tamu di tab lain selama jawaban servernya terlambat. Sekarang Keluar cuma membuang yang sudah terkirim dan yang disisihkan untuk A.
