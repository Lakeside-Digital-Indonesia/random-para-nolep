import { type Lesson, lessons } from "../lessons";
import { exams } from "../lessons/kasus-ujian";
import type { Entry } from "./journal";
import { isAccepted, mayHandIn, progressOf, type SkillState } from "./progress";

/** A skill is a finished lesson by its id, or one still to be made, written out here. */
type Leaf = string | { id: string; name: string; mark: string; /** The question it is going to answer. */ ask: string };
type SubPlan = { id: string; name: string; mark: string; about: string; /** Degrees around the parent, clockwise from the right. */ turn: number; skills: Leaf[] };
type TrunkPlan = { id: string; name: string; mark: string; about: string; at: [x: number, y: number]; needs: string[]; subs: SubPlan[] };

/**
 * Three levels: a parent skill, its parts, and the skills inside them. A new
 * subject is a new entry here. Skills without a lesson count too, so nobody is
 * told they master frontend after the first eight lessons.
 */
const PLAN: TrunkPlan[] = [
  { id: "wawasan", name: "Komputer & Internet", mark: "01", about: "Mulai dari HP di tanganmu. Coba jalankan perintah, simpan foto, lalu cari tahu bagaimana pesan sampai ke teman.", at: [680, -1650], needs: [], subs: [
    { id: "komputer", name: "Komputer", mark: "PC", about: "Apa yang terjadi saat kamu menyentuh layar HP?", turn: 180, skills: [
      "nurut",
      "io",
      "hardware",
      "aplikasi",
      "kode",
    ] },
    { id: "angka", name: "Data digital", mark: "01", about: "Dari dua tanda sampai satu foto.", turn: 225, skills: [
      "data-digital",
      "simpan-foto",
      "byte",
      "biner",
      "teks",
      "audio",
      "ukuran",
    ] },
    { id: "mesin", name: "Mesin & memori", mark: "M", about: "Ikuti perintah dari tempat penyimpanan sampai layar.", turn: 270, skills: [
      "prosesor",
      "memori",
      "simpan",
      "cache",
      "lokasi",
      "grafis",
    ] },
    { id: "sistem", name: "Sistem operasi", mark: "OS", about: "Siapa yang membagi pekerjaan di HP?", turn: 135, skills: [
      "proses",
      "bagi",
      "ganda",
      "folder-hp",
      "izin",
      "instal",
      "boot",
    ] },
    { id: "ngobrol", name: "Jaringan", mark: "NET", about: "Ikuti pesan dari satu HP ke HP lain.", turn: 0, skills: [
      "pesan",
      "nyasar",
      "ngelag",
      "wifi",
      "router",
      "internet",
      "bandwidth",
    ] },
    { id: "server-itu", name: "Layanan web", mark: "24", about: "Siapa yang mengirim halaman ke HP kamu?", turn: 45, skills: [
      "penjawab",
      "ramai",
      "nama-web",
      "https",
      "kirim",
      "http",
    ] },
    { id: "halaman", name: "Halaman web", mark: "Aa", about: "Bagaimana halaman muncul dan bereaksi?", turn: 90, skills: [
      "tulisan",
      "bereaksi",
      "ingat",
      "url",
      "pembuka",
      "sesi",
    ] },
    { id: "siapa", name: "Misi digital", mark: "★", about: "Gabungkan beberapa skill untuk memecahkan satu masalah.", turn: 315, skills: [
      "misi-hp",
      "klik",
      "pilih",
      "misi-game",
      "misi-foto",
      "misi-video",
    ] },
  ] },
  { id: "frontend", name: "Frontend", mark: "FE", about: "Semua yang dilihat dan dipencet orang di halaman web.", at: [0, 0], needs: [], subs: [
    { id: "isi-halaman", name: "Isi halaman", mark: "</>", about: "Menulis isi halaman dan memberi tandanya.", turn: 150, skills: ["isi", "struktur", "alamat"] },
    { id: "tampilan", name: "Tampilan", mark: "{ }", about: "Mengatur jarak dan ukuran, sampai muat di layar mana pun.", turn: 217, skills: ["jarak", "layar"] },
    { id: "interaksi", name: "Interaksi", mark: "( )", about: "Membuat halaman bereaksi waktu dipencet.", turn: 283, skills: [{ id: "logika", name: "Logika", mark: "if", ask: "Gimana cara menyuruh halaman: kalau begini, lakukan itu?" }, { id: "javascript", name: "JavaScript", mark: "JS", ask: "Gimana tombolmu bisa melakukan sesuatu?" }, { id: "baca-error", name: "Membaca error", mark: "x", ask: "Tulisan merah itu sebenarnya mau bilang apa?" }] },
    { id: "cara-kerja", name: "Perawatan kode", mark: "ok", about: "Memeriksa, membetulkan, dan menyimpan pekerjaanmu.", turn: 350, skills: ["periksa-ai", "bengkel", { id: "git", name: "Git", mark: "git", ask: "Kalau kodenya rusak, gimana balik ke yang kemarin?" }] },
  ] },
  { id: "backend", name: "Backend", mark: "BE", about: "Yang bekerja di belakang halaman: server, data, dan penjaganya.", at: [1360, 0], needs: [], subs: [
    { id: "server", name: "Server", mark: "://", about: "Tempat halaman tinggal dan cara orang sampai ke sana.", turn: 190, skills: ["online", { id: "log", name: "Membaca log", mark: "log", ask: "Semalam servernya bermasalah. Jejaknya dicari di mana?" }] },
    { id: "data", name: "Data", mark: "[ ]", about: "Menyimpan data dan mengirimnya ke halaman.", turn: 257, skills: [{ id: "api", name: "API", mark: "API", ask: "Gimana halaman meminta data ke server?" }, { id: "database", name: "Database", mark: "DB", ask: "Di mana data disimpan supaya nggak hilang waktu server mati?" }] },
    { id: "keamanan", name: "Keamanan", mark: "***", about: "Menjaga supaya data orang nggak bocor.", turn: 323, skills: [{ id: "login", name: "Login", mark: "@", ask: "Gimana server tahu itu beneran kamu?" }, { id: "aman", name: "Keamanan dasar", mark: "key", ask: "Dari mana biasanya data orang bocor?" }] },
    { id: "tahan-banting", name: "Tahan banting", mark: "24h", about: "Tetap jalan waktu ramai atau ada yang rusak.", turn: 30, skills: [{ id: "pulih", name: "Pemulihan data", mark: "bak", ask: "Datanya terhapus. Masih bisa balik?" }, { id: "ukur", name: "Mengukur", mark: "ms", ask: "Katanya lemot. Seberapa lemot, dan di bagian mana?" }, { id: "mentok", name: "Cari yang mentok", mark: "max", ask: "Servernya sudah ditambah, kok tetap lemot?" }] },
  ] },
  { id: "fullstack", name: "Fullstack", mark: "FS", about: "Menyatukan depan dan belakang jadi satu aplikasi yang dipakai orang.", at: [680, 640], needs: ["frontend", "backend"], subs: [
    { id: "satukan", name: "Satukan", mark: "+", about: "Menyambungkan halaman ke server buatanmu.", turn: 150, skills: [{ id: "sambung", name: "Sambungkan API", mark: "get", ask: "Gimana halamanmu ngobrol dengan server buatanmu sendiri?" }, { id: "aplikasi-utuh", name: "Aplikasi utuh", mark: "app", ask: "Bisa nggak kamu bikin satu aplikasi dari depan sampai belakang?" }] },
    { id: "dipakai", name: "Dipakai orang", mark: "10", about: "Membuat aplikasi yang dipakai 10 orang beneran.", turn: 30, skills: [{ id: "dengar", name: "Mendengar pengguna", mark: "?", ask: "Orang bilang bingung. Apa yang sebenarnya perlu diubah?" }, { id: "benerin", name: "Benerin yang rusak", mark: "fix", ask: "Ada yang rusak waktu dipakai orang. Mana dulu yang dibereskan?" }] },
  ] },
];

