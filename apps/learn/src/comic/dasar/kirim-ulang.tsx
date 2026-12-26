import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const bar = ["Garis penuh berarti sudah tersimpan di situs.", "Garis di HP menghitung yang berangkat. Kode dari server yang membuktikan."] as const;
const part = ["Kiriman 80% berarti 80% fotonya ada di situs.", "Server baru menyimpan foto sesudah semua byte-nya sampai."] as const;
const again = ["Kalau ragu, kirim ulang saja.", "Cek dulu. Kiriman ulang bisa membuat dua salinan."] as const;
const never = ["Tanpa kode berarti pasti tidak sampai.", "Bisa saja sampai, tapi kabarnya hilang di jalan. Karena itu perlu dicek."] as const;
const same = ["Kecepatan naik sama dengan kecepatan turun.", "Arah naik sering lebih sempit. Pakai angka arahnya sendiri."] as const;
const minus = ["Lamanya dihitung dengan mengurangi.", "Ukuran dibagi banyaknya data yang lewat tiap detik."] as const;

const does = ["Sudah selesai", "Cek halamannya", "Kirim lagi"];
function cake(at: 0 | 1 | 2, left: string, code: string, says: string, found: string, no: Choice[], reasons: Choice[]): Variant {
  const others = [...no], rows = (last: string): [string, string][] => [["Garis di HP", left], ["Kode server", code], ["Berikutnya", last]];
  return { ask: "Bibi mengirim foto kue baru ke situs tokonya. Situs itu menyimpan tiap kiriman yang lengkap.", task: "Apa langkah berikutnya?", says, found, why: "Apa petunjuknya?", reasons, before: sheet(rows("?"), [], ["HP Bibi"]), after: sheet(rows(["selesai", "cek dulu", "kirim lagi"][at]!), at === 2 ? [0, 2] : [1, 2], ["HP Bibi"]),
    choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}

/** Which of the two numbers counts depends on the way the file goes. */
function dance(up: boolean, [size, rise, fall]: [number, number, number], ask: string, says: string, choices: Choice[], reasons: Choice[]): Variant {
  const need = `${size / (up ? rise : fall)} detik`, rows = (last: string): [string, string][] => [["Ukuran", `${size} KB`], ["Naik tiap detik", `${rise} KB`], ["Turun tiap detik", `${fall} KB`], ["Lamanya", last]];
  return { ask, task: "Paling cepat berapa detik?", says, choices, reasons, found: `${up ? "Naik" : "Turun"}: ${size} : ${up ? rise : fall} = ${need}.`, why: "Kenapa memakai angka itu?", before: sheet(rows("?"), [], ["Angka latihan"]), after: sheet(rows(need), [up ? 1 : 2, 3], ["Angka latihan"]) };
}

export const kirimCases: Cases = [
  {
    hint: "Lihat kodenya dulu. 201 berarti selesai. Tanpa kode, lihat garisnya: penuh berarti perlu dicek, belum penuh berarti kirim lagi.",
    same: { ask: "Foto Moci dan foto kue Bibi dibuktikan dengan cara yang sama.", more: "Yang membuktikan kode dari [server], bukan garis di HP.", lesson: ["Foto Moci", "garis, lalu", "kode 201"], today: ["Foto kue", "garis, lalu", "kode?"] },
    variants: [
      cake(1, "100%", "tidak ada", "Penuh, tapi sepi.", "Fotonya mungkin sudah tersimpan, jadi halamannya dicek dulu.", [wrong(does.at(0)!, "Belum ada kode yang membuktikannya.", bar), wrong(does.at(2)!, "Kalau ternyata sudah tersimpan, fotonya jadi dua.", again)],
        [wrong("Garisnya penuh", "Garis penuh cuma berarti semua byte sudah berangkat.", bar), right("Penuh, tapi tanpa kode"), wrong("Fotonya kue baru", "Isi fotonya tidak menentukan.", never)]),
      cake(2, "70%", "tidak ada", "Terputus, Bi.", "Byte-nya belum lengkap, jadi fotonya perlu dikirim lagi.", [wrong(does.at(0)!, "Baru 70% yang berangkat.", part), wrong(does.at(1)!, "Byte-nya pasti belum lengkap, jadi tidak ada yang bisa dicek.", part)],
        [wrong("Kodenya tidak ada", "Itu juga terjadi waktu garisnya penuh. Garisnya yang membedakan.", never), wrong("Tinggal 30% lagi", "Sisanya sedikit atau banyak, tetap belum lengkap.", part), right("Garisnya belum penuh")]),
      cake(0, "100%", "201", "Ada kodenya.", "Server sudah menyimpan fotonya.", [wrong(does.at(1)!, "Kode 201 sudah membuktikannya.", bar), wrong(does.at(2)!, "Fotonya sudah tersimpan. Kiriman kedua akan membuatnya ganda.", again)],
        [right("Ada kode 201"), wrong("Garisnya penuh", "Garis penuh saja belum cukup.", bar), wrong("Sinyalnya bagus", "Sinyal bagus belum membuktikan apa pun.", bar)]),
    ],
  },
  {
    hint: "Tentukan arahnya. Dari HP ke situs memakai angka naik, dari situs ke HP memakai angka turun. Lalu bagi ukurannya.",
    same: { ask: "Foto Moci dan video tari Tante dihitung dengan cara yang sama.", more: "Pilih arahnya dulu, baru bagi. Mengirim naik dengan [POST], membuka turun dengan [GET].", lesson: ["Foto Moci", "naik 8 detik", "turun 2"], today: ["Video tari", "naik atau", "turun?"] },
    variants: [
      dance(true, [500, 100, 250], "Tante mengirim potongan video tari ke situs kelasnya.", "Satu, dua, tiga!", [wrong("2 detik", "Itu memakai angka turun. Tante sedang mengirim.", same), right("5 detik"), wrong("400 detik", "500 dikurangi 100 bukan lamanya. Ukurannya dibagi.", minus)],
        [right("Videonya keluar dari HP"), wrong("Angka naik lebih kecil", "Kebetulan begitu. Yang menentukan arahnya.", same), wrong("Videonya tentang tari", "Isinya tidak menentukan arah.", same)]),
      dance(false, [500, 100, 250], "Murid Tante membuka potongan video itu dari situs.", "Giliran muridnya.", [right("2 detik"), wrong("5 detik", "Itu memakai angka naik. Muridnya sedang membuka.", same), wrong("250 detik", "500 dikurangi 250 bukan lamanya. Ukurannya dibagi.", minus)],
        [wrong("Angka turun lebih besar", "Kebetulan begitu. Yang menentukan arahnya.", same), wrong("Muridnya banyak", "Angka ini untuk satu HP.", same), right("Videonya datang ke HP")]),
      dance(true, [900, 300, 450], "Tante mengirim video yang lebih panjang dari studio.", "Studionya beda.", [wrong("2 detik", "Itu memakai angka turun. Tante sedang mengirim.", same), wrong("600 detik", "900 dikurangi 300 bukan lamanya. Ukurannya dibagi.", minus), right("3 detik")],
        [wrong("Videonya lebih panjang", "Panjangnya sudah ada di ukuran. Arahnya yang memilih angka.", same), right("Videonya naik ke situs"), wrong("Studionya beda", "Tempatnya mengubah angkanya, bukan arah mana yang dipakai.", same)]),
    ],
  },
];
