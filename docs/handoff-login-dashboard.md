# Handoff: login, dashboard awal, dan backend

Ditulis 24 Desember 2026 untuk sesi baru. Tanda: **[Putus]** keputusan Bryan, **[Usul]** saran sesi sebelumnya, **[Terbuka]** tanyakan dulu.

## Tujuan sesi ini

Mengurus **pengalaman pertama orang login** di `learn.`: masuk, sampai di dashboard awal, lalu memilih mau ke mana lewat menu bergaya game anime. Backend dibuat karena login memang butuh.

- **[Putus]** Backend pakai **Rust**, database **PostgreSQL lokal**. Ini menggantikan usulan lama Bun + Hono.
- **[Putus]** Ada dashboard awal setelah login, dengan menu bergaya anime.
- **[Putus]** Jangan push ke GitHub kecuali Bryan minta. Commit juga hanya kalau diminta.

## Baca dulu

1. `DESIGN.md`: warna, huruf, bentuk, gerak, gaya bahasa.
2. `docs/learn-plan.md`: visi, prinsip, bagian Tampilan, dan "Yang dihindari".
3. `apps/learn/src/lib/journal.ts`: satu-satunya pintu ke progres. Di sinilah backend masuk.
4. `apps/learn/src/App.tsx` dan `SkillTree.tsx`: rute dan peta yang ada sekarang.
5. Gambar arah menu: `assets-src/learn-concept/styles/00-menu-game.png`. Untuk beranda: `01-brutalism.png`.

## Keadaan sekarang

