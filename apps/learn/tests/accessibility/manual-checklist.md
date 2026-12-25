# Checklist Pemeriksaan Aksesibilitas Manual — Random Para Nolep (`apps/learn`)

Dokumen ini melengkapi harness otomatis (`run.cjs`) untuk skenario yang memerlukan verifikasi manusia dengan pembaca layar (screen reader), inspeksi kontras di atas tekstur/gradien/gambar (`needs-manual-review`), dan pemeriksaan ergonomi fokus/gerak.

Target utama awal: `#/gaya` (grup `Menu`, `Formulir`, `Progres`) serta `<dialog class="settings">` (`.gear`).

---

## 1. Persiapan Pembaca Layar per Platform

| Platform | Screen Reader | Browser Disarankan | Pintasan Utama |
|---|---|---|---|
| **Linux** | **Orca** (`orca`) | Firefox / Chromium (`--force-renderer-accessibility`) | `Insert+Down` (baca terus), `Tab` / `Shift+Tab`, `H` (heading), `D` (landmark), `Insert+F7` (daftar elemen) |
| **macOS** | **VoiceOver** (`Cmd+F5`) | Safari / Chrome | `VO+Right` / `VO+Left` (`VO = Ctrl+Option`), `VO+U` (Rotor: Headings/Landmarks/Form Controls), `Tab` |
| **Windows** | **NVDA** | Firefox / Chrome | `Down`/`Up` (Browse mode), `Insert+Space` (Focus/Browse toggle), `H` (heading), `D` (landmark), `F` (form field) |
| **Android** | **TalkBack** | Chrome Android | Geser kanan/kiri (elemen berikutnya/sebelumnya), ketuk 2x (aktifkan), geser 3 jari/atas-bawah (kontrol baca) |
| **iOS** | **VoiceOver** | Safari iOS | Geser kanan/kiri, ketuk 2x (aktifkan), putar 2 jari (Rotor) |

> **Catatan Orca/Chromium di Linux**: Bila tree aksesibilitas Chromium tidak muncul di Orca, jalankan Chromium dengan flag `--force-renderer-accessibility` atau `ACCESSIBILITY_ENABLED=1`.

---

## 2. Skenario Uji `#/gaya` — Grup `Menu` (`Baru`, `Setengah jalan`, `Tamat`, `Judul panjang`)

### A. Landmark & Struktur Semantik
1. Buka `#/gaya`, pilih `Contoh: Menu`.
2. Gunakan navigasi landmark screen reader (`D` di Orca/NVDA, `VO+U -> Landmarks` di VoiceOver).
   - **Harus diumumkan**:
     - Header galeri (`banner`) dan `<header class="bar top">`
     - `<nav>` berlabel dari `<h1>` (`"Belajar IT dari nol, sambil main"` pada keadaan `Baru`, atau `"Mau ke mana?"` pada keadaan lain)
     - Region `<main>`
   - **Tidak boleh diumumkan**:
     - Elemen dekoratif `aria-hidden="true"` (`.slashes`, `.backdrop`, `.art`, `.steps`, `.barcode`, `.strip`, nomor baris `01`/`02`, `.chevrons`).
     - Gambar logo kucing di `.brand` (`alt=""`) dan gambar pose kucing di `.stand` (`alt=""`).

### B. Urutan Fokus & Navigasi Keyboard Menu (`MenuView`)
1. Tekan `Tab` dari bilah atas hingga masuk ke daftar `<ol>` di `<nav>`.
2. Pastikan indikator fokus terlihat jelas (garis cyan/biru tebal di sekeliling baris aktif).
3. Saat fokus berada pada baris pertama (`Mulai` / `Lanjut` / `Skill`):
   - **Harus diumumkan**: nama link + hitungan lengkap dari `.sr` (mis. `"Skill, 4 dari 9 materi yang ada sudah lulus"` atau `"4/9"` tidak dibaca terpotong sebagai pecahan aneh — pastikan bagian `.count` ber-`aria-hidden="true"` dilewati dan teks `.sr` yang dibaca!).
   - **Harus diumumkan**: deskripsi dari `#detail` via `aria-describedby="detail"`.
4. Tekan `ArrowDown` lalu `ArrowUp`:
   - Fokus dan atribut `data-on` berpindah ke baris berikutnya/sebelumnya, dan `#detail` di panel kanan ikut diperbarui.
5. Tekan `Enter`:
   - Pada `#/gaya`, muncul tombol notifikasi `"Tujuan contoh · #/..."` (`role="status"`).
   - **Verifikasi**: Screen reader mengumumkan status tujuan contoh tanpa memindahkan fokus secara paksa keluar dari konteks galeri.
6. **Uji Mobile / Sentuh (TalkBack & VoiceOver iOS)**:
   - Ketuk sekali baris yang belum dipilih (`i !== on`): harus memindahkan pilihan (`data-on`) dan mengumumkan `"<Nama> dipilih. Ketuk lagi untuk membuka."` melalui `<p class="sr" role="status">`.
   - Ketuk kedua kalinya pada baris yang sama: mengaktifkan link.

---

## 3. Skenario Uji `<dialog class="settings">` (`.gear` — Pengaturan Tampilan)

1. Arahkan fokus keyboard ke tombol `.gear` (`"Pengaturan tampilan"`).
   - **Harus diumumkan**: tombol, nama `"Pengaturan tampilan"`, status popup/dialog (`aria-haspopup="dialog"`).