type Tally = { passed: number; firm: number; total: number; /** 0 is untouched, 1 is proven: a part by its exam, a parent by its project. */ mastery: number };
type Point = { key: string; x: number; y: number; name: string; mark: string };
export type Skill = Point & { kind: "skill"; state: SkillState; due: Date | null; reviews: number; lesson?: Lesson; label?: string; ask?: string };
/** Learning, all skills passed and the exam waiting, or proven by the exam. */
export type SubState = "learning" | "ready" | "whole";
export type Sub = Point & Tally & { kind: "sub"; id: string; about: string; skills: Skill[]; /** Whether an exam exists yet. */ exam: boolean; state: SubState };
export type Trunk = Point & Tally & { kind: "trunk"; id: string; about: string; needs: string[]; subs: Sub[]; /** Every exam is passed, the project is what is left. */ ready: boolean };

const out = (x: number, y: number, turn: number, far: number) => { const a = (turn * Math.PI) / 180; return { x: Math.round(x + Math.cos(a) * far), y: Math.round(y + Math.sin(a) * far) }; };
const tally = (skills: Skill[]): Tally => {
  const firm = skills.filter((skill) => skill.state === "firm").length, passed = firm + skills.filter((skill) => skill.state === "done" || skill.state === "again").length;
  return { passed, firm, total: skills.length, mastery: (0.75 * passed) / skills.length };
};

