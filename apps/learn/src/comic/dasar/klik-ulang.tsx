import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { STAGES, trail } from "./klik-kejadian";

const role = ["Semua pekerjaan dilakukan browser.", "Tiap tahap punya pekerjanya sendiri. Browser membaca alamat di awal dan menggambar di akhir."] as const;
const order = ["Urutannya boleh ditukar.", "Tiap tahap memakai hasil dari tahap sebelumnya."] as const;
const before = ["Gejalanya selalu sama, di tahap mana pun putusnya.", "Yang terlihat bergantung pada tahap yang berhenti. Tahap sebelumnya tetap sempat bekerja."] as const;

const does = (i: number) => `${STAGES[i]![0]}: ${STAGES[i]![1]}`;
/** The first `done` stages are over. What comes next is one of three. */
function recipe(done: number, offer: [number, number, number], ask: string, says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no];
  return { ask: `Nenek mengetuk link resep di tablet. ${ask}`, task: "Apa yang terjadi berikutnya?", says, found, why: "Kenapa tahap itu?", reasons, before: trail({ seen: done, look: [done-1] }, [`Sudah sampai tahap ${done}`]), after: trail({ seen: done+1, look: [done] }, [`Sekarang tahap ${done+1}`]),
    choices: offer.map(i => i === done ? right(does(i)) : others.shift()!) };
}

const suspects: [string, number][] = [["Layar", 0], ["DNS", 2], ["Server", 4]];
function ticket(at: 0 | 1 | 2, seen: string, other: string, says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], stage = suspects[at]![1];
  return { ask: "Tante mengetuk link tiket konser, dan ada yang tidak beres.", task: "Tahap mana yang bermasalah?", says, found, why: "Apa petunjuknya?", reasons, before: sheet([["Di layar", seen], ["Situs lain", other]], [], ["HP Tante"]), after: trail({ seen: stage+1, gone: stage, mark: "rusak" }, [`Berhenti di tahap ${stage+1}`]), choices: suspects.map(([label], i) => i === at ? right(label) : others.shift()!) };
}

export const klikCases: Cases = [
  {
    hint: "Lihat hasil tahap terakhir. Punya nama situs? Perlu DNS. Punya IP? Paketnya bisa diteruskan router. Isinya datang? Tinggal digambar.",
    same: { ask: "Link Moci melompat dan link resep Nenek lewat enam tahap yang sama.", more: "Hasil satu tahap, misalnya [IP], dipakai tahap berikutnya. [Browser] bekerja di awal dan di akhir.", lesson: ["Link Moci", "enam tahap,", "berurutan"], today: ["Link resep", "tahap apa", "berikutnya?"] },
    variants: [
      recipe(2, [2, 3, 4], "Browser sudah membaca nama situsnya.", "Namanya sudah tahu.", "DNS mencarikan IP dari nama situs resep.", [wrong(does(3), "Paketnya belum punya IP tujuan.", order), wrong(does(4), "Server belum menerima apa pun.", order)],
        [wrong("DNS paling cepat", "Cepat atau lambat tidak menentukan urutannya.", order), right("Paketnya perlu IP dulu"), wrong("Resepnya panjang", "Isi halamannya belum diminta.", order)]),
      recipe(5, [2, 0, 5], "Server sudah mengirim isi halamannya, dan paketnya sampai di tablet.", "Sudah sampai.", "Browser menggambar resepnya di layar.", [wrong(does(2), "IP-nya sudah ditemukan di tahap 3.", order), wrong(does(0), "Ketukannya sudah terasa di tahap 1.", order)],
        [wrong("Router menyuruhnya", "Router cuma meneruskan paket.", role), wrong("Tabletnya besar", "Ukuran layar tidak menentukan urutannya.", role), right("Isinya sudah ada")]),
      recipe(3, [5, 3, 4], "IP situs resep sudah ditemukan.", "Punya angkanya.", "Paketnya diteruskan router demi router.", [wrong(does(5), "Belum ada isi yang bisa digambar.", order), wrong(does(4), "Server baru bekerja sesudah paketnya sampai.", order)],
        [right("Tujuannya sudah diketahui"), wrong("DNS yang mengantarnya", "DNS cuma memberi IP.", role), wrong("Nenek mengetuk lagi", "Satu ketukan sudah cukup.", order)]),
    ],
  },
  {
    hint: "Tidak ada apa-apa: berhenti di layar. Nama tidak ketemu: DNS. Ada kode dari server: perjalanannya sudah sampai sana.",
    same: { ask: "Jadwal kereta Kakek dan tiket Tante dibaca dari gejalanya.", more: "Makin jauh perjalanannya, makin banyak yang sempat terlihat. [DNS] gagal pun masih ada pesannya.", lesson: ["Kereta Kakek", "lihat layar,", "cari tahap"], today: ["Tiket Tante", "lihat layar,", "cari tahap"] },
    variants: [
      ticket(1, "nama tak ketemu", "lancar", "Ejaannya sudah benar.", "Nama situs tiketnya tidak mendapat IP.", [wrong("Layar", "Ketukannya terasa, karena pesannya tampil.", before), wrong("Server", "Belum sampai ke server. IP-nya saja belum ada.", before)],
        [wrong("Tiketnya habis", "Situsnya belum terbuka, jadi belum tahu tiketnya habis atau tidak.", before), wrong("Situs lain lancar", "Itu juga terjadi kalau server tiketnya mati.", before), right("Pesannya soal nama")]),
      ticket(2, "kode 503", "lancar", "Lima ratus tiga.", "Kode itu dikirim server yang sedang tidak sanggup melayani.", [wrong("Layar", "Ketukannya terasa, karena ada kode yang tampil.", before), wrong("DNS", "Kodenya datang dari server, jadi IP-nya sudah ketemu.", before)],
        [right("Ada kode dari server"), wrong("Tante mengetuk sekali", "Satu ketukan sudah cukup.", order), wrong("Konsernya malam", "Jam konser tidak menentukan.", before)]),
      ticket(0, "tidak berubah", "tidak menanggapi", "Diketuk pun diam.", "Tidak ada ketukan yang terasa, di situs mana pun.", [wrong("DNS", "Kalau DNS gagal, browser menampilkan pesan.", before), wrong("Server", "Browser belum sempat meminta apa pun.", before)],
        [wrong("Situsnya ramai", "Kalau ramai, tetap ada yang terlihat menunggu.", before), right("Tidak ada pesan apa pun"), wrong("Link-nya panjang", "Panjangnya link tidak menentukan.", order)]),
    ],
  },
];
