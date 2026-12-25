/** The answers of "Pecah yang numpuk", part by part. What each field means is in main.cjs. */
const { press, pick, mark, tags, then } = require("../gerak.cjs");

const PAGE = "<h1>Bekal begadang</h1>\n\n<h2>Minuman</h2>\n<ul>\n  <li>Air putih</li>\n  <li>Kopi</li>\n</ul>\n\n<h2>Camilan</h2>\n<ul>\n  <li>Keripik</li>\n</ul>";
const tag = (text) => pick(".choice button", text), list = (name, text) => pick(`[aria-label="${name}"] button`, text);

module.exports = {
  resume: 3,
  parts: [
    { id: "jebakan-enter", wrong: pick(".options button", "Tekan Enter di tiap bagian"), right: pick(".options button", "Kasih tag di tiap bagian") },
    { id: "teori", cards: 4 },
    { id: "kerjain-bareng", wrong: tag("<h2>"), theory: true, right: then(...["<h1>", "<h2>", "<li>", "<h2>", "<li>", "<li>"].map(tag)), next: "Mulai quiz" },
    { id: "kasih-nama", hint: true, wrong: mark(0, "<h2>"), theory: true, right: then(...["h1", "h2", "li", "li", "h2", "li"].map((name, row) => mark(row, `<${name}>`))),
      // Every line marked wrong at once is the fullest this part gets, and that is what the board has to hold.
      board: [["salah", tags([0, 1], [1, 0], [2, 2], [3, 2], [4, 1], [5, 2])], ["benar", tags([0, 0], [1, 1])]] },
    { id: "titik-nomor", hint: true, wrong: list("Daftar bahan", "<ol>"), theory: true, right: then(list("Daftar bahan", "<ul>"), list("Daftar cara masak", "<ol>")),
      board: [["salah", tags([1, 0], [0, 1])], ["benar", tags([1, 1], [0, 0])]] },
    { id: "ketik-tanda", hint: true, typed: { file: "halaman.html", right: PAGE, almost: PAGE.replace("<h2>Camilan</h2>", "<p>Camilan</p>") },
      board: [["dicolek", press("Colek dikit", "Colek lagi", "Colek lagi")]] },
    { id: "ingat-lagi", recall: { "judul seluruh halaman": "h1", "tiap isi daftar": "li", "urutannya penting": "ol", "judul satu bagian": "h2", "urutannya bebas": "ul" } },
  ],
};
