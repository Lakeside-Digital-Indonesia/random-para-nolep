# Tes di browser

Semua alat memakai `playwright-core` dan `axe-core` dari `bun install` di repo ini, dan menolak port 4500 dan 4600 yang dipakai Bryan. Tidak ikut `bun test`.

Seberapa ketat, dan kapan berhenti: [docs/testing-efisien.md](../../../docs/testing-efisien.md).

## Pakai yang ini

```sh
bun run cek
```

Perintah ini melihat berkas yang berubah sejak branch terpisah dari `main`, lalu menjalankan tes yang terkait saja. Server, port dan build-nya diurus sendiri.

| Yang berubah | Yang dijalankan |
|---|---|
| Dokumen | Tautannya |
| Kode apa pun | `tsc` dan `bun test` |
| Satu materi atau bagian yang dipakainya | Materi yang memakainya dimainkan utuh, dengan lebar halaman dilihat di tiap frame, dan letak tugas diperiksa di materi itu saja. Kerangka latihan ikut diperiksa kalau yang tersentuh `isi` atau `online`, dua materi yang dipakainya |
| Satu layar atau bagian yang dipakainya | Tata letak dan aksesibilitas layar itu |
| CSS global, token, konfigurasi, atau berkas yang tidak dikenali | Semua layar dan semua materi |
| Token, tema, atau canvas yang memakainya | Ditambah ganti tema saat app dipakai |
| Berkas CSS apa pun, `main.tsx` atau `styles/index.ts` | Ditambah [aturan yang menang](../src/styles/README.md#mengubah-css-tanpa-mengubah-tampilan) dibanding build sebelum branch ini, di layar yang bisa menampilkannya |
| `glitch.ts`, `motion.ts`, skill tree, atau gambar karakter | Ditambah delapan skenario performa beserta angkanya, sendirian di akhir |

- `--rencana` menunjukkan rencananya tanpa menjalankan apa pun.
- `--dari <ref>` membandingkan dengan branch atau commit lain.
- `--tanpa-performa` melewati tes performa selama ada sesi lain yang bekerja, dan mencatatnya sebagai belum dijalankan.
- `--pindah` untuk tiket yang hanya memindahkan CSS: aturan yang menang tidak boleh berubah, jadi `BEDA` dihitung gagal.
- `--terus` menjalankan semuanya walaupun ada yang gagal. Tanpa itu `cek` berhenti di kegagalan pertama.
- `--ulang` menjalankan lagi yang sudah lolos untuk build dan tes yang sama persis.
- `--semua` menjalankan paket lengkap untuk hasil gabungan. Performanya hanya mengukur dua skenario yang punya batas lolos. Enam lainnya dimainkan sekali untuk mencari error, tanpa mengukur.

Baris `BEDA` bukan gagal. Artinya ada elemen yang sekarang diatur deklarasi lain, dan daftarnya dicetak. Tiap baris harus bisa dijelaskan di tiket, dan baris penutupnya menyebut jumlahnya. Kalau tiketnya hanya memindahkan CSS, pakai `--pindah`.

### Urutan dan berapa lama

Selama mengerjakan, yang gagal di putaran sebelumnya dijalankan paling dulu, lalu yang paling cepat. Begitu satu gagal, sisanya dihentikan dan disebut di baris penutup. Yang sudah lolos tersimpan, jadi putaran sesudah perbaikan hanya menjalankan yang belum. `--semua` dan `--terus` menjalankan semuanya, yang paling lama dulu.

Jumlah pemeriksaan browser yang jalan bersama mengikuti memori yang benar-benar kosong saat itu: tiap pemeriksaan dihitung 1.350 MB, 2,5 GB disisakan untuk aplikasi lain, paling sedikit satu dan paling banyak lima. Batas memori pada putarannya sendiri ikut dihitung, jadi di bawah `systemd-run -p MemoryMax=5G` hasilnya tiga. `cek` mencetak angkanya. Prosesor tidak dibatasi. Papan latihan dan aturan CSS membuka banyak halaman sendiri, jadi dihitung dua. Tes akun dan dua tab menunggu jam, jadi tidak pernah ditemani yang berat. Performa dan selftest jalan sendirian di akhir.

Waktu kerja tanpa antre, diukur 25 Desember 2026 di laptop Bryan dengan `MemoryMax=5G` dan `CPUQuota=500%`:

| Keadaan | Lama |
|---|---|
| Tidak ada yang berubah sejak terakhir lolos | 1 sampai 2 detik, tanpa browser dan tanpa antre |
| Satu materi web berubah (`layar`) | 35 detik: tugas di atas jawaban 7, main materi 18, papan 27 |
| Sama, sesudah satu tes dibetulkan | Hanya tes itu yang jalan |
| Satu modul CSS materi berubah, tesnya sudah tersimpan | 12 detik, 9 di antaranya aturan CSS |
| Sama, tapi build lama belum punya rekaman | Tambah sekitar 110 detik, sekali per build |
| Satu berkas tes diubah, dengan `--semua` | 137 detik: tes itu, selftest dan performa |
| `--semua --ulang` dari nol | 267 detik dengan empat sekaligus, puncak memori 4.636 MB, tanpa batas prosesor (diukur koordinator di `8aca2a1`; sebelumnya 564) |
| `--semua` diulang tanpa perubahan | 32 detik, hanya performa |

Yang paling lama di `8aca2a1`: selftest 60 detik dan performa 31, keduanya sendirian; lalu papan latihan 59, tata letak 48, akun 41, cacat audit visual 41 dan aksesibilitas 39, empat sekaligus. Di tata letak, cacat audit dan aksesibilitas tidak ada pemborosan yang jelas: tata letak sudah empat halaman sekaligus, aksesibilitas berjalan di satu halaman tanpa jeda tetap, dan jeda di cacat audit menunggu gerak yang memang diperiksa. Selftest tidak dimasukkan ke kolam, karena ia sendiri sudah membuka empat browser.

### Yang sudah lolos tidak diulang

Sebelum antre, `cek` membuat build lalu menyegel tiap pemeriksaan: isi build (atau isi sumber, untuk yang memakai server dev), alatnya beserta semua berkas yang dimuatnya, berkas app yang dibaca alat itu sendiri, versi Chromium, node dan bun, paket, `vite.config.ts`, dan variabel `RPN_*` serta `CHROMIUM*`. Kalau versi Chromium tidak terbaca, tidak ada yang diambil dari simpanan. Kalau segel itu sudah pernah lolos, di worktree mana pun, barisnya jadi `LOLOS ... (sudah lolos di <sha>)` dan tesnya tidak dijalankan. Kalau semuanya begitu, `cek` selesai tanpa antre dan tanpa browser.

- Yang gagal atau `BEDA` tidak pernah disimpan. Pengukuran performa selalu dijalankan.
- Lolos sesudah gagal di build dan tes yang sama juga tidak disimpan, dan barisnya bilang begitu: tes itu hanya kadang lolos, jadi tetap dijalankan sampai ada yang berubah.
- Segel dihitung lagi sesudah tesnya selesai. Kalau ada berkas yang disimpan selagi tes antre atau jalan, lolosnya tidak disimpan.
- Baris keterangan sebuah pemeriksaan ikut disimpan dan dicetak lagi waktu dipakai ulang.
- Simpanannya di `.git/rpn-cek-lolos/` dan berlaku 14 hari.
- Alat baru yang membaca berkas app sendiri harus menambahkannya ke `READS` di `cek.cjs`. `cek.test.ts` gagal kalau ada yang terlewat, atau kalau ada `require` yang jalurnya dihitung saat jalan.
- Baris penutup memisahkan waktu antre dari waktu tes.
- Build lama tidak dites, hanya dibaca dari rekamannya. Ia dimainkan lagi hanya kalau rekamannya belum ada, belum lengkap, atau versi Chromium berganti, dan `cek` mencetak alasannya dalam satu baris.

Kalau agen lain sedang menjalankan `cek`, perintah ini menunggu giliran. Port 4740–4759 miliknya. Yang belum dijalankan ditulis di baris terakhir, misalnya alur akun yang butuh API.

Aturan pemilihannya diuji di `cek.test.ts`. Materi baru dikenali dari `src/lessons/index.ts`. Materi web cukup punya kunci jawaban di `tests/lessons/kunci/<id>.cjs`. Komik punya tes sendiri di `tests/<id>.cjs`, yang membaca port dari variabel berakhiran `_PORT`.

## Kunci jawaban materi web

Tiap materi web punya satu berkas di `tests/lessons/kunci/`. Isinya bagian demi bagian, sesuai urutan di materi. Tes main materi, tes papan dan pemeriksa kaskade membaca berkas yang sama, jadi jawaban ditulis sekali.

```js
const { press, find, write, then } = require("../gerak.cjs");

module.exports = {
  resume: 3,
  parts: [
    { id: "alamat-mana", wrong: press('src="moci.png"'), hint: true, right: press('src="foto/moci.png"') },
    { id: "teori", cards: 4 },
    { id: "ketik-alamat", hint: true, wrong: false, why: "...", right: then(write("halaman.html", "..."), press("Kumpulkan")) },
    { id: "ingat-lagi", recall: { "sebelum garis miring": "folder" } },
  ],
};
```

| Isi bagian | Artinya |
|---|---|
| `wrong` | Gerakan yang tidak boleh menyelesaikan bagian itu. Kalau memang tidak ada jawaban salah, tulis `wrong: false` dengan `why` |
| `right` | Gerakan yang menyelesaikannya |
| `hint`, `theory` | Tombol petunjuk harus memberi petunjuk, dan jawaban salah harus menawarkan teorinya |
| `next` | Nama tombol lanjut kalau bukan "Lanjut" |
| `cards` | Bagian teori dengan sekian kartu |
| `recall` | Pertanyaan ingat lagi: potongan pertanyaan dan jawabannya |
| `typed` | Soal ketik: nama berkas, teks yang benar, dan satu teks yang hampir benar. "Kumpulkan" harus mati untuk yang hampir benar |
| `play` | Satu fungsi yang memainkan seluruh bagian, untuk latihan yang punya pemeriksaan sendiri (acak, ditarik, diketik) |
| `board` | Keadaan lain yang dilihat tes papan, kalau salah lalu benar belum menunjukkan semuanya |

Gerakannya ada di `tests/lessons/gerak.cjs`: `press`, `pick`, `at`, `mark`, `tags`, `find`, `write`, `fill`, `number`, `slide`, `then`. Di HP gerakan itu mengetuk, di papan mengklik. Urutan yang dimainkan untuk latihan biasa: jawaban salah, pastikan belum selesai dan belum tercatat selesai, teori, petunjuk, jawaban benar, kotak instruksi bercentang, tombol lanjut. Kalau materi menawarkan petunjuk atau teori yang tidak disebut di kunci, tesnya gagal, supaya bantuan baru tidak lolos tanpa dicoba. Tiap bagian juga harus tercatat selesai dengan namanya sendiri.

`bun test` gagal dengan nama materi dan bagiannya kalau sebuah bagian belum punya jawaban, kalau ada isian yang tidak dikenal (salah ketik), kalau jumlah bagiannya beda dari materi, kalau namanya tidak sama dengan yang tertulis di materi, kalau ada kunci tanpa materi, atau kalau sebuah materi belum punya tempat di skill tree. Waktu dimainkan, nama bagian dicocokkan lagi dengan yang dicatat materinya, jadi dua bagian yang tertukar ketahuan. Kunci hanya ada di folder tes: `bun test` juga gagal kalau kode aplikasi memuat sesuatu dari `tests/`.

## Yang dijaga `bun test`

Tanpa browser, kurang dari satu detik. Jalankan ini dulu. Yang paling sering kena:

| Berkas di `src` | Gagal kalau |
|---|---|
| `design.test.ts` | Ada warna mentah, atau warna `dinding.svg` berbeda dari temanya |
| `lib/palette.test.ts` | Token ada di tema tapi tidak di `TOKENS`, atau sebaliknya |
| `names.test.ts` | Muncul kelas global baru, atau modul diimpor tanpa nama |
| `styles/order.test.ts` | Aturan bersyarat kalah dari aturan polos sesudahnya |
| `imports.test.ts` | Papan, alat, atau kontrol mengimpor materi atau layar, atau app mengimpor galeri |
| `dev/catalog.test.ts` | Komponen bersama tidak punya contoh di galeri |
| `ui/art/Strip.test.ts` | Hiasan terbaca oleh pembaca layar |
| `istilah.test.ts` | Istilah tidak punya arti atau bagian yang memperkenalkannya |
| `lib/progress.test.ts`, `lib/tabs.test.ts` | Kunci, saran, atau progres di dua tab berubah |

`tests/cek.test.ts` menjaga pilihan tes di `cek` sendiri.

## Menjalankan satu alat

Dari `apps/learn`, nyalakan server tes di dua terminal. Port API sengaja kosong.

```sh
RPN_API=http://127.0.0.1:4699 bunx vite --host 127.0.0.1 --port 4650 --strictPort
RPN_API=http://127.0.0.1:4699 bun run build && RPN_API=http://127.0.0.1:4699 bunx vite preview --host 127.0.0.1 --port 4651 --strictPort
```

Vite hanya mengizinkan satu server dev dan satu preview per folder. Yang kedua mati tanpa pesan di tesnya, yang terlihat cuma `ERR_CONNECTION_REFUSED`. Matikan yang lama dulu, atau pakai worktree lain.

| Yang diperiksa | Perintah |
|---|---|
| Alatnya sendiri masih bisa gagal | `node tests/selftest.cjs --url http://127.0.0.1:4650` |
| [Tata letak](responsive/README.md) | `node tests/responsive/run.cjs --dev-port 4650 --prod-port 4651` |
| [Aksesibilitas](accessibility/README.md) | `node tests/accessibility/run.cjs --url http://127.0.0.1:4650` |
| Semua materi web dimainkan utuh dari kunci jawabannya | `node tests/lessons/run.cjs --url http://127.0.0.1:4710` |
| Instruksi tepat di atas jawaban di layar lebar, enam ukuran | `node tests/lessons/susunan.cjs --url http://127.0.0.1:4710` |
| Materi yang sudah memakai papan, dibuka dan dijawab salah: terjangkau, label tidak menutupi tulisan, baris pilihan kelihatan, axe bersih | `node tests/lessons/papan.cjs --url http://127.0.0.1:4710` |
| Kerangka latihan di tiap keadaan: petunjuk, salah, benar, kembali dari teori, keluhan berikutnya | `node tests/lessons/keadaan.cjs --url http://127.0.0.1:4710` |
| Kartu teori di lima ukuran, dan arti tiap istilah | `node tests/lessons/teori.cjs --url http://127.0.0.1:4710` |
| Ujian dimainkan sampai nilai keluar di HP dan laptop. Dengan `--selftest`, bukti bahwa tesnya bisa gagal, di server dev | `node tests/ujian.cjs --url http://127.0.0.1:4651` |
| Melihat lagi langkah yang sudah selesai: ikut diperiksa di tiap langkah semua materi web | `node tests/lessons/run.cjs --url http://127.0.0.1:4710` |
| Materi manga dimainkan utuh | `V03B_PORT=4651 node tests/penjawab.cjs` |
| “Seribu orang bareng” dimainkan utuh | `RAMAI_PORT=4651 node tests/ramai.cjs` |
| Poster akun, terkunci dan tamat: aksi terlihat, mengetik di atas keyboard HP, pengalihan | `node tests/poster.cjs --url http://127.0.0.1:4651` |
| Materi komputer diunduh saat dibuka, tetap jalan tanpa internet, dan bisa dicoba lagi kalau gagal | `node tests/muat.cjs --url http://127.0.0.1:4651` |
| Tombol kembali di tengah materi, tes ulang dan ujian bertanya dulu, dan tidak bertanya kalau tidak ada yang hilang | `node tests/kembali.cjs --url http://127.0.0.1:4651` |
| Tes ulang pendek NOL: yang mandiri dihitung, yang dibantu atau ditinggal tidak, dan kasusnya berganti | `node tests/ulang.cjs --url http://127.0.0.1:4651` |
| Akun, foto, antrean admin, catatan, pengaturan dan sesi yang habis: gagal bisa diulang, fokus kembali, daftar panjang dan kosong muat, axe bersih | `node tests/akun.cjs --url http://127.0.0.1:4651` |
| Semua layar di HP rebah, laptop di-zoom 200%, 280 px dan huruf browser 150%, axe, ujian lewat keyboard, dan warna paksa Windows. Sekitar satu menit | `node tests/semua-layar.cjs --url http://127.0.0.1:4651` |
| Cacat dari audit visual tidak kembali | `node tests/visual-defects.cjs --url http://127.0.0.1:4651` |
| Skill tree: progres akun telat datang, tanda tiap status, legenda, daftar lewat keyboard, dan isi panel muat | `node tests/pohon.cjs --url http://127.0.0.1:4651` |
| Form akun muat di HP, bisa dari keyboard, dan cuma terkirim sekali | `node tests/formulir.cjs --url http://127.0.0.1:4651` |
| Dua tab di satu browser: progres nggak masuk ke akun orang lain dan nggak hilang | `node tests/dua-tab.cjs --url http://127.0.0.1:4651` |
| Tema berganti saat app dipakai | `node tests/palet.cjs --url http://127.0.0.1:4651` |
| [Performa](performance/README.md), sendirian | `node tests/performance/run.cjs --url http://127.0.0.1:4651` |

Untuk mengukur halaman yang melebar, bandingkan `scrollWidth` dengan `clientWidth`. Di mode HP `innerWidth` ikut melebar bersama halamannya, jadi pembandingnya tidak pernah gagal.

Kalau menambah pemeriksaan, tambahkan juga kerusakannya ke `selftest.cjs`. `bun run cek` membuktikannya per alat: mengubah `poster.cjs` hanya menjalankan kasus untuk `poster.cjs` (`node tests/selftest.cjs --url ... --alat poster.cjs`), dan yang lain diambil dari simpanan. Kalau belum ada satu pun yang tersimpan, semuanya dijalankan sekali jalan, empat sekaligus, dan lolosnya dicatat per alat. Mengubah `selftest.cjs` sendiri menjalankan semua kasus lagi.

`lessons/selftest.cjs` membuktikan hal yang sama untuk empat alat materi (`run.cjs`, `papan.cjs`, `keadaan.cjs`, `susunan.cjs`). Seluruhnya butuh hampir 5 menit, jadi `cek` hanya menjalankan kelompok alat yang berkasnya sendiri berubah, dengan `--alat`, dan tidak pernah semuanya. Kunci jawaban baru bukan perubahan alat: buktinya tidak diulang, tapi baris "Belum dijalankan" menyebutnya beserta perintahnya. Dengan `--only "nama kasus atau berkas tes"`, `selftest.cjs` dan `lessons/selftest.cjs` cuma menjalankan yang cocok.

Tes yang butuh akun memakai API sungguhan di database sendiri: `tests/api.sh <nama> <port API> <port app>`, lalu jalankan app dengan `RPN_API` ke port API itu. Skripnya hanya bisa membuka database `rpn_tes_<nama>`.
