# Rencana `learn.`

Status: **rencana, belum dibangun**. Terakhir diubah 23 Desember 2026. Tampilan umum ada di [`DESIGN.md`](../DESIGN.md).

Tanda: **[Putus]** sudah disetujui Bryan, **[Usul]** masih saran, **[Terbuka]** menunggu keputusan.

## Visi

> Tempat nolep ketagihan paham, sampai mulai melihat semuanya saling nyambung.

Polymath di sini artinya **menguasai banyak bidang IT**: web, backend, networking, devops, keamanan, dan seterusnya. Gratis dan non-profit. **[Putus 24 Desember 2026]**

### Mulai dari benar-benar nol

- **[Putus]** Anggap semua peserta belum tahu apa-apa, berapa pun umurnya. Wawasan dulu, baru ngoding: apa yang terjadi, kenapa bisa begitu, dan buat apa dipelajari.
- **[Putus]** Web dasar (HTML, CSS, JS) dan Git jadi dua induk terpisah, gerbang untuk cabang lain. Git jadi syarat mengirim proyek. Menaruh halaman online (misalnya Vercel) jadi induk sendiri, dan membuka tugas yang meminta link web. Nggak semua tugas harus punya link web.
- **[Usul]** Akarnya induk **Cara Kerja**: satu cerita tentang apa yang terjadi waktu sebuah link dipencet, tanpa kode. Lima babnya ada di `lib/tree.ts`.
- Aturan menulis materinya: istilah muncul setelah bendanya kelihatan, satu materi satu ide, sekitar tiga menit, cukup ditap, dan ditutup dengan pertanyaan yang belum terjawab.
- Materi contoh "Siapa yang menjawab?" sudah jadi (`lessons/penjawab.tsx`). **Belum dicoba ke orang awam.** Sisanya menunggu hasil percobaan itu.
- Pemindahan delapan materi web dan Git ke induk masing-masing **belum dikerjakan**. Batas umur dan aturan paket gratis GitHub dan Vercel belum dicek.

Bentuknya: **satu bidang sampai dalam, tujuh pola untuk melebar, dan teman untuk bertahan.** Yang dijanjikan ke orang bukan "jadi ahli di semua bidang", tapi jalan yang jelas ke satu bidang, dan lebih cepat paham saat masuk bidang berikutnya. Janji kedua itu masih harus dibuktikan.

Nagih, bukan kecanduan: orang balik karena penasaran, dan bisa berhenti dengan enak. **[Usul]**

## Prinsip

1. **Sesuatu baru diajarkan kalau ada situasi yang membutuhkannya.** Hafal itu efek samping dari sering memakai.
2. **Soalnya adalah materinya.** Orang mengutak-atik dulu, namanya belakangan.
3. **Analogi cuma pintu masuk** dan dibongkar sebelum materinya selesai.
4. **Semua yang bergerak membawa informasi.** Hiasan mati waktu orang berpikir.
5. **Salah tetap dijalankan** dan terasa aman. Akibatnya kelihatan, lalu bisa mundur.
6. **AI boleh mengerjakan**, tapi orangnya harus bisa menebak, memeriksa, dan membetulkan.

## Loop belajar

| Lapis | Waktu | Isinya |
|---|---|---|
| Detik | terus-menerus | Lihat situasi, pilih, lihat akibat |
| Match | 5–10 menit | Beberapa situasi dicampur, lalu bedah satu kesalahan |
| Hari | mulai besok, sampai dua hari berhasil | Ketemu lagi dalam bentuk lain, yang sering salah lebih sering muncul |
| Jembatan | beberapa hari kemudian | Pola yang sama di bidang lain. Orang mencoba dulu, lalu **menjajarkan** kedua kasus: apa yang sama, apa yang beda. Diulang di bidang ketiga |

Urutan satu skill: **rusak → tebak → utak-atik → paham → periksa AI → kasus baru sendiri → balik lagi di hari lain.** Sesi ditutup dengan misteri, bukan hadiah.

Tingkat susahnya mengikuti orangnya: makin sulit saat lancar, diberi pijakan setelah gagal dua kali. Bantuan dikurangi pelan-pelan, karena pemula paling rugi kalau dibiarkan tanpa bantuan.

## Jalur menuju ahli

Mainan membangun pemahaman. Keahlian dibangun oleh **proyek sungguhan yang makin susah, umpan balik dari orang yang lebih jago, dan kasus nyata yang nggak rapi**. Berlaku untuk bidang apa pun yang dipilih.

### Lima tahap

