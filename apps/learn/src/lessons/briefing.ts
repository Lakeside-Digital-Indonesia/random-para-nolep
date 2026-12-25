/** What a player should know before the first scene. Kept short: it is read standing at the door. */
export type Briefing = {
  /** The story and why it matters. */
  why: string;
  /** Finishes the sentence "Habis ini kamu bisa". */
  can: string;
  how: string[];
  /** Said plainly: which part tends to confuse, and what helps. */
  note: string;
  /** One case worked through from start to finish. Never a case from the lesson itself. */
  example?: [who: string, what: string][];
};

export const briefings: Record<string, Briefing> = {
  isi: {
    why: "Halaman web itu tulisan yang diberi tanda. Di sini kamu merebut halaman orang dan menjadikannya milikmu.",
    can: "mengganti isi halaman lewat kodenya.",
    how: ["Ikuti kotak biru. Isinya selalu satu hal yang harus kamu lakukan.", "Tebak dulu, baca teorinya, kerjakan satu contoh bareng, baru quiz.", "Kalau lupa, buka lagi tombol Teori di atas."],
    note: "Kodenya kelihatan asing di awal. Nggak usah dihafal, cukup perhatikan baris mana mengubah bagian mana.",
  },
  struktur: {
    why: "Tulisan yang numpuk bikin orang malas baca. Kamu akan memecahnya jadi judul dan daftar.",
    can: "menyusun halaman yang enak dibaca.",
    how: ["Tebak satu soal dulu. Salah pun nggak apa-apa.", "Baca teorinya sambil pencet contohnya, lalu kerjakan satu soal bareng.", "Lanjut quiz. Kalau lupa, buka lagi tombol Teori di atas."],
    note: "Nama [tag]-nya pendek dan mirip, jadi wajar ketuker. Lihat bentuknya di halaman, nanti ingat sendiri.",
  },
  alamat: {
    why: "Foto yang hilang di web sering cuma gara-gara alamatnya salah. Kamu yang akan menemukannya.",
    can: "membaca alamat file, lalu membetulkan foto dan link yang rusak.",
    how: ["Baca alamatnya dari kiri ke kanan.", "Nama sebelum garis miring itu [folder]. Buka satu-satu.", "Kalau filenya memang nggak ada, bilang nggak ada."],
    note: "Di quiz pertama kamu berperan jadi [browser], dan itu agak bikin mikir. Pelan-pelan saja, ikuti alamatnya.",
  },
  jarak: {
    why: "Halaman yang dempet susah dibaca, dan tombolnya susah dipencet. Kamu akan melonggarkannya.",
    can: "mengatur jarak di dalam dan di antara kotak.",
    how: ["Tebak dulu, baru lihat hasilnya.", "Tarik jaraknya di halaman, atau ubah angkanya di kode.", "Di bagian kucing, ubah angkanya sambil mereka memencet."],
    note: "Ada beberapa jenis jarak dan gampang ketuker. Perhatikan bagian mana yang bergerak waktu angkanya berubah.",
  },
  layar: {
    why: "Halaman yang rapi di laptop bisa berantakan di HP teman. Kamu akan mencari penyebabnya.",
    can: "membuat halaman yang muat di HP dan laptop.",
    how: ["Tarik pegangan cyan buat mengecilkan layar.", "Cari bagian yang keluar dari layar.", "Ubah kodenya, lalu tarik lagi buat ngecek."],
    note: "Beres di HP belum tentu beres di laptop. Kalau bingung kenapa belum lolos, cek ukuran yang satunya.",
  },
  "periksa-ai": {
    why: "Bu Sri punya web warung dan dibantu AI. AI terdengar yakin, padahal kadang salah. Kamu yang menentukan usulan mana yang dipakai.",
    can: "mengecek hasil AI sebelum memakainya.",
    how: ["Baca permintaan Bu Sri. Itu patokanmu.", "Cek usulan AI pakai tombol yang ada.", "Sesuai permintaan? Terima. Nggak sesuai? Tolak."],
    note: "Awalnya sedikit membingungkan, karena ada cerita, kode, dan tombol sekaligus. Polanya selalu sama: baca, cek, putuskan. Coba saja dulu, salah bisa diulang.",
    example: [["Bu Sri", "Nama warung jangan diubah."], ["AI", "Judulnya sudah saya rapikan."], ["Kamu cek", "Warung Bu Sri jadi Warung Bu Siti."], ["Keputusan", "Tolak"]],
  },
  online: {
    why: "Di laptopmu halamannya jalan, tapi waktu link-nya dibuka teman malah kosong. Kamu akan mengikuti perjalanannya sampai ketemu sebabnya.",
    can: "mencari tahu kenapa sebuah web nggak kebuka.",
    how: ["Kirim [request], lalu lihat berhenti di mana.", "Perbaiki bagian yang berhenti itu.", "Kirim lagi buat membuktikan. Belum terbukti berarti belum beres."],
    note: "Ada dua nama baru: domain dan DNS. Nggak usah dihafal duluan. Ikuti urutan jalannya, nanti namanya nempel sendiri.",
  },
  bengkel: {
    why: "Ini ujiannya. Halaman toko dirusak di tiga tempat, dan kamu yang membetulkan.",
    can: "mencari penyebab halaman rusak tanpa dituntun.",
    how: ["Cari bagian halaman yang terasa aneh.", "Temukan kodenya, lalu benerin. Ukurannya dalam [px].", "Pencet Buka tokonya buat ngecek. Boleh berkali-kali."],
    note: "Mentok itu biasa. Pencet Tanya pelanggan buat dapat petunjuk. Ronde itu belum dihitung lulus, tapi kamu jadi tahu polanya.",
  },
};
