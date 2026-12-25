# V06b — Jaga catatan admin waktu sesinya habis

**Prasyarat** · [V06](V06-account-admin.md)

## Masalah

Sesi admin habis waktu ia sedang menulis catatan. Begitu ia kembali ke tab itu, layarnya pindah ke Masuk dan catatannya hilang. Dicoba di browser pada `e91fe4b`.

**Izin** · Bryan, 25 Desember 2026: "ikut saranmu", untuk saran membetulkannya sebagai tiket kecil terpisah.

**Sengaja tidak dikerjakan** · Mengubah `sync.ts`, `account.ts`, `place.ts`, API, atau bentuk localStorage.

## Keputusan

Rancangan awal di V06 menahan layar admin selama ada catatan yang belum terkirim. Itu tidak dipakai, karena isi antrean jadi tetap terlihat sesudah sesinya habis.

- Layarnya tetap pindah ke Masuk, dan seluruh antrean ikut hilang. Yang disimpan cuma catatannya, di `src/drafts.ts`.
- Catatan ada di memori tab saja. Tidak masuk localStorage atau sessionStorage, dan hilang kalau tabnya ditutup atau dimuat ulang.
- Masuk bilang catatannya masih ada, tanpa menampilkan isinya. Sesudah masuk dengan akun yang sama, orangnya langsung kembali ke `#/admin`.
- Kalau yang masuk akun lain, catatannya dihapus saat itu juga. Admin lain mendapat antrean dengan kolom kosong, dan yang bukan admin mendapat “Halaman ini cuma untuk admin.”
- Keluar lewat “Keluar dari akun” juga menghapusnya. Kalau keluarnya gagal, catatannya tetap ada.
- Catatan untuk kiriman yang sudah tidak menunggu dibuang waktu daftarnya dimuat.
- Catatan juga bertahan waktu pindah ke layar lain, dan waktu servernya sempat tidak menjawab.

## Kriteria selesai

- [x] Catatan kembali ke akun yang menulisnya.
- [x] Sesudah sesi habis tidak ada isi antrean atau catatan di halaman.
- [x] Akun lain, admin atau bukan, tidak mendapat catatannya.
- [x] Bukti tersedia dan bisa ditelusuri ke revisi yang diuji.

## Bukti dan serah terima

- Pemilik: sesi "Audit visual F01". Branch `desain/sesi-admin`, dari `b3f5f51`.
- `tests/akun.cjs`: empat tes baru. Sesi habis lalu masuk lagi dengan akun yang sama, admin lain, dan bukan admin; akun yang berganti di tab lain; keluar dengan sengaja, berhasil dan gagal; server yang sempat mati. Tes pertama memeriksa seluruh HTML, localStorage dan sessionStorage, dan gagal di `b3f5f51`.
- Gambar layar Masuk: `/home/harkon666/.gemini/antigravity/brain/4ca303d2-f18c-4ce7-99f6-d76cc78c670c/scratch/v06/masuk-sesi-habis.png`.
- “main ujian” sekali gagal di `b3f5f51` karena galat lama di `Pane.tsx`, yang sudah dibetulkan V05 (`6bd8712`).

### Sesudah review

Review `03d0367` tidak menemukan penahan, dan menyebut empat hal kecil. Tiap hal punya tes yang gagal di versi itu.

- Jawaban keputusan yang tiba tepat sesudah sesinya habis menghapus catatan untuk kiriman lain. Teks kosong sekarang cuma menghapus catatan kiriman itu.
- “Keluar” yang gagal sesudah orang lain masuk mengembalikan catatan orang pertama. Sekarang tidak.
- Sesudah “Nggak jadi”, “Minta perbaikan” langsung aktif di kiri, jadi ketukan kedua yang meleset 12 px mengembalikan proyek orang. Tombol kiri sekarang menunggu 600 ms sesudah setiap pergantian.
- Cuma satu pertanyaan “Terima” yang terbuka. Keputusan di kiriman lain menutupnya.

### Batas

- Masuk dengan Google memuat ulang halaman, jadi catatannya hilang di jalur itu. Google belum aktif di server.
- Kalau orangnya keluar di tab lain, tab ini tidak tahu bedanya dengan sesi yang habis. Antreannya hilang, dan catatannya tetap menunggu akun yang sama.
- Belum dijalankan: alur akun dengan API asli, HP fisik dan pembaca layar.
