# Jalur Web, proyek 1: halaman sendiri, online

Status: **delapan langkahnya sudah dibangun** di `apps/learn`, belum dicoba ke orang yang nol total. Menaruh halaman di hosting sungguhan belum ada. Bagian dari [`learn-plan.md`](learn-plan.md), tahap 2 (Dibimbing).

Peserta yang dibayangkan: nol total, datang dari HP. Ini masih keputusan terbuka.

## Hasil akhirnya

Satu halaman tentang **satu hal yang kamu suka** (game, kucing, warung ibumu), punya alamat sendiri, dan enak dibuka di HP temanmu.

## Bukti lulus

Tanpa petunjuk dan tanpa AI:

1. Halamannya online dan dibuka orang lain.
2. Bisa menjelaskan fungsi tiap bagian kodenya sendiri.
3. Halamannya dirusak di **tiga tempat acak**, lalu dia menemukan dan memperbaikinya.
4. Seminggu kemudian, memperbaiki halaman lain yang belum pernah dilihat.

## Delapan langkah

Sepuluh menit pertama sudah menghasilkan halaman milik sendiri. Penjelasannya menyusul.

| # | Situasi yang rusak | Yang dilakukan | Nama yang ketemu | Mainan |
|---|---|---|---|---|
| 1 | Halaman orang lain memakai namamu | Ganti teks dan fotonya, langsung berubah | HTML itu isi | Kotak |
| 2 | Isinya numpuk jadi satu paragraf | Seret jadi judul, daftar, dan bagian | Elemen, heading, struktur | Kotak |
| 3 | Fotonya nggak muncul | Telusuri alamat filenya | `src`, `href`, path, `alt` | Kotak |
| 4 | Semuanya nempel dan jelek | Tarik jarak dan warnanya, kodenya ikut berubah | CSS, padding, margin, gap | Kotak |
| 5 | Di HP teman, halamannya melebar ke samping | Kecilkan layar sampai ketemu yang meluber | Flexbox, lebar relatif | Kotak |
| 6 | AI membuatkan versi "lebih keren", tapi ada yang salah | Terima atau tolak tiap perubahannya | Menilai hasil AI | Bengkel |
| 7 | Temanmu membuka link-nya, kosong | Ikuti perjalanan permintaannya | Server, hosting, domain, 404 | Aliran |
| 8 | Hari ujian: halamannya rusak di tiga tempat | Temukan dan perbaiki sendiri | Cara mencari masalah | Bengkel |

Contoh kesalahan AI di langkah 6: teks abu-abu yang susah dibaca, lebar tetap yang rusak di HP, foto tanpa `alt`, dan tombol yang nggak ke mana-mana.

## Mainan yang dibutuhkan

Cuma **tiga**, dan semuanya kepakai lagi:

1. **Kotak:** halaman dan kodenya berdampingan, ubah salah satu, yang lain ikut. Dipakai langkah 1–5 dan proyek 2.
2. **Aliran:** titik, jalur, dan benda yang mengalir. Mesin yang sama dengan pola leher botol.
3. **Bengkel:** halaman yang dirusak dengan sengaja, dengan daftar kerusakan yang bisa ditambah. Ini awal dari bank kasus.

## Jembatan

Pola **tukar-tambah**: foto besar kelihatan tajam, tapi lama terbuka di kuota tipis. Dijajarkan dengan build hero: damage atau tebal.

## Titik rawan

1. **Menaruh halaman online.** Kalau kita yang menampung halaman orang, kita ikut menanggung isi berbahaya dan penyalahgunaan. Kalau orangnya mendaftar ke layanan lain, pemula bisa menyerah di situ. Usulan: `learn.` hanya menampilkan pratinjau, lalu membimbing mereka menaruhnya di layanan hosting gratis dengan akun sendiri.
2. **Mengetik kode di HP itu menyiksa.** Langkah 1–6 harus bisa diselesaikan dengan menyeret dan memilih. Mengetik cukup beberapa kata.
3. **Pindah dari HP ke laptop tanpa login.** Pekerjaannya perlu bisa dibawa, misalnya lewat file atau tautan.
4. **Yang nggak punya laptop.** Langkah 7 harus tetap mungkin lewat HP. Belum diuji.

## Yang sengaja nggak masuk

Git, JavaScript, framework, dan membeli domain. Git pindah ke proyek 2, saat orang mulai takut merusak pekerjaannya sendiri.

## Uji sebelum dibangun

1. Tulis langkah 1–5 sebagai halaman HTML polos, tanpa gaya.
2. Duduk bersama satu orang nol total, jangan membantu, catat di mana dia berhenti.
3. Baru putuskan apakah mainan Kotak layak dibangun.
