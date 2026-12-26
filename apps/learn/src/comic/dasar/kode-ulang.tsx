import { type Cases, right, wrong } from "../../lessons/kasus-ulang";
import { board, steps, type Token, type World } from "./kode-kejadian";

const turn = ["Arah instruksi tidak penting, yang penting banyaknya.", "Tiap instruksi punya arah. Ke kanan pindah satu petak, ke bawah pindah satu baris."] as const;
const skip = ["Instruksi yang sama cukup dihitung sekali.", "Tiap instruksi dijalankan, juga kalau sama dengan yang sebelumnya."] as const;
const order = ["Urutan instruksi tidak mengubah jalannya.", "Instruksi dijalankan satu per satu dari depan, masing-masing dari tempat robot saat itu."] as const;
const same = ["Program yang sama selalu berakhir di petak yang sama.", "Program dijalankan dari petak awal. Kalau petak awalnya lain, akhirnya juga lain."] as const;
const edge = ["Di tepi lantai robot tetap maju.", "Di tepi lantai instruksi itu tidak mengubah apa-apa. Robot diam di tempat."] as const;
const count = ["Banyaknya putaran bisa dikira-kira saja.", "Tiap putaran memindahkan robot satu petak. Hitung satu per satu."] as const;

const floor = (start: number): World => ({ cols: 4, rows: 2, start, things: [], who: "Robot", thing: "Debu" });
const plan = (start: number, program: Token[]) => board(floor(start), program), swept = (start: number, program: Token[]) => board(floor(start), program, steps(program).length);

