import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { gate } from "./izin-kejadian";

const others = ["Izin satu aplikasi berlaku untuk aplikasi lain juga.", "Izin berlaku untuk satu aplikasi. Baca baris aplikasi yang meminta."] as const;
const all = ["Satu izin membuka semua hal di HP.", "Izin berlaku untuk satu hal, misalnya lokasi saja. Hal lain punya izin sendiri."] as const;
const forever = ["Izin yang pernah diberikan berlaku terus.", "Ada izin yang cuma sekali, dan ada yang hanya selama aplikasinya dipakai."] as const;
const ends = ["Izin selalu habis begitu aplikasinya ditutup.", "Tergantung pilihanmu. Izin selama dipakai berlaku lagi saat aplikasinya dibuka."] as const;
const needed = ["Izin yang diminta aplikasi pasti diperlukan.", "Cocokkan izin dengan tugas aplikasinya. Kalau tidak nyambung, jangan diizinkan."] as const;
const never = ["Paling aman menolak semua izin.", "Sebagian izin memang diperlukan untuk tugas aplikasinya."] as const;
const more = ["Beri izin selama mungkin supaya tidak repot.", "Pilih yang secukupnya. Kalau cuma perlu sekali, izinkan sekali."] as const;
const trust = ["Aplikasi yang sudah diizinkan pasti bisa dipercaya.", "Sistem operasi hanya mengatur jalannya. Yang dilakukan aplikasi dengan data itu perlu kamu timbang sendiri."] as const;
const undo = ["Mencabut izin menghapus data yang sudah dibaca.", "Mencabut izin menutup jalan untuk berikutnya. Yang sudah dibaca bisa saja sudah disimpan."] as const;

/* 1. Who opens the way, and for whom. */

