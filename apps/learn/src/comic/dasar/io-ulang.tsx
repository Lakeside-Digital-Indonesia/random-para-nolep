import { type Cases, right, sheet, wrong } from "../../lessons/kasus-ulang";

const end = ["Kalau hasilnya tidak keluar, yang rusak pasti bagian yang mengeluarkannya.", "Bagian di ujung bisa diam karena tidak ada yang sampai ke sana. Cari bagian pertama yang putus."] as const;
const front = ["Kalau hasilnya tidak keluar, sentuhannya pasti tidak terasa.", "Sentuhan bisa terasa, lalu jalurnya putus di bagian sesudahnya."] as const;
const waits = ["Bagian yang diam berarti ikut rusak.", "Bagian yang tidak menerima apa-apa hanya menunggu. Ia tidak rusak."] as const;
const knows = ["HP tahu apa yang diinginkan Dini.", "HP hanya meneruskan sinyal dari bagian ke bagian. Kalau satu bagian putus, hasilnya tidak keluar."] as const;

const brake = (touch: string, game: string, motor: string, look: number[] = []) =>
  sheet([["Layar sentuh", touch], ["Game", game], ["Penggetar", motor]], look, ["Jalur getar"]);
const torch = (touch: string, app: string, lamp: string, look: number[] = []) =>
  sheet([["Layar sentuh", touch], ["Aplikasi", app], ["Lampu", lamp]], look, ["Jalur senter"]);