// Offsets from the field centre for skills shared by several clusters.
// Keep the first route together even if a group gets more lessons.
const positions: Record<string, [number, number]> = {
  nurut: [-470, -165], "data-digital": [-235, -300], prosesor: [-190, -545],
  simpan: [175, -530], memori: [0, -335], "misi-hp": [295, -175],
};

const labels: Record<string, [string, string?]> = {
  penjawab: ["Penyedia web", "Server"], ramai: ["Antrean web", "Queue"],
  nurut: ["Instruksi"], "data-digital": ["Dua tanda", "Bit"], prosesor: ["Pemroses", "CPU"],
  simpan: ["Penyimpanan"], memori: ["Memori sementara", "RAM"], "misi-hp": ["★ HP penuh"], "misi-video": ["★ Video macet"], "misi-game": ["★ Game tersendat"], "misi-foto": ["★ Foto gagal"],
  // One line for each KOM lesson, by code.
  io: ["Masuk & keluar", "Input & output"],
  hardware: ["Perangkat keras", "Hardware"],
  kode: ["Urutan instruksi", "Program"],
  "folder-hp": ["File & folder"],
  instal: ["Instalasi"],
  izin: ["Izin akses"],
  boot: ["Menyalakan HP", "Boot"],
  bagi: ["Bagi memori"],
  biner: ["Bilangan 0 dan 1", "Biner"],
  byte: ["Kelompok delapan", "Byte"],
  teks: ["Teks digital", "UTF-8"],
  "simpan-foto": ["Gambar digital", "Piksel"],
  grafis: ["Pengolah grafis", "GPU"],
  audio: ["Suara digital", "Sampel suara"],
  ukuran: ["Ukuran data"],
  lokasi: ["Nomor kotak", "Alamat memori"],
  cache: ["Akses cepat", "Cache"],
  aplikasi: ["Aplikasi"],
  proses: ["Aplikasi berjalan", "Proses"],
  ganda: ["Banyak tugas", "Penjadwalan"],
  pesan: ["Potongan pesan", "Paket jaringan"],
  nyasar: ["Alamat jaringan", "IP"],
  wifi: ["Wi-Fi"],
  router: ["Pengarah paket", "Router"],
  internet: ["Internet"],
  bandwidth: ["Kapasitas jalur", "Bandwidth"],
  ngelag: ["Jeda jaringan", "Latency"],
  http: ["Aturan web", "HTTP"],
  pembuka: ["Pembuka web", "Browser"],
  tulisan: ["Gambar halaman"],
  url: ["Alamat web", "URL"],
  "nama-web": ["Nama situs", "DNS"],
  https: ["Koneksi aman", "HTTPS"],
  kirim: ["Kirim data", "POST"],
  ingat: ["Ingatan situs", "Cookie"],
  sesi: ["Tanda masuk", "Sesi"],
  bereaksi: ["Aksi tombol"],
  klik: ["Jejak satu klik"],
  pilih: ["Profesi IT"],
  isi: ["Isi web", "HTML"], struktur: ["Struktur web"], alamat: ["Tautan & foto"],
  jarak: ["Tata letak", "CSS"], layar: ["Layar adaptif"], "periksa-ai": ["Verifikasi AI"],
  online: ["Alamat situs", "Domain & DNS"], bengkel: ["Perbaikan web"],
};
function skillName(lesson: Lesson, passed: boolean) {
  const [plain, term] = labels[lesson.id] ?? [lesson.name];
  return passed && term ? term : plain;
}

