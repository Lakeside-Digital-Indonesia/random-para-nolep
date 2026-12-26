import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { type Display, type Marks, spaces } from "../../lessons/Experiment";

const names = { C: "Cerita", Q: "Kuis", T: "Tugas", R: "Rapat", I: "Gambar", M: "Musik", B: "Buku", F: "Foto" };
type Code = keyof typeof names;
function board(work: string, disk: string, capacity: number, marks: Marks = {}): Display {
  const count = (row: string) => ([...new Set(row)] as Code[]).map(c => names[c] + " " + (row.split(c).length-1));
  const { waiting = "" } = marks, over = work.length + waiting.length - capacity;
  return { ...spaces(work, disk, capacity, marks),
    label: `RAM ${capacity} kotak. ${[...count(work), `Kosong ${capacity-work.length}`].join(", ")}. ${over > 0 ? `${count(waiting)} belum muat, kurang ${over}. ` : ""}Penyimpanan ${[...count(disk), `Kosong ${8-disk.length}`].join(", ")}.`,
    legend: ([...new Set(work + waiting + disk)] as Code[]).map(c => c + " " + names[c]) };
}

const rule = ["Syaratnya boleh dilanggar asal ruangnya cukup.", "Ruang yang cukup belum selesai kalau tugas yang harus terbuka ikut ditutup."] as const;
const equal = ["Semua halaman memakai ruang yang sama banyak.", "Tiap halaman memakai ruang yang berbeda. Hitung kotaknya."] as const;
const order = ["Yang dibuka paling dulu pasti paling berat.", "Urutan membuka tidak menentukan ukurannya. Hitung kotaknya."] as const;

/** The page with the work has to stay. Closing it always frees enough, which is what makes it tempting. */
function meeting(capacity: number, use: Record<"C" | "Q" | "T", number>, need: number, says: string, reasons: Variant["reasons"]): Variant {
  const row = (off = "") => (["C", "Q", "T"] as const).filter(c => c !== off).map(c => c.repeat(use[c])).join("");
  const free = capacity - row().length, room = "R".repeat(need);
  return {
    ask: `Rapat butuh [RAM] kosong ${need} kotak. Tugas (T) belum disimpan, jadi harus tetap terbuka.`, task: "Halaman mana yang kamu tutup?", says, before: board(row(), "B", capacity),
    choices: (["C", "Q", "T"] as const).map(c => {
      const label = "Tutup " + names[c].toLowerCase() + " (" + c + ")", left = free + use[c], sum = `${free} + ${use[c]} = ${left}`;
      if (c === "T") return wrong(label, "Ruangnya cukup, tapi tugas yang belum disimpan ikut tertutup.", rule, { found: `Kosong ${sum} kotak. Rapat muat, tugasnya hilang.`, after: board(row(c) + room, "B", capacity) });
      return left >= need ? right(label, { found: `Kosong ${sum} kotak. Rapat muat dan tugas tetap terbuka.`, after: board(row(c) + room, "B", capacity) })
        : wrong(label, names[c] + " hanya melepas " + use[c] + " kotak. Rapat perlu " + need + ".", equal, { found: `Kosong ${sum} kotak. Rapat belum muat.`, after: board(row(c), "B", capacity, { waiting: room }) });
    }),
    found: "Rapat muat.", after: board(row(), "B", capacity), why: "Kenapa menutup halaman itu cukup?", reasons,
  };
}

const saved = ["Ukuran gambar di penyimpanan sama dengan kebutuhan RAM-nya.", "Saat dibuka, gambar bisa memakai lebih banyak RAM daripada ukuran tersimpannya."] as const;
const mixed = ["Ruang kosong di penyimpanan bisa dipakai untuk membuka gambar.", "Gambar yang dibuka memakai RAM. Penyimpanan ruang yang lain."] as const;
const close = ["Menutup satu aplikasi selalu cukup.", "Cukup atau tidak tergantung berapa kotak yang dilepas dan berapa yang kurang."] as const;
/** The picture takes two boxes in the storage every time. What it needs once open changes, and so does what is free. */
function image(need: number, free: number, music: number, says: string, own: Pick<Variant, "found" | "why" | "reasons">, choices: (seen: { open: Display; quiet: Display; cleared: Display }) => Variant["choices"]): Variant {
  const others = "C".repeat(9 - free - music), work = others + "M".repeat(music), room = "I".repeat(need), fits = (row: string) => 9 - row.length >= need;
  const tried = (row: string) => fits(row) ? board(row + room, "IIF", 9) : board(row, "IIF", 9, { waiting: room });
  return { ask: `Gambar (I) tersimpan 2 kotak. Untuk dibuka butuh [RAM] kosong ${need} kotak.`, task: "Apa yang perlu dilakukan?", says,
    before: board(work, "IIF", 9), after: tried(fits(work) ? work : others), choices: choices({ open: tried(work), quiet: tried(others), cleared: board(work, "II", 9, fits(work) ? {} : { waiting: room }) }), ...own };
}