2. Tekan `Enter` atau `Space`:
   - Dialog terbuka sebagai modal (`showModal()`).
   - Screen reader mengumumkan dialog bernama `"Tampilan"` (`aria-labelledby="settings"`).
   - Konten latar belakang (`.tools`, `<nav>`, `<main>`) menjadi inert dan **tidak bisa** dicapai dengan panah Browse mode maupun `Tab`.
3. Tekan `Tab` dan `Shift+Tab` berulang kali di dalam dialog:
   - Pastikan seluruh tombol dalam 3 `<fieldset>` (`Tekstur`, `Gerak`, `Ukuran huruf`) dan tombol `Selesai` dapat dijangkau.
   - Setiap tombol pilihan mengumumkan nama (`Penuh`/`Ringan`/`Mati`, `Nyala`/`Mati`, `Biasa`/`Besar`) dan status `aria-pressed="true"` atau `"false"`.
   - **Catatan perilaku native `<dialog>`**: Pada langkah `Tab` setelah tombol terakhir (`Selesai`), Chromium mengizinkan 1 langkah ke bilah alamat browser sebelum kembali ke tombol pertama (`Penuh`), namun fokus **tidak boleh** jatuh ke elemen halaman di belakang dialog.
4. Uji kebocoran listener `window keydown`:
   - Saat dialog terbuka di atas `Menu`, tekan `ArrowDown` dan `ArrowUp` berkali-kali.
   - **Verifikasi**: Pilihan baris di `Menu` di belakang dialog **tidak berubah** dan fokus tetap di dalam dialog.
5. Tutup dialog dengan `Escape`, lalu ulangi buka dan tutup dengan tombol `Selesai`:
   - **Verifikasi wajib**: Setelah dialog tertutup di kedua cara tersebut, fokus keyboard kembali persis ke tombol `.gear` (`"Pengaturan tampilan"`).

---

## 4. Skenario Uji `#/gaya` — Grup `Formulir` (`Kosong`, `Terisi`, `Salah`, `Memuat`, `Mati`)

1. Pilih `Contoh: Formulir`, keadaan `Kosong`:
   - Cek input `Judul` (`<label for>`) dan catatan bantuan `"Pakai beberapa kata."` (`aria-describedby`) terbaca saat input difokuskan.
   - Cek textarea `Catatan` terbaca labelnya.
   - Cek indikator fokus pada `.entry` terlihat jelas (outline cyan `3px` di kotak pembungkus saat input/textarea fokus).
2. Pilih keadaan `Salah`:
   - **Verifikasi**: Input `Judul` memiliki `aria-invalid="true"` dan `aria-describedby` mengarah ke `"Judul belum diisi."`. Screen reader mengumumkan status invalid + pesan kesalahan.
   - **Verifikasi**: Komponen `<Alert>` (`role="alert"`) berisi `"Isi judul lalu coba lagi."` diumumkan segera oleh screen reader.
3. Pilih keadaan `Memuat`:
   - **Verifikasi**: Tombol submit menampilkan `"Sebentar..."` dengan `aria-disabled="true"` (tetap dapat difokuskan agar pembaca layar tahu status sibuk/dimuat, tidak membisu).
   - Uji menekan `Enter` / `Space` pada tombol `aria-disabled="true"` atau submit form — pastikan tidak mengirim ulang secara tidak sengaja.
4. Pilih keadaan `Mati`:
   - **Verifikasi**: Input dan tombol `Selesai` memiliki atribut `disabled` dan diumumkan sebagai tidak tersedia (`dimmed`/`unavailable`).

---

## 5. Skenario Uji `#/gaya` — Grup `Progres` (`Kosong`, `Setengah jalan`, `Tamat`)

1. Pilih `Contoh: Progres`.
2. Cek `<h1>` (`"0 dari 8 bagian"`, `"4 dari 8 bagian"`, `"8 dari 8 bagian"`) terbaca jelas.
3. Verifikasi komponen visual `.wall`, `.barcode`, `.steps`, dan `.strip` tidak mengganggu urutan baca (`aria-hidden="true"`), karena angka progres sudah disampaikan secara setara oleh `<h1>`.

---

## 6. Skenario Uji Gerak Terkurangi (`Reduced Motion`) & Ukuran Huruf (`Besar`)

1. Buka `.gear`, aktifkan **Gerak: Mati**, lalu tekan `Selesai`.
   - Verifikasi visual di `Menu` (`Baru`): strip berjalan (`.strip p`), gear berputar (`.gear-of`), dan panah berdenyut (`.chevrons`) berhenti total.
2. Uji preferensi sistem OS `prefers-reduced-motion: reduce` (mis. pengaturan aksesibilitas OS atau DevTools Rendering `Emulate CSS media feature prefers-reduced-motion: reduce`) dengan pengaturan aplikasi tetap `Nyala`:
   - Verifikasi semua animasi berulang berhenti dan transisi tidak memicu gerakan mendadak.
3. Buka `.gear`, aktifkan **Ukuran huruf: Besar**, dan uji perbesaran browser `200%` (serta viewport `360x740` / `320x568`):
   - Pastikan tidak ada teks terpotong, bertumpuk, atau memicu scroll horizontal (`scrollWidth === innerWidth`).

---

## 7. Kontras yang tersisa

Kontras di atas gambar, gradien, dan canvas diukur otomatis dari piksel yang tergambar. Periksa sendiri hanya teks yang terdaftar sebagai `not on screen` di laporan, dan layar saat glitch bergerak.
