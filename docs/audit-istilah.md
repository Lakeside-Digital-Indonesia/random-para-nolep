# Audit Istilah Teknis — 8 Materi `WEB-` (`apps/learn`)

Audit seluruh teks yang dilihat pelajar pada 8 materi berkode `WEB-` di `apps/learn/src/` (berbasis commit `6cdc904`, branch `desain/audit-istilah`).  
Sudut pandang audit: **pelajar baru pernah main game di HP** — belum pernah ngoding, belum pernah memakai DevTools atau editor kode desktop, dan belum tahu jargon web.


## Tindak lanjut · 24 Desember 2026

Dikerjakan Claude di `desain/istilah-web`. Audit di bawah menggambarkan keadaan sebelum itu.

- Ke-15 temuan teratas sudah ditangani. Sepuluh istilah web masuk kamus `apps/learn/src/lib/istilah.ts`: tag, browser, HTML, file, folder, CSS, px, flex, domain dan DNS.
- `src/istilah.test.ts` memeriksa kedelapan materi mengikuti urutan `needs`: istilah tidak boleh dipakai sebelum materi yang menjelaskannya, padanannya muncul minimal sekali per materi, dan kata lamanya tidak kembali.
- `tests/lessons/teori.cjs` membuka 145 kartu teori di lima ukuran. Dia menemukan dua cacat lama di layar 320 px dengan Huruf Besar: halaman terdorong keluar layar, dan kode panjang di kartu alamat. Keduanya sudah dibetulkan.
- **Belum:** cara menulis CSS (kurung kurawal, titik dua, titik koma, `class`) tidak pernah diajarkan sebelum Bengkel level Sedang memintanya. Kalimat penyebabnya sudah diperjelas, tapi jurang itu perlu materi sendiri. Istilah kecil lain di Bagian 4 yang berstatus Belum juga masih terbuka.

---

## 1. Ringkasan Eksekutif & Angka Utama

Secara umum, gaya bahasa 8 materi `WEB-` sudah sangat dekat dengan prinsip *"istilah muncul setelah bendanya kelihatan"* di `docs/learn-plan.md`: banyak jargon berat (`halusinasi`, `prompt`, `overflow`, `status code`, `redirect`, `hosting`, `commit`, `atribut`, `selector`, `property`, `value`, `diff`, `kontras`, `layout`, `script`, `console`) sengaja **dihindari** dari naskah pelajar.

Namun masih ditemukan beberapa celah kritis yang berpotensi bikin pemula berhenti, terutama:
1. Istilah yang dipakai sejak awal tanpa definisi (`browser`, `file`, `.html`, `Enter`, `AI`).
2. Istilah yang **hanya** dijelaskan di kartu `Teori` yang punya tombol **Lewati teori**, padahal ditanyakan di `Ingat lagi` (`img`, `src`). Pelajar tetap bisa lulus karena jawabannya ditampilkan lalu ditanya ulang.
3. Celah prasyarat (`needs` DAG): `WEB-06` tidak mensyaratkan `WEB-03` (`alamat`) tapi memunculkan `404`, `alt`, dan `href`; `WEB-07` tidak mensyaratkan `WEB-02` (`struktur`) tapi memakai `<h2>`, `<ul>`, `<li>` selain `<head>`, `<title>`, `<body>`, `<meta>`.
4. Lonjakan sintaks tak diajarkan di `WEB-05` dan `WEB-08` level Sedang (`<div>`, `class`, pemilih kelas `.menu`, `:` titik dua, `;` titik koma, `{ }` kurung kurawal, `<!-- -->` komentar, `display: none`, `space-between`, shorthand `padding` 2 angka, `flex: 0 0 170px`).

### Angka Utama Hasil Audit

| Kelompok Audit | Jumlah | Keterangan |
|---|---:|---|
| **Bagian A — Istilah tampil ke pelajar (prosa, instruksi, teori, kontrol, feedback, UI)** | **92** | Diurutkan sesuai kemunculan pertama pada alur `needs` |
| — Status `Sudah` | 31 | Dijelaskan sebelum atau tepat saat muncul |
| — Status `Sebagian` | 11 | Disinggung/diperlihatkan konteksnya, belum tuntas untuk pemula nol |
| — Status `Hanya di dialog Teori opsional` | 3 | Hanya ada di kartu `Teori` (bisa dilewati lewat tombol `Lewati teori`) |
| — Status `Baru dijelaskan belakangan` | 3 | Muncul lebih dulu sebelum materi yang menjelaskannya (`server`, `flex`, `display`) |
| — Status `Belum` | 44 | Muncul di teks/UI pelajar tanpa penjelasan di 8 materi `WEB-` |
| **Bagian B — Istilah/token di dalam cuplikan kode contoh HTML/CSS/URL** | **31** | Kode yang dipelajari/diedit pelajar (dipisahkan dari prosa) |
| **Bagian C — Istilah khusus komentar kode / internal dev** | **22** | Tidak tampil ke pelajar di alur 8 materi `WEB-` |

*(Catatan: `31 + 11 + 3 + 3 + 44 = 92` istilah pada Bagian A. Rincian tiap baris ada di Bagian 4, 5, dan 6.)*

---

## 2. Urutan 8 Materi `WEB-` Sesuai Syarat `needs`

