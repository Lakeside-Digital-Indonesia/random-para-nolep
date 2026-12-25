# Aturan skill tree

Semua keadaan dihitung dari kejadian yang tersimpan. Nggak ada kolom status, jadi kode dan data nggak bisa berbeda pendapat. Kodenya di `apps/learn/src/lib/progress.ts` dan `tree.ts`, tesnya di `progress.test.ts`.

## Skill

```mermaid
stateDiagram-v2
  [*] --> Terkunci
  Terkunci --> Terbuka: semua syarat dikuasai
  Terkunci --> Terbuka: ujian sub-induknya lulus
  Terbuka --> Lulus: materi tamat
  Lulus --> TesUlang: lewat 7 hari
  TesUlang --> Nempel: tamat lagi
```

"Dikuasai" artinya materinya lulus, atau sub-induk tempatnya sudah lulus ujian. Tombol saran di panel melewati skill yang dikuasai lewat ujian, kecuali yang sedang dimainkan di tengah. Materinya tetap bisa dibuka kapan saja.

| Keadaan | Syarat selesai | Ujian lulus | Materi tamat | Lewat 7 hari |
|---|---|---|---|---|
| Terkunci | Terbuka | Terbuka | ditolak, layarnya nggak bisa dibuka | tetap |
| Terbuka | tetap | tetap | Lulus | tetap |
| Lulus | tetap | tetap | tetap, tanggal pertama nggak berubah | TesUlang |
| TesUlang | tetap | tetap | Nempel | tetap |
| Nempel | tetap | tetap | tetap | tetap |

Jalur web dimulai dari DASAR-01, "Siapa yang menjawab?", karena materi web memakai kata server. Jadi WEB-01 terkunci sampai DASAR-01 lulus.

Materi yang sudah pernah dimainkan sebelum ada kunci tetap terbuka. Yang sudah lulus WEB-01 juga tetap bisa lanjut tanpa mengulang dari DASAR-01. Skill yang belum dibuat selalu hitam.

## Sub-induk

```mermaid
stateDiagram-v2
  [*] --> Belajar
  Belajar --> SiapUjian: semua skill lulus
  SiapUjian --> Utuh: ujian lulus
  Belajar --> Utuh: ujian lulus lewat jalur cepat
  SiapUjian --> SiapUjian: ujian belum lulus
```

| Keadaan | Skill terakhir lulus | Ujian lulus | Ujian belum lulus | Ditinggal di tengah |
|---|---|---|---|---|
| Belajar | SiapUjian | Utuh | tetap, skill yang lemah disebut | tetap, nggak dicatat |
| SiapUjian | tetap | Utuh | tetap, skill yang lemah disebut | tetap, nggak dicatat |
| Utuh | tetap | tetap | tetap utuh, ujian lagi cuma latihan | tetap |

Ujian baru ada kalau semua skill di sub-induk itu sudah dibuat. Sekarang: Isi halaman dan Tampilan.

## Ujian

- Enam kasus acak, dibagi rata antar skill. Kasus dari percobaan terakhir dihindari.
- Tanpa petunjuk dan tanpa daftar tujuan. Hasilnya baru keluar di akhir.
- Lulus kalau salahnya paling banyak satu.
- Yang dinilai halaman jadinya, jadi cara memperbaikinya bebas.
- Tersimpan sebagai kejadian biasa dengan materi `ujian-<sub-induk>`: `guess` untuk yang salah, `record` untuk nilainya, `passed` kalau lulus.

## Induk

Utuh setelah proyeknya diterima.

```mermaid
stateDiagram-v2
  [*] --> BelumBisa
  BelumBisa --> SiapKirim: semua ujian sub-induk lulus
  SiapKirim --> Menunggu: kirim
  Menunggu --> SiapKirim: dibatalkan pengirim
  Menunggu --> PerluDiperbaiki: admin memberi catatan
  PerluDiperbaiki --> Menunggu: kirim lagi
  Menunggu --> Diterima: admin menerima
  Diterima --> [*]
```

| Keadaan | Kirim | Batalkan | Admin: terima | Admin: minta perbaikan |
|---|---|---|---|---|
| BelumBisa | ditolak, ujiannya belum lengkap | ditolak, nggak ada kiriman | ditolak | ditolak |
| SiapKirim | Menunggu | ditolak, nggak ada kiriman | ditolak | ditolak |
| Menunggu | ditolak, masih ada yang diperiksa | SiapKirim, kirimannya dihapus | Diterima | PerluDiperbaiki, catatan wajib |
| PerluDiperbaiki | Menunggu, sebagai kiriman baru | ditolak | ditolak, sudah diputuskan | ditolak, sudah diputuskan |
| Diterima | ditolak, sudah selesai | ditolak | ditolak, sudah diputuskan | ditolak, sudah diputuskan |

- Tiap kiriman satu baris di tabel `projects`, jadi riwayat catatannya nggak hilang. Database menolak dua kiriman yang menunggu bersamaan untuk induk yang sama.
- Waktu diterima, server menulis kejadian `proyek-<induk>` ke progres orang itu. Browser nggak bisa mengirim kejadian berawalan `proyek-`.
- Server nggak pernah membuka link yang dikirim. Adminnya yang membuka.
- Admin nggak bisa memutuskan kirimannya sendiri di server publik.
- Tugas yang sudah ada baru Frontend.