export const memoriCases: Cases = [
  {
    hint: "Hitung kotak yang kosong. Berapa yang masih kurang untuk rapat? Lalu ingat halaman yang tidak boleh ditutup.",
    same: { ask: "Kamera dan halaman sama-sama melepas RAM saat ditutup.", task: "Hitung sisa awal ditambah yang dilepas, lalu cek syarat lainnya.",
      lesson: ["Tutup kamera:", "1 + 3 = 4", "game muat"], today: ["Tutup halaman:", "sisa + dilepas", "tugas tetap"] },
    variants: [
      meeting(9, { C: 2, Q: 2, T: 3 }, 4, "Rapatnya mau mulai.", [wrong("Dibuka paling dulu", "Urutan membuka tidak menentukan ukurannya.", order), right("2 kosong + 2 dilepas"), wrong("Semua halaman sama besar", "Tugas memakai 3 kotak, dua lainnya 2.", equal)]),
      meeting(9, { C: 1, Q: 3, T: 3 }, 5, "Ada rapat lagi.", [right("2 kosong + 3 dilepas"), wrong("Semua halaman sama besar", "Cerita memakai 1 kotak, kuis 3.", equal), wrong("Kuis dibuka belakangan", "Urutan membuka tidak menentukan ukurannya.", order)]),
      meeting(10, { C: 3, Q: 1, T: 4 }, 5, "Rapat yang besar.", [wrong("Cerita dibuka duluan", "Urutan membuka tidak menentukan ukurannya.", order), wrong("Semua halaman sama besar", "Kuis memakai 1 kotak, cerita 3.", equal), right("2 kosong + 3 dilepas")]),
    ],
  },
  {
    hint: "Gambar yang dibuka memakai baris atas. Bandingkan kotak kosong di baris itu dengan kebutuhannya.",
    same: { ask: "Foto Moci juga lebih kecil saat tersimpan daripada saat dibuka.", task: "Untuk membuka sesuatu, yang dihitung adalah sisa RAM, bukan sisa penyimpanan.",
      lesson: ["Foto Moci", "simpan: 1", "dibuka: 2"], today: ["Gambar", "simpan: 2", "dibuka: lebih"] },
    variants: [
      image(5, 4, 1, "Gambarnya kecil, kok.", { found: "Musik melepas 1 kotak. Kosong 5, gambar terbuka.", why: "Kenapa menutup musik cukup?",
        reasons: [wrong("Ukurannya cuma 2", "Kalau 2 yang dihitung, musik tidak perlu ditutup.", saved), wrong("Penyimpanannya lega", "Sisa penyimpanan tidak dipakai saat gambar dibuka.", mixed), right("4 kosong + 1 = 5")] },
      ({ open, cleared }) => [wrong("Langsung buka saja", "Yang 2 kotak itu ukuran tersimpannya. Saat dibuka perlu 5, yang kosong baru 4.", saved, { found: "Gambar belum muat.", after: open }), right("Tutup musik dulu"),
        wrong("Hapus foto lain", "Menghapus isi penyimpanan tidak menambah ruang di RAM.", mixed, { found: "Gambar belum muat.", after: cleared })]),
      image(6, 3, 2, "Yang ini lebih besar.", { found: "Walau musik ditutup, kosongnya 5. Masih kurang 1.", why: "Apa buktinya masih kurang?",
        reasons: [right("3 kosong + 2 = 5"), wrong("Gambarnya rusak", "Gambarnya utuh di penyimpanan. Yang kurang ruang untuk membukanya.", saved), wrong("Penyimpanannya penuh", "Penyimpanan masih punya 5 kotak kosong.", mixed)] },
      ({ open, quiet }) => [wrong("Langsung buka saja", "Saat dibuka perlu 6 kotak, yang kosong baru 3.", saved, { found: "Gambar belum muat.", after: open }),
        wrong("Tutup musik dulu", "Musik melepas 2 kotak. Kosong jadi 5, masih kurang 1.", close, { found: "Gambar belum muat.", after: quiet }), right("Tutup musik belum cukup")]),
      image(4, 4, 2, "Coba yang ini.", { found: "Gambar terbuka. Musik tetap jalan.", why: "Kenapa bisa langsung dibuka?",
        reasons: [wrong("Ukurannya cuma 2", "Yang dipakai saat dibuka 4 kotak, bukan 2.", saved), right("Kosong 4, perlu 4"), wrong("Penyimpanannya lega", "Sisa penyimpanan tidak dipakai saat gambar dibuka.", mixed)] },
      ({ quiet, cleared }) => [right("Langsung buka saja"), wrong("Tutup musik dulu", "Sudah ada 4 kotak kosong, pas untuk gambarnya. Musik boleh tetap jalan.", close, { found: "Gambar terbuka, tapi lagunya berhenti.", after: quiet }),
        wrong("Hapus foto lain", "Menghapus isi penyimpanan tidak menambah ruang di RAM.", mixed, { found: "Fotonya hilang. Kotak kosong di RAM tetap 4.", after: cleared })]),
    ],
  },
];
