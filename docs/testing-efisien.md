# Tes yang cepat dan punya tujuan

Cerita tes di RPN, dari yang makan waktu belasan menit sampai yang selesai dalam hitungan detik, dan aturan yang bisa dibawa ke proyek lain. Cara menjalankan alatnya ada di [tests/README.md](../apps/learn/tests/README.md).

Satu kalimatnya: **tes sebanyak akibatnya kalau rusak, dan jangan membuktikan hal yang sama dua kali.**

## Dulu: semua dites, terus-menerus

Niatnya benar. Waktu tampilan dirombak, tiap perubahan dites di banyak ukuran layar, tekstur, dan ukuran huruf. Lama-lama yang terjadi begini:

- Cek lengkap makan 564 detik. Kalau ikut antre, pernah 1.050 detik.
- Beberapa sesi menjalankan tes yang sama untuk kode yang sama persis.
- Tes browser jalan bersamaan sampai memori habis, dan semua sesi mati tiga kali dalam satu malam.
- Kode tesnya jadi 14.600 baris, padahal app-nya 8.600.

Yang paling penting: **banyak bukan berarti menangkap.** Perbandingan ribuan tampilan pernah melewatkan empat perubahan, karena ukuran layar yang bermasalah memang tidak pernah dibuka. Ada juga tes lebar halaman di HP yang tidak pernah bisa gagal, jadi selama itu ia tidak menjaga apa-apa.

## Yang mengubahnya

| Masalah | Yang dilakukan | Hasil |
|---|---|---|
| Tes yang sama diulang | Hasil lolos disimpan selama kode, tes, dan browsernya sama persis | Tanpa perubahan: 1 sampai 2 detik |
| Perubahan kecil memicu semuanya | Tes dipilih dari berkas yang berubah | Satu materi: sekitar 90 jadi 35 detik |
| Yang gagal baru ketahuan di akhir | Yang terakhir gagal dijalankan dulu, lalu berhenti di kegagalan pertama | Percobaannya berhenti dalam 1 detik |
| Tes menunggu waktu tetap | Menunggu keadaannya: tombolnya aktif, datanya datang | Lebih cepat, dan tidak gagal sendiri waktu laptop sibuk |
| Kasus yang tidak mengubah apa-apa ikut dimainkan | Dihitung dulu mana yang berisiko, lalu itu saja yang dicoba | Tes akun: 145 jadi 41 detik di cek lengkap |
| Memori habis | Jumlah yang jalan bersamaan mengikuti memori yang kosong | Puncak 4,6 GB |

Cek lengkap dari nol turun dari 564 jadi **267 detik**, diukur 25 Desember 2026. Setelah itu tesnya justru menangkap lebih banyak: halaman selebar 683 px di layar HP 360 px ketahuan begitu tes yang buta tadi dibetulkan.

## Sekarang: seketat akibatnya

Tanya dulu: **kalau ini rusak, siapa yang rugi, dan bisa dibalikkan?**

| Yang diubah | Cukup dengan |
|---|---|
| Tulisan, dokumen | Tes tanpa browser |
| Tampilan satu layar | Tes layar itu, lalu lihat sendiri sekali di HP dan laptop |
| Satu materi | Mainkan materi itu sampai tamat |
| Gaya yang dipakai banyak layar | Bandingkan aturan gayanya dengan versi lama, lalu lihat layar yang berbeda |
| Data orang, akun, uang, keputusan yang tidak bisa dibatalkan | Ketat: kasus gagal, dua tab, pencetan ganda, server mati, dan dibaca orang lain |
| Mau rilis | Cek lengkap, sekali |

Di RPN, `bun run cek` sudah memilih baris yang tepat untuk sebagian besar kasus. Yang tidak bisa ia gantikan cuma dua: melihat layarnya, dan review untuk hal yang akibatnya besar.

**Kapan perlu browser sungguhan?** Kalau yang ditanyakan soal letak, ukuran, sentuhan, fokus, atau dua tab. Rumus, aturan, dan bentuk data cukup tanpa browser.

## Kapan cukup

- Pertanyaan yang tadi ditulis sudah terjawab. Jangan menambah kombinasi "sekalian".
- Tes baru dibuat karena ada **bug nyata yang lolos**, atau karena akibatnya besar. Bukan karena bisa.
- Sebelum menambah tes, lihat dulu apa yang sudah menjaganya.
- Review berhenti waktu temuannya tidak lagi mengubah apa yang dialami orang. Untuk data orang, teruskan sampai tidak ada lagi yang bocor atau hilang.
- Sebelum mempercepat lagi, ukur keadaan **sekarang**. Antrean tes yang lebih canggih pernah dibuat lalu dibuang, karena angkanya diambil sebelum tesnya cepat.

## Yang dibawa ke proyek lain

1. Tulis tujuannya dulu: kerusakan apa yang mau ditangkap tes ini?
2. Buktikan sekali bahwa tesnya bisa gagal. Rusak kodenya dengan sengaja, lalu lihat.
3. Jangan ulang yang sudah lolos untuk kode yang sama. Versi lama cukup dari catatannya.
4. Jalankan yang tersentuh saja. Yang lengkap cukup sekali sebelum rilis.
5. Berhenti di kegagalan pertama.
6. Tunggu keadaan, bukan waktu.
7. Tes yang kadang gagal harus dicari sebabnya, bukan diulang sampai hijau.
8. Tulis apa yang belum dites. Itu lebih berguna daripada kesan bahwa semuanya aman.
9. Ukur sebelum mempercepat, dan mulai dari yang paling lama.
10. Untuk yang akibatnya besar, minta orang lain mencari cara merusaknya. Di RPN, membaca kode menemukan celah yang dilewatkan ribuan tampilan.

Mulainya tidak perlu alat canggih. Nomor 1, 2, 4, dan 5 bisa dipakai hari ini juga di proyek mana pun.