export const ioCases: Cases = [
  {
    hint: "Baca dari baris paling atas. Cari baris pertama yang menerima sesuatu, tapi tidak meneruskannya.",
    same: { ask: "Tuts piano dan tombol rem melewati jalur yang sama.", more: "Dari sentuhan sampai hasilnya ada beberapa bagian. Kalau hasilnya tidak keluar, cari bagian pertama yang putus.",
      lesson: ["Tuts piano", "aplikasi", "speaker"], today: ["Tombol rem", "game", "penggetar"] },
    variants: [
      { ask: "Tombol rem di game Dini membuat HP bergetar. Dini menyentuhnya, tapi HP diam.", task: "Di bagian mana jalurnya putus?", says: "Nggak getar.", before: brake("jari terasa", "getarkan", "dimatikan"),
        choices: [wrong("Layar sentuh", "Layar sentuh merasakan jari dan mengirim sinyal. Jalurnya masih jalan sesudah itu.", front), wrong("Game", "Game sudah memberi instruksi getarkan. Jalurnya masih jalan sesudah itu.", front), right("Penggetar")],
        found: "Penggetar menerima instruksi, tapi getar dimatikan di pengaturan HP.", after: brake("jari terasa", "getarkan", "dimatikan", [2]), why: "Kenapa bukan game yang membuat HP diam?",
        reasons: [right("Game sudah menyuruh"), wrong("Game tahu maunya Dini", "Game tidak tahu apa-apa soal Dini. Ia menerima sinyal, lalu memberi instruksi getarkan.", knows), wrong("Game ikut dimatikan", "Game tetap berjalan dan memberi instruksinya. Yang dimatikan hanya getar.", waits)] },
      { ask: "Tombol rem di game Dini membuat HP bergetar. Dini menyentuhnya dengan ujung kuku, dan HP diam.", task: "Di bagian mana jalurnya putus?", says: "Pakai kuku.", before: brake("tak terasa", "menunggu", "diam"),
        choices: [right("Layar sentuh"), wrong("Game", "Game tidak menerima sinyal apa pun. Ia hanya menunggu.", waits), wrong("Penggetar", "Penggetar tidak menerima instruksi apa pun. Ia diam karena menunggu.", end)],
        found: "Layar sentuh tidak merasakan kuku. Tidak ada sinyal yang dikirim.", after: brake("tak terasa", "menunggu", "diam", [0]), why: "Kenapa penggetar ikut diam?",
        reasons: [wrong("Penggetarnya rusak", "Penggetar tidak rusak. Ia tidak menerima instruksi apa pun.", waits), right("Tidak ada yang sampai"), wrong("HP tahu itu kuku", "HP tidak tahu apa yang menyentuhnya. Layar sentuh hanya tidak merasakan apa-apa.", knows)] },
      { ask: "Dini membuka game lain. Di game itu ia menyentuh tombol rem, dan HP diam.", task: "Di bagian mana jalurnya putus?", says: "Game baru.", before: brake("jari terasa", "mengerem saja", "diam"),
        choices: [wrong("Layar sentuh", "Layar sentuh merasakan jari dan mengirim sinyal. Mobilnya pun mengerem.", front), right("Game"), wrong("Penggetar", "Penggetar tidak menerima instruksi apa pun. Ia diam karena menunggu.", end)],
        found: "Game ini mengerem tanpa memberi instruksi getarkan.", after: brake("jari terasa", "mengerem saja", "diam", [1]), why: "Kenapa penggetar diam?",
        reasons: [wrong("Getarnya dimatikan", "Penggetar siap bekerja. Game ini tidak pernah menyuruhnya bergetar.", end), wrong("Sentuhannya tak terasa", "Layar sentuh merasakan jari, dan mobilnya mengerem.", front), right("Game tidak menyuruh")] },
    ],
  },
  {
    hint: "Baca dari baris paling atas. Bagian yang hanya menunggu bukan yang pertama putus.",
    same: { ask: "Bunyi dan cahaya sama-sama keluar dari HP.", more: "Yang keluar boleh berbeda. Jalurnya tetap: sentuhan masuk, aplikasi memilih instruksi, lalu satu bagian mengeluarkan hasilnya.",
      lesson: ["Tuts piano", "aplikasi", "speaker"], today: ["Tombol senter", "aplikasi", "lampu"] },
    variants: [
      { ask: "Baterai HP Dini tinggal 3%. Ia menyentuh tombol senter di layar, tapi lampu HP tidak menyala.", task: "Di bagian mana jalurnya putus?", says: "Gelap, nih.", before: torch("jari terasa", "menolak", "mati"),
        choices: [wrong("Layar sentuh", "Layar sentuh merasakan jari dan mengirim sinyal ke aplikasi senter.", front), right("Aplikasi"), wrong("Lampu", "Lampu tidak menerima instruksi apa pun. Ia mati karena menunggu.", end)],
        found: "Aplikasi senter menerima sinyal, tapi menolak menyalakan lampu karena baterai hampir habis.", after: torch("jari terasa", "menolak", "mati", [1]), why: "Kenapa lampunya tidak menyala?",
        reasons: [wrong("Lampunya rusak", "Lampu tidak rusak. Ia tidak pernah disuruh menyala.", end), right("Aplikasi tidak menyuruh"), wrong("HP tahu Dini boros", "HP tidak tahu apa-apa soal Dini. Aplikasi senter menjalankan instruksinya sendiri saat baterai hampir habis.", knows)] },
      { ask: "Baterai HP Dini penuh. Ia menyentuh tombol senter di layar, tapi lampu HP tidak menyala.", task: "Di bagian mana jalurnya putus?", says: "Masih gelap.", before: torch("jari terasa", "nyalakan lampu", "rusak"),
        choices: [wrong("Layar sentuh", "Layar sentuh merasakan jari dan mengirim sinyal ke aplikasi senter.", front), wrong("Aplikasi", "Aplikasi senter sudah memberi instruksi nyalakan lampu.", front), right("Lampu")],
        found: "Lampu menerima instruksi, tapi lampunya rusak dan tidak menyala.", after: torch("jari terasa", "nyalakan lampu", "rusak", [2]), why: "Dari mana tahu aplikasinya bekerja?",
        reasons: [right("Instruksinya tertulis"), wrong("Semua aplikasi bekerja", "Aplikasi juga bisa tidak memberi instruksi. Di sini instruksinya tertulis: nyalakan lampu.", waits), wrong("Layarnya menyala", "Layar yang menyala belum tentu berarti instruksinya diberikan. Lihat baris aplikasi senter.", front)] },
      { ask: "Baterai HP Dini penuh. Dini memakai sarung tangan motor, lalu menyentuh tombol senter. Lampu tidak menyala.", task: "Di bagian mana jalurnya putus?", says: "Mau berangkat.", before: torch("tak terasa", "menunggu", "mati"),
        choices: [right("Layar sentuh"), wrong("Aplikasi", "Aplikasi senter tidak menerima sinyal apa pun. Ia hanya menunggu.", waits), wrong("Lampu", "Lampu tidak menerima instruksi apa pun. Ia mati karena menunggu.", end)],
        found: "Layar sentuh tidak merasakan jari di balik sarung tangan. Tidak ada sinyal yang dikirim.", after: torch("tak terasa", "menunggu", "mati", [0]), why: "Kenapa aplikasi senter tidak berbuat apa-apa?",
        reasons: [wrong("Aplikasinya rusak", "Aplikasi senter tidak rusak. Ia tidak menerima sinyal apa pun.", waits), wrong("Baterainya habis", "Baterainya penuh. Sinyal dari layar sentuh yang tidak pernah datang.", end), right("Sinyalnya tidak datang")] },
    ],
  },
];