Naik tahap karena buktinya ada, bukan karena jam belajar atau XP.

| Tahap | Artinya | Bukti untuk naik | Peran `learn.` |
|---|---|---|---|
| 1. **Kenal** | Tahu peta bidangnya | Bisa menjelaskan masalah apa yang diselesaikan bidang ini | Penuh |
| 2. **Dibimbing** | Bisa kalau ada petunjuk | Satu proyek kecil jadi, dan bisa menjelaskan tiap bagiannya | Penuh |
| 3. **Mandiri** | Bisa mulai dari nol sendiri | Proyek yang dipakai orang lain, plus memperbaiki kerusakan yang belum pernah dilihat | Besar |
| 4. **Terampil** | Menangani kasus yang nggak rapi | Lolos ulasan praktisi, dan bisa membela keputusannya | Menghubungkan ke orang dan kasus |
| 5. **Ahli** | Dipercaya orang lain | Memecahkan masalah yang belum ada tutorialnya, dan membuat orang lain bisa | Kecil. Tempatnya di dunia nyata |

**[Putus]** `learn.` menargetkan orang sampai **tahap 3**. Tahap 4 cuma dibantu. Tahap 5 datang dari kerja nyata bertahun-tahun, dan itu dikatakan terus terang.

### Empat mesin yang jalan bersamaan

1. **Proyek utuh.** Dari hari pertama membuat barang jadi yang kecil, lalu versi berikutnya lebih sulit. Bukan mengumpulkan potongan ilmu dulu.
2. **Latihan titik lemah.** Proyek menunjukkan di mana nyangkut, lalu mainan melatih bagian itu saja.
3. **Umpan balik.** Tahap 1–2 dari simulasi, tahap 3 dari teman, tahap 4 dari praktisi.
4. **Bank kasus.** Kerusakan nyata yang dikumpulkan terus. Ahli berbeda dari pemula terutama karena sudah melihat banyak kasus.

### Ritme seminggu

| Waktu | Isinya |
|---|---|
| 4 hari, 10–15 menit, di HP | Satu mainan, satu ulangan, satu kasus |
| 1 hari, 1–2 jam, di laptop | Mengerjakan proyek |
| 1 kali, 15 menit | Bedah satu kesalahan, tulis "kukira X, ternyata Y" |

Ini perkiraan awal. Tahap 3 ke atas butuh jam proyek yang jauh lebih banyak. Berapa lama tiap tahap belum diketahui dan jangan dijanjikan.

### Peran AI per tahap

| Tahap | AI boleh | Orangnya wajib |
|---|---|---|
| 1–2 | Memberi petunjuk, bukan jawaban | Mengerjakan sendiri |
| 3 | Menulis sebagian | Memeriksa dan menjelaskan tiap baris yang dipakai |
| 4–5 | Mengerjakan banyak | Memutuskan arah, membuktikan hasil, menanggung akibatnya |

### Contoh: jalur Web

| Proyek | Kemampuan baru | Pola yang ketemu |
|---|---|---|
| 1. Halaman sendiri, online ([rinciannya](learn-web-proyek-1.md)) | HTML, CSS, layar HP, hosting | Tukar-tambah |
| 2. Halaman yang bereaksi | Logika, JavaScript, membaca error, Git | Umpan balik |
| 3. Aplikasi dengan data dan login | API, database, keamanan dasar | Lapisan, cadangan |
| 4. **Dipakai 10 orang beneran** | Mendengar pengguna, memperbaiki yang rusak | Sinyal dan derau |
| 5. Hari buruk: datanya hilang, webnya diserang | Pemulihan, membaca log | Cadangan |
| 6. Ramai mendadak | Mengukur, mencari yang mentok | Leher botol, berlipat |
| 7. Karya di luar | Kontribusi ke proyek orang, spesialisasi, membimbing pemula | Semua |

Proyek 1–2 mengisi tahap 2, proyek 3–5 tahap 3, proyek 6–7 tahap 4.

### Menyusun bidang baru

Tiap bidang disusun dari tujuh pertanyaan ini, dijawab bersama minimal dua praktisi:

1. Apa yang dihasilkan ahlinya sehari-hari?
2. Keputusan apa yang mereka ambil dan pemula salah ambil?
3. Kerusakan apa yang paling sering terjadi?
4. Angka atau tanda apa yang mereka lihat lebih dulu?
5. Proyek terkecil yang utuh itu apa, dan lima versi berikutnya?
6. Apa yang nggak boleh salah?
7. Pola mana dari tujuh pola yang sering muncul?