export const kodeCases: Cases = [
  {
    hint: "Taruh jarimu di petak awal robot. Jalankan instruksinya satu per satu, sesuai urutannya.",
    same: { ask: "Moci dan robot penyapu menjalankan program dengan cara yang sama.", task: "Instruksi dijalankan berurutan dari petak awal. Kalau petak awal atau urutannya berubah, akhirnya ikut berubah.",
      lesson: ["Moci", "kanan, bawah", "dari petak awal"], today: ["Robot penyapu", "kanan, bawah", "dari petak awal"] },
    variants: [
      { ask: "Robot penyapu di petak 1. Programnya: ke kanan, ke kanan, ke bawah.", task: "Di petak mana robot berhenti?", says: "Nyapu, yuk.", before: plan(1, ["R", "R", "D"]),
        choices: [wrong("Petak 3", "Sesudah dua kali ke kanan masih ada satu instruksi ke bawah.", skip), wrong("Petak 4", "Instruksi ketiga ke bawah, bukan ke kanan.", turn), right("Petak 7")],
        found: "Robot berhenti di petak 7. Jejaknya 1, 2, 3, 7.", after: swept(1, ["R", "R", "D"]), why: "Apa yang menentukan petak akhirnya?",
        reasons: [right("Urutan dan petak awal"), wrong("Banyaknya instruksi", "Tiga instruksi lain bisa berakhir di petak lain. Arah dan urutannya ikut menentukan.", turn), wrong("Petak nomor terbesar", "Robot tidak mencari nomor besar. Ia hanya menjalankan instruksinya.", order)] },
      { ask: "Robot penyapu di petak 2. Programnya sama: ke kanan, ke kanan, ke bawah.", task: "Di petak mana robot berhenti?", says: "Mulainya geser.", before: plan(2, ["R", "R", "D"]),
        choices: [wrong("Petak 7", "Itu akhirnya kalau robot mulai di petak 1. Sekarang ia mulai di petak 2.", same), right("Petak 8"), wrong("Petak 4", "Sesudah sampai di petak 4 masih ada instruksi ke bawah.", skip)],
        found: "Robot berhenti di petak 8. Jejaknya 2, 3, 4, 8.", after: swept(2, ["R", "R", "D"]), why: "Kenapa tidak berhenti di petak 7 seperti tadi?",
        reasons: [wrong("Programnya berubah", "Programnya sama persis. Yang berubah petak awalnya.", same), wrong("Robotnya salah hitung", "Robot menjalankan tiga instruksi itu dengan benar, dari petak 2.", order), right("Petak awalnya lain")] },
      { ask: "Robot penyapu di petak 1. Programnya: ke kanan, ke bawah.", task: "Di petak mana robot berhenti?", says: "Pendek saja.", before: plan(1, ["R", "D"]),
        choices: [right("Petak 6"), wrong("Petak 5", "Instruksi pertama ke kanan dulu, baru sesudah itu ke bawah.", order), wrong("Petak 2", "Sesudah ke kanan masih ada satu instruksi ke bawah.", skip)],
        found: "Robot berhenti di petak 6. Jejaknya 1, 2, 6.", after: swept(1, ["R", "D"]), why: "Kenapa bukan petak 5?",
        reasons: [wrong("Ke bawah dijalankan dulu", "Instruksi dijalankan dari depan. Yang pertama ke kanan.", order), right("Ke kanan dijalankan dulu"), wrong("Petak 5 tidak bisa diinjak", "Petak 5 bisa diinjak. Programnya saja yang tidak lewat sana.", edge)] },
    ],
  },
  {
    hint: "Tiap putaran memindahkan robot satu petak. Di tepi lantai, putaran berikutnya tidak mengubah apa-apa.",
    same: { ask: "Instruksi yang sama diulang dengan satu baris.", task: "Banyaknya putaran menentukan seberapa jauh robot pergi. Batasnya membuat program pasti berhenti.",
      lesson: ["Moci", "ulangi 3 kali", "3 ikan"], today: ["Robot penyapu", "ulangi berapa kali", "sampai mana"] },
    variants: [
      { ask: "Robot penyapu di petak 1. Programnya: ulangi 2 kali ke kanan.", task: "Di petak mana robot berhenti?", says: "Dua putaran.", before: plan(1, [{ times: 2, step: "R" }]),
        choices: [wrong("Petak 2", "Putarannya dua. Tiap putaran satu petak ke kanan.", skip), right("Petak 3"), wrong("Petak 4", "Dari petak 1, dua putaran baru sampai petak 3.", count)],
        found: "Robot berhenti di petak 3. Jejaknya 1, 2, 3.", after: swept(1, [{ times: 2, step: "R" }]), why: "Kenapa tidak sampai petak 4?",
        reasons: [wrong("Petak 4 tepi lantai", "Petak 4 masih bisa diinjak. Putarannya yang habis.", edge), wrong("Robotnya berhenti sendiri", "Robot berhenti karena programnya selesai, bukan karena maunya sendiri.", order), right("Putarannya cuma dua")] },
      { ask: "Robot penyapu di petak 1. Programnya: ulangi 3 kali ke kanan.", task: "Di petak mana robot berhenti?", says: "Tiga putaran.", before: plan(1, [{ times: 3, step: "R" }]),
        choices: [wrong("Petak 3", "Putarannya tiga. Dari petak 1 itu sampai petak 4.", count), wrong("Petak 8", "Tidak ada instruksi ke bawah di program ini.", turn), right("Petak 4")],
        found: "Robot berhenti di petak 4. Jejaknya 1, 2, 3, 4.", after: swept(1, [{ times: 3, step: "R" }]), why: "Berapa instruksi yang dijalankan robot?",
        reasons: [right("Tiga kali ke kanan"), wrong("Satu, karena satu baris", "Satu baris itu dijalankan tiga kali.", skip), wrong("Empat, sampai petak 4", "Dari petak 1 ke petak 4 hanya perlu tiga langkah.", count)] },
      { ask: "Robot penyapu di petak 1. Programnya: ulangi 2 kali ke bawah.", task: "Di petak mana robot berhenti?", says: "Ke bawah terus.", before: plan(1, [{ times: 2, step: "D" }]),
        choices: [right("Petak 5"), wrong("Petak 3", "Instruksinya ke bawah, bukan ke kanan.", turn), wrong("Petak 8", "Lantainya hanya dua baris. Sesudah petak 5 robot sudah di tepi.", edge)],
        found: "Robot berhenti di petak 5. Di putaran kedua ia sudah di tepi lantai dan diam di tempat.", after: swept(1, [{ times: 2, step: "D" }]), why: "Apa yang terjadi di putaran kedua?",
        reasons: [wrong("Robot keluar dari lantai", "Robot tidak bisa keluar. Di tepi, instruksinya tidak mengubah apa-apa.", edge), right("Robot diam di petak 5"), wrong("Program berhenti lebih awal", "Putaran kedua tetap dijalankan. Hasilnya saja yang tidak ada.", skip)] },
    ],
  },
];
