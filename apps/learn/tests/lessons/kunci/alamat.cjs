/** The answers of "Alamat file", part by part. What each field means is in main.cjs. */
const { press, find, then } = require("../gerak.cjs");

const PAGE = '<h1>Moci</h1>\n<img src="foto/moci.png" alt="Moci kucing paling santai">\n<p>Kucing paling santai se-RT.</p>\n<a href="menu.html">Lihat menu</a>';

module.exports = {
  resume: 3,
  parts: [
    { id: "alamat-mana", wrong: press('src="moci.png"'), hint: true, right: press('src="foto/moci.png"') },
    { id: "teori", cards: 4 },
    { id: "kerjain-bareng", wrong: press("File depan.png"), theory: true, right: press("Folder kamar", "File depan.png", "Di sebelah halaman", "Dua", "Nggak aman"), next: "Mulai quiz" },
    { id: "jadi-browser", hint: true, wrong: press("Filenya nggak ada"), theory: true,
      // Four orders: two files, one two folders deep, and one that is not there.
      right: then(find("foto", "moci.png", "menu.html", "foto", "warung", "dapur.png", "foto"), press("Filenya nggak ada")),
      board: [["dicolek", press("Colek dikit")], ["salah", press("Filenya nggak ada")], ["di dalam", find("foto", "warung")],
        ["benar", then(press("Keluar folder"), find("moci.png", "menu.html", "foto", "warung", "dapur.png", "foto"), press("Filenya nggak ada"))]] },
    { id: "ceritain-foto", wrong: press("IMG_2031.png"), theory: true, right: press("Moci berkacamata di depan laptop") },
    // One word is no story of the photo, so the page is nearly right and still may not be handed in.
    { id: "ketik-alamat", hint: true, typed: { file: "halaman.html", right: PAGE, almost: PAGE.replace('alt="Moci kucing paling santai"', 'alt="Moci"') },
      board: [["dicolek", press("Colek dikit", "Colek lagi", "Colek lagi")]] },
    { id: "ingat-lagi", recall: { "sebelum garis miring": "folder", "Alamat foto": "src", "foto gagal terbuka": "alt", "Alamat link": "href", "file-nya nggak ada": "404" } },
  ],
};