### Dari satu bidang ke banyak bidang

- Masuk bidang kedua dengan serius setelah **tahap 3** di bidang pertama. Sebelum itu, bidang lain cukup sampai **Kenal**.
- Bidang kedua dimulai dari pola yang sudah dikuasai: "ini leher botol yang kamu kenal, di sini namanya lain".
- Proyek gabungan jadi puncaknya, misalnya web untuk membaca data kesehatan atau alat otomatis untuk musik.

## Teman

RPN ada untuk menyatukan orang, jadi belajarnya juga nggak sendirian.

- Setelah menjawab, lihat cara orang lain memecahkan kasus yang sama.
- Kirim satu kasus ke teman.
- Bertukar ulasan proyek mulai tahap 3. Membantu orang lain dihitung sebagai bukti paham.
- Tanpa ranking umum. Dimulai dari komunitas yang sudah ada, bukan membangun media sosial.

## Lima lantai kedalaman

Contoh: leher botol.

| Lantai | Isinya |
|---|---|
| 1. Rasa | Warteg macet, nambah kasir nggak ngaruh |
| 2. Model | Tinggal titik, jalur, dan angka |
| 3. Istilah | Throughput, latency, utilization, connection pool |
| 4. Hitung | 100 koneksi ÷ 0,05 detik per query = paling banyak 2.000 query per detik |
| 5. Alat asli | Baca grafik dan log sungguhan, tunjuk yang mentok, perbaiki |

Wajib ada layar **"Analoginya bohong di mana?"**

Lantai mengukur **satu konsep**: Kenal (lantai 2), Bisa (lantai 4), Kepakai (lantai 5). Tahap di jalur menuju ahli mengukur **satu bidang**.

Lantai 5 butuh laptop. Orang bisa mulai di HP lalu melanjutkan di laptop dari tempat yang sama.

## Kapan orang dianggap berhasil

- **Bisa:** menyelesaikan kasus baru tanpa petunjuk, dan menjawab tanpa analogi: apa namanya, apa buktinya, kapan nggak berlaku, apa yang belum diketahui.
- **Nempel:** menyelesaikan kasus lain sekitar seminggu kemudian, tanpa AI.
- **Kepakai:** memakainya di proyek sendiri dan bisa menjelaskan alasannya.

Angka utama: dari 10 orang yang menyelesaikan skill, berapa yang masih bisa seminggu kemudian tanpa AI. Orang yang nggak kembali ikut dihitung dan dilaporkan terpisah. Untuk satu bidang, angkanya: berapa orang yang sampai proyek 4. Waktu di aplikasi dan jumlah materi selesai cuma catatan.

**Jadwal latihan dan pengukuran itu dua hal berbeda.**

