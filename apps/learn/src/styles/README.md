# Gaya learn

`index.ts` memuat semua gaya global dalam urutan yang benar. `main.tsx` cukup mengimpor folder ini.

| Kekuatan, dari yang paling lemah | Isi |
|---|---|
| `@layer calm` | Gerak Mati. Isinya cuma `!important`, dan pada `!important` layer paling awal justru paling kuat. |
| `@layer foundation` | Token, font, reset dan elemen polos |
| `@layer shared` | `shared/`: yang dipakai beberapa layar |
| `@layer preferences` | Huruf Besar dan butiran tekstur |
| Tanpa layer | `sr.css` dan CSS Module |

Aturan tanpa layer selalu menang dari layer, seberat apa pun pemilihnya. Jadi modul selalu menang dari `shared/`, apa pun urutan impornya. Antar modul, yang lebih spesifik menang, jadi satu elemen jangan diatur dua modul.

## Yang dipakai bersama

| Berkas di `shared/` | Isi |
|---|---|
| `controls.css` | Tombol, tautan, dan kolom isian. Komponennya di `ui/controls` |
| `bar.css` | Palang di atas tiap layar, dan palang materi dengan garis bagiannya |
| `lesson.css` | Kerangka materi, dan yang dipakai papan maupun buku teori |
| `art.css` | Gambar di samping layar dan cetakan mesinnya, digambar `ui/art` |
| `screens.css` | Menu dan poster: separuh terang dengan kucing, separuh gelap untuk dibaca |

Yang cuma ada di papan materi tinggal di `learning/Board.module.css`, yang cuma ada di skill tree di `SkillTree.module.css` dan `Panel.module.css`.

## Menambah gaya

- Tulis di `Nama.module.css` di sebelah komponennya. Nama kelasnya bebas karena tidak bertabrakan.
- Impor modul dengan nama: `import css from "./Nama.module.css"`. Tanpa nama, gayanya muncul di dev tapi dibuang Vite di produksi.
- Teks khusus pembaca layar memakai `hidden.module.css`. Kelas lama `sr` tetap jalan sampai semua pemakainya pindah.
- Kelas global yang boleh ada tercatat di `globals.json`: kosakata bersama di `shared/` dan bagian-bagian papan materi. Jangan ditambah. `names.test.ts` gagal kalau muncul kelas global baru.
- Font dasar diatur di `typography.css`, lebar bacaan dan lipatan tombol di `layout.css`. Aturan yang sama jangan ditulis di dua tempat.
- Di papan materi, bentuk dasar tiap bagian ditulis `:where(.board) :global(.x)` supaya modul satu materi masih bisa mengubahnya. Yang memang harus menang ditulis `.board :global(.x)`.

## Jebakan yang pernah terjadi

| Jebakan | Yang terjadi | Penjaganya |
|---|---|---|
| Aturan `@media` atau `@container` berdiri sebelum aturan polos dengan pemilih yang sama | Tidak pernah berlaku, padahal kelihatan hidup. Palang jawaban menutupi soal di HP rebah (`a43e85b`) | `order.test.ts`, untuk pemilih yang sama dalam satu berkas |
| Menggabungkan dua aturan ke tempat yang pertama | Aturan `@media` di antaranya hidup lagi. Jarak semua formulir akun merapat di jendela pendek (`a43e85b`) | `check/cascade.cjs`, lewat `bun run cek` |
| Aturan yang separuhnya kalah: warna tulisan menang, latarnya tidak | − dan + hampir hilang waktu disorot, kontras 1,18 (`738465d`) | Sebagian: `check/cascade.cjs` melaporkan warna atau latar yang berubah, bukan pasangan yang sudah salah sejak awal. Tulis keduanya dalam satu aturan |
| `:hover` di layar sentuh | Menempel sesudah diketuk. Pakai `@media (hover:hover)`, atau kembalikan di `(hover:none)` | Belum ada. Coba dengan ketukan |
| Gerak Mati bukan nol, tapi `.01ms` (`calm.css`) | Tiap perubahan jadi transisi, dan ukuran yang dibaca saat itu masih yang lama | Tes memakai `settle()` di `tests/browser.cjs`. Di app, amati ukurannya seperti `useChosenLine.ts`, atau matikan transisinya dulu seperti `toys/at.ts` |
| `padding-block` dan `padding` di elemen yang sama | Dua-duanya mengatur sisi yang sama, dan yang menang bisa yang tidak disangka | Sebagian: `order.test.ts`, kalau pemilihnya sama dan satunya di dalam `@media` |

