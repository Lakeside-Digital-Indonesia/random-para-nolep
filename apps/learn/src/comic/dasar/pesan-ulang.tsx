import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { pieces } from "./pesan-kejadian";

const order = ["Paket dibaca sesuai urutan datangnya.", "Paket disusun menurut nomor urutnya, kapan pun datangnya."] as const;
const whole = ["Kalau satu paket hilang, seluruh pesan harus dikirim ulang.", "Yang dikirim ulang cukup paket yang belum sampai."] as const;
const late = ["Paket yang datang tidak urut berarti rusak.", "Paket boleh datang tidak urut. Nomornya yang dipakai untuk menyusun."] as const;
const sense = ["HP tahu ada yang hilang karena kalimatnya terasa aneh.", "HP tidak menilai kalimatnya. Ia mencari nomor yang belum datang."] as const;
const rest = ["Sisa yang tidak memenuhi satu paket tidak ikut dikirim.", "Sisa isinya tetap perlu satu paket, walau tidak penuh."] as const;
const extra = ["Selalu ada satu paket tambahan.", "Paket ditambah hanya kalau masih ada sisa isi."] as const;

const NEWS = ["LATIHAN", "PINDAH", "JAM 5"];
/** What came in decides what fits: only putting it in order, or asking for the one that is not there. */
function coach(numbers: number[], says: string, own: Pick<Variant, "found" | "choices" | "reasons">): Variant {
  const missing = NEWS.flatMap((_, i) => numbers.includes(i+1) ? [] : Array.of(i));
  return { ask: `Pelatih mengirim pesan tiga paket. Di HP Dini datang nomor ${numbers.join(", ")}, lalu tidak ada lagi.`, task: "Apa yang dilakukan HP Dini?", says, why: "Apa buktinya?",
    before: pieces(numbers.map(one => ({ text: NEWS.at(one-1)!, number: one })), ["Datang pertama", "Datang terakhir"]),
    after: pieces(NEWS.map((text, i) => ({ text, number: i+1 })), ["Sesudah itu"], missing), ...own };
}

function photo(total: number, size: number, says: string, own: Pick<Variant, "choices" | "reasons">): Variant {
  const need = Math.ceil(total/size), left = total % size;
  return { ask: `Dini mengirim foto kecil, ${total} byte. Di latihan ini satu paket memuat paling banyak ${size} byte isi.`, task: "Paling sedikit berapa paket?", says, why: "Dari mana angka itu?",
    before: sheet([["Foto", `${total} byte`], ["Satu paket", `sampai ${size} byte`]], [], ["Foto kecil Dini"]),
    after: sheet([["Paket penuh", String(left ? need-1 : need)], ["Sisa", `${left} byte`], ["Jumlah paket", String(need)]], [2], ["Foto kecil Dini"]), found: `Fotonya jadi ${need} paket.`, ...own };
}