/** Optional links are symmetric. Only Lesson.needs can lock a skill. */
const pairs = [
  ["nurut", "logika"], ["data-digital", "simpan-foto"],
  ["simpan", "database"],
  ["memori", "cache"], ["memori", "database"],
  ["prosesor", "ganda"],
  ["ramai", "ukur"], ["penjawab", "online"], ["penjawab", "api"],
  ["isi", "tulisan"], ["bereaksi", "javascript"], ["ingat", "login"], ["api", "javascript"],
  ["misi-game", "bandwidth"], ["misi-foto", "ukuran"],
  ["url", "alamat"], ["layar", "grafis"], ["aman", "https"],
] as const;
/**
 * Why two skills on the NOL route are joined, and what happens to one side when the other changes.
 * Both ends show the same text. {memori} becomes the name that skill has for this learner, so RAM only after its lesson.
 */
const reasons: Record<string, [why: string, change: string]> = {
  "nurut data-digital": ["Instruksi yang dijalankan HP juga ditulis dengan {data-digital}.", "Kalau susunannya berubah, yang dilakukan HP bisa ikut berubah."],
  "data-digital biner": ["Deretan {data-digital} bisa juga dibaca sebagai bilangan.", "Kalau satu tandanya dibalik, bilangannya ikut berubah."],
  "biner byte": ["{Biner} disimpan dalam kelompok berisi delapan tanda.", "Kalau bilangannya tidak muat di satu kelompok, HP memakai kelompok berikutnya."],
  "byte simpan-foto": ["Terang gelap tiap titik di gambar disimpan sebagai {byte}.", "Kalau satu bilangannya diganti, satu titik di gambar ikut berubah."],
  "simpan simpan-foto": ["Bilangan tiap titik di foto ditulis ke {simpan}.", "Kalau titiknya makin banyak, ruang yang dipakai biasanya bertambah."],
  "simpan-foto grafis": ["Gambar terdiri dari banyak titik. {Grafis} menghitung bilangan untuk titik-titik itu bersamaan.", "Kalau titiknya makin banyak, gilirannya bertambah."],
  "byte audio": ["Tinggi gelombang suara dicatat sebagai bilangan, lalu disimpan dalam {byte}.", "Kalau bitnya dikurangi, tinggi yang tercatat jadi kurang teliti."],
  "audio ukuran": ["Ukuran rekaman dihitung dari banyaknya sampel suara.", "Kalau sampelnya dua kali lebih banyak, ukuran mentahnya juga dua kali."],
  "byte teks": ["Tiap huruf disimpan sebagai satu {byte} atau lebih.", "Kalau aturan bacanya diganti, data yang sama muncul sebagai huruf lain."],
  "memori lokasi": ["Isi {memori} dicari lewat nomor kotaknya, bukan lewat isinya.", "Kalau nomor yang disebut keliru, data lain yang berganti."],
  "lokasi cache": ["Salinan dari {memori} dicatat bersama {lokasi} asalnya, supaya bisa dicari lagi.", "Kalau yang dibaca bergantian terlalu banyak, salinannya cepat diganti."],
  "nurut prosesor": ["Instruksi menyebut apa yang harus dikerjakan. {Prosesor} yang menjalankannya.", "Kalau satu instruksi terlewat, hasil akhirnya bisa salah."],
  "data-digital simpan": ["Foto disimpan sebagai deretan {data-digital}.", "Kalau sebagian deretannya berubah, foto yang dibuka bisa rusak."],
  "prosesor memori": ["{Prosesor} mengambil angka yang mau dihitung dari {memori}, lalu menaruh hasilnya di sana.", "Kalau angka di sana berubah, hitungan berikutnya ikut berubah."],
  "simpan memori": ["Saat foto dibuka, isinya dibaca dari penyimpanan ke {memori}.", "Kalau fotonya lebih besar, ruang yang dipakai saat dibuka bisa ikut bertambah."],
  "memori misi-hp": ["Aplikasi yang sedang terbuka memakai {memori}.", "Kalau aplikasi lain ikut dibuka, sisa ruangnya berkurang."],
  "simpan misi-hp": ["Foto dan video yang sudah disimpan memakai ruang penyimpanan.", "Kalau rekamannya makin panjang, sisa ruangnya makin sedikit."],
  "nurut io": ["Aplikasi memilih instruksi sesudah sentuhan sampai kepadanya. Hasilnya keluar lewat speaker atau layar.", "Kalau sentuhannya tidak terasa, tidak ada instruksi yang dijalankan."],
  "io hardware": ["Jalur dari sentuhan ke bunyi melewati bagian yang bisa dipegang: layar sentuh, chip dan speaker.", "Kalau salah satu bagian itu rusak, mengganti aplikasi tidak membetulkannya."],
  "prosesor kode": ["{Prosesor} menjalankan satu instruksi tiap kali. Program menyusun banyak instruksi supaya dijalankan berurutan.", "Kalau urutannya diubah, hasil akhirnya bisa ikut berubah."],
  "nurut aplikasi": ["Tiap aplikasi membawa instruksinya sendiri.", "Kalau aplikasinya diperbarui, instruksinya bisa ikut berubah."],
  "aplikasi proses": ["Saat {aplikasi} dibuka, HP membaca file-nya lalu menjalankannya.", "Kalau file-nya dihapus, tidak ada lagi yang bisa dijalankan."],
  "ngelag misi-game": ["Tombol di game bareng menunggu pulang pergi ke server.", "Kalau pulang perginya makin lama, lompatannya makin telat."],
  "pembuka url": ["{Pembuka} membaca alamatnya untuk tahu halaman mana yang harus diminta.", "Kalau bagian belakangnya diganti, yang diminta halaman lain."],
  "https url": ["Bagian paling depan alamat web menunjukkan cara membukanya, biasanya lewat {https}.", "Kalau bagian itu http://, isinya tidak diacak di jalan."],
  "nama-web url": ["Nama situs adalah salah satu bagian dari alamat web.", "Kalau namanya berbeda satu huruf saja, yang terbuka bisa situs orang lain."],
  "pembuka tulisan": ["{Pembuka} menggambar halaman sedikit demi sedikit, sesuai yang sudah datang.", "Kalau sebuah foto datang belakangan, yang di bawahnya bisa bergeser."],
  "http pembuka": ["Pembuka web mengirim request dan membaca response menurut aturan yang sama dengan server.", "Kalau salah satu request-nya gagal, sebagian halamannya tidak tampil."],
  "kirim misi-foto": ["Foto baru tersimpan kalau server membalas berhasil.", "Kalau server menolak, kodenya memberi tahu sebabnya."],
  "wifi misi-foto": ["Garis sinyal cuma mengukur HP ke router.", "Kalau jalur sesudahnya putus, fotonya gagal terkirim walau sinyalnya penuh."],
  "misi-hp misi-foto": ["Aplikasi menyimpan salinan foto sebelum mengirimnya.", "Kalau penyimpanan HP habis, fotonya belum sempat berangkat."],
  "bandwidth misi-video": ["Video perlu data yang datang cukup banyak tiap detik.", "Kalau jalurnya dibagi, videonya bisa berhenti menunggu."],
  "ganda misi-video": ["Gambar video diolah bergiliran dengan aplikasi lain.", "Kalau aplikasi lain memakai hampir semua giliran, videonya macet walau datanya sudah ada."],
  "proses ganda": ["Tiap {proses} perlu giliran dari {prosesor}.", "Kalau yang perlu giliran bertambah, tiap aplikasi bisa menunggu lebih lama."],
  "byte pesan": ["Isi tiap potongan pesan dihitung dalam {byte}.", "Kalau pesannya lebih panjang, potongannya bertambah."],
  "pesan nyasar": ["Tiap potongan pesan membawa alamat asal dan tujuannya.", "Kalau satu angka alamatnya keliru, potongan itu tidak sampai ke HP yang dituju."],
  "pesan wifi": ["Tiap potongan pesan keluar rumah lewat Wi-Fi dulu.", "Kalau satu bagian jalurnya putus, pesannya tidak sampai walau sinyal di HP penuh."],
  "nyasar router": ["{Router} melihat alamat tujuan di paket, lalu memilih langkah berikutnya.", "Kalau alamat tujuannya lain, paketnya diteruskan ke arah lain."],
  "wifi router": ["Kotak Wi-Fi di rumah juga meneruskan paket ke luar, seperti {router}.", "Kalau pemancar Wi-Fi-nya mati, perangkat yang memakai kabel tetap bisa mengirim."],
  "router internet": ["Banyak jaringan saling tersambung lewat {router}. Gabungannya disebut internet.", "Kalau satu jaringan mati, paketnya diteruskan lewat jaringan lain."],
  "pesan bandwidth": ["Potongan pesan lewat di jalur yang hanya muat sekian data tiap detik.", "Kalau yang lewat makin banyak, tiap perangkat mendapat bagian lebih kecil."],
  "ukuran bandwidth": ["Waktu mengunduh dihitung dari ukuran file dan lebar jalurnya.", "Kalau ukurannya dua kali, waktu paling cepatnya juga dua kali."],
  "bandwidth ngelag": ["Jalur yang lebar melewatkan lebih banyak data, tapi tidak memendekkan jaraknya.", "Kalau jalurnya dilebarkan, unduhan jadi cepat dan tombol di game tetap terlambat."],
  "ramai ngelag": ["Paket yang terlalu banyak harus menunggu giliran, di server maupun di jalan.", "Kalau jaringannya sepi, tidak ada yang menunggu, jadi hasilnya lebih cepat kembali."],
  "router ngelag": ["Tiap {router} yang dilewati menambah sedikit waktu.", "Kalau jalannya memutar, waktu pulang perginya bertambah."],
  "penjawab http": ["Yang diminta dan yang dikirim balik oleh {penjawab} ditulis menurut {http}.", "Kalau halaman yang diminta tidak ada, yang dikirim balik kode 404."],
  "pesan http": ["Yang diminta ke situs juga dikirim sebagai potongan pesan.", "Kalau halamannya lebih panjang, potongannya lebih banyak."],
  "penjawab nama-web": ["Sebelum meminta halaman, HP mencari dulu di mana {penjawab} berada.", "Kalau situsnya pindah ke komputer lain, namanya tetap dan catatannya yang diganti."],
  "nyasar nama-web": ["Paket hanya mengenal alamat berupa angka. Nama situs diubah dulu jadi angka itu.", "Kalau angkanya belum ditemukan, paketnya tidak bisa berangkat."],
  "http https": ["{Http} mengirim isi apa adanya. {Https} mengacaknya dulu, dan memeriksa nama di ujung sana.", "Kalau gemboknya tidak ada, yang kamu kirim bisa terbaca di jalan."],
  "http kirim": ["Mengirim foto memakai {http} juga, tapi arahnya naik ke situs.", "Kalau kode dari situs tidak datang, kamu belum tahu kirimannya tersimpan atau tidak."],
  "ukuran kirim": ["Lamanya mengirim dihitung dari ukuran file.", "Kalau fotonya dua kali lebih besar, waktu paling cepatnya juga dua kali."],
  "pembuka ingat": ["{Pembuka} menyimpan catatan kecil untuk tiap situs yang pernah dibuka.", "Kalau aplikasinya diganti, situsnya tidak menemukan catatan itu lagi."],
  "ingat sesi": ["Tanda bahwa kamu sudah masuk disimpan di browser, seperti {ingat} lainnya.", "Kalau catatan itu dihapus, situsnya meminta kamu masuk lagi."],
  "tulisan bereaksi": ["Tombol digambar dulu, lalu program yang menanggapinya menyusul.", "Kalau programnya belum datang, tombolnya kelihatan tapi diam."],
  "kode bereaksi": ["Halaman web membawa program kecil yang menunggu tekanan, lalu menjalankan instruksinya.", "Kalau aturannya tidak ditulis, tidak terjadi apa-apa waktu tombolnya ditekan."],
  "url klik": ["Alamat di link dibaca dulu, supaya jelas situs dan halamannya.", "Kalau alamatnya lain, seluruh perjalanannya menuju tempat lain."],
  "router klik": ["Permintaan halamannya diteruskan {router} demi {router} sampai ke situsnya.", "Kalau satu jalan putus, jalannya berganti dan halamannya tetap sampai."],
  "bereaksi klik": ["Tombol di halaman yang baru tampil menunggu programnya datang.", "Kalau programnya terhenti di jalan, halamannya tampil dan tombolnya diam."],
  "klik pilih": ["Satu ketukan melewati layar, jaringan dan server. Tiap bagian itu ada yang membuat dan menjaganya.", "Kalau salah satunya rusak, tugas yang dipanggil juga berlainan."],
  "nurut logika": ["Halaman web juga menjalankan instruksi. Sebagian baru jalan kalau syaratnya terpenuhi.", "Kalau syaratnya diganti, instruksi yang jalan bisa lain."],
  "data-digital simpan-foto": ["Warna tiap titik di foto ditulis dengan {data-digital}.", "Kalau susunannya berubah, warna titiknya ikut berubah."],
  "simpan database": ["Data sebuah situs ditulis di penyimpanan komputernya.", "Kalau penyimpanannya penuh, data baru gagal disimpan."],
  "simpan ingat": ["Situs bisa menaruh catatan kecil di penyimpanan HP-mu.", "Kalau catatannya kamu hapus, situs itu lupa pilihanmu."],
  "aplikasi instal": ["Memasang berarti menaruh file {aplikasi} di HP, lalu mendaftarkannya.", "Kalau salah satu langkahnya gagal, ikonnya tidak muncul."],
  "proses bagi": ["Tiap {proses} mendapat ruangnya sendiri di {memori}.", "Kalau salah satunya berhenti, ruangnya bisa diberikan ke yang lain."],
  "proses boot": ["Sebelum HP selesai menyala, belum ada {proses} di {memori}.", "Kalau HP dimatikan, semuanya berhenti dan dimulai lagi dari awal."],
  "hardware boot": ["Program kecil yang jalan pertama tersimpan di chip, salah satu {hardware} di HP.", "Kalau chip atau penyimpanannya rusak, HP bisa berhenti sebelum layar utama."],
  "aplikasi izin": ["{Aplikasi} harus meminta izin sebelum memakai kamera, kontak atau lokasi.", "Kalau izinnya dicabut, bagian aplikasi yang memerlukannya berhenti bekerja."],
  "aplikasi folder-hp": ["{Aplikasi} dan foto sama-sama disimpan sebagai file. Folder mengelompokkan file-file itu.", "Kalau sebuah file dipindah, aplikasi yang mencarinya di folder lama bisa tidak menemukannya."],
  "simpan folder-hp": ["Foto di penyimpanan dikelompokkan supaya gampang dicari.", "Kalau fotonya pindah kelompok, kamu mencarinya di tempat lain."],
  "memori cache": ["Isi {memori} yang sering dipakai disalin ke tempat kecil yang lebih dekat ke {prosesor}.", "Kalau isi aslinya berubah, salinannya harus ikut diperbarui."],
  "memori proses": ["Aplikasi yang sedang berjalan perlu ruang di {memori}.", "Kalau ruangnya kurang, aplikasi bisa tertutup sendiri."],
  "memori database": ["Data yang sering dicari ditaruh juga di {memori}, supaya cepat dibaca.", "Kalau ruang di sana sempit, lebih banyak data dibaca dari penyimpanan, jadi lebih lama."],
  "prosesor ganda": ["{Prosesor} mengerjakan beberapa aplikasi bergantian.", "Kalau aplikasinya bertambah, tiap aplikasi bisa menunggu lebih lama."],
  "prosesor grafis": ["{Prosesor} menentukan apa yang harus digambar. Pengolah grafis menghitung warna titik-titiknya.", "Kalau gambarnya makin rumit, pengolah grafis bekerja lebih berat."],
  "misi-hp bagi": ["Di misi ini kamu yang mengatur ruang kerja aplikasi. Sehari-hari HP yang membaginya.", "Kalau satu aplikasi minta ruang lebih, HP bisa menutup aplikasi lain."],
};