Diverifikasi langsung dari [`apps/learn/src/lessons/index.ts`](../apps/learn/src/lessons/index.ts#L43-L53) pada commit **`6cdc904`**:

| Urutan | Kode & ID | Judul | `needs` | Sumber Materi, Teori & Kasus |
|---|---|---|---|---|
| 1 | `WEB-01` (`isi`) | Rebut halamannya | `[]` | [`isi.tsx`](../apps/learn/src/lessons/isi.tsx), [`teori-isi.tsx`](../apps/learn/src/lessons/teori-isi.tsx) |
| 2 | `WEB-02` (`struktur`) | Pecah yang numpuk | `["isi"]` | [`struktur.tsx`](../apps/learn/src/lessons/struktur.tsx), [`teori-struktur.tsx`](../apps/learn/src/lessons/teori-struktur.tsx) |
| 3 | `WEB-03` (`alamat`) | Foto yang hilang | `["isi"]` | [`alamat.tsx`](../apps/learn/src/lessons/alamat.tsx), [`teori-alamat.tsx`](../apps/learn/src/lessons/teori-alamat.tsx) |
| 4 | `WEB-04` (`jarak`) | Tarik sampai lega | `["isi"]` | [`jarak.tsx`](../apps/learn/src/lessons/jarak.tsx), [`teori-jarak.tsx`](../apps/learn/src/lessons/teori-jarak.tsx), [`kucing.tsx`](../apps/learn/src/lessons/kucing.tsx) |
| 5 | `WEB-05` (`layar`) | Muat di HP teman | `["jarak"]` | [`layar.tsx`](../apps/learn/src/lessons/layar.tsx), [`teori-layar.tsx`](../apps/learn/src/lessons/teori-layar.tsx) |
| 6 | `WEB-06` (`periksa-ai`) | AI-nya yakin banget | `["struktur", "layar"]` | [`ai.tsx`](../apps/learn/src/lessons/ai.tsx), [`teori-ai.tsx`](../apps/learn/src/lessons/teori-ai.tsx), [`kasus-ai.ts`](../apps/learn/src/lessons/kasus-ai.ts) |
| 7 | `WEB-07` (`online`) | Link-nya kosong | `["alamat"]` | [`online.tsx`](../apps/learn/src/lessons/online.tsx), [`teori-online.tsx`](../apps/learn/src/lessons/teori-online.tsx), [`kasus-online.ts`](../apps/learn/src/lessons/kasus-online.ts) |
| 8 | `WEB-08` (`bengkel`) | Hari ujian | `["layar", "struktur", "alamat"]` | [`bengkel.tsx`](../apps/learn/src/lessons/bengkel.tsx), [`kasus.ts`](../apps/learn/src/lessons/kasus.ts), [`kasus-ketik.ts`](../apps/learn/src/lessons/kasus-ketik.ts) |

```mermaid
flowchart LR
  W1["WEB-01: isi"] --> W2["WEB-02: struktur"]
  W1 --> W3["WEB-03: alamat"]
  W1 --> W4["WEB-04: jarak"]
  W4 --> W5["WEB-05: layar"]
  W2 --> W6["WEB-06: periksa-ai"]
  W5 --> W6
  W3 --> W7["WEB-07: online"]
  W5 --> W8["WEB-08: bengkel"]
  W2 --> W8
  W3 --> W8
```

**Catatan cabang `needs`:**
- `WEB-01` punya `needs: []`, artinya pelajar dapat memainkannya langsung tanpa menyelesaikan `DASAR-01` (`penjawab`). Selain itu, pada kunjungan pertama (`journal.all().length === 0`), layar `Cara main` (`Brief`) tidak terbuka otomatis ([`App.tsx:63`](../apps/learn/src/App.tsx#L63)).
- `WEB-02`, `WEB-03`, dan `WEB-04` sama-sama terbuka setelah `WEB-01`.
- `WEB-06` **tidak mensyaratkan `WEB-03` (`alamat`)**, dan `WEB-07` **tidak mensyaratkan `WEB-02` (`struktur`)** maupun `WEB-05` (`layar`).

---

## 3. 15 Temuan Teratas (Paling Mungkin Bikin Pemula Berhenti)

Diurutkan dari yang paling berisiko menghentikan pemula di awal alur atau saat soal berlangsung:

### 1. Tumpukan 3 jargon CSS mendadak: `flex`, `grid`, dan `display` di `WEB-04` (`jarak`)
- **Lokasi:** [`apps/learn/src/lessons/teori-jarak.tsx:33-34`](../apps/learn/src/lessons/teori-jarak.tsx#L33-L34)
- **Teks asli:** `"`*`gap`*` memberi jarak yang sama di antara kotak yang berjajar. Ditulis di bungkusnya, dan bungkusnya harus `*`flex`*` atau `*`grid`*`."` + `.daftar { display: grid; gap: 14px; }`
- **Kenapa menghambat:** `display` dan `flex` baru diajarkan di materi berikutnya (`WEB-05`), sedangkan `grid` **tidak pernah dijelaskan sama sekali** di seluruh 8 materi. Pemula yang baru tahu kata `padding` langsung dilempari tiga istilah CSS asing sekaligus.
- **Usulan pengganti:**
  > "`gap` memberi jarak yang sama di antara kotak. Ditulis di bungkusnya, dan bungkusnya perlu diatur dulu, misalnya pakai `display: grid` yang menyusun kotak dengan rapi."

  Syarat `display` harus tetap ada, karena `gap` tidak berpengaruh pada bungkus biasa. `flex` cukup dikenalkan di `WEB-05`.

### 2. Kata `browser` dipakai sejak `WEB-01` dan jadi peran utama di `WEB-03`, tanpa pernah dijelaskan
- **Lokasi:** [`apps/learn/src/lessons/teori-isi.tsx:15`](../apps/learn/src/lessons/teori-isi.tsx#L15), [`apps/learn/src/lessons/briefing.ts:31`](../apps/learn/src/lessons/briefing.ts#L31), [`apps/learn/src/lessons/alamat.tsx:94`](../apps/learn/src/lessons/alamat.tsx#L94)
- **Teks asli:** `"Kalau penutupnya hilang, browser nggak tahu isinya selesai di mana."` (`teori-isi.tsx:15`); `"Di quiz pertama kamu berperan jadi browser, dan itu agak bikin mikir."` (`briefing.ts:31`)
- **Kenapa menghambat:** Pemula yang cuma main game di HP mengenal Chrome atau Safari sebagai "Chrome" atau "aplikasi buat buka link", bukan istilah `browser`. Diminta "berperan jadi browser" terasa seperti disuruh memerankan sesuatu yang tidak dikenal.
- **Usulan pengganti:**
  - Di `teori-isi.tsx:15`: `"Kalau penutupnya hilang, browser (aplikasi buat buka web, kayak Chrome) nggak tahu isinya selesai di mana."`
  - Di `briefing.ts:31`: `"Di quiz pertama kamu berperan jadi browser (aplikasi buat buka web, kayak Chrome). Pelan-pelan saja, ikuti alamatnya."`
  - Sesudah dijelaskan sekali di sini, pakai kata `browser` terus. Jangan ganti dengan sebutan lain.

### 3. `img` dan `src` hanya dijelaskan di `Teori` yang boleh dilewati, padahal wajib diuji di `Ingat lagi` (`WEB-01`)
- **Lokasi:** [`apps/learn/src/lessons/teori-isi.tsx:29`](../apps/learn/src/lessons/teori-isi.tsx#L29), [`apps/learn/src/lessons/Teori.tsx:41`](../apps/learn/src/lessons/Teori.tsx#L41), [`apps/learn/src/lessons/teori-isi.tsx:39-41`](../apps/learn/src/lessons/teori-isi.tsx#L39-L41)
- **Teks asli:** `"Foto pakai img. Dia nggak membungkus tulisan, jadi nggak perlu penutup. Nama file fotonya ditulis di src."` (`teori-isi.tsx:29`); tombol `"Lewati teori"` (`Teori.tsx:41`); soal `"Penanda untuk foto?"` & `"Nama file foto ditulis di mana?"` (`teori-isi.tsx:39,41`)
- **Kenapa menghambat:** Jika pelajar menekan `"Lewati teori"`, mereka tidak pernah mendapat penjelasan `img` maupun `src` di 4 scene `WEB-01` lainnya (`MakeItYours` hanya menampilkan dropdown tanpa menjelaskan `img`/`src`), lalu baru menemuinya di `Ingat lagi`.
- **Tingkat: sedang.** Jawaban salah tidak menggagalkan materi. `Ingat lagi` menampilkan jawabannya, menawarkan kartu teorinya, lalu bertanya lagi ([`Ingat.tsx:31`](../apps/learn/src/lessons/Ingat.tsx#L31)).
- **Usulan pengganti:**
  > Tambahkan catatan ringkas di umpan balik `MakeItYours` ([`isi.tsx:64`](../apps/learn/src/lessons/isi.tsx#L64)) saat selesai: `"Di kode, foto selalu pakai penanda img, dan nama filenya ditulis di src."`

### 4. `WEB-06` (`periksa-ai`) memunculkan `404`, `alt`, dan `href` meski `WEB-03` (`alamat`) bukan syaratnya
- **Lokasi:** [`apps/learn/src/lessons/index.ts:51`](../apps/learn/src/lessons/index.ts#L51), [`apps/learn/src/lessons/ai.tsx:79`](../apps/learn/src/lessons/ai.tsx#L79), [`apps/learn/src/lessons/kasus-ai.ts:56-57`](../apps/learn/src/lessons/kasus-ai.ts#L56-L57)
- **Teks asli:** `"File {target} nggak ada (404)."` (`ai.tsx:79`); `"Tanpa alt, foto yang gagal dimuat nggak punya keterangan"` (`kasus-ai.ts:56`)
- **Kenapa menghambat:** Karena `WEB-06` punya `needs: ["struktur", "layar"]`, pelajar bisa masuk `WEB-06` tanpa pernah main `WEB-03` (`alamat`) atau `WEB-07` (`online`), sehingga `(404)`, `alt`, dan `href` muncul tanpa konteks.
- **Usulan pengganti:**
  - Di `ai.tsx:79`: `"File {target} nggak ketemu di sini (kodenya 404)."`
  - Di `kasus-ai.ts:56`: `"Tanpa keterangan alt, orang nggak tahu isi fotonya kalau fotonya gagal tampil."`

### 5. `WEB-07` (`online`) melempar `<head>`, `<title>`, `<body>`, `<meta>`, `name`, `content`, `device-width`, plus `<h2>`/`<ul>`/`<li>` sekaligus
- **Lokasi:** [`apps/learn/src/lessons/online.tsx:130-148`](../apps/learn/src/lessons/online.tsx#L130-L148), [`apps/learn/src/lessons/online.tsx:154`](../apps/learn/src/lessons/online.tsx#L154)
- **Teks asli:** `"Tambahkan <meta name="viewport" content="width=device-width"> di dalam head."` (`online.tsx:148`); `"Tag meta nggak punya penutup, sama seperti img."` (`online.tsx:154`)
- **Kenapa menghambat:** Pelajar yang lewat jalur `WEB-01 -> WEB-03 -> WEB-07` belum tentu sudah belajar `<h2>`, `<ul>`, `<li>` (`WEB-02`), dan belum pernah kenal `<title>`, `<body>`, `meta`, `name`, `content`, maupun `device-width`.
- **Usulan pengganti:**
  - Di `teori-online.tsx:37`: `"Tanpa baris khusus bernama viewport ini, HP mengira layarnya lebar lalu mengecilkan semuanya. Barisnya ditaruh di dalam head (bagian catatan untuk browser, nggak tampil di halaman)."`
  - Di `online.tsx:148`: `"Tempel baris pengatur layar HP ini: <meta name="viewport" content="width=device-width"> di dalam head (isi kode di atas itu setting-nya, tinggal tulis persis)."`

### 6. `WEB-08` level Sedang memakai `class`, pemilih kelas `.menu`, `<div>`, `<!-- -->`, `:`, `;`, `}`, `display: none`, `space-between` yang tidak pernah diajarkan
- **Lokasi:** [`apps/learn/src/lessons/kasus-ketik.ts:58,65-80`](../apps/learn/src/lessons/kasus-ketik.ts#L58), [`apps/learn/src/lessons/bengkel.tsx:229-230`](../apps/learn/src/lessons/bengkel.tsx#L229-L230), [`apps/learn/src/lessons/layar.tsx:141-155`](../apps/learn/src/lessons/layar.tsx#L141-L155)
- **Teks asli:** `"Kalimat pembuka ada di dalam komentar <!-- -->, jadi nggak ditampilkan"` (`:58`); `'Kelasnya "menuu", padahal di CSS namanya .menu'` (`:65`); `"Pemilih kelas harus pakai titik: .menu, bukan menu"` (`:67`); `"CSS memakai titik dua, bukan sama dengan"` (`:69`); `"Titik koma hilang, jadi baris itu dan baris sesudahnya nggak terbaca"` (`:77`); `"Kurung tutup } di .kartu hilang, jadi semua aturan di bawahnya ikut terkurung"` (`:80`)
- **Kenapa menghambat:** Ini jurang terbesar antara `WEB-01..07` dan `WEB-08`: sintaks dasar CSS (`{ }`, `:`, `;`, `.kelas`) serta HTML (`div`, `class`, `<!-- -->`, `button`) tidak pernah diajarkan sebelumnya, tapi menjadi isi catatan penyebab kerusakan dan syarat lulus di `WEB-08`.
- **Usulan pengganti (untuk catatan penyebab `truth` di `kasus-ketik.ts`):**
  - `:58`: `"Kalimatnya dibungkus <!-- -->, tanda catatan tersembunyi di HTML yang sengaja nggak ditampilkan ke halaman."`
  - `:65`: `'Namanya di HTML tertulis "menuu", padahal di gaya.css tertulis .menu. Harus sama persis.'`
  - `:67`: `"Di CSS, nama kelompok dari HTML harus diawali tanda titik: .menu, bukan menu."`
  - `:80`: `"Kurung tutup } di bagian .kartu hilang, jadi aturan di bawahnya ikut kacau."`

### 7. `file`, `folder`, dan `akhiran` (`.html`, `.png`, `.jpg`, `.htm`) muncul sejak `WEB-01`/`WEB-03` tanpa pengenalan konsep
- **Lokasi:** [`apps/learn/src/lessons/isi.tsx:40`](../apps/learn/src/lessons/isi.tsx#L40), [`apps/learn/src/lessons/teori-isi.tsx:29`](../apps/learn/src/lessons/teori-isi.tsx#L29), [`apps/learn/src/lessons/briefing.ts:29-30`](../apps/learn/src/lessons/briefing.ts#L29-L30), [`apps/learn/src/lessons/teori-alamat.tsx:27`](../apps/learn/src/lessons/teori-alamat.tsx#L27)
- **Teks asli:** `"Nama file fotonya ditulis di src."` (`teori-isi.tsx:29`); `"Huruf besar, huruf kecil, dan akhirannya ikut dihitung."` (`teori-alamat.tsx:27`)
- **Kenapa menghambat:** Pengguna HP terbiasa menyebut foto/gambar atau halaman, bukan `file` dan `akhiran` (ekstensi seperti `.png` vs `.jpg`, `.html` vs `.htm`).
- **Usulan pengganti:**
  - Di `teori-isi.tsx:29`: `"Foto pakai img. Dia nggak membungkus tulisan, jadi nggak perlu penutup. Nama gambarnya (misalnya moci.png) ditulis di src."`
  - Di `teori-alamat.tsx:27`: `"Huruf besar, huruf kecil, dan akhiran setelah titik (seperti .png atau .jpg) harus sama persis."`

### 8. Jalur file desktop `file:///C:/Raka/halaman.html` dan `https://` di `WEB-07` (`online`)
- **Lokasi:** [`apps/learn/src/lessons/online.tsx:45,48`](../apps/learn/src/lessons/online.tsx#L45-L48)
- **Teks asli:** `"HP temanmu mencari C:\Raka di HP-nya sendiri, dan tentu saja nggak ada."` (`:45`); pilihan `["file:///C:/Raka/halaman.html", "https://kopi-raka.contoh"]` (`:48`)
- **Kenapa menghambat:** Pelajar yang hanya pernah pakai HP tidak mengenal alamat drive Windows `C:\Raka` atau awalan `file:///` dan `https://`.
- **Usulan pengganti:**
  > `"Awalan file:///C:/... itu alamat folder di laptopmu sendiri. HP temanmu nggak punya isi laptopmu, makanya nggak ketemu. Yang pakai https:// menunjuk ke komputer di internet yang bisa dibuka siapa saja."`

### 9. `HTML` dan `CSS` baru dinamai sambil lalu tanpa menjelaskan peran & hubungannya
- **Lokasi:** [`apps/learn/src/lessons/isi.tsx:98`](../apps/learn/src/lessons/isi.tsx#L98), [`apps/learn/src/lessons/teori-jarak.tsx:12`](../apps/learn/src/lessons/teori-jarak.tsx#L12), [`apps/learn/src/lessons/jarak.tsx:55`](../apps/learn/src/lessons/jarak.tsx#L55)
- **Teks asli:** `"Penanda kayak gini namanya tag, dan bahasanya HTML."` (`isi.tsx:98`); `"Tampilan dan jaraknya diatur dengan CSS."` (`teori-jarak.tsx:12`)
- **Kenapa menghambat:** Ketika masuk `WEB-04` (`gaya.css`) dan `WEB-08` (tab `halaman.html` & `gaya.css`), pelajar tidak pernah diberitahu bahwa satu halaman memakai dua file terpisah: `HTML` untuk isi, `CSS` untuk rupa/tampilan.
- **Usulan pengganti:**
  - Di `teori-jarak.tsx:12`: `"Isi halaman ditulis di HTML, sedangkan jarak, ukuran, dan warnanya diatur di file lain bernama CSS."`

### 10. `px` / `piksel` dan kata `Satuan` muncul di `WEB-04` & `WEB-05` tanpa menjelaskan apa itu piksel
- **Lokasi:** [`apps/learn/src/lessons/teori-jarak.tsx:14`](../apps/learn/src/lessons/teori-jarak.tsx#L14), [`apps/learn/src/lessons/teori-layar.tsx:54,56`](../apps/learn/src/lessons/teori-layar.tsx#L54)
- **Teks asli:** `"Bacanya: kartu, jarak dalamnya 16 piksel."` (`teori-jarak.tsx:14`); `"Satuan yang ikut lebar tempatnya?"` / `"Satuan yang ukurannya tetap?"` (`teori-layar.tsx:54,56`)
- **Kenapa menghambat:** Pemula tidak tahu seberapa besar "16 piksel" di layar HP, dan kata `satuan` di `Ingat lagi` (`WEB-05`) belum pernah dipakai di kartu teori `WEB-05` (yang memakai istilah `"angka mati, angka ikut"`).
- **Usulan pengganti:**
  - Di `teori-jarak.tsx:14`: `"Bacanya: kartu, jarak dalamnya 16 piksel (px itu titik-titik kecil ukuran layar, makin besar angkanya makin lega)."`
  - Di `teori-layar.tsx:54,56`: `"Ukuran yang ikut lebar tempatnya (tulis simbolnya)?"` dan `"Ukuran tetap yang nggak ikut lebar layar (tulis singkatannya)?"`

### 11. `Enter` di `WEB-02` (`struktur`) dan `Esc, lalu Tab` + `editor` di kotak ketik kode
- **Lokasi:** [`apps/learn/src/lessons/struktur.tsx:23,34`](../apps/learn/src/lessons/struktur.tsx#L23), [`apps/learn/src/toys/Editor.tsx:96`](../apps/learn/src/toys/Editor.tsx#L96)
- **Teks asli:** `"Buat browser, Enter itu cuma spasi."` (`struktur.tsx:23`); `"Keluar dari editor: Esc, lalu Tab"` (`Editor.tsx:96`)
- **Kenapa menghambat:** Di papan ketik HP, tombol turun baris sering cuma bergambar panah bengkok (`↵`), bukan tulisan `Enter`, dan tombol `Esc` / `Tab` tidak ada di keyboard HP.
- **Usulan pengganti:**
  - Di `struktur.tsx:23`: `"Kodenya udah turun baris, tapi halamannya tetap numpuk. Buat browser, turun baris (Enter) itu cuma spasi."`
  - Di `Editor.tsx:96`: `"Keluar dari kotak kode (keyboard fisik): tekan Esc, lalu Tab."`

### 12. `server` muncul prematur di `WEB-03` (`alamat`) sebelum baru diajarkan di `WEB-07` (`online`)
- **Lokasi:** [`apps/learn/src/lessons/alamat.tsx:20`](../apps/learn/src/lessons/alamat.tsx#L20), [`apps/learn/src/lessons/teori-alamat.tsx:27`](../apps/learn/src/lessons/teori-alamat.tsx#L27)
- **Teks asli:** `"Huruf besar dan kecil dianggap beda di banyak server"` (`alamat.tsx:20`); `"Di banyak server, Kopi.png dan kopi.png itu dua file yang beda."` (`teori-alamat.tsx:27`)
- **Kenapa menghambat:** Karena `WEB-01` (`isi`) punya `needs: []` dan `WEB-03` hanya mensyaratkan `WEB-01`, pelajar yang belum main `DASAR-01` atau `WEB-07` akan langsung membaca kata `server` saat salah menebak di scene pertama `WEB-03`.
- **Tingkat: rendah.** `server` sudah dikenalkan di `DASAR-01`, materi pertama yang disodorkan menu ([`Server.tsx:11`](../apps/learn/src/comic/Server.tsx#L11)). Yang kena cuma pelajar yang langsung membuka `WEB-01` dari skill tree.
- **Usulan pengganti:**
  - Di `teori-alamat.tsx:27`: `"Di banyak server (komputer yang menyimpan halaman web), Kopi.png dan kopi.png itu dua file yang beda."`
  - `alamat.tsx:20` tetap. Kata `server` dipakai terus, tanpa sebutan pengganti.
  - Bryan memutuskan `DASAR-01` jadi syarat `WEB-01` (branch `desain/syarat-dasar`), jadi `server` sudah dikenal sebelum `WEB-03`.

### 13. Shorthand CSS `padding: 2px 4px` (dua angka) di `WEB-04` dan `flex: 0 0 170px` + warna hex `#...` di `WEB-05`
- **Lokasi:** [`apps/learn/src/lessons/kucing.tsx:140,163`](../apps/learn/src/lessons/kucing.tsx#L140,163), [`apps/learn/src/lessons/layar.tsx:152`](../apps/learn/src/lessons/layar.tsx#L152), [`apps/learn/src/lessons/kasus-ketik.ts:76`](../apps/learn/src/lessons/kasus-ketik.ts#L76)
- **Teks asli:** `padding: [input] 4px;` (`kucing.tsx:163`); `flex: 0 0 170px;` dan `background: #cfd5ff;` (`layar.tsx:152,154`); `"padding atas-bawah tombolnya cuma 1px"` (`kasus-ketik.ts:76`)
- **Kenapa menghambat:** Pelajar baru paham `padding: 16px` (satu angka), tiba-tiba melihat dua angka di `kucing.tsx` dan tiga angka di `flex: 0 0 170px` plus kode hex `#cfd5ff` saat mengedit `TypeTheWidth` (`WEB-05`).
- **Usulan pengganti:**
  - Di `kucing.tsx:163` (bila perlu keterangan singkat di komentar/UI atau `say`): `"Di tombol, angka pertama padding untuk atas-bawah, angka kedua untuk kiri-kanan."`
  - Di `layar.tsx:152` (`TRIP`): baris `flex: 0 0 170px;` harus tetap ada. Tambahkan ke petunjuk: `"flex: 0 0 170px artinya lebar kartunya tetap 170px. Baris itu nggak perlu diubah."`
  - Jangan diganti `width: 170px`. Di layar 320px, ketiga kartu menyusut jadi 99px dan langsung muat, jadi tujuan "Kartunya muat di HP" tercapai tanpa `flex-wrap`. Dengan `flex: 0 0 170px`, kartu ketiga keluar sampai 534px (diukur di Chromium).

### 14. Istilah `"pembaca layar"` di `WEB-08` mengganti penjelasan ramah di `WEB-03`
- **Lokasi:** [`apps/learn/src/lessons/kasus-ketik.ts:62`](../apps/learn/src/lessons/kasus-ketik.ts#L62) (bandingkan dengan [`apps/learn/src/lessons/alamat.tsx:147`](../apps/learn/src/lessons/alamat.tsx#L147))
- **Teks asli:** `"Aku pakai pembaca layar. Itu foto apa?"` (`kasus-ketik.ts:62`)
- **Kenapa menghambat:** Di `WEB-03`, konsep screen reader dijelaskan sangat jernih tanpa jargon (`"Orang yang nggak bisa melihat juga dengar tulisan ini dari HP-nya"`). Di `WEB-08`, muncul terjemahan kaku `"pembaca layar"` yang bisa disalahpahami sebagai "pengunjung yang sedang membaca layar HP".
- **Usulan pengganti:**
  > `"HP-ku membacakan isi layar karena aku nggak bisa melihat. Itu foto apa?"`

### 15. Pilihan `display: block`, tombol `Unggah file`, dan `Arahkan domain` belum terasa akrab bagi pemula HP
- **Lokasi:** [`apps/learn/src/lessons/layar.tsx:132`](../apps/learn/src/lessons/layar.tsx#L132), [`apps/learn/src/lessons/teori-online.tsx:45`](../apps/learn/src/lessons/teori-online.tsx#L45), [`apps/learn/src/lessons/kasus-online.ts:17,19`](../apps/learn/src/lessons/kasus-online.ts#L17)
- **Teks asli:** `display: [block | flex]` (`layar.tsx:132`); `"Arahkan domain ke server"` (`kasus-online.ts:17`); `"Unggah file yang diminta"` (`kasus-online.ts:19`)
- **Kenapa menghambat:** Di `WEB-05` Teori, `block` hanya dinamai `"Tanpa flex"`, lalu di Quiz muncul sebagai kata teknis `block`. Di `WEB-07`, kata baku `"unggah"` kurang dikenal pengguna HP dibanding `"upload"` / `"kirim ke server"`, dan `"arahkan domain"` terasa abstrak.
- **Usulan pengganti:**
  - Di `teori-layar.tsx:31`: ubah label `"Tanpa flex"` menjadi `"block (tumpuk ke bawah)"` agar kata `block` sudah terbaca artinya sebelum Quiz.
  - Di `kasus-online.ts:17,19`: `"Isi nomor server untuk domain ini"` (atau `"Sambungkan domain ke server"`) dan `"Kirim (upload) file yang diminta ke server"`.

---

## 4. Inventaris Lengkap Istilah yang Tampil ke Pelajar (Bagian A: Prosa, Instruksi, Teori, Kontrol, Umpan Balik, & Shell UI)

Diurutkan menurut **kemunculan pertama** mengikuti alur `needs` (`WEB-01` → `WEB-02` → `WEB-03` → `WEB-04` → `WEB-05` → `WEB-06` → `WEB-07` → `WEB-08`), termasuk elemen shell (`App.tsx`, `Top.tsx`, `Brief.tsx`, `Scene.tsx`, `Teori.tsx`, `Ketik.tsx`, `Editor.tsx`, `tidy.ts`, `Stretch.tsx`) yang muncul langsung di dalam alur tersebut.

| No | Istilah | Materi & Bagian Pertama Muncul | `file:baris` | Kalimat Asli | Status Penjelasan | Lokasi Penjelasan |
|---:|---|---|---|---|---|---|
| 1 | `halaman web` / `web` | `WEB-01` (`isi`) — Pengantar / Judul | [`briefing.ts:16`](../apps/learn/src/lessons/briefing.ts#L16) | `"Halaman web itu tulisan yang diberi tanda."` | Sudah | [`briefing.ts:16`](../apps/learn/src/lessons/briefing.ts#L16), [`isi.tsx:32`](../apps/learn/src/lessons/isi.tsx#L32) |
| 2 | `kode` | `WEB-01` (`isi`) — Tebak dulu (`FindTitle`) | [`isi.tsx:32`](../apps/learn/src/lessons/isi.tsx#L32) | `"Yang putih halamannya, yang hitam kodenya."` | Sudah | [`isi.tsx:32`](../apps/learn/src/lessons/isi.tsx#L32), [`teori-isi.tsx:8`](../apps/learn/src/lessons/teori-isi.tsx#L8) |
| 3 | `halaman.html` (`.html`) | `WEB-01` (`isi`) — Tebak dulu (`FindTitle`) | [`isi.tsx:40`](../apps/learn/src/lessons/isi.tsx#L40) | `<Code title="halaman.html">` | Belum | - |
| 4 | `.png` | `WEB-01` (`isi`) — Tebak dulu (`FindTitle`) | [`isi.tsx:41`](../apps/learn/src/lessons/isi.tsx#L41) | `{PHOTOS[0]}.png` (tampil: `kucing-ngoding.png`) | Belum | - *(baru disebut "akhirannya" di `teori-alamat.tsx:27`)* |
| 5 | `quiz` | `WEB-01` (`isi`) — Pengantar / Bilah tahap | [`index.ts:38`](../apps/learn/src/lessons/index.ts#L38) | `const full = ["Tebak dulu", "Teori", "Kisi-kisi", "Quiz", "Quiz", "Quiz", "Ingat lagi"];` | Belum | - |
| 6 | `browser` | `WEB-01` (`isi`) — Teori (`ReadTheory`) | [`teori-isi.tsx:15`](../apps/learn/src/lessons/teori-isi.tsx#L15) | `"Kalau penutupnya hilang, browser nggak tahu isinya selesai di mana."` | Belum | - |
| 7 | `tag` | `WEB-01` (`isi`) — Teori (`ReadTheory`) | [`teori-isi.tsx:15`](../apps/learn/src/lessons/teori-isi.tsx#L15) | `"Pembuka dan penutup ini namanya tag."` | Sudah | [`teori-isi.tsx:15`](../apps/learn/src/lessons/teori-isi.tsx#L15), [`isi.tsx:98`](../apps/learn/src/lessons/isi.tsx#L98) |
| 8 | `h1` | `WEB-01` (`isi`) — Teori (`ReadTheory`) | [`teori-isi.tsx:22`](../apps/learn/src/lessons/teori-isi.tsx#L22) | `"h1 dipakai untuk judul utama."` | Sudah | [`teori-isi.tsx:22`](../apps/learn/src/lessons/teori-isi.tsx#L22) |
| 9 | `p` | `WEB-01` (`isi`) — Teori (`ReadTheory`) | [`teori-isi.tsx:22`](../apps/learn/src/lessons/teori-isi.tsx#L22) | `"p dipakai untuk kalimat biasa, dari kata paragraf."` | Sudah | [`teori-isi.tsx:22`](../apps/learn/src/lessons/teori-isi.tsx#L22) |
| 10 | `paragraf` | `WEB-01` (`isi`) — Teori (`ReadTheory`) | [`teori-isi.tsx:22`](../apps/learn/src/lessons/teori-isi.tsx#L22) | `"p dipakai untuk kalimat biasa, dari kata paragraf."` | Belum | - |
| 11 | `img` | `WEB-01` (`isi`) — Teori (`ReadTheory`) | [`teori-isi.tsx:29`](../apps/learn/src/lessons/teori-isi.tsx#L29) | `"Foto pakai img. Dia nggak membungkus tulisan, jadi nggak perlu penutup."` | Hanya di dialog Teori opsional | [`teori-isi.tsx:29`](../apps/learn/src/lessons/teori-isi.tsx#L29) *(bisa dilewati dengan `Lewati teori`)* |
| 12 | `src` | `WEB-01` (`isi`) — Teori (`ReadTheory`) | [`teori-isi.tsx:29`](../apps/learn/src/lessons/teori-isi.tsx#L29) | `"Nama file fotonya ditulis di src."` | Hanya di dialog Teori opsional | [`teori-isi.tsx:29`](../apps/learn/src/lessons/teori-isi.tsx#L29), [`teori-alamat.tsx:34`](../apps/learn/src/lessons/teori-alamat.tsx#L34) |
| 13 | `file` | `WEB-01` (`isi`) — Teori (`ReadTheory`) | [`teori-isi.tsx:29`](../apps/learn/src/lessons/teori-isi.tsx#L29) | `"Nama file fotonya ditulis di src."` | Belum | - |
| 14 | `HTML` | `WEB-01` (`isi`) — Quiz 2 (`CloseIt`) | [`isi.tsx:98`](../apps/learn/src/lessons/isi.tsx#L98) | `"Penanda kayak gini namanya tag, dan bahasanya HTML."` | Sebagian | [`isi.tsx:98`](../apps/learn/src/lessons/isi.tsx#L98) *(dinamai, belum dijelaskan peran vs CSS)* |
| 15 | `progres` | `WEB-01` (`isi`) — Layar tamat (`Done`) | [`App.tsx:125`](../apps/learn/src/App.tsx#L125) | `"Simpan progres ini?"` | Belum | - |
| 16 | `akun` | `WEB-01` (`isi`) — Layar tamat (`Done`) | [`App.tsx:126`](../apps/learn/src/App.tsx#L126) | `"Dengan akun, kamu bisa lanjut di HP atau laptop lain."` | Belum | - |
| 17 | `skill tree` / `skill` | `WEB-01` (`isi`) — Layar tamat (`Done`) | [`App.tsx:131`](../apps/learn/src/App.tsx#L131) | `"Lihat di skill tree"` | Belum | - |
| 18 | `Tekstur` | Pengaturan tampilan (ikon gir, tersedia di semua materi) | [`Top.tsx:17`](../apps/learn/src/Top.tsx#L17) | `texture: { name: "Tekstur", note: "Titik, butiran, dan garis layar tabung." }` | Sebagian | [`Top.tsx:17`](../apps/learn/src/Top.tsx#L17) |
| 19 | `animasi` | Pengaturan tampilan (ikon gir, tersedia di semua materi) | [`Top.tsx:18`](../apps/learn/src/Top.tsx#L18) | `motion: { name: "Gerak", note: "Perpindahan dan animasi." }` | Belum | - |
| 20 | `Enter` | `WEB-02` (`struktur`) — Tebak dulu (`EnterTrap`) | [`struktur.tsx:23`](../apps/learn/src/lessons/struktur.tsx#L23) | `"Buat browser, Enter itu cuma spasi."` | Belum | - |
| 21 | `h2` | `WEB-02` (`struktur`) — Teori (`ReadTheory`) | [`teori-struktur.tsx:30`](../apps/learn/src/lessons/teori-struktur.tsx#L30) | `"Judul tiap bagian pakai h2."` | Sudah | [`teori-struktur.tsx:30`](../apps/learn/src/lessons/teori-struktur.tsx#L30) |
| 22 | `h3` | `WEB-02` (`struktur`) — Teori (`ReadTheory`) | [`teori-struktur.tsx:30`](../apps/learn/src/lessons/teori-struktur.tsx#L30) | `"Kalau bagian itu dibagi lagi, lanjut ke h3."` | Sudah | [`teori-struktur.tsx:30`](../apps/learn/src/lessons/teori-struktur.tsx#L30) |
| 23 | `li` | `WEB-02` (`struktur`) — Teori (`ReadTheory`) | [`teori-struktur.tsx:37`](../apps/learn/src/lessons/teori-struktur.tsx#L37) | `"Tiap isi daftar pakai li."` | Sudah | [`teori-struktur.tsx:37`](../apps/learn/src/lessons/teori-struktur.tsx#L37) |
| 24 | `ul` | `WEB-02` (`struktur`) — Teori (`ReadTheory`) | [`teori-struktur.tsx:37`](../apps/learn/src/lessons/teori-struktur.tsx#L37) | `"Semuanya lalu dibungkus ul kalau mau titik, atau ol kalau mau nomor."` | Sudah | [`teori-struktur.tsx:37`](../apps/learn/src/lessons/teori-struktur.tsx#L37), [`struktur.tsx:114`](../apps/learn/src/lessons/struktur.tsx#L114) |
| 25 | `ol` | `WEB-02` (`struktur`) — Teori (`ReadTheory`) | [`teori-struktur.tsx:37`](../apps/learn/src/lessons/teori-struktur.tsx#L37) | `"Semuanya lalu dibungkus ul kalau mau titik, atau ol kalau mau nomor."` | Sudah | [`teori-struktur.tsx:37`](../apps/learn/src/lessons/teori-struktur.tsx#L37), [`struktur.tsx:114`](../apps/learn/src/lessons/struktur.tsx#L114) |
| 26 | `struktur` | `WEB-02` (`struktur`) — Quiz 1 (`NameTheParts`) | [`struktur.tsx:78`](../apps/learn/src/lessons/struktur.tsx#L78) | `"Susunan kayak gini namanya struktur."` | Sudah | [`struktur.tsx:78`](../apps/learn/src/lessons/struktur.tsx#L78) |
| 27 | `editor` | `WEB-02` (`struktur`) — Quiz 3 (`TypeTheTags`, via `Editor`) | [`Editor.tsx:96`](../apps/learn/src/toys/Editor.tsx#L96) | `"Keluar dari editor: Esc, lalu Tab"` | Belum | - *(tampil bila tekan `Tab` / pembaca layar)* |
| 28 | `Esc` | `WEB-02` (`struktur`) — Quiz 3 (`TypeTheTags`, via `Editor`) | [`Editor.tsx:96`](../apps/learn/src/toys/Editor.tsx#L96) | `"Keluar dari editor: Esc, lalu Tab"` | Belum | - |
| 29 | `Tab` | `WEB-02` (`struktur`) — Quiz 3 (`TypeTheTags`, via `Editor`) | [`Editor.tsx:96`](../apps/learn/src/toys/Editor.tsx#L96) | `"Keluar dari editor: Esc, lalu Tab"` | Belum | - |
| 30 | `link` | `WEB-03` (`alamat`) — Pengantar (`Brief`) | [`briefing.ts:29`](../apps/learn/src/lessons/briefing.ts#L29) | `"membaca alamat file, lalu membetulkan foto dan link yang rusak."` | Belum | - *(tag `<a>` juga tidak dijelaskan di prosa)* |
| 31 | `folder` | `WEB-03` (`alamat`) — Pengantar (`Brief`) | [`briefing.ts:30`](../apps/learn/src/lessons/briefing.ts#L30) | `"Nama sebelum garis miring itu folder. Buka satu-satu."` | Sebagian | [`briefing.ts:30`](../apps/learn/src/lessons/briefing.ts#L30), [`teori-alamat.tsx:20`](../apps/learn/src/lessons/teori-alamat.tsx#L20) |
| 32 | `server` | `WEB-03` (`alamat`) — Tebak dulu (`WhichAddress`) | [`alamat.tsx:20`](../apps/learn/src/lessons/alamat.tsx#L20) | `"Huruf besar dan kecil dianggap beda di banyak server"` | Baru dijelaskan belakangan | [`teori-online.tsx:9`](../apps/learn/src/lessons/teori-online.tsx#L9) (`WEB-07`) |
| 33 | `path` | `WEB-03` (`alamat`) — Tebak dulu (`WhichAddress`) | [`alamat.tsx:36`](../apps/learn/src/lessons/alamat.tsx#L36) | `'Garis miring artinya "masuk ke folder ini". Alamat kayak gini namanya path.'` | Sudah | [`alamat.tsx:36`](../apps/learn/src/lessons/alamat.tsx#L36) |
| 34 | `../` | `WEB-03` (`alamat`) — Teori (`ReadTheory`) | [`teori-alamat.tsx:20`](../apps/learn/src/lessons/teori-alamat.tsx#L20) | `"Kebalikannya ../, artinya keluar satu folder."` | Hanya di dialog Teori opsional | [`teori-alamat.tsx:20`](../apps/learn/src/lessons/teori-alamat.tsx#L20) |
| 35 | `akhiran` (ekstensi file) | `WEB-03` (`alamat`) — Teori (`ReadTheory`) | [`teori-alamat.tsx:27`](../apps/learn/src/lessons/teori-alamat.tsx#L27) | `"Huruf besar, huruf kecil, dan akhirannya ikut dihitung."` | Sebagian | [`teori-alamat.tsx:27,30`](../apps/learn/src/lessons/teori-alamat.tsx#L27), [`alamat.tsx:175`](../apps/learn/src/lessons/alamat.tsx#L175) |
| 36 | `.jpg` | `WEB-03` (`alamat`) — Teori (`ReadTheory`) | [`teori-alamat.tsx:30`](../apps/learn/src/lessons/teori-alamat.tsx#L30) | `["kopi.jpg", "kopi.jpg"]` | Belum | - |
| 37 | `href` | `WEB-03` (`alamat`) — Teori (`ReadTheory`) | [`teori-alamat.tsx:34`](../apps/learn/src/lessons/teori-alamat.tsx#L34) | `"src alamat foto, href alamat link."` | Sudah | [`teori-alamat.tsx:34`](../apps/learn/src/lessons/teori-alamat.tsx#L34), [`alamat.tsx:97`](../apps/learn/src/lessons/alamat.tsx#L97) *(catatan: tidak ada di prasyarat `WEB-06`)* |
| 38 | `alt` | `WEB-03` (`alamat`) — Teori (`ReadTheory`) | [`teori-alamat.tsx:34`](../apps/learn/src/lessons/teori-alamat.tsx#L34) | `"alt muncul waktu fotonya gagal terbuka, dan dibacakan ke orang yang nggak bisa melihatnya."` | Sudah | [`teori-alamat.tsx:34`](../apps/learn/src/lessons/teori-alamat.tsx#L34), [`alamat.tsx:147`](../apps/learn/src/lessons/alamat.tsx#L147) |
| 39 | `404` | `WEB-03` (`alamat`) — Quiz 1 (`BeTheBrowser`) | [`alamat.tsx:90`](../apps/learn/src/lessons/alamat.tsx#L90) | `"Betul, 404. Itu kode browser buat bilang filenya nggak ada."` | Sudah | [`alamat.tsx:90`](../apps/learn/src/lessons/alamat.tsx#L90), [`teori-online.tsx:30`](../apps/learn/src/lessons/teori-online.tsx#L30) *(catatan: tidak ada di prasyarat `WEB-06`)* |
| 40 | `.htm` | `WEB-03` (`alamat`) — Quiz 3 (`TypeTheAddress`) | [`alamat.tsx:165`](../apps/learn/src/lessons/alamat.tsx#L165) | `<a href="menu.htm">Lihat menu</a>` (dan petunjuk `"Akhiran file link-nya kurang satu huruf."` di `:175`) | Sebagian | [`alamat.tsx:175`](../apps/learn/src/lessons/alamat.tsx#L175) |
| 41 | `padding` | `WEB-04` (`jarak`) — Tebak dulu (`InsideOrOutside`) | [`jarak.tsx:25`](../apps/learn/src/lessons/jarak.tsx#L25) | `"Jarak antara isi dan tepi kotaknya sendiri namanya padding."` | Sudah | [`jarak.tsx:25`](../apps/learn/src/lessons/jarak.tsx#L25), [`teori-jarak.tsx:19`](../apps/learn/src/lessons/teori-jarak.tsx#L19) |
| 42 | `CSS` | `WEB-04` (`jarak`) — Teori (`ReadTheory`) | [`teori-jarak.tsx:12`](../apps/learn/src/lessons/teori-jarak.tsx#L12) | `"Tampilan dan jaraknya diatur dengan CSS."` | Sebagian | [`teori-jarak.tsx:12`](../apps/learn/src/lessons/teori-jarak.tsx#L12), [`jarak.tsx:55`](../apps/learn/src/lessons/jarak.tsx#L55) |
| 43 | `px` / `piksel` | `WEB-04` (`jarak`) — Teori (`ReadTheory`) | [`teori-jarak.tsx:13-14`](../apps/learn/src/lessons/teori-jarak.tsx#L13-L14) | `.kartu { padding: 16px; }` / `"Bacanya: kartu, jarak dalamnya 16 piksel."` | Sebagian | [`teori-jarak.tsx:14`](../apps/learn/src/lessons/teori-jarak.tsx#L14) |
| 44 | `margin` | `WEB-04` (`jarak`) — Teori (`ReadTheory`) | [`teori-jarak.tsx:26`](../apps/learn/src/lessons/teori-jarak.tsx#L26) | `"margin mendorong kotaknya menjauh dari yang ada di sekitarnya."` | Sudah | [`teori-jarak.tsx:26`](../apps/learn/src/lessons/teori-jarak.tsx#L26), [`kucing.tsx:133`](../apps/learn/src/lessons/kucing.tsx#L133) |
| 45 | `gap` | `WEB-04` (`jarak`) — Teori (`ReadTheory`) | [`teori-jarak.tsx:33`](../apps/learn/src/lessons/teori-jarak.tsx#L33) | `"gap memberi jarak yang sama di antara kotak yang berjajar."` | Sudah | [`teori-jarak.tsx:33`](../apps/learn/src/lessons/teori-jarak.tsx#L33), [`jarak.tsx:55`](../apps/learn/src/lessons/jarak.tsx#L55) |
| 46 | `flex` | `WEB-04` (`jarak`) — Teori (`ReadTheory`) | [`teori-jarak.tsx:33`](../apps/learn/src/lessons/teori-jarak.tsx#L33) | `"Ditulis di bungkusnya, dan bungkusnya harus flex atau grid."` | Baru dijelaskan belakangan | [`teori-layar.tsx:28`](../apps/learn/src/lessons/teori-layar.tsx#L28) (`WEB-05`) |
| 47 | `grid` | `WEB-04` (`jarak`) — Teori (`ReadTheory`) | [`teori-jarak.tsx:33`](../apps/learn/src/lessons/teori-jarak.tsx#L33) | `"Ditulis di bungkusnya, dan bungkusnya harus flex atau grid."` | Belum | - |
| 48 | `display` | `WEB-04` (`jarak`) — Teori (`ReadTheory`) | [`teori-jarak.tsx:34`](../apps/learn/src/lessons/teori-jarak.tsx#L34) | `.daftar { display: grid; gap: 14px; }` | Baru dijelaskan belakangan | [`teori-layar.tsx:28`](../apps/learn/src/lessons/teori-layar.tsx#L28) (`WEB-05`) |
| 49 | `cyan` | `WEB-04` (`jarak`) — Quiz 1 (`PullApart`) | [`jarak.tsx:51`](../apps/learn/src/lessons/jarak.tsx#L51) | `"Seret pegangan cyan dan pink sampai kartunya lega."` | Belum | - |
| 50 | `scroll` | `WEB-04` (`jarak`) — Quiz 1 (`PullApart`) | [`jarak.tsx:54`](../apps/learn/src/lessons/jarak.tsx#L54) | `"Kelebaran. Di HP, orang harus scroll jauh cuma buat lihat tiga menu."` | Belum | - |
| 51 | `aturan` (CSS rule) | `WEB-04` (`jarak`) — Quiz 1 (`PullApart`) | [`jarak.tsx:55`](../apps/learn/src/lessons/jarak.tsx#L55) | `"Ini aturan CSS."` (juga [`tidy.ts:37`](../apps/learn/src/toys/tidy.ts#L37): `'"${part}" belum jadi aturan lengkap'`) | Sebagian | [`jarak.tsx:55`](../apps/learn/src/lessons/jarak.tsx#L55) |
| 52 | `gaya.css` (`.css`) | `WEB-04` (`jarak`) — Quiz 1 (`PullApart`) | [`jarak.tsx:71`](../apps/learn/src/lessons/jarak.tsx#L71) | `<Code title="gaya.css">` | Belum | - |
| 53 | `rekor` | `WEB-04` (`jarak`) — Quiz 2 (`CatQueue`) | [`kucing.tsx:127`](../apps/learn/src/lessons/kucing.tsx#L127) | `"Barisan tombol {height}px, rekormu {best}px"` | Belum | - |
| 54 | `Tablet` / `Tablet kecil` | `WEB-05` (`layar`) — Tebak dulu (`FindTheWide`, via `Stretch`) | [`Stretch.tsx:5`](../apps/learn/src/toys/Stretch.tsx#L5) | `width < 560 ? "Tablet kecil" : "Laptop"` | Belum | - |
| 55 | `width` | `WEB-05` (`layar`) — Tebak dulu (`FindTheWide`) | [`layar.tsx:44`](../apps/learn/src/lessons/layar.tsx#L44) | `.spanduk { width: 460px; }` | Sudah | [`layar.tsx:33`](../apps/learn/src/lessons/layar.tsx#L33), [`teori-layar.tsx:22`](../apps/learn/src/lessons/teori-layar.tsx#L22) |
| 56 | `%` (persen lebar) | `WEB-05` (`layar`) — Teori (`ReadTheory`) | [`teori-layar.tsx:21`](../apps/learn/src/lessons/teori-layar.tsx#L21) | `"% ikut lebar tempatnya."` | Sudah | [`teori-layar.tsx:21`](../apps/learn/src/lessons/teori-layar.tsx#L21), [`layar.tsx:86`](../apps/learn/src/lessons/layar.tsx#L86) |
| 57 | `block` (`display: block`) | `WEB-05` (`layar`) — Teori & Quiz 2 (`LetThemWrap`) | [`teori-layar.tsx:31`](../apps/learn/src/lessons/teori-layar.tsx#L31) | `options={[["block", "Tanpa flex"], ["flex", "Pakai flex"]]}` (dan [`layar.tsx:124`](../apps/learn/src/lessons/layar.tsx#L124)) | Belum | - |
| 58 | `flex-wrap` | `WEB-05` (`layar`) — Teori (`ReadTheory`) | [`teori-layar.tsx:35`](../apps/learn/src/lessons/teori-layar.tsx#L35) | `"flex-wrap: wrap membolehkan yang nggak muat turun ke bawah."` | Sudah | [`teori-layar.tsx:35`](../apps/learn/src/lessons/teori-layar.tsx#L35) |
| 59 | `wrap` | `WEB-05` (`layar`) — Teori (`ReadTheory`) | [`teori-layar.tsx:37`](../apps/learn/src/lessons/teori-layar.tsx#L37) | `"wrap artinya boleh ganti baris."` | Sudah | [`teori-layar.tsx:37`](../apps/learn/src/lessons/teori-layar.tsx#L37), [`layar.tsx:114`](../apps/learn/src/lessons/layar.tsx#L114) |
| 60 | `nowrap` | `WEB-05` (`layar`) — Teori (`ReadTheory`) | [`teori-layar.tsx:38`](../apps/learn/src/lessons/teori-layar.tsx#L38) | `options={[["nowrap", "nowrap"], ["wrap", "wrap"]]}` | Sudah | [`teori-layar.tsx:45`](../apps/learn/src/lessons/teori-layar.tsx#L45) |
| 61 | `level` | `WEB-05` (`layar`) — Quiz 3 (`TypeTheWidth`) | [`layar.tsx:175`](../apps/learn/src/lessons/layar.tsx#L175) | `"Di Bengkel level Sedang, semua yang barusan kamu ketik bakal kepakai."` | Belum | - |
| 62 | `Satuan` | `WEB-05` (`layar`) — Ingat lagi (`ScreenRecall`) | [`teori-layar.tsx:54`](../apps/learn/src/lessons/teori-layar.tsx#L54) | `"Satuan yang ikut lebar tempatnya?"` | Belum | - |
| 63 | `AI` | `WEB-06` (`periksa-ai`) — Pengantar (`Brief`) | [`briefing.ts:46`](../apps/learn/src/lessons/briefing.ts#L46) | `"Bu Sri punya web warung dan dibantu AI. AI terdengar yakin, padahal kadang salah."` | Belum | - |
| 64 | `−` dan `+` (penanda diff kode) | `WEB-06` (`periksa-ai`) — Teori (`ReadTheory`) | [`teori-ai.tsx:19`](../apps/learn/src/lessons/teori-ai.tsx#L19) | `"Tanda − itu kode lama yang dibuang, tanda + itu kode baru."` | Sudah | [`teori-ai.tsx:19`](../apps/learn/src/lessons/teori-ai.tsx#L19), [`ai.tsx:149`](../apps/learn/src/lessons/ai.tsx#L149) |
| 65 | `Kirim permintaan` / `permintaan` | `WEB-07` (`online`) — Pengantar (`Brief`) | [`briefing.ts:55`](../apps/learn/src/lessons/briefing.ts#L55) | `"Kirim permintaan, lalu lihat berhenti di mana."` | Sebagian | [`teori-online.tsx:9-10`](../apps/learn/src/lessons/teori-online.tsx#L9-L10) |
| 66 | `domain` | `WEB-07` (`online`) — Pengantar (`Brief`) | [`briefing.ts:56`](../apps/learn/src/lessons/briefing.ts#L56) | `"Ada beberapa nama baru: server, domain, DNS."` | Sudah | [`teori-online.tsx:16`](../apps/learn/src/lessons/teori-online.tsx#L16) |
| 67 | `DNS` | `WEB-07` (`online`) — Pengantar (`Brief`) | [`briefing.ts:56`](../apps/learn/src/lessons/briefing.ts#L56) | `"Ada beberapa nama baru: server, domain, DNS."` | Sudah | [`teori-online.tsx:16`](../apps/learn/src/lessons/teori-online.tsx#L16) |
| 68 | `internet` | `WEB-07` (`online`) — Tebak dulu (`WhichLink`) | [`online.tsx:45`](../apps/learn/src/lessons/online.tsx#L45) | `"Alamat ini menunjuk ke komputer yang bisa dihubungi siapa saja lewat internet."` | Belum | - |
| 69 | `file:///` & `C:\Raka` (`C:/`) | `WEB-07` (`online`) — Tebak dulu (`WhichLink`) | [`online.tsx:45,48`](../apps/learn/src/lessons/online.tsx#L45) | `"HP temanmu mencari C:\Raka di HP-nya sendiri, dan tentu saja nggak ada."` (`file:///C:/Raka/halaman.html`) | Belum | - |
| 70 | `https://` | `WEB-07` (`online`) — Tebak dulu (`WhichLink`) | [`online.tsx:48`](../apps/learn/src/lessons/online.tsx#L48) | `"https://kopi-raka.contoh"` | Belum | - |
| 71 | `index.html` | `WEB-07` (`online`) — Teori (`ReadTheory`) | [`teori-online.tsx:23`](../apps/learn/src/lessons/teori-online.tsx#L23) | `"Halaman depan diberi nama index.html."` | Sudah | [`teori-online.tsx:23`](../apps/learn/src/lessons/teori-online.tsx#L23) |
| 72 | `200` | `WEB-07` (`online`) — Teori (`ReadTheory`) | [`teori-online.tsx:30`](../apps/learn/src/lessons/teori-online.tsx#L30) | `"200 berarti ada, 404 berarti yang diminta nggak ada, dan 500 berarti servernya sendiri bermasalah."` | Sudah | [`teori-online.tsx:30`](../apps/learn/src/lessons/teori-online.tsx#L30) |
| 73 | `500` | `WEB-07` (`online`) — Teori (`ReadTheory`) | [`teori-online.tsx:30`](../apps/learn/src/lessons/teori-online.tsx#L30) | `"200 berarti ada, 404 berarti yang diminta nggak ada, dan 500 berarti servernya sendiri bermasalah."` | Sudah | [`teori-online.tsx:30`](../apps/learn/src/lessons/teori-online.tsx#L30) |
| 74 | `viewport` | `WEB-07` (`online`) — Teori (`ReadTheory`) | [`teori-online.tsx:37`](../apps/learn/src/lessons/teori-online.tsx#L37) | `"Tanpa tag viewport, HP menganggap layarnya lebar, lalu mengecilkan halamannya."` | Sudah | [`teori-online.tsx:37`](../apps/learn/src/lessons/teori-online.tsx#L37) |
| 75 | `head` | `WEB-07` (`online`) — Teori (`ReadTheory`) | [`teori-online.tsx:37`](../apps/learn/src/lessons/teori-online.tsx#L37) | `"Tag ini ditaruh di head, bagian kode yang nggak tampil di halaman."` | Sudah | [`teori-online.tsx:37`](../apps/learn/src/lessons/teori-online.tsx#L37) |
| 76 | `meta` | `WEB-07` (`online`) — Teori & Quiz 2 (`TypeTheViewport`) | [`online.tsx:154`](../apps/learn/src/lessons/online.tsx#L154) | `"Tag meta nggak punya penutup, sama seperti img."` | Sebagian | [`online.tsx:154`](../apps/learn/src/lessons/online.tsx#L154) |
| 77 | `device-width` | `WEB-07` (`online`) — Teori & Quiz 2 (`TypeTheViewport`) | [`online.tsx:148`](../apps/learn/src/lessons/online.tsx#L148) | `Tambahkan <meta name="viewport" content="width=device-width"> di dalam head.` | Belum | - |
| 78 | `unggah` / `diunggah` | `WEB-07` (`online`) — Kisi-kisi (`RequestTogether`) | [`teori-online.tsx:45`](../apps/learn/src/lessons/teori-online.tsx#L45) | `"menu.html baru saja diunggah."` (dan [`kasus-online.ts:19`](../apps/learn/src/lessons/kasus-online.ts#L19): `"Unggah file yang diminta"`) | Belum | - |
| 79 | `arahkan` / `diarahkan` (DNS) | `WEB-07` (`online`) — Quiz 1 (`TraceIt`) | [`kasus-online.ts:17`](../apps/learn/src/lessons/kasus-online.ts#L17) | `"Arahkan domain ke server"` (juga `teori-online.tsx:18`) | Sebagian | [`teori-online.tsx:18`](../apps/learn/src/lessons/teori-online.tsx#L18) |
| 80 | `terdaftar` | `WEB-07` (`online`) — Quiz 1 (`TraceIt`) | [`kasus-online.ts:29`](../apps/learn/src/lessons/kasus-online.ts#L29) | `` `Nama ${world.link.host} nggak terdaftar` `` | Belum | - |
| 81 | `ronde` | `WEB-08` (`bengkel`) — Pengantar (`Brief`) | [`briefing.ts:62`](../apps/learn/src/lessons/briefing.ts#L62) | `"Ronde itu belum dihitung lulus, tapi kamu jadi tahu polanya."` | Belum | - |
| 82 | `komentar <!-- -->` | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:58`](../apps/learn/src/lessons/kasus-ketik.ts#L58) | `"Kalimat pembuka ada di dalam komentar <!-- -->, jadi nggak ditampilkan"` | Belum | - |
| 83 | `pembaca layar` | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:62`](../apps/learn/src/lessons/kasus-ketik.ts#L62) | `"Aku pakai pembaca layar. Itu foto apa?"` | Belum | - |
| 84 | `Kelas` (`class`) | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:65`](../apps/learn/src/lessons/kasus-ketik.ts#L65) | `'Kelasnya "menuu", padahal di CSS namanya .menu'` | Belum | - |
| 85 | `Pemilih kelas` | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:67`](../apps/learn/src/lessons/kasus-ketik.ts#L67) | `"Pemilih kelas harus pakai titik: .menu, bukan menu"` | Belum | - |
| 86 | `titik dua` (`:`) | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:69`](../apps/learn/src/lessons/kasus-ketik.ts#L69) | `"CSS memakai titik dua, bukan sama dengan"` | Belum | - |
| 87 | `space-between` | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:71`](../apps/learn/src/lessons/kasus-ketik.ts#L71) | `"space-between salah ketik"` | Belum | - |
| 88 | `display: none` | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:74`](../apps/learn/src/lessons/kasus-ketik.ts#L74) | `"display: none menyembunyikan seluruh barisan tombol"` | Belum | - |
| 89 | `padding atas-bawah` | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:76`](../apps/learn/src/lessons/kasus-ketik.ts#L76) | `"padding atas-bawah tombolnya cuma 1px"` | Belum | - |
| 90 | `Titik koma` (`;`) | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:77`](../apps/learn/src/lessons/kasus-ketik.ts#L77) | `"Titik koma hilang, jadi baris itu dan baris sesudahnya nggak terbaca"` | Belum | - |
| 91 | `background` | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:79`](../apps/learn/src/lessons/kasus-ketik.ts#L79) | `"background salah ketik, jadi latarnya nggak terpasang"` | Belum | - |
| 92 | `Kurung tutup }` (`{ }`) | `WEB-08` (`bengkel`) — Level Sedang (`TypeRound`, via `kasus-ketik.ts`) | [`kasus-ketik.ts:80`](../apps/learn/src/lessons/kasus-ketik.ts#L80) | `"Kurung tutup } di .kartu hilang, jadi semua aturan di bawahnya ikut terkurung"` | Belum | - |

*(Catatan tambahan di luar 8 materi: jika pelajar membuka Skill Tree atau panel materi terkunci, muncul istilah UI `Skill induk` [`Panel.tsx:90`](../apps/learn/src/Panel.tsx#L90) dan label aksesibilitas `Sub-induk` [`SkillTree.tsx:240`](../apps/learn/src/SkillTree.tsx#L240).)*

---

## 5. Istilah di dalam Cuplikan Kode Contoh (Bagian B)

Bagian ini memisahkan **token/sintaks di dalam kotak kode contoh** (`<Code>`, `<Editor>`, `.sample`, `.mini-code`, `<pre>`) dari prosa penjelasan di Bagian 4. Banyak token memang sedang dipelajari, tetapi **20 dari 31 token kode di bawah tidak pernah dijelaskan dalam prosa** di 8 materi `WEB-`:

| No | Token / Konstruksi Kode | Kemunculan Pertama | `file:baris` | Dijelaskan di Prosa? |
|---:|---|---|---|---|
| 1 | `<h1>...</h1>`, `<p>...</p>` | `WEB-01` Tebak dulu | [`isi.tsx:42-43`](../apps/learn/src/lessons/isi.tsx#L42-L43) | Sudah (`teori-isi.tsx:22`) |
| 2 | `<img src="...">` | `WEB-01` Tebak dulu | [`isi.tsx:41`](../apps/learn/src/lessons/isi.tsx#L41) | Hanya di Teori opsional (`teori-isi.tsx:29`) |
| 3 | `<h2>...</h2>`, `<ul>`, `<ol>`, `<li>` | `WEB-02` Teori | [`teori-struktur.tsx:31,38,45`](../apps/learn/src/lessons/teori-struktur.tsx#L31) | Sudah (`teori-struktur.tsx:30,37`) |
| 4 | `<a href="...">` | `WEB-03` Teori | [`teori-alamat.tsx:35`](../apps/learn/src/lessons/teori-alamat.tsx#L35) | Sebagian (`href` dijelaskan, tag `a` tidak) |
| 5 | `alt="..."` | `WEB-03` Teori | [`teori-alamat.tsx:35`](../apps/learn/src/lessons/teori-alamat.tsx#L35) | Sudah (`teori-alamat.tsx:34`) |
| 6 | `.kartu { padding: 16px; }` (pemilih kelas `.` & `{ } : ;`) | `WEB-04` Teori | [`teori-jarak.tsx:13`](../apps/learn/src/lessons/teori-jarak.tsx#L13) | **Tidak pernah** dijelaskan aturan `.`, `{ }`, `:`, `;` |
| 7 | `margin: 22px;` | `WEB-04` Teori | [`teori-jarak.tsx:27`](../apps/learn/src/lessons/teori-jarak.tsx#L27) | Sudah (`teori-jarak.tsx:26`) |
| 8 | `display: grid; gap: 14px;` | `WEB-04` Teori | [`teori-jarak.tsx:34`](../apps/learn/src/lessons/teori-jarak.tsx#L34) | `gap` Sudah; `grid` **tidak pernah** |
| 9 | `padding: 2px 4px;` (shorthand 2 nilai) | `WEB-04` Quiz 2 | [`kucing.tsx:163`](../apps/learn/src/lessons/kucing.tsx#L163) | **Tidak pernah** |
| 10 | `width: 460px;` / `width: 100%;` | `WEB-05` Tebak dulu | [`layar.tsx:44,86`](../apps/learn/src/lessons/layar.tsx#L44) | Sudah (`layar.tsx:33`, `teori-layar.tsx:21`) |
| 11 | `font-weight: bold;` | `WEB-05` Tebak dulu | [`layar.tsx:45`](../apps/learn/src/lessons/layar.tsx#L45) | **Tidak pernah** (pengecoh di kode) |
| 12 | `display: flex;`, `display: block;` | `WEB-05` Teori & Quiz 2 | [`teori-layar.tsx:29`](../apps/learn/src/lessons/teori-layar.tsx#L29), [`layar.tsx:132`](../apps/learn/src/lessons/layar.tsx#L132) | `flex` Sudah; `block` **tidak pernah** |
| 13 | `flex-wrap: wrap;` / `nowrap` | `WEB-05` Teori | [`teori-layar.tsx:36,38`](../apps/learn/src/lessons/teori-layar.tsx#L36) | Sudah (`teori-layar.tsx:35,45`) |
| 14 | `<div class="...">` | `WEB-05` Quiz 3 | [`layar.tsx:141`](../apps/learn/src/lessons/layar.tsx#L141) | **Tidak pernah** |
| 15 | `height: 90px;` | `WEB-05` Quiz 3 | [`layar.tsx:144`](../apps/learn/src/lessons/layar.tsx#L144) | **Tidak pernah** |
| 16 | `background: #ffd3f6;` (properti & warna hex) | `WEB-05` Quiz 3 | [`layar.tsx:145`](../apps/learn/src/lessons/layar.tsx#L145) | **Tidak pernah** |
| 17 | `flex: 0 0 170px;` | `WEB-05` Quiz 3 | [`layar.tsx:152`](../apps/learn/src/lessons/layar.tsx#L152) | **Tidak pernah** |
| 18 | `color: #17182b;` / `color: #b4b8c9;` | `WEB-06` Kisi-kisi | [`kasus-ai.ts:55`](../apps/learn/src/lessons/kasus-ai.ts#L55) | **Tidak pernah** (format warna hex & `color`) |
| 19 | `<b>...</b>` | `WEB-06` Kisi-kisi / Quiz | [`kasus-ai.ts:63`](../apps/learn/src/lessons/kasus-ai.ts#L63) | **Tidak pernah** |
| 20 | `203.0.113.7` (alamat IP) | `WEB-07` Teori | [`teori-online.tsx:17`](../apps/learn/src/lessons/teori-online.tsx#L17) | Sudah dijelaskan sebagai `"alamat berupa nomor"` |
| 21 | `<meta name="viewport" content="width=device-width">` | `WEB-07` Teori & Quiz 2 | [`teori-online.tsx:38`](../apps/learn/src/lessons/teori-online.tsx#L38) | Sebagian (`viewport` Sudah; `meta`, `name`, `content`, `device-width` **tidak**) |
| 22 | `<head>...</head>` | `WEB-07` Quiz 2 | [`online.tsx:130`](../apps/learn/src/lessons/online.tsx#L130) | Sudah (`teori-online.tsx:37`) |
| 23 | `<title>...</title>` | `WEB-07` Quiz 2 | [`online.tsx:131`](../apps/learn/src/lessons/online.tsx#L131) | **Tidak pernah** |
| 24 | `<body>...</body>` | `WEB-07` Quiz 2 | [`online.tsx:134`](../apps/learn/src/lessons/online.tsx#L134) | **Tidak pernah** |
| 25 | `<span>...</span>` | `WEB-08` Level Sedang | [`kasus-ketik.ts:15`](../apps/learn/src/lessons/kasus-ketik.ts#L15) | **Tidak pernah** |
| 26 | `<button class="tombol">` | `WEB-08` Level Sedang | [`kasus-ketik.ts:19`](../apps/learn/src/lessons/kasus-ketik.ts#L19) | **Tidak pernah** |
| 27 | `justify-content: space-between;` | `WEB-08` Level Sedang | [`kasus-ketik.ts:28`](../apps/learn/src/lessons/kasus-ketik.ts#L28) | **Tidak pernah** |
| 28 | `border: 2px solid #17182b;` | `WEB-08` Level Sedang | [`kasus-ketik.ts:30`](../apps/learn/src/lessons/kasus-ketik.ts#L30) | **Tidak pernah** |
| 29 | `display: none;` | `WEB-08` Level Sedang | [`kasus-ketik.ts:74`](../apps/learn/src/lessons/kasus-ketik.ts#L74) | **Tidak pernah** |
| 30 | `<!-- ... -->` (komentar HTML) | `WEB-08` Level Sedang | [`kasus-ketik.ts:58`](../apps/learn/src/lessons/kasus-ketik.ts#L58) | **Tidak pernah** |
| 31 | `*.contoh` (domain contoh) | `WEB-01` s.d. `WEB-08` | [`isi.tsx:35`](../apps/learn/src/lessons/isi.tsx#L35) | **Tidak pernah** (dipakai sebagai alamat web simulasi di header `Page`) |

*(Catatan: di kode internal `kasus-ai.ts:36-49` juga ada `float: right;`, `clear: both;`, `display: inline-block;`, `font-size`, tetapi properti-properti tersebut tidak masuk daftar `from`/`to` yang ditampilkan di kotak diff pelajar pada `WEB-06`.)*

---

## 6. Istilah yang Cuma Ada di Komentar Kode / Internal Dev (Bagian C)

Istilah di bawah **tidak pernah tampil ke pelajar** di alur 8 materi `WEB-` (hanya ada di komentar kode, tipe TypeScript, nama class CSS, atau API browser internal):

| No | Istilah Internal | Contoh `file:baris` | Konteks Internal |
|---:|---|---|---|
| 1 | `inspect an element` | [`bengkel.tsx:172`](../apps/learn/src/lessons/bengkel.tsx#L172) | Komentar `/** Like inspecting an element: press a part of the page to see its code. */` |
| 2 | `brackets`, `quotes`, `case` | [`Ingat.tsx:6`](../apps/learn/src/lessons/Ingat.tsx#L6) | Komentar `/** Brackets, quotes and case never decide whether someone remembered. */` |
| 3 | `diff` | [`ai.tsx:152`](../apps/learn/src/lessons/ai.tsx#L152) | Nama `className="diff"` (di layar tertulis `"Kode lama"` & `"Kode usulan AI"`) |
| 4 | `VOID` / `void` tags | [`tidy.ts:1`](../apps/learn/src/toys/tidy.ts#L1) | Konstanta `const VOID = new Set(["img", "br", "hr", "input", "meta", "link"]);` |
| 5 | `iframe` / `srcDoc` | [`Preview.tsx:43`](../apps/learn/src/toys/Preview.tsx#L43) | Elemen `<iframe ... srcDoc={SHELL}>` |
| 6 | `Content-Security-Policy` | [`Preview.tsx:4`](../apps/learn/src/toys/Preview.tsx#L4) | Meta CSP di `SHELL` iframe sandbox |
| 7 | `sandbox` | [`Preview.tsx:43`](../apps/learn/src/toys/Preview.tsx#L43) | Atribut iframe `sandbox="allow-same-origin"` |
| 8 | `dangerouslySetInnerHTML` | [`isi.tsx:101`](../apps/learn/src/lessons/isi.tsx#L101) | Prop React untuk merender HTML mentah |
| 9 | `DOMRect` | [`kucing.tsx:61`](../apps/learn/src/lessons/kucing.tsx#L61) | Tipe posisi elemen browser |
| 10 | `ResizeObserver` | [`kucing.tsx:50`](../apps/learn/src/lessons/kucing.tsx#L50) | Web API pemantau ukuran kotak |
| 11 | `requestAnimationFrame` | [`layar.tsx:81`](../apps/learn/src/lessons/layar.tsx#L81) | Web API loop animasi layar |
| 12 | `localStorage` | [`App.tsx:128`](../apps/learn/src/App.tsx#L128) | Penyimpanan lokal browser |
| 13 | `CSS.supports` | [`tidy.ts:39`](../apps/learn/src/toys/tidy.ts#L39) | CSSOM API validasi aturan CSS |
| 14 | `querySelector` / `querySelectorAll` | [`struktur.tsx:146`](../apps/learn/src/lessons/struktur.tsx#L146) | DOM query internal |
| 15 | `getBoundingClientRect` | [`kucing.tsx:48`](../apps/learn/src/lessons/kucing.tsx#L48) | Pengukuran bounding box DOM internal |
| 16 | `naturalWidth` | [`alamat.tsx:172`](../apps/learn/src/lessons/alamat.tsx#L172) | Cek gambar berhasil dimuat |
| 17 | `pointerId` / `setPointerCapture` | [`Drag.tsx:45`](../apps/learn/src/toys/Drag.tsx#L45) | Pointer Events API |
| 18 | `isComposing` | [`Editor.tsx:83`](../apps/learn/src/toys/Editor.tsx#L83) | Deteksi IME keyboard |
| 19 | `rgb` / luminance (`light`) | [`kasus-ketik.ts:94-96`](../apps/learn/src/lessons/kasus-ketik.ts#L94-L96) | Perhitungan rasio kontras WCAG internal (`kontras` tidak disebut ke pelajar) |
| 20 | `crypto.randomUUID` | [`journal.ts:67`](../apps/learn/src/lib/journal.ts#L67) | Pembuat ID entri jurnal |
| 21 | `aria-pressed` / `aria-live` | [`Scene.tsx:74`](../apps/learn/src/lessons/Scene.tsx#L74) | Atribut aksesibilitas JSX |
| 22 | `glitch` | [`SkillTree.tsx:7`](../apps/learn/src/SkillTree.tsx#L7) | Efek visual kanvas peta skill |

**Istilah yang dipastikan TIDAK muncul di 8 materi `WEB-` (baik di teks pelajar maupun komentar file `WEB-`):**  
`atribut`, `hosting`, `commit`, `responsive`, `prompt`, `halusinasi`, `kontras`, `overflow`, `error` *(hanya muncul di `lib/tree.ts` untuk materi yang belum dibuat)*, `status code`, `redirect`, `script`, `console`, `layout`, `selector`, `property`, `value` *(hanya nama prop/variabel React)*, `rel`, `nav`, `section` *(hanya tag JSX internal)*, `header` *(hanya tag JSX internal)*, `footer` *(hanya tag JSX internal)*.

---

## 7. Catatan Pola Bahasa & Batas Audit

1. **Pola positif yang sudah sangat baik:**  
   Naskah `WEB-` konsisten menerjemahkan konsep sulit dengan kata sehari-hari sebelum menamainya — misalnya `komentar` di `WEB-03` disebut *"Orang yang nggak bisa melihat juga dengar tulisan ini dari HP-nya"*, `diff` disebut *"tanda − dan +"*, `halusinasi` disebut *"mengarang"*, `viewport` disebut *"biar nggak dikecilkan HP"*, dan `IP` disebut *"alamat berupa nomor"*.
2. **Titik bocor paling sering adalah `truth` untuk `Catatanku` & `Yang tadi rusak`:**  
   String `truth` di `journal.add(...)` (`alamat.tsx:20`) dan `kasus-ketik.ts:58-80` memang tersembunyi di tengah kuis, tetapi **tampil ke pelajar** di halaman `Catatanku` (`#/catatan`), beranda (`Menu.tsx:69`), dan tab `Yang tadi rusak` di akhir `WEB-08`. Karena itu penulis naskah perlu menyelaraskannya dengan bahasa pemula.
3. **Batas audit:**  
   - Audit ini mencakup seluruh 8 materi `WEB-` beserta kartu teori, file kasus (`kasus.ts`, `kasus-ketik.ts`, `kasus-ai.ts`, `kasus-online.ts`), pengantar (`briefing.ts`), komponen scene/mainan yang dipakai 8 materi tersebut, serta pesan keluar/tamat (`App.tsx`, `Top.tsx`).
   - Materi `DASAR-01` (`penjawab.tsx`) tidak masuk hitungan karena `WEB-01` memiliki `needs: []`. Status di tabel cuma menilai 8 materi `WEB-`, jadi `server` tetap tertulis `Baru dijelaskan belakangan` walau sudah ada di `DASAR-01`.
   - Ujian sub-induk ([`Ujian.tsx`](../apps/learn/src/lessons/Ujian.tsx) & [`kasus-ujian.ts`](../apps/learn/src/lessons/kasus-ujian.ts)) bukan bagian dari 8 materi `WEB-` di `index.ts`, namun perlu dicatat sekilas bahwa `kasus-ujian.ts:81` memakai `max-width: 480px;` (properti yang tidak ada di `WEB-05`).
