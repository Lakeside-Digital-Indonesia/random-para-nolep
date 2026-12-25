# Sumber teori di `learn.`

Dicek 23 Desember 2026. Kartu teori dibandingkan dengan halaman aslinya, lalu diubah kalau salah atau terlalu disederhanakan. Kalau isi kartu berubah, cek ulang barisnya di sini.

| Materi | Kartu | Hasil | Sumber |
|---|---|---|---|
| 1 | Penanda itu bungkus | **Dibetulkan.** Yang bernama tag itu pembuka dan penutupnya. Keseluruhannya bernama elemen | [h1–h6](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements), [p](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/p) |
| 1 | Judul dan kalimat | Diperhalus. Satu `h1` itu saran, bukan aturan wajib | [h1–h6](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements) |
| 1 | Foto beda sendiri | Benar | [img](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img), [void element](https://developer.mozilla.org/en-US/docs/Glossary/Void_element) |
| 2 | Browser butuh penanda | Diperhalus. Enter jadi spasi itu bawaan, dan bisa diubah lewat CSS | [Whitespace](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Text/Whitespace) |
| 2 | Judul ada tingkatnya | Diperhalus. Ditambah `h3` dan larangan loncat tingkat | [h1–h6](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements) |
| 2 | Daftar ada bungkusnya | Benar | [li](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/li) |
| 2 | Titik atau nomor? | Benar. MDN menyarankan uji tukar urutan yang sama | [ol](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/ol) |
| 3 | Garis miring artinya masuk | Dilengkapi dengan `../` | [Dealing with files](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Dealing_with_files) |
| 3 | Harus sama persis | Benar | [Dealing with files](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Dealing_with_files) |
| 3 | src, href, dan alt | Dilengkapi. `alt` juga dibacakan pembaca layar | [img](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img), [a](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a) |
| 4 | Semua itu kotak | Benar | [Box model](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model) |
| 4 | padding, di dalam | Benar | [padding](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/padding) |
| 4 | margin, di luar | Diperjelas. Yang tetap itu jarak di dalamnya | [margin](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/margin) |
| 4 | gap, di antara | **Dibetulkan.** Bungkusnya harus flex, grid, atau multi-kolom | [gap](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/gap) |
| 5 | Layar orang beda-beda | Lebar layar ditandai kira-kira. MDN nggak memberi angka khas | [Responsive design](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design) |
| 5 | Angka mati, angka ikut | Diperhalus. Lebar px cuma salah satu penyebab | [Sizing](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Sizing), [Values and units](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Values_and_units) |
| 5 | Berjajar pakai flex | Benar | [Flexbox](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox) |
| 5 | Nggak muat? Boleh turun | Benar | [flex-wrap](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/flex-wrap) |
| 6 | Yakin belum tentu benar | **Dibetulkan.** "Lupa" dan "sama yakinnya waktu benar" nggak ada sumbernya | [OpenAI](https://openai.com/index/why-language-models-hallucinate/), [Anthropic](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations) |
| 6 | Baca tanda − dan + | **Dibetulkan.** Perubahan nggak selalu berpasangan dua baris | [Git diff format](https://git-scm.com/docs/diff-format) |
| 6 | Minta yang jelas | Benar secara garis besar | [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) |
| 7 | Server yang membagikan | Diperhalus jadi "biasanya", karena laptop pun bisa dijadikan server | [Web server](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_web_server) |
| 7 | Domain itu nama panggilan | Benar | [Domain name](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name) |
| 7 | Halaman depan: index.html | **Belum terkonfirmasi penuh.** MDN cuma bilang file index umumnya dikenali sebagai halaman depan. Pakai kata "biasanya" | [Dealing with files](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Dealing_with_files) |
| 7 | Server menjawab pakai kode | Benar untuk 200, 404, 500. Server mati tanpa kode belum disebut di halaman itu | [Status HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status) |
| 7 | Satu baris buat HP | Benar. 980px itu contoh, bukan angka pasti | [Viewport](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Viewport_meta_element) |

## Yang nggak punya sumber langsung

- **Materi 1, "Halaman dan kodenya"**, dan **materi 3, "Halaman cuma simpan alamat"**: penjelasan umum. Yang dicek cuma `src` berisi alamat gambar.
- **Materi 1, penutup `h1` yang hilang bikin tulisan bawahnya ikut besar**: MDN cuma bilang penutupnya wajib. Efeknya dilihat langsung di Chromium lewat soal "Semuanya jadi teriak".
- **Materi 6, "Pegang permintaannya"**: saran kerja dari kami, bukan kutipan.
- Model jempol kucing dan batas ukuran di Bengkel juga buatan sendiri. Lihat komentarnya di kode.

## Belum diajarkan, tapi perlu nanti

- Cara menaruh halaman di hosting sungguhan. Materi 7 baru menjelaskan cara kerjanya.
- `alt=""` untuk gambar hiasan.
- `max-width: 100%` untuk gambar.