export function connections(skills: Skill[]) {
  const byKey = new Map(skills.map(skill => [skill.key, skill]));
  const find = (id: string) => byKey.get(`skill/${id}`)!;
  /** The name on the map, in the case a sentence needs. CPU and RAM stay capitals. */
  const named = (text: string) => text.replace(/\{([\w-]+)\}/g, (_, id: string) => {
    const { label, name } = find(id.toLowerCase()), word = label ?? name;
    return word === word.toUpperCase() ? word : id[0] === id[0]!.toUpperCase() ? word : word.toLowerCase();
  });
  const join = (from: string, to: string, required: boolean) => {
    const reason = reasons[`${from} ${to}`];
    return { from: find(from), to: find(to), required, reason: reason && { why: named(reason[0]), change: named(reason[1]) } };
  };
  return [
    ...skills.flatMap(({ lesson }) => (lesson?.needs ?? []).map(id => join(id, lesson!.id, true))),
    ...pairs.map(([a, b]) => join(a, b, false)),
  ];
}
export type Reason = NonNullable<ReturnType<typeof connections>[number]["reason"]>;

export function treeOf(all: Entry[]): Trunk[] {
  const { skills, cleared, passed } = progressOf(all);
  return PLAN.map(({ at: [x, y], ...plan }) => {
    const subs = plan.subs.map((sub): Sub => {
      const foundation = plan.id === "wawasan";
      const spot = out(x, y, sub.turn, foundation ? 590 : 300), step = sub.skills.length > 2 ? 52 : 60;
      const own = sub.skills.map((leaf, i): Skill => {
        // Two arcs leave space between adjacent constellations as the syllabus grows.
        const offset = positions[typeof leaf === "string" ? leaf : leaf.id];
        const place = offset ? { x: x + offset[0], y: y + offset[1] } : foundation
          ? out(x, y, sub.turn + (i < 3 ? (i - 1) * 13 : (i - 4.5) * 10), i < 3 ? 805 : 1010)
          : out(spot.x, spot.y, sub.turn + (i - (sub.skills.length - 1) / 2) * step, 168);
        if (typeof leaf !== "string") return { kind: "skill", key: `skill/${leaf.id}`, ...place, name: leaf.name, mark: leaf.mark, ask: leaf.ask, state: "none", due: null, reviews: 0 };
        const { lesson, state, due, reviews } = skills.find((skill) => skill.lesson.id === leaf)!;
        return { kind: "skill", key: `skill/${leaf}`, ...place, name: lesson.name, label: skillName(lesson, passed.has(leaf)), mark: lesson.mark, state, due, reviews, lesson };
      });
      const sum = tally(own), exam = sub.id in exams, state = cleared.has(sub.id) ? "whole" : exam && sum.passed === sum.total ? "ready" : "learning";
      return { kind: "sub", key: `${plan.id}/${sub.id}`, id: sub.id, ...spot, name: sub.name, mark: sub.mark, about: sub.about, skills: own, exam, state, ...sum, ...(state === "whole" && { mastery: 1 }) };
    });
    return { kind: "trunk", key: plan.id, id: plan.id, x, y, name: plan.name, mark: plan.mark, about: plan.about, needs: plan.needs, subs, ...tally(subs.flatMap((sub) => sub.skills)),
      ready: mayHandIn(all, plan.id, cleared),
      // The last bit belongs to the project.
      mastery: isAccepted(all, plan.id) ? 1 : (0.85 * subs.reduce((sum, sub) => sum + sub.mastery, 0)) / subs.length };
  });
}

