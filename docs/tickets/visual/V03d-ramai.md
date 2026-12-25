# V03d — Materi “Seribu orang bareng”

**DONE · Claude · desain/ramai** · digabung atas izin Bryan, 24 Desember 2026

**Prasyarat** · [V03c](V03c-manga-lesson.md)

Materi kedua di “Yang menjawab”. Menjawab pertanyaan yang ditinggalkan materi pertama: kalau seribu orang bertanya bareng, servernya kuat nggak?

## Izin Bryan · 24 Desember 2026

Bryan mengizinkan materi baru ini beserta pencatatan tebakan dan progresnya, dengan data tes terpisah. Aturan belajar, bentuk simpanan dan `apps/api` tetap.

## Isi

1. **Kejadian** · Halaman Raka cepat, lalu viral, lalu lama. Kenapa?
2. **Coba sendiri** · Jumlah orang dan penjaga bebas diubah. Tujuannya Dini menunggu paling lama 10 detik walau seribu orang datang. Di permainan ini satu penjaga menjawab 10 orang per detik, dan angka itu tertulis di layar.
3. **Namanya** · Antre, beban, kasir swalayan beserta batas perumpamaannya, dan kenapa server tidak selalu sepuluh.
4. **Kejadian lain** · Tiket konser, muat ulang terus-terusan, game baru rilis.

5. **Kesimpulan** · Empat panel yang dibuka satu per satu, lalu satu kalimat. Tidak dinilai. Diminta Bryan, dan dipasang juga di materi pertama.

## Istilah

Diputuskan Bryan: pakai istilah teknis dengan format **istilah/bahasa Indonesia**, dan "penjaga" diganti "server". Aturannya di [AGENTS.md](../../../AGENTS.md), kamusnya di `apps/learn/src/lib/istilah.ts`.

- `src/istilah.test.ts` menolak kata lama sesudah istilahnya diperkenalkan, istilah sebelum diperkenalkan, padanan yang hilang, istilah di luar kamus dan komik yang tidak terdaftar. Terbukti gagal pada tujuh kerusakan sengaja.
- `tests/istilah.cjs` ikut di `penjawab.cjs` dan `ramai.cjs`, dan memeriksa layar yang benar-benar tampil. Dia menemukan "response" yang muncul tanpa padanan saat Gerak Mati.
- Batasnya: hanya kata di kamus yang dikenali. Enak atau tidaknya penjelasan tetap perlu dinilai orang.
- Materi web masih menyisakan 10 kata lama di empat berkas. Jumlahnya dicatat di tes dan hanya boleh turun. Urutan pengerjaannya mengikuti `docs/audit-istilah.md` di branch `desain/audit-istilah`.

## Untuk materi manga berikutnya

`Cards`, `Cases` dan `Recap` di `src/comic/` menerima naskah dan gambar, jadi bagian ketiga sampai kelima cukup diisi. Kerumunan digambar di satu kanvas (`ramai/Crowd.tsx`). [R03](../research/R03-jj-runtime.md) sekarang punya kasus kedua untuk dinilai.

## Hasil

- `tests/ramai.cjs` memainkan kelima bagian di 20 kombinasi ukuran, huruf dan tekstur, dengan jawaban salah dan benar. Tombol terjangkau, tidak ada teks terpotong, axe bersih, catatan sesuai, materi terkunci sebelum prasyaratnya lulus.
- Seribu amplop pada 360×740 DPR 2: p95 17 ms, dan 18 ms dengan CPU 6x. Simulasi di laptop, bukan HP asli. Tidak ada frame saat menunggu pemain.
- `penjawab.cjs`, 555 tata letak, aksesibilitas dan 25 tes unit lolos.
- Ujian “Yang menjawab” belum ada, jadi panelnya mengatakan ujiannya lagi disiapkan.
- Akun contoh `contoh_lulus`, `contoh_siap_proyek` dan `contoh_nempel` belum memuat materi ini, karena daftarnya ada di `apps/api/src/samples.rs`. Mengubahnya perlu izin Bryan.
- Belum dicoba di HP asli atau oleh orang awam.