## Warna dan tema

Warna baru jadi token, tidak ditulis langsung. `design.test.ts` gagal untuk warna mentah di mana pun di `src`, dan `LEGACY_BASELINE` harus tetap kosong.

1. Cari dulu token yang artinya sama, bukan yang warnanya sama. `--page` dan `--bright` sama-sama putih, tapi yang satu kertas halaman pelajar.
2. Kalau tidak ada, tambahkan ke `packages/design/themes/original.css` dengan nama menurut gunanya, lalu ke `TOKENS` di `palette.ts`. `palette.test.ts` gagal kalau salah satunya kurang.
3. `ALLOWLIST` di `design.test.ts` cuma untuk warna yang memang isi, misalnya contoh kode pelajar dan logo Google, atau gambar yang tidak bisa membaca token. `assets/dinding.svg` mengulang warna `--wall`, dan tesnya gagal kalau keduanya berbeda.

- Warna yang juga dipakai landing ada di `packages/design/tokens/base.css`. Warna khas learn ada di `packages/design/themes/original.css`.
- Canvas mengambil warna dari `src/lib/palette.ts`: `usePalette()` di komponen, `watchPalette()` kalau gambarnya diurus di luar React. Jangan menulis warna langsung.
- `TOKENS` di berkas itu adalah daftar wajib. Tema baru menulis semuanya di `:root[data-theme=nama]`. `bun test` gagal kalau ada yang kurang.
- Tema dipasang lewat `data-theme` di `<html>`. Belum ada pemilihnya, dan pilihannya tidak disimpan.

## Memeriksa

Dari `apps/learn`:

| Yang diperiksa | Perintah |
|---|---|
| Modul terpisah dan preferensi menang, di dev dan produksi | `node src/styles/check/layers.cjs` |
| Pemeriksa itu masih bisa gagal | `node src/styles/check/layers.cjs --break layers`, `--break shared`, lalu `--break modules` |
| Tampilan dua build sama | `node src/styles/check/looks.cjs record --url ... --out ...` untuk tiap build, lalu `compare` |

`looks.cjs` butuh sekitar 3 menit per build. Untuk mencoba cepat, pakai `--only menu,isi-1 --sizes 360x740`.

## Mengubah CSS tanpa mengubah tampilan

Memindahkan, menggabungkan atau menghapus aturan bisa mengubah siapa yang menang tanpa satu deklarasi pun berubah: urutan, layer, atau aturan `@media` yang jadi berdiri sebelum aturan biasanya. Itu tidak kelihatan di ukuran layar yang kebetulan dicoba.

`bun run cek` memeriksanya sendiri begitu ada berkas CSS yang berubah. Pemeriksanya, `check/cascade.cjs`, tidak menggambar apa pun. Ia memainkan tiap layar sampai tiap keadaannya, bertanya ke browser aturan mana yang cocok dengan tiap elemen, lalu menghitung deklarasi mana yang menang:

- di tiap ukuran layar yang bisa dibedakan media query, termasuk setengah piksel di antara `max-width:699px` dan `min-width:700px`,
- biasa, disorot, difokus dan ditekan, dengan gerak dikurangi, dan di layar sentuh,
- untuk `::before`, `::after` dan pseudo-elemen lain,
- dengan aturan `@container` ditaruh di depan yang dikalahkannya, jadi dua build yang rantainya sama pasti sama di ukuran container berapa pun.

Build lama direkam sekali dan disimpan di `.git/rpn-kaskade/`, dipakai bersama semua worktree. Rekamannya dinamai dari isi build, jadi dua commit yang build-nya sama memakai rekaman yang sama. Kalau yang berubah CSS global, rekaman build baru ikut disimpan: begitu branch itu digabung, itulah build lama untuk branch berikutnya. Sesudah itu tiap pemeriksaan hanya memainkan build baru: 2 sampai 2,5 menit untuk 131 layar dengan tiga halaman sekaligus, lebih singkat kalau hanya modul satu materi yang berubah. Membandingkan dua rekaman butuh beberapa detik.