const guard = (): Experiment => ({
  ask: "Senter tidak bisa mengambil kontak sendiri. Ia harus lewat sistem operasi, yaitu pengatur utama di HP.", task: "Coba izinkan, lalu lihat jalannya.",
  display: gate("Senter", "Kontak", "shut"), says: "Ada yang jaga.",
  moves: [{ label: "Izinkan", next: () => ({
    feedback: "seen", ask: "Sistem operasi membuka jalan, karena Dini mengizinkan.", more: "Izin ini cuma untuk Senter, dan cuma untuk kontak.", task: "Sekarang cabut lagi izinnya.",
    display: gate("Senter", "Kontak", "open"), says: "Waduh, kebuka.",
    moves: [{ label: "Cabut izin", next: () => ({
      feedback: "seen", ask: "Jalannya ditutup lagi. Senter tidak bisa membaca kontak.", more: "Izin bisa diubah kapan saja lewat pengaturan HP.",
      display: gate("Senter", "Kontak", "shut"), says: "Bisa dicabut, toh.",
      moves: [{ label: "Baca izin di HP Raka", next: () => quiz(tables, "Cari baris dengan nama aplikasi dan hal yang sama persis dengan yang diminta.", tableRight) }],
    }) }],
  }) }],
});
const acts = ["Dibuka", "Ditolak", "Ditampilkan pilihannya"];
function table(at: 0 | 1 | 2, app: string, wants: string, says: string, rows: [string, string][], look: number, found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask: `Ini daftar izin di HP Raka. ${app} mau ${wants}.`, task: "Apa yang dilakukan sistem operasi?", says, found, before: sheet(rows, [], ["Izin di HP Raka"]), after: sheet(rows, [look], ["Izin di HP Raka"]), choices: acts.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const tables = [
  table(1, "Peta", "membaca lokasi", "Peta boleh, nggak?", [["Kamera: lokasi", "diizinkan"], ["Peta: lokasi", "ditolak"], ["Peta: mikrofon", "diizinkan"]], 1, "Izin lokasi untuk Peta ditolak, jadi jalannya ditutup.",
    [wrong(acts[0]!, "Yang diizinkan membaca lokasi adalah Kamera, bukan Peta.", others), wrong(acts[2]!, "Raka sudah memilih. Izinnya ditolak.", forever)]),
  table(0, "Perekam", "memakai mikrofon", "Kalau Perekam?", [["Perekam: kontak", "ditolak"], ["Peta: mikrofon", "ditolak"], ["Perekam: mikrofon", "diizinkan"]], 2, "Izin mikrofon untuk Perekam ada, jadi jalannya dibuka.",
    [wrong(acts[1]!, "Yang ditolak kontaknya. Mikrofon punya izin sendiri.", all), wrong(acts[2]!, "Raka sudah memilih, dan izinnya diberikan.", forever)]),
  table(2, "Catur", "membaca kontak", "Catur baru dipasang.", [["Peta: kontak", "diizinkan"], ["Catur: suara", "diizinkan"], ["Catur: kontak", "belum dipilih"]], 2, "Raka belum memilih, jadi sistem operasi menampilkan pilihannya dulu.",
    [wrong(acts[0]!, "Izin kontak itu punya Peta. Catur belum punya.", others), wrong(acts[1]!, "Raka belum menolaknya. Ia belum memilih apa pun.", all)]),
];
const tableRight = (now: Round): Experiment => ({ ask: now.found, more: "Satu izin untuk satu aplikasi dan satu hal. Yang memilih kamu, bukan aplikasinya.", display: now.after, says: "Satu-satu, ya.", complete: true });

/* 2. For how long. */

const once = (): Experiment => ({
  ask: "Dini mau ke rumah Raka memakai Peta. Peta meminta lokasi, dan HP memberi tiga pilihan.", task: "Coba pilih Sekali ini.",
  display: sheet([["Selama dipakai", "tiap dibuka"], ["Sekali ini", "sampai ditutup"], ["Jangan izinkan", "ditolak"]], [], ["Pilihan izin lokasi"]), says: "Yang mana, ya?",
  moves: [{ label: "Sekali ini", next: () => ({
    feedback: "seen", ask: "Peta membaca lokasi Dini dan menunjukkan jalannya.", more: "Sesampai di rumah Raka, Dini menutup Peta.", task: "Buka Peta lagi besok.",
    display: gate("Peta", "Lokasi", "open"), says: "Sampai!",
    moves: [{ label: "Buka Peta besok", next: () => ({
      feedback: "seen", ask: "HP menampilkan pilihannya lagi, karena izin kemarin cuma untuk sekali.", more: "Tulisan pilihannya bisa sedikit berbeda di HP lain.",
      display: gate("Peta", "Lokasi", "ask"), says: "Eh, muncul lagi.",
      moves: [{ label: "Cek izin lain", next: () => quiz(times, "Lihat dulu pilihannya: sekali atau selama dipakai. Lalu lihat apakah aplikasinya sedang dipakai.", timeRight) }],
    }) }],
  }) }],
});
const spans = ["Bisa, izinnya berlaku", "Tidak, sedang ditutup", "Tidak, izinnya habis"];
function time(at: 0 | 1 | 2, ask: string, task: string, says: string, rows: [string, string][], legend: string, found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask, task, says, found, before: sheet(rows, [], [legend]), after: sheet(rows, at === 1 ? [1] : [0, 1], [legend]), choices: spans.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const times = [
  time(1, "Raka mengizinkan Peta membaca lokasi selama dipakai. Sekarang Peta ditutup.", "Bisakah Peta membaca lokasi?", "Peta-nya ditutup.", [["Izin", "selama dipakai"], ["Peta sekarang", "ditutup"]], "Peta di HP Raka", "Peta sedang tidak dipakai, jadi tidak bisa membaca lokasi.",
    [wrong(spans[0]!, "Izinnya cuma berlaku selama Peta dipakai.", forever), wrong(spans[2]!, "Izinnya belum habis. Ia berlaku lagi saat Peta dibuka.", ends)]),
  time(2, "Kemarin Ibu mengizinkan Perekam memakai mikrofon sekali. Hari ini Perekam dibuka lagi.", "Bisakah mikrofonnya dipakai?", "Kemarin sudah, kan?", [["Izin kemarin", "sekali"], ["Perekam", "dibuka lagi"]], "Perekam di HP Ibu", "Izin sekali sudah habis saat Perekam ditutup. Ibu perlu memilih lagi.",
    [wrong(spans[0]!, "Izin kemarin cuma untuk sekali.", forever), wrong(spans[1]!, "Perekam sedang dipakai. Yang habis izinnya.", ends)]),
  time(0, "Raka mengizinkan Peta membaca lokasi selama dipakai. Pagi ini Peta dibuka lagi.", "Bisakah Peta membaca lokasi?", "Peta dibuka lagi.", [["Izin", "selama dipakai"], ["Peta sekarang", "dibuka"]], "Peta di HP Raka", "Peta sedang dipakai, jadi izinnya berlaku.",
    [wrong(spans[1]!, "Peta sedang dibuka, jadi sedang dipakai.", ends), wrong(spans[2]!, "Yang habis sesudah ditutup izin sekali, bukan ini.", ends)]),
];
const timeRight = (now: Round): Experiment => ({ ask: now.found, more: "Izin sekali habis sesudah aplikasinya ditutup. Izin selama dipakai berlaku tiap aplikasinya dibuka.", display: now.after, says: "Ada batas waktunya.", complete: true });

/* 3. Does the app need it for what it does? */

const record = (): Experiment => ({
  ask: "Perekam adalah aplikasi untuk merekam suara. Ia meminta mikrofon.", more: "Dini mau merekam suara Moci tiap sore.", task: "Coba izinkan selama dipakai.",
  display: gate("Perekam", "Mikrofon", "ask"), says: "Meong!",
  moves: [{ label: "Izinkan selama dipakai", next: () => ({
    feedback: "seen", mood: "Senang", ask: "Suara Moci terekam. Tanpa mikrofon, Perekam tidak bisa bekerja.", more: "Izin ini cocok dengan tugas aplikasinya. Senter dan kontak tadi tidak.",
    display: gate("Perekam", "Mikrofon", "open"), says: "Izin yang masuk akal.",
    moves: [{ label: "Timbang izin lain", next: () => quiz(weighs, "Tanya dua hal: apa tugas aplikasinya, dan apakah izin itu perlu untuk tugas itu?", weighRight) }],
  }) }],
});
const picks = ["Izinkan selama dipakai", "Jangan izinkan", "Izinkan sekali"];
function weigh(at: 0 | 1 | 2, app: string, thing: string, ask: string, says: string, found: string, no: Round["choices"], whose = "Dini"): Round {
  const rest = [...no];
  return { ask, task: "Pilihan mana yang cocok?", says, found, before: gate(app, thing, "ask", whose), after: gate(app, thing, at === 1 ? "shut" : "open", whose), choices: picks.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const weighs = [
  weigh(1, "Catur", "Lokasi", "Catur adalah game papan yang dimainkan sendirian. Ia meminta lokasi Dini.", "Main catur, kok.", "Catur bisa dimainkan tanpa tahu lokasi Dini.",
    [wrong(picks[0]!, "Memindahkan bidak tidak memerlukan lokasi.", needed), wrong(picks[2]!, "Sekali pun tidak perlu. Lokasi tidak dipakai untuk main catur.", needed)]),
  weigh(0, "Peta", "Lokasi", "Ibu memakai Peta tiap hari untuk mencari jalan. Peta meminta lokasi.", "Ibu butuh ini.", "Peta perlu tahu lokasi Ibu tiap kali mencari jalan.",
    [wrong(picks[1]!, "Tanpa lokasi, Peta tidak tahu Ibu ada di mana.", never), wrong(picks[2]!, "Bisa, tapi Ibu harus memilih lagi tiap hari.", ends)], "Ibu"),
  weigh(2, "Papan", "Kamera", "Papan menerjemahkan tulisan lewat kamera. Dini cuma memerlukannya sekali ini.", "Cuma satu papan.", "Kameranya diperlukan, tapi cuma sekali ini.",
    [wrong(picks[0]!, "Dini tidak akan memakainya lagi. Beri secukupnya.", more), wrong(picks[1]!, "Tanpa kamera, papan namanya tidak terbaca.", never)]),
];
const weighRight = (now: Round): Experiment => ({ ask: now.found, more: "Cocokkan izin dengan tugas aplikasinya, lalu beri secukupnya.", display: now.after, says: "Secukupnya saja.", complete: true });

/* 4. A new case: allowed is not the same as trusted. */

const aunt = (): Experiment => ({
  ask: "Kasus baru. Tante mengizinkan semua yang diminta Topeng, aplikasi penghias foto.", more: "Lalu teman-teman Tante mendapat pesan iklan.", task: "Cek izin yang dipunyai Topeng.",
  display: sheet([["Topeng", "menghias foto"], ["Izinnya", "belum dicek"]], [], ["HP Tante"]), says: "Kok teman Tante kena?", moves: [{ label: "Cek izinnya", next: () => quiz(clues, "Data apa yang harus diketahui supaya kejadian itu bisa terjadi? Cari izin untuk data itu.", clueRight) }],
});
const things = ["Kamera", "Kontak", "Lokasi"];
function clue(at: 0 | 1 | 2, whose: string, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no], show = (look: number[]) => sheet(things.map(thing => [thing, "diizinkan"]), look, [`Izin Topeng di HP ${whose}`]);
  return { ask, task: "Izin mana yang mungkin dipakai?", says, found, before: show([]), after: show([at]), choices: things.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const clues = [
  clue(1, "Tante", "Teman-teman Tante mendapat pesan iklan di nomor mereka.", "Dari mana nomornya?", "Nomor teman Tante ada di kontak. Izin itu yang membuka jalannya.",
    [wrong(things[0]!, "Kamera menangkap gambar, bukan nomor telepon.", all), wrong(things[2]!, "Lokasi memberi tahu tempat, bukan nomor teman.", all)]),
  clue(2, "Paman", "Topeng di HP Paman menampilkan iklan warung di dekatnya.", "Kok tahu tempatnya?", "Topeng tahu Paman ada di mana lewat izin lokasi.",
    [wrong(things[0]!, "Kamera tidak langsung memberi tahu Paman ada di mana.", all), wrong(things[1]!, "Kontak berisi nomor teman, bukan tempat Paman sekarang.", all)]),
  clue(0, "Kakek", "Wajah Kakek muncul di layar Topeng, lengkap dengan kumis palsu.", "Kumisnya lucu.", "Wajah Kakek ditangkap lewat kamera. Ini memang tugas Topeng.",
    [wrong(things[1]!, "Kontak berisi nama dan nomor, bukan gambar wajah sekarang.", all), wrong(things[2]!, "Lokasi memberi tahu tempat, bukan wajah.", all)]),
];
const clueRight = (now: Round): Experiment => ({ ask: now.found, more: "Sistem operasi hanya membuka jalan. Ia tidak menjamin apa yang dilakukan aplikasi dengan datanya.", display: now.after, says: "Diizinkan belum tentu aman.",
  moves: [{ label: "Bantu mereka", next: () => quiz(helps, "Cari izin yang tidak cocok dengan tugas aplikasinya. Cabut yang itu saja.", helpRight) }] });
const helps: Round[] = [
  { ask: "Topeng di HP Tante menghias foto wajah. Ia punya izin kamera dan izin kontak.", task: "Langkah mana yang cocok?", says: "Tante masih mau pakai.", before: sheet([["Topeng: kamera", "diizinkan"], ["Topeng: kontak", "diizinkan"]], [], ["HP Tante"]), after: sheet([["Topeng: kamera", "diizinkan"], ["Topeng: kontak", "dicabut"]], [1], ["HP Tante"]),
    choices: [right("Cabut izin kontak"), wrong("Hapus semua kontak", "Kontaknya diperlukan Tante. Cukup jalannya yang ditutup.", undo), wrong("Biarkan, sudah diizinkan", "Izin bisa dicabut kapan saja, dan menghias foto tidak perlu kontak.", trust)], found: "Izin kontak dicabut. Topeng masih bisa menghias foto lewat kamera." },
  { ask: "Tante mencabut izin kontak Topeng. Sebelumnya Topeng sempat membaca kontaknya.", task: "Apakah data itu ikut terhapus?", says: "Lega, dong?", before: sheet([["Izin kontak", "dicabut"], ["Yang sudah dibaca", "?"]], [], ["Topeng di HP Tante"]), after: sheet([["Izin kontak", "dicabut"], ["Yang sudah dibaca", "belum tentu"]], [1], ["Topeng di HP Tante"]),
    choices: [wrong("Ya, langsung terhapus", "Mencabut izin tidak menghapus catatan yang sudah dibuat aplikasi.", undo), right("Belum tentu"), wrong("Ya, kalau HP dimatikan", "Data itu bisa sudah disimpan di tempat lain.", undo)], found: "Belum tentu. Mencabut izin menutup jalan untuk berikutnya saja." },
  { ask: "Di HP Paman, Peta dan Senter sama-sama diizinkan membaca lokasi. Paman sering memakai keduanya.", task: "Izin mana yang perlu dicabut?", says: "Dua-duanya punya.", before: sheet([["Peta: lokasi", "diizinkan"], ["Senter: lokasi", "diizinkan"]], [], ["HP Paman"]), after: sheet([["Peta: lokasi", "diizinkan"], ["Senter: lokasi", "dicabut"]], [1], ["HP Paman"]),
    choices: [wrong("Milik Peta", "Peta memerlukannya untuk mencari jalan.", needed), wrong("Dua-duanya", "Peta memerlukannya untuk mencari jalan.", never), right("Milik Senter")], found: "Izin lokasi Senter dicabut. Menyalakan lampu tidak perlu lokasi." },
];
const helpRight = (now: Round): Experiment => ({ ask: now.found, more: "Timbang sebelum mengizinkan, dan cek lagi sesekali. Izin yang tidak cocok bisa dicabut.", display: now.after, says: "Kamu yang pegang kendali.", complete: true });

export const IzinCoba = trials("coba", 1, guard, once, record, aunt);
