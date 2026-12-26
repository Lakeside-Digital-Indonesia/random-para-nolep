import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { gate } from "./izin-kejadian";

const others = ["Izin satu aplikasi berlaku untuk aplikasi lain juga.", "Izin berlaku untuk satu aplikasi. Baca baris aplikasi yang meminta."] as const;
const all = ["Satu izin membuka semua hal di HP.", "Izin berlaku untuk satu hal, misalnya lokasi saja. Hal lain punya izin sendiri."] as const;
const chosen = ["Sistem operasi memilih sendiri tanpa menunggu pemiliknya.", "Sistem operasi menjalankan pilihan pemiliknya. Kalau belum ada, pilihannya ditampilkan dulu."] as const;
const needed = ["Izin yang diminta aplikasi pasti diperlukan.", "Cocokkan izin dengan tugas aplikasinya. Kalau tidak nyambung, jangan diizinkan."] as const;
const never = ["Paling aman menolak semua izin.", "Sebagian izin memang diperlukan untuk tugas aplikasinya."] as const;
const more = ["Beri izin selama mungkin supaya tidak repot.", "Pilih yang secukupnya. Kalau cuma perlu sekali, izinkan sekali."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const ride = (says: string, rows: [string, string][], look: number, own: Own): Variant => ({
  ask: "Ojek di HP Paman mau membaca lokasi. Ini daftar izinnya.", task: "Apa yang dilakukan sistem operasi?", says, why: "Baris mana buktinya?", before: sheet(rows, [], ["Izin di HP Paman"]), after: sheet(rows, [look], ["Izin di HP Paman"]), ...own,
});
const acts = ["Dibuka", "Ditolak", "Ditampilkan pilihannya"];
const gym = (does: string, thing: string, says: string, way: "open" | "shut", own: Own): Variant => ({
  ask: `Senam di HP Ibu ${does}`, task: "Pilihan mana yang cocok?", says, why: "Apa alasannya?", before: gate("Senam", thing, "ask", "Ibu"), after: gate("Senam", thing, way, "Ibu"), ...own,
});
const picks = ["Izinkan selama dipakai", "Jangan izinkan", "Izinkan sekali"];

export const izinCases: Cases = [
  {
    hint: "Cari baris yang aplikasinya Ojek dan halnya lokasi. Dua-duanya harus cocok.",
    same: { ask: "Izin Senter dan Ojek dibaca dengan cara yang sama.", more: "Satu izin untuk satu aplikasi dan satu hal.", lesson: ["Senter", "meminta", "kontak"], today: ["Ojek", "meminta", "lokasi"] },
    variants: [
      ride("Mau pulang, nih.", [["Ojek: kontak", "diizinkan"], ["Ojek: lokasi", "ditolak"], ["Peta: lokasi", "diizinkan"]], 1, { found: "Jalannya ditutup. Izin lokasi untuk Ojek ditolak.",
        choices: [wrong(acts[0]!, "Yang diizinkan membaca lokasi adalah Peta.", others), right(acts[1]!), wrong(acts[2]!, "Paman sudah memilih, dan izinnya ditolak.", chosen)],
        reasons: [wrong("Ojek: kontak", "Itu izin untuk hal lain.", all), right("Ojek: lokasi"), wrong("Peta: lokasi", "Itu izin untuk aplikasi lain.", others)] }),
      ride("Sekarang gimana?", [["Ojek: lokasi", "diizinkan"], ["Ojek: kontak", "ditolak"], ["Peta: lokasi", "ditolak"]], 0, { found: "Jalannya dibuka. Ojek punya izin lokasi.",
        choices: [right(acts[0]!), wrong(acts[1]!, "Yang ditolak kontak untuk Ojek dan lokasi untuk Peta.", others), wrong(acts[2]!, "Paman sudah memilih, dan izinnya diberikan.", chosen)],
        reasons: [right("Ojek: lokasi"), wrong("Ojek: kontak", "Itu izin untuk hal lain.", all), wrong("Peta: lokasi", "Itu izin untuk aplikasi lain.", others)] }),
      ride("Ojek baru dipasang.", [["Peta: lokasi", "diizinkan"], ["Ojek: kontak", "ditolak"], ["Ojek: lokasi", "belum dipilih"]], 2, { found: "Pilihannya ditampilkan, karena Paman belum memilih.",
        choices: [wrong(acts[0]!, "Izin lokasi itu punya Peta. Ojek belum punya.", others), wrong(acts[1]!, "Paman belum menolak lokasinya.", all), right(acts[2]!)],
        reasons: [wrong("Peta: lokasi", "Itu izin untuk aplikasi lain.", others), wrong("Ojek: kontak", "Itu izin untuk hal lain.", all), right("Ojek: lokasi")] }),
    ],
  },
  {
    hint: "Apa yang mau dilakukan Senam dengan izin itu? Kalau tidak perlu, tolak. Kalau perlu, sekali atau tiap dipakai?",
    same: { ask: "Izin untuk Perekam dan Senam ditimbang dengan cara yang sama.", more: "Cocokkan dengan tugasnya, lalu beri secukupnya.", lesson: ["Perekam", "mikrofon,", "tiap sore"], today: ["Senam", "cek tugas,", "beri pas"] },
    variants: [
      gym("memutar video latihan. Ia meminta kontak.", "Kontak", "Senam kok kontak?", "shut", { found: "Kontak tidak diizinkan. Videonya tetap bisa diputar.",
        choices: [wrong(picks[0]!, "Memutar video tidak memerlukan kontak.", needed), right(picks[1]!), wrong(picks[2]!, "Sekali pun tidak perlu untuk memutar video.", needed)],
        reasons: [wrong("Semua izin berbahaya", "Ada izin yang memang diperlukan. Yang ini tidak cocok dengan tugasnya.", never), wrong("Senam belum dipercaya", "Yang ditimbang izinnya. Kontak tidak dipakai untuk memutar video.", needed), right("Tidak cocok tugasnya")] }),
      gym("memeriksa gerakan Ibu lewat kamera tiap pagi.", "Kamera", "Satu, dua, satu, dua.", "open", { found: "Kamera diizinkan selama Senam dipakai.",
        choices: [right(picks[0]!), wrong(picks[1]!, "Tanpa kamera, gerakan Ibu tidak bisa diperiksa.", never), wrong(picks[2]!, "Bisa, tapi Ibu harus memilih lagi tiap pagi.", more)],
        reasons: [wrong("Lebih lama lebih baik", "Bukan soal lama. Ibu memang memakainya tiap pagi.", more), right("Perlu tiap kali dipakai"), wrong("Senam yang meminta", "Meminta saja belum cukup. Cocokkan dengan tugasnya.", needed)] }),
      gym("mau merekam Ibu menyebut namanya. Sesudah itu mikrofon tidak dipakai lagi.", "Mikrofon", "Cuma sekali rekam.", "open", { found: "Mikrofon diizinkan sekali, untuk merekam nama Ibu.",
        choices: [wrong(picks[0]!, "Mikrofonnya tidak dipakai lagi sesudah itu.", more), wrong(picks[1]!, "Tanpa mikrofon, namanya tidak bisa direkam.", never), right(picks[2]!)],
        reasons: [right("Perlu, tapi cuma sekali"), wrong("Semua izin cukup sekali", "Kalau dipakai tiap hari, sekali jadi merepotkan.", never), wrong("Senam yang meminta", "Meminta saja belum cukup. Cocokkan dengan tugasnya.", needed)] }),
    ],
  },
];