| | Tes ulang di aplikasi | Pengukuran seminggu |
|---|---|---|
| Gunanya | Latihan | Mengetahui apakah materinya bertahan |
| Kapan | Mulai besok, berhenti setelah dua hari berhasil | Sekitar seminggu kemudian, sekali |
| Untuk siapa | Semua yang menamatkan materi | Hanya peserta yang bersedia |
| Di mana | [Aturan skill tree](skill-tree.md#tes-ulang) | Di luar aplikasi, tidak menyalakan pengingat lagi |

Label Nempel di aplikasi berarti jadwal latihannya selesai. Label itu belum membuktikan **Nempel** pada daftar di atas, dan tidak dipakai untuk angka utama.

## Pola yang jadi tulang punggung

| Pola | Di IT | Di luar IT | Yang bikin kaget |
|---|---|---|---|
| Leher botol | Server lemot | Macet, dapur warteg | Menambah server bisa bikin makin lemot |
| Umpan balik | Autoscaling, FYP | Suhu tubuh, harga | Koreksi telat bikin makin oleng |
| Berlipat | Virus, kode lambat di data besar | Utang berbunga, wabah | Aman sampai tiba-tiba terlambat |
| Cadangan | Backup, server ganda | Ginjal, pemain pengganti | Dua cadangan di satu tempat = nol |
| Tukar-tambah | Cepat atau aman | Build hero, tubuh hewan | Nggak ada yang "terbaik" |
| Sinyal dan derau | Menguji AI, log | Diagnosis, survei | Data makin banyak bisa makin menipu |
| Peluang *atau* Lapisan | Crit rate, bug sesekali / API | Gacha, asuransi / setir mobil | Gagal 10 kali nggak menaikkan peluang ke-11 / lapisan bocor saat rusak |

Empat pola pertama bisa memakai **satu mesin mainan**: titik, jalur, dan benda yang mengalir. Usulan mulai: **leher botol**.

## Cara materi dibuat

Bryan jadi murid pertama. Materi baru terbit setelah dia sendiri bisa. **[Putus]**

Ada dua jalur: **materi dasar** disusun dari yang sudah Bryan kuasai dan dibuktikan oleh pemula, **materi lanjutan** dari proses belajar Bryan sendiri. Langkah untuk materi lanjutan:

1. Pilih hal yang Bryan belum bisa. "Undo commit" cuma contoh gaya, karena Bryan sudah bisa.
2. Main di versi kasar, tanpa hiasan.
3. Catat tiap salah tebak: "kukira X, ternyata Y". Ini jadi bahan soal.
4. Tes seminggu kemudian tanpa AI. Nggak lolos berarti materinya yang diperbaiki.
5. Jelaskan dengan bahasa sendiri, bisa jadi video.
6. Dicek ahli bidangnya dan dicoba 2–3 pemula, baru dipoles dan terbit.

## Tampilan

Nama gaya: **cybercore Y2K dengan rangka brutalism**. **[Putus]** Contoh gambar ada di `assets-src/learn-concept/styles/`.

| Layar | Arah |
|---|---|
| Beranda | Rangka brutalism, satu tombol jelas (01) |
| Pilih bidang | Menu game, satu warna per bidang (00, disukai Bryan) |
| Peta | Skill tree, bukan peta stasiun (12) **[Putus]**, lama-lama jadi jaring |
| Materi | Panel manga, hampir tanpa efek (02) |
| Soal dan simulasi | Glitch art: rusak = belum paham, pulih = sudah bisa (11) |

- Detail FUI techwear dipakai kalau labelnya berisi data asli.
- **[Putus]** Rupa skill di peta: **hitam** dengan glitch tipis kalau belum dibuat, **glitch merah bergembok** kalau masih terkunci, **glitch biasa** kalau sudah bisa dikerjakan, **cyan utuh** kalau sudah lulus.
- **[Putus]** Pohonnya tiga tingkat: **induk** (Frontend, Backend), **sub-induk**, lalu skill. Dua induk bisa bertemu di induk baru (Fullstack). Glitch induk berkurang seiring skill di dalamnya dikuasai. Petanya bisa digeser dan di-zoom.
- **[Putus]** Garis dari skill yang dikuasai menyala dan dialiri cahaya ke arah induknya. **[Usul]** Cahayanya jalan sekali setelah lulus dan tiga kali waktu sebuah skill dipilih, lalu berhenti, sesuai aturan gerak di `DESIGN.md`.
- **[Putus]** Skill yang syaratnya belum selesai **terkunci**, dan sidebar menyebut syaratnya. Garis syarat berwarna pink dihapus. Kucing RPN menunjuk satu saran.
- **[Putus]** DASAR-01 jadi syarat WEB-01, supaya server sudah dikenal sebelum dipakai di materi web.
- **[Putus]** Sub-induk baru utuh setelah **ujian**. Induk baru utuh setelah **kirim proyek** (link GitHub atau lainnya) yang diperiksa admin.
- **[Putus]** Yang sudah bisa boleh langsung ikut ujian sub-induk. Kalau lulus, skill di dalamnya terbuka.
- Aturan lengkap dan diagramnya ada di [`skill-tree.md`](skill-tree.md).
- **[Usul]** Susunan cabang dan skill "Segera hadir" ada di `apps/learn/src/lib/tree.ts`, diambil dari jalur Web di atas. Bryan boleh mengubahnya di sana.
- Teks nggak pernah ikut glitch. Nggak ada kedipan cepat.
- Yang ditolak: Frutiger Aero dan dunia putih vektor. `TASTE.md` di video-factory hanya untuk video.

## Yang dihindari

XP sebagai alasan belajar, streak hangus, gacha, notifikasi yang bikin bersalah, ranking yang bikin minder, dan klaim "terbukti neuroscience".

## Teknis

- Interaktif dan 2D, tanpa 3D. **[Putus]**
- Bryan ingin Skia. Hasil ukur: CanvasKit 0.42.0 sekitar 2,5 MB setelah Brotli, 7 MB setelah dibuka, kira-kira 13 detik di koneksi 1,6 Mbps.
- **[Usul]** Canvas 2D untuk mainan (di Chrome dan Android sudah digambar Skia), WebGL untuk glitch, jj-engine untuk memasak aset, CanvasKit hanya kalau memang perlu.
- **[Usul]** Batas unduhan: halaman 200 KB, mesin bersama 300 KB, tiap mainan 300 KB.
- Dirancang dari ukuran HP. Semua gerakan punya jalan lain lewat tombol dan keyboard. Gambar berhenti saat diam.

## Dasar penelitian

| Temuan | Sumber | Batasnya |
|---|---|---|
| AI tanpa pagar: latihan 48% lebih baik, ujian tanpa AI 17% lebih buruk | [Bastani dkk., PNAS 2025](https://papers.ssrn.com/abstract=4895486) | Matematika SMA |
| Developer yang dibantu AI dapat nilai kuis sekitar 15–17% lebih rendah, terutama debugging | [Shen & Tamkin 2026](https://www.arxiv.org/pdf/2601.20245) | 52 orang, sekitar satu jam |
| Mencoba dulu sebelum diajari membantu (g 0,36) | [Sinha & Kapur 2021](https://ouci.dntb.gov.ua/works/4KnMgZq7) | Efek sedang |
| Mengulang berjeda lebih nempel (g 0,74) | [Meta-analisis 2020](https://link.springer.com/10.1007/s10648-020-09572-8) | Bukti di pelajaran teknis lebih lemah |
| Mengendalikan sendiri membantu ingatan | [Voss dkk. 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3057495) | Studi kecil, mengingat benda |
| Penasaran membantu ingatan, hadiah bisa melemahkannya | [Gruber & Ranganath 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6891259) | Kerangka teori |
| Membaca kode memakai jaringan pemecah masalah, bukan bahasa | [Ivanova dkk. 2020](https://elifesciences.org/articles/58906) | Bukan studi pemula |
| Belajar lewat tugas utuh yang makin sulit membantu kemampuan kompleks (d 0,79) | [Costa dkk. 2022](https://link.springer.com/10.1007/s10984-021-09373-y) | 12 studi |
| Menjajarkan dua kasus membantu melihat polanya (d 0,50) | [Alfieri dkk. 2013](https://www.lrdc.pitt.edu/Schunn/papers/ContrastingCasesMeta-AlfieriEtAl2013.pdf) | Seberapa jauh lintas bidangnya belum dicek |
| Pemula lebih butuh bantuan daripada ahli | [Tetzlaff dkk.](https://d-nb.info/1398457086/34) | Bantuan berlebih bisa menghambat yang sudah mahir |
| Latihan terarah penting tapi bukan segalanya: 26% perbedaan di game, 4% di pendidikan, di bawah 1% di profesi | [Macnamara dkk. 2014](https://pubmed.ncbi.nlm.nih.gov/24986855/) | Cara mengukurnya diperdebatkan |
| Hiasan menarik menurunkan hasil belajar | [Sundararajan & Adesope 2020](https://news.wsu.edu/press-release/2020/03/19/seductive-details-inhibit-learning) | Umumnya sesi pendek |
| Kurang tidur sebelum belajar menurunkan ingatan (g 0,62) | [Newbury dkk. 2021](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8893218/) | Tidak tidur total |

Sumber dibaca lewat ringkasan pencarian, belum paper penuhnya. Cek lagi sebelum dikutip ke publik.

## Urutan kerja

1. Isi keputusan terbuka di bawah.
2. Susun satu materi di atas kertas, lima lantai lengkap.
3. Bangun **bengkel**: satu mainan kasar, catatan salah tebak, pengingat tes ulang.
4. Bryan belajar di sana, lalu dites seminggu kemudian.
5. Coba ke sekitar 5 orang untuk menemukan yang membingungkan. Satu materi sampai tuntas dulu, bukan tujuh.
6. Buat proyek 1 jalur Web sampai orang punya halaman yang online.
7. Baru poles gaya, login, database, dan bidang lain. Perbandingan glitch penuh dan polos menunggu ada puluhan peserta.

## Keputusan terbuka

1. Materi pertama yang Bryan sendiri ingin bisa.
2. Pola ketujuh: **peluang** (usulan) atau **lapisan**.
3. Peserta pertama: nol total (usulan) atau yang sudah pernah ngoding.
4. Canvas 2D bawaan (usulan) atau CanvasKit.
5. Sedikit mainan yang dalam (usulan) atau banyak mainan kecil.
6. Siapa yang mengecek materi di luar software.
7. Jalur dalam pertama: **Web** (usulan) atau bidang lain.
8. Siapa praktisi yang mau mengulas proyek di tahap 4.
