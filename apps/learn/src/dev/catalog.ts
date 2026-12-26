// Every shared component has a home, including pieces rendered by a parent example.
export const catalog = {
  Menu: { parts: ["MenuView", "Top", "Brand", "SettingsButton", "Side", "Backdrop", "Cells", "Machine", "Barcode", "Strip", "Steps"], states: ["Baru", "Setengah jalan", "Tamat", "Judul panjang"] },
  Formulir: { parts: ["Screen", "Bar", "Field", "Area", "Submit", "Alert", "ActionButton", "NavLink", "Board"], states: ["Kosong", "Terisi", "Salah", "Memuat", "Mati"] },
  Latihan: { parts: ["Frame", "Task", "Reply", "Moves", "TheoryCard", "TheoryBook", "Try", "Made", "Parsed", "Pane"], states: ["Belum dijawab", "Salah", "Benar", "Masih ada tantangan", "Penutup hilang", "Teori", "Pilihan jawaban", "Ditarik", "Diketik"] },
  "Umpan balik": { parts: ["Mark", "Tag"], states: ["Bebas mencoba", "Dugaan", "Hasil coba", "Belum", "Mantap", "Petunjuk"] },
  Halaman: { parts: ["Page", "Block", "Empty"], states: ["Kosong", "Terisi", "Panjang"] },
  Progres: { parts: ["Steps", "Strip", "Barcode", "Wall"], states: ["Kosong", "Setengah jalan", "Tamat"] },
};
export type Group = keyof typeof catalog;
