// Standalone examples for the landing page. No account or Learn API needed.
export const topics = [
  {
    id: "code", name: "Programming", concept: "Logika program",
    question: "Di Python, nilai awal skor adalah 5. Kalau skor += 2 dijalankan tiga kali, berapa skor akhirnya?",
    answers: ["7", "11", "15"], correct: 1,
    hints: ["7 baru hasil langkah pertama. Tambahkan 2 lagi dua kali.", "Skornya bertambah 2 setiap kali. Urutannya 5, 7, 9, lalu 11.", "Operator += menambahkan nilai di kanan ke skor saat ini. Coba hitung satu langkah dulu."],
  },
  {
    id: "web", name: "Web Development", concept: "Tata letak CSS",
    question: "Tiga tombol tersusun mendatar di dalam flex container. Properti CSS apa yang memberi jarak hanya di antara tombol?",
    answers: ["padding", "width", "gap"], correct: 2,
    hints: ["Padding memberi ruang di dalam tepi elemen. Kita butuh jarak antarelemen.", "Width mengatur lebar tombol. Jarak antartombol bisa diatur langsung di container.", "Pakai gap pada container. Misalnya, gap: 12px memberi jarak 12 piksel di antara tombol."],
  },
  {
    id: "network", name: "Networking", concept: "Nama domain",
    question: "Saat kamu membuka situs, sistem apa yang mencari alamat IP dari nama domain?",
    answers: ["DNS", "HTML", "HTTP"], correct: 0,
    hints: ["DNS memetakan nama domain ke alamat IP yang dipakai perangkat untuk menghubungi server.", "HTML menjelaskan struktur halaman yang ditampilkan browser. Coba lagi.", "HTTP mengatur permintaan dan respons antara browser dan server. Coba lagi."],
  },
  {
    id: "security", name: "Cybersecurity", concept: "Keamanan akun",
    question: "Seseorang mengaku dari tim bantuan dan meminta kode masuk sekali pakai lewat chat. Apa yang kamu lakukan?",
    answers: ["Kirim separuh kodenya", "Tutup chat dan cek lewat aplikasi resmi", "Minta foto kartu pegawainya"], correct: 1,
    hints: ["Jaga seluruh kode tetap rahasia. Apa yang bisa kamu lakukan tanpa membagikannya?", "Kode masuk hanya untuk kamu. Buka aplikasi resmi sendiri kalau ingin memeriksa aktivitas akun.", "Foto kartu pegawai bisa dipalsukan. Pilih cara yang tidak bergantung pada identitas pengirim."],
  },
  {
    id: "linux", name: "Linux & Server", concept: "Navigasi terminal",
    question: "Kamu sedang membuka terminal di server Linux. Perintah apa yang menampilkan lokasi direktori aktif?",
    answers: ["ls", "cd ..", "pwd"], correct: 2,
    hints: ["ls menampilkan isi direktori. Coba cari perintah yang mencetak lokasinya.", "cd .. membawamu naik satu direktori. Kita ingin tetap di lokasi sekarang.", "pwd berarti print working directory. Contoh hasilnya /home/nolep/proyek."],
  },
  {
    id: "ai", name: "AI & ML", concept: "Evaluasi model",
    question: "Model pengenal kucing sangat akurat pada foto latihan. Bagaimana cara menguji apakah model bisa mengenali kucing lain?",
    answers: ["Uji dengan foto baru yang sudah diberi label", "Ulangi tes pada foto latihan", "Ubah nama file foto latihan"], correct: 0,
    hints: ["Bandingkan prediksi dengan label foto yang belum pernah dilihat model saat latihan. Ini menguji kemampuan generalisasi.", "Model bisa saja menghafal contoh latihan. Pilih data lain untuk mengujinya.", "Nama file berubah, tapi gambarnya tetap sama. Model perlu diuji dengan gambar lain."],
  },
];