export const pesanCases: Cases = [
  {
    hint: "Cek dulu nomor 1 sampai 3. Kalau semuanya ada, tinggal disusun. Kalau ada yang tidak ada, minta nomor itu saja.",
    same: { ask: "Pesan tentang Moci dan pesan pelatih disusun dengan cara yang sama.", more: "Nomor urut memberi tahu letak isinya, dan mana yang belum datang.", lesson: ["Pesan Moci", "cek nomor,", "lalu susun"], today: ["Pesan pelatih", "cek nomor,", "lalu susun"] },
    variants: [
      coach([3, 1, 2], "Jam lima apanya?", { found: "Ketiganya ada, lalu disusun menurut nomornya.",
        choices: [wrong("Minta nomor 1", "Nomor 1 sudah ada. Ia cuma datang sesudah nomor 3.", late), right("Susun saja"), wrong("Minta semua paket", "Datang tidak urut bukan berarti rusak. Ketiganya bisa dipakai.", late)],
        reasons: [wrong("Datangnya sudah urut", "Datangnya 3, 1, 2. Itu tidak urut.", order), wrong("Kalimatnya sudah pas", "HP tidak menilai kalimat. Yang dicek nomornya.", sense), right("Nomor 1 sampai 3 ada")] }),
      coach([3, 1], "Latihan jam lima?", { found: "HP Dini minta nomor 2, lalu pesannya lengkap.",
        choices: [right("Minta nomor 2"), wrong("Susun saja", "Nomor 2 belum ada, jadi isinya kurang satu kata.", order), wrong("Minta semua paket", "Nomor 1 dan 3 sudah ada. Cukup minta nomor 2.", whole)],
        reasons: [right("Nomor 2 belum ada"), wrong("Nomor 3 datang duluan", "Urutan datang tidak jadi masalah. Yang kurang nomor 2.", late), wrong("Kalimatnya terasa aneh", "LATIHAN JAM 5 terdengar biasa, padahal kata PINDAH belum ada.", sense)] }),
      coach([2, 3], "Pindah jam lima?", { found: "HP Dini minta nomor 1, lalu pesannya lengkap.",
        choices: [wrong("Minta semua paket", "Nomor 2 dan 3 sudah ada. Cukup minta nomor 1.", whole), wrong("Susun saja", "Sudah urut, tapi nomor 1 belum ada.", order), right("Minta nomor 1")],
        reasons: [wrong("Datangnya tidak urut", "Nomor 2 lalu 3 sudah urut. Yang kurang nomor 1.", late), right("Nomor 1 belum ada"), wrong("Kalimatnya terasa aneh", "PINDAH JAM 5 terdengar biasa. Yang dicek nomornya.", sense)] }),
    ],
  },
  {
    hint: "Kurangi ukuran fotonya dengan isi satu paket, berkali-kali. Sisa sekecil apa pun tetap perlu satu paket.",
    same: { ask: "Foto juga data, jadi dipotong seperti pesan teks.", more: "Paket terakhir boleh tidak penuh. Kalau pas, tidak perlu paket tambahan.", lesson: ["Pesan 12 byte", "per 5 byte:", "3 paket"], today: ["Foto kecil", "bagi per", "paket"] },
    variants: [
      photo(70, 20, "Foto Moci kecil.", { choices: [wrong("3 paket", "Tiga paket baru 60 byte. Sisa 10 byte belum terkirim.", rest), right("4 paket"), wrong("5 paket", "Empat paket sudah memuat semuanya.", extra)],
        reasons: [right("3 paket penuh, sisa 10"), wrong("Sisa 10 boleh dibuang", "Kalau dibuang, fotonya tidak lengkap.", rest), wrong("Selalu ditambah satu", "Ditambah karena ada sisa. Kalau pas, tidak perlu.", extra)] }),
      photo(60, 20, "Lebih kecil lagi.", { choices: [wrong("4 paket", "Tiga paket sudah pas. Paket keempat akan kosong.", extra), wrong("2 paket", "Dua paket baru 40 byte. Masih kurang 20 byte.", rest), right("3 paket")],
        reasons: [wrong("2 paket ditambah satu", "Paket ketiga memang terisi penuh, bukan tambahan.", extra), right("3 kali 20 pas 60"), wrong("Sisanya terlalu kecil", "Tidak ada sisa di sini. 60 pas untuk tiga paket.", rest)] }),
      photo(95, 20, "Hampir seratus.", { choices: [right("5 paket"), wrong("4 paket", "Empat paket baru 80 byte. Sisa 15 byte belum terkirim.", rest), wrong("6 paket", "Lima paket sudah memuat semuanya.", extra)],
        reasons: [wrong("Sisa 15 boleh dibuang", "Kalau dibuang, fotonya tidak lengkap.", rest), wrong("Selalu ditambah satu", "Ditambah karena ada sisa. Kalau pas, tidak perlu.", extra), right("4 paket penuh, sisa 15")] }),
    ],
  },
];