/** How a parent or a part looks: black when nothing in it is made, torn until its skills stay. */
export const lookOf = (one: Trunk | Sub) => (one.mastery === 1 ? "whole" : (one.kind === "sub" ? one.state === "ready" : one.ready) ? "ready" : one.passed ? "part" : (one.kind === "sub" ? one.skills : one.subs.flatMap((sub) => sub.skills)).some((skill) => skill.lesson) ? "raw" : "none");

/** Proof of something done, never of time spent. Those not earned yet say how to get them. */
export function badgesOf(all: Entry[]) {
  const { made, passed, skills, cleared } = progressOf(all), firm = skills.filter((skill) => skill.state === "firm").length;
  const web = made.filter((lesson) => lesson.code.startsWith("WEB")), done = web.filter((lesson) => passed.has(lesson.id)).length;
  return [
    { id: "nempel", mark: "2x", name: "Nempel", got: firm > 0, how: firm ? `${firm} skill selesai dites ulang` : "Berhasil tes ulang di 2 hari berbeda" },
    { id: "ujian", mark: "!", name: "Tanpa contekan", got: passed.has("bengkel"), how: "Lulus Hari ujian tanpa nanya pelanggan" },
    { id: "sub", mark: "ok", name: "Lulus ujian", got: cleared.size > 0, how: cleared.size ? `${cleared.size} sub-induk lulus ujian` : "Lulus ujian satu sub-induk" },
    { id: "proyek", mark: "h1", name: "Halaman sendiri", got: done === web.length, how: done === web.length ? "Semua materi web pertama lulus" : `Luluskan semua materi web, baru ${done} dari ${web.length}` },
  ];
}

if (import.meta.env.DEV) {
  const used = PLAN.flatMap((trunk) => trunk.subs.flatMap((sub) => sub.skills)).filter((leaf) => typeof leaf === "string");
  for (const lesson of lessons) if (!used.includes(lesson.id)) console.error(`Materi "${lesson.id}" belum punya tempat di skill tree.`);
}