| Hasil | Artinya |
|---|---|
| `LOLOS` | Tiap elemen masih diatur deklarasi yang sama, di semua ukuran dan keadaan di atas |
| `BEDA` | Daftar yang berubah, dengan ukuran layar dan layarnya. Bukan gagal: tiap baris harus bisa dijelaskan. Layar yang elemennya bertambah atau berkurang juga masuk sini: elemen yang ada di kedua build tetap dibandingkan |
| `GAGAL` | Ada layar yang tidak bisa dibuka di build baru, tidak ada tampilan yang bisa dibandingkan, atau ada CSS yang belum dikenal pemeriksanya |

Tiket yang hanya memindahkan CSS memakai `bun run cek --pindah`. Di situ `BEDA` dihitung gagal.

Di layar yang elemennya bertambah atau berkurang, elemen dicocokkan menurut nama dan urutannya. Sisanya dipasangkan per tag kalau jumlahnya sama, supaya elemen yang kelasnya ikut berganti tetap dibandingkan. Yang tetap tanpa pasangan disebut namanya. Satu batas yang dibiarkan: di antara beberapa elemen kembar bernama sama dengan satu sisipan, yang dianggap baru selalu yang terakhir.

Di bawah daftarnya ada dua keterangan yang bukan hasil:

- **Aturan yang tidak terbukti.** Aturan baru, berubah atau dihapus yang tidak kena elemen mana pun di layar yang dibuka. Pemeriksa tidak bisa bilang apa-apa tentangnya, jadi buka keadaannya sendiri atau tambahkan ke `check/states.cjs`. Aturan yang hanya pindah tempat tidak ikut didaftar.
- **Langkah yang tidak mengubah apa pun.** Langkah di `check/states.cjs` yang tidak lagi sampai ke keadaan baru, misalnya karena tombolnya sudah tidak ada.

Warna yang diganti token dihitung sama selama nilainya sama. Kelas modul dibandingkan tanpa hash-nya. Perubahan yang terbukti tanpa akibat dihitung tapi tidak didaftar: aturan untuk elemen yang tidak pernah digambar di kedua build, nilai yang sama dengan yang diberi browser ke tag itu untuk properti yang tidak diwariskan (diukur di elemen bertag sama, jadi reset tombol tetap dihitung, dan kolom isian tidak pernah dimaafkan), `gap` dan sejenisnya di kotak yang bukan flex atau grid, `::before` tanpa `content`, dan warna garis yang tidak punya `border-style`.

Diuji pada V08: `34c7c81` dibandingkan dengan `cc342d0` dan dengan `a43e85b`. Selisih kedua daftar adalah lima perubahan yang dulu lolos dari perbandingan gambar, masing-masing dengan rentang ukuran layarnya. Build yang sama direkam dua kali memberi rekaman yang sama. Membuang `padding:0; border:0; background:none` dari `.textlink` dilaporkan sebagai `BEDA`.

Yang tidak dibuktikan: hasil tata letaknya (teks turun baris, overflow, ukuran container yang jadi), animasi di tengah jalan, galeri `#/gaya`, dan isi `<svg>`. Untuk itu buka layar yang diubah, atau pakai `looks.cjs`.

Selama mengerjakan, cukup layar yang sedang diubah. Dua build disajikan di port sendiri:

```sh
node src/styles/check/cascade.cjs record --url http://127.0.0.1:<lama> --out /jalur/lama.json.gz
node src/styles/check/cascade.cjs record --url http://127.0.0.1:<baru> --out /jalur/baru.json.gz --only pohon,masuk
node src/styles/check/cascade.cjs compare /jalur/lama.json.gz /jalur/baru.json.gz
```

Layar dan langkahnya ada di `check/states.cjs`. Layar atau keadaan baru ditambahkan di sana, dan langkahnya harus jalan di build lama maupun baru. Hitungannya ada di `check/winners.cjs` dan diuji tanpa browser di `winners.test.ts`. Media query jenis baru membuat pemeriksanya berhenti dengan pesan, supaya tidak ada yang lolos tanpa dihitung.