- Monorepo Bun. `apps/landing` (Astro) selesai. `apps/learn` (Vite, React 19, TypeScript) statis, tanpa login.
- Branch kerja `learn-kotak`, commit terakhir `c7b174a`. Remote GitHub sudah terpasang, tapi belum ada yang di-push.
- Proyek 1 lengkap: 8 skill. Tujuh materi punya tebakan awal, teori, kisi-kisi, quiz, dan "Ingat lagi". Yang kedelapan Bengkel dengan dua level.
- Rute memakai hash: `#/` menu utama, `#/skill` skill tree (alamat lama `#/peta` tetap jalan), `#/<id materi>` main, `#/catatan` salah tebak dan ekspor progres.
- Progres di `localStorage`, kunci `rpn.learn.journal.v1`. Yang disimpan **kejadian**, bukan skor: `{ id (uuid), v, at, lesson, scene, kind, ok?, value?, thought?, truth? }`. Jenisnya `guess`, `hint`, `solved`, `passed`, `record`. ID unik dan impor yang membuang duplikat sudah disiapkan supaya mudah dipindah ke server.
- Status skill dihitung dari kejadian lewat `statusOf`: lulus, waktunya tes ulang mulai besok, lalu nempel setelah dua hari berhasil. Aturan lengkapnya di [skill-tree.md](skill-tree.md#tes-ulang).

Menjalankan: `cd apps/learn && bun run build && bunx vite preview --port 4500 --strictPort --host 127.0.0.1`. Port 4500 mungkin masih dipakai server dari sesi lama.

- Menu utama ada di `Menu.tsx`. Menu dan peta sama-sama membaca `lib/progress.ts`. Kunjungan pertama langsung masuk soal, tanpa panduan yang terbuka sendiri.
- Posisi terakhir di tiap materi ada di `lib/place.ts`, kunci `rpn.learn.place.v1`. Ini cuma penanda di browser itu, nggak ikut ekspor.

- Skill tree ada di `SkillTree.tsx`, isinya di `lib/tree.ts`. Halaman akun memuat `Profile.tsx`: badge, skill, dan materi. Badge dihitung dari kejadian, tanpa hitungan waktu atau streak.
- Kunci skill, ujian sub-induk, dan kirim proyek sudah jadi (24 Desember 2026), aturannya di [`skill-tree.md`](skill-tree.md). Bank kasus ujian di `lessons/kasus-ujian.ts`, tugas proyek di `lessons/proyek.ts`. Halaman pemeriksa di `#/admin`.
- Belum ada orang yang bisa sampai ke kirim proyek dengan main biasa, karena Interaksi dan Cara kerja belum punya ujian. Mencobanya lewat akun `contoh_siap_proyek`.
- Layar akun ada di `Gate.tsx`, dengan potong foto di `PhotoPicker.tsx`: `#/masuk`, `#/daftar`, `#/lupa`, `#/atur-ulang/<token>`, `#/kenalan` (username dan foto), `#/akun`. Tawaran simpan muncul di akhir materi, sekali saja.
- `lib/account.ts` bertanya ke `/api/session` saat app dibuka. Kalau nggak ada jawaban, semua tautan akun tersembunyi.
- **Backend sudah ada di `apps/api`** (24 Desember 2026). Cara menjalankan, port, dan akun contoh ada di [`apps/api/README.md`](../apps/api/README.md). Isinya: daftar, masuk, keluar, username, foto, lupa kata sandi, dan sinkron progres antar perangkat.
- **[Putus]** App selalu di port **4500**. Port lain cuma untuk tes otomatis.
- Query sqlx dicek lewat tes integrasi, bukan saat compile, supaya build nggak butuh database.
- Google sudah ada sejak 26 Desember 2026, aturannya di [README API](../apps/api/README.md). Belum ada: verifikasi email, hapus akun, profil publik, dan pengiriman lewat Resend.
- Daftar dengan email yang sudah ada masih memberi tahu bahwa email itu nggak bisa dipakai. Itu bocoran kecil yang sengaja diterima karena orang bisa main tanpa verifikasi. Batasi percobaannya di server.

## Fakta laptop ini

- Rust 1.98.1 dan cargo terpasang. `sqlx-cli` dan `diesel` belum.
- `psql` 18.6 ada, tapi server Postgres nggak terpasang. Docker ada.
- **Port 5433 dipakai container Postgres milik proyek lain. Jangan disentuh.** [Usul] Pakai container sendiri di `127.0.0.1:5434` dengan volume sendiri.
- Ikat semua server ke `127.0.0.1`. Bryan sering kerja dari WiFi cafe.
- Layar Bryan efektifnya sekitar **942×472**. Tes di ukuran itu, plus HP 360×740. Halaman harus muat tanpa scroll di layarnya.

## Usulan bentuk backend [Usul]

- `apps/api`: Rust dengan axum, sqlx (query dicek saat compile), dan migrasi SQL di repo.
- Tabel awal secukupnya: `users`, `sessions`, `events`. `events` meniru `Entry` di `journal.ts`, dengan `id` dari klien sebagai kunci supaya kirim ulang aman.
- Sesi pakai cookie `HttpOnly`, `Secure`, `SameSite=Lax`, dan yang disimpan di database hash tokennya. Hindari menyimpan token di `localStorage`.
- `journal.ts` tetap tulis lokal dulu, lalu sinkron ke server. Main tetap jalan waktu internet putus.
- Login pertama: progres lokal digabung ke akun, jangan sampai hilang. Bryan sendiri sudah punya progres.
- API di `learn.randomparanolep.org/api`, satu alamat dengan app-nya. Cookie jadi sederhana dan nggak perlu CORS. Di laptop, Vite meneruskan `/api` ke server Rust.
- Rahasia di `.env` yang nggak ikut commit, dengan `.env.example` di repo.
- Tes integrasi ke Postgres sungguhan: daftar, masuk, keluar, sesi kedaluwarsa, kirim kejadian dua kali, dan orang lain nggak bisa membaca data kita.
- Untuk VPS 4 GB nanti: build di luar VPS, karena compile Rust berat.

Harga pilihan Rust: tipe data nggak otomatis sama dengan TypeScript. Tentukan dari awal cara menjaga keduanya cocok, misalnya membuat tipe TypeScript dari struct Rust.

## Arah dashboard dan menu

- Rasa: menu game anime modern. Pilihan aktif membesar, potongan miring, halftone, stiker, satu warna per bidang, transisi berupa hentakan singkat. Yang diambil energinya. Tampilan, karakter, dan aset tetap buatan sendiri, dengan kucing RPN sebagai tokoh.
- Detail FUI techwear disukai Bryan, asal tiap label berisi **data asli**.
- Layar yang dibuka tiap hari harus cepat: satu tombol besar untuk lanjut dari materi terakhir.
- Isi yang datanya sudah ada: lanjut materi, skill yang waktunya tes ulang, jumlah skill pulih, salah tebak terakhir. Jangan mengarang angka atau aktivitas.
- Orang baru belum punya data. Rancang keadaan kosongnya dulu, karena itu yang pertama dilihat.
- Kota dan enam kamar di landing bisa dipakai lagi supaya perpindahannya terasa satu dunia.

## Pelajaran dari Bryan, jangan diulang

- Pesan muncul **di tempat kejadian**, bukan di pojok bawah.
- Satu perintah yang paling menonjol, diawali kata kerja. Situasi ditulis tipis, perintah tebal.
- Kalimat puitis bikin bingung. Tulis apa yang terjadi.
- Ikon dan label harus menjelaskan bendanya. Folder harus kelihatan seperti folder.
- Teks menang dari tekstur. Teks nggak pernah ikut glitch.
- Jangan merancang untuk layar tinggi. Screenshot di ukuran layarnya, lalu lihat hasilnya sendiri.
- `TASTE.md` di video-factory hanya untuk video. Frutiger Aero dan dunia putih sudah ditolak.
- Dihindari: XP sebagai alasan belajar, streak hangus, gacha, ranking, notifikasi yang bikin bersalah.
- Niat pribadi Bryan soal proyek ini jangan ditulis di halaman publik.

## Keputusan produk (24 Desember 2026)

1. **[Putus] Masuk pakai Google dan email + kata sandi**, dua-duanya.
2. **[Putus] Main tanpa login tetap boleh.** Login untuk menyimpan progres dan pindah perangkat.
3. **[Putus] Menu anime mengikuti usulan kita.** Usulannya: satu gaya dan satu komponen menu, dipakai di dua tempat. Di dashboard sebagai menu utama, dengan "Lanjut" sebagai pilihan yang paling besar. Di layar pilih bidang seperti gambar 00.
4. **[Putus] Data akun cukup username dan email**, ditambah foto profil kalau orangnya mengunggah (lihat "Profil dan avatar"). Umur boleh ada, tapi opsional. Nggak ada data pribadi lain.
5. **[Putus] Pengirim email: Resend**, untuk verifikasi dan lupa kata sandi.
6. **[Putus] Domain: `randomparanolep.org`**, sudah dimiliki Bryan. Landing di domain utama, app di `learn.randomparanolep.org`.

Akibatnya untuk rancangan [Usul]:

- Dari Google, ambil email dan ID akunnya saja. Nama asli dan foto jangan disimpan. Username dipilih sendiri, dan jangan diisi otomatis dari nama Google.
- Akun Google dan akun email dengan alamat yang sama jangan digabung diam-diam. Gabungkan hanya setelah emailnya terbukti milik orang itu.
- Kata sandi di-hash dengan Argon2id. Percobaan masuk dibatasi. Pesan gagalnya jangan membocorkan apakah sebuah email terdaftar.
- Email tetap data pribadi, jadi hanya terlihat oleh pemiliknya. Yang tampil ke orang lain cukup username.
- Umur: kalau belum dipakai untuk apa pun, jangan ditanyakan dulu. Kalau dipakai, minta rentang umur, bukan tanggal lahir, dan tulis alasannya di sebelah kolomnya.
- Sediakan hapus akun beserta semua kejadiannya, dan ekspor yang sudah ada di Catatanku.

### Email lewat Resend [Usul]

- Di laptop pakai **Mailpit** lewat Docker, terikat ke `127.0.0.1`. Nggak ada email yang keluar dari laptop.
- Kirim lewat SMTP dengan setelan di `.env`, jadi Mailpit, Resend, atau penggantinya cuma beda isi setelan.
- Paket gratis Resend sekitar 3.000 email per bulan dan **100 per hari**. Sisanya gagal terkirim, bukan ditagih. Angkanya dari situs pihak ketiga, cek halaman harga resmi sebelum daftar.
- Karena itu, **main jangan menunggu verifikasi email**. Orang daftar langsung bisa main. Yang masuk lewat Google nggak perlu email verifikasi.
- Email dicatat di tabel antrean dan dicoba lagi kalau gagal. Pendaftaran tetap berhasil walau emailnya gagal.
- Permintaan lupa kata sandi dibatasi per alamat, supaya jatah harian nggak dihabiskan orang iseng.
- [Usul] Kirim dari subdomain, misalnya `surat.randomparanolep.org`, supaya reputasi email terpisah dari domain utama. Subdomain itu butuh SPF dan DKIM. Kunci API Resend dimasukkan Bryan sendiri ke `.env`, jangan ditempel di chat atau ikut commit.

### Profil dan avatar

- **[Putus]** Di HP, tap pertama memilih baris menu dan tap kedua membukanya. "Lanjut" sudah terpilih dari awal, jadi tetap sekali tap.
- Bryan mau ada foto profil, dan orang bisa melihat profil orang lain (24 Desember 2026). Butuh backend, jadi dikerjakan setelah akun jalan.
- **[Putus]** Orang bisa mengunggah foto sendiri. Ini menambah keputusan nomor 4: foto profil boleh disimpan, asal pemiliknya yang mengunggah. Foto dari Google tetap nggak diambil.
- **[Usul]** Foto opsional. Yang belum mengunggah memakai kucing RPN.
- **[Usul]** Foto dipotong persegi dan dikecilkan di browser, lalu server membaca dan menyimpannya ulang sebagai gambar baru. Data lokasi di dalam foto ikut hilang, dan file yang bukan gambar ditolak. Batasi ukuran file, dimensi, dan jumlah unggahan.
- **[Usul]** Sebelum foto bisa dilihat orang lain, harus ada tombol lapor, cara admin menurunkan foto, dan aturan foto yang boleh. Foto baru tampil ke orang lain setelah disetujui admin, selama penggunanya masih sedikit.
- **[Usul]** Ganti foto atau hapus akun ikut menghapus file lamanya.
- **[Terbuka]** Foto anak di bawah umur. Masuk ke pengecekan UU Pelindungan Data Pribadi, sebelum profil publik dibuka.
- **[Usul]** Profil publik berisi username, foto, dan skill yang pulih. Tertutup sampai pemiliknya membukanya. Email, salah tebak, dan waktu belajar nggak pernah tampil. Tanpa ranking.

## Masih terbuka [Terbuka]

1. **Bidang apa saja yang tampil.** Bryan mau memikirkannya nanti. Sementara tampilkan Web saja, dan buat menunya siap menerima bidang lain.
2. **Kredensial Google.** Harus dibuat Bryan sendiri di Google Cloud Console. Sampai ada, kerjakan jalur email dulu.
3. **Akun Resend.** Dibuat Bryan sendiri. Belum perlu selama masih di laptop.
4. **Aturan data anak.** Cek UU Pelindungan Data Pribadi sebelum dibuka ke umum, karena sebagian pengguna bisa di bawah umur. Belum dicek sama sekali.

## Urutan kerja [Usul]

1. Baca keputusan di atas. Jangan ditanyakan ulang.
2. Gambar alur: datang pertama kali, daftar, dashboard kosong, main, balik lagi besok.
3. Buat dashboard dan menu dengan data lokal yang ada, sampai Bryan bilang pas. **Sudah dibuat 24 Desember 2026, menunggu Bryan melihatnya.** Tawaran simpan dan layar akun juga sudah jadi, dan backend-nya juga (langkah 4 dan 5).
4. Baru backend: Postgres, migrasi, daftar/masuk/keluar, sinkron kejadian.
5. Sambungkan, lalu uji penggabungan progres lama.

Tampilan didahulukan karena itu yang paling banyak berubah setelah Bryan melihatnya. Bentuk data di `journal.ts` sudah cukup untuk mengerjakan langkah 3 tanpa server.

## Pekerjaan lain yang belum selesai

- Tes ulang masih memakai soal yang sama, kecuali Bengkel, ronde terakhir materi AI, dan meja keluhan. Variasi untuk NOL dikerjakan di K26.
- Tombol di landing belum masuk ke `learn.`.
- Landing belum dibangun dengan `SITE_URL=https://randomparanolep.org`. Setelan itu menyalakan canonical, sitemap, gambar preview, dan nama situs.
- Halaman peserta belum bisa ditaruh online sungguhan.
- Belum dites di HP asli, dan belum dicoba orang yang nol total. Bryan mau itu belakangan.
- Skrip uji main otomatis (Playwright) **nggak ada di repo**. Letaknya di `/tmp/claude-1000/s/009039363510/scratchpad/` dan bisa hilang waktu laptop dimatikan.

## Prompt pembuka untuk sesi baru

```text
Baca docs/handoff-login-dashboard.md sampai habis, lalu file yang
disebut di bagian "Baca dulu". Lihat juga gambar 00 dan 01.

Aku mau mengurus pengalaman pertama orang login di learn: masuk,
dashboard awal, dan menu bergaya anime. Backend Rust, Postgres lokal.

Jangan ngoding dulu. Keputusannya sudah ada di dokumen, jadi langsung
usulkan alur dari pertama datang sampai masuk dashboard.
```
