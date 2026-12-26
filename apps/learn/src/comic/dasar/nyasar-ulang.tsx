import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { at, type Device, inside, net } from "./nyasar-kejadian";

const digits = ["IP yang mirip menunjuk perangkat yang sama.", "Semua angka IP harus sama persis."] as const;
const content = ["Nama di dalam isi pesan menentukan tujuannya.", "Paket diantar menurut IP tujuan. Isinya tidak dibaca untuk itu."] as const;
const place = ["Perangkat yang paling atas atau paling dekat yang menerima.", "Paket diantar menurut IP tujuan, bukan letak perangkatnya."] as const;
const old = ["Alamat yang kemarin berhasil pasti masih benar hari ini.", "IP bisa berganti. Cocokkan dengan IP yang berlaku sekarang."] as const;
const always = ["Kalau paket tidak ada hasilnya, pasti alamatnya salah.", "Cocokkan dulu IP-nya. Kalau sudah sama, cari sebab lain."] as const;
const owner = ["IP melekat pada HP atau pemiliknya selamanya.", "IP diberikan jaringan yang sedang dipakai, dan bisa berganti."] as const;

const AUNT: Device[] = [["Speaker", at(4, 7)], ["HP Tante", at(14, 7)], ["Laptop Tante", at(41, 7)]];
function song(got: 0 | 1 | 2, text: string, says: string, no: Variant["choices"], reasons: Variant["reasons"]): Variant {
  const others = [...no], [name, address] = AUNT.at(got)!, packet: [string, string][] = [["Ke", address], ["Isi", text]];
  return { ask: `Di rumah Tante, Dini mengirim paket berisi ${text}. [IP] tujuannya ${address}.`, task: "Perangkat mana yang menerima?", says, found: `Yang menerima ${inside(name)}.`, why: "Apa buktinya?", reasons,
    before: net(packet, AUNT, ["Paket Dini", "Wi-Fi Tante"]), after: net(packet, AUNT, ["Paket Dini", "Wi-Fi Tante"], got), choices: AUNT.map(([label], i) => i === got ? right(label) : others.shift()!) };
}

/** What Dini wrote down, what is true today, and where the packet goes. */
function brother([noted, now, to]: [number, number, number], says: string, look: number[], own: Pick<Variant, "found" | "choices" | "reasons">): Variant {
  const rows = (first: number, last: number): [string, string][] => [["Catatan Dini", at(first, 3)], ["Hari ini", at(now, 3)], ["Tujuan paket", at(last, 3)]];
  return { ask: "Dini mengajak HP Kakak main gim lewat Wi-Fi yang sama, tapi tidak tersambung. Ini [IP] HP Kakak.", task: "Apa yang perlu diganti?", says, why: "Dari mana kamu tahu?", before: sheet(rows(noted, to), [], ["IP HP Kakak"]), after: sheet(rows(now, now), look, ["Sesudah dicocokkan"]), ...own };
}

export const nyasarCases: Cases = [
  {
    hint: "Lihat bagian Ke, terutama angka terakhirnya. Cari perangkat dengan IP yang sama persis.",
    same: { ask: "Di rumah Dini dan di rumah Tante, paket diantar menurut IP tujuan.", more: "Isi pesannya tidak dipakai untuk mengantar, dan satu angka berbeda berarti perangkat lain.", lesson: ["Rumah Dini", "cocokkan IP", "tujuan"], today: ["Rumah Tante", "cocokkan IP", "tujuan"] },
    variants: [
      song(1, "LAGU BARU", "Biar bunyi di speaker.", [wrong("Speaker", "Akhirannya 14, sedangkan speaker 4. Isinya lagu tidak mengubah tujuannya.", content), wrong("Laptop Tante", "Akhiran 14 dan 41 berbeda.", digits)],
        [wrong("Isinya lagu", "Isinya tidak dipakai untuk mengantar.", content), right("IP-nya sama persis"), wrong("Letaknya di tengah", "Letak di gambar tidak menentukan apa pun.", place)]),
      song(0, "HALO TANTE", "Ini buat Tante.", [wrong("HP Tante", "Isinya menyebut Tante, tapi akhirannya 4, bukan 14.", content), wrong("Laptop Tante", "Akhiran laptop Tante 41, bukan 4.", digits)],
        [right("IP-nya sama persis"), wrong("Letaknya paling atas", "Letak di gambar tidak menentukan apa pun.", place), wrong("Isinya menyebut Tante", "Isinya tidak dipakai untuk mengantar. Lagi pula ini speaker.", content)]),
      song(2, "FOTO MOCI", "Fotonya lucu.", [wrong("Speaker", "Akhiran speaker 4, bukan 41.", digits), wrong("HP Tante", "Akhiran 14 dan 41 memakai angka yang sama, tapi urutannya beda.", digits)],
        [wrong("Layarnya paling besar", "Jaringan tidak melihat ukuran layar.", place), wrong("Isinya foto", "Isinya tidak dipakai untuk mengantar.", content), right("IP-nya sama persis")]),
    ],
  },
  {
    hint: "Bandingkan tiap baris dengan baris Hari ini. Baris yang berbeda itulah yang perlu diganti.",
    same: { ask: "Printer kelas dan HP Kakak sama-sama bisa berganti IP.", more: "Cocokkan dengan IP yang berlaku sekarang. Kalau sudah sama, sebabnya bukan alamat.", lesson: ["Printer kelas", "cek IP", "hari ini"], today: ["HP Kakak", "cek IP", "hari ini"] },
    variants: [
      brother([10, 25, 10], "Kemarin tersambung.", [0, 2], { found: "Catatan dan tujuannya diganti jadi IP hari ini.",
        choices: [wrong("Tujuan paket saja", "Paketnya sampai, tapi besok catatannya tetap keliru.", old), right("Catatan dan tujuan"), wrong("Tidak ada", "Tujuannya berakhiran 10, HP Kakak sekarang 25.", old)],
        reasons: [wrong("HP Kakak ganti pemilik", "IP bisa berganti walau pemiliknya sama.", owner), wrong("Akhiran 10 terlalu kecil", "Kecil atau besar tidak masalah. Yang penting sama.", digits), right("Keduanya memakai IP lama")] }),
      brother([25, 25, 52], "Angkanya mirip.", [2], { found: "Tujuannya diganti jadi akhiran 25.",
        choices: [right("Tujuan paket saja"), wrong("Catatan dan tujuan", "Catatannya sudah sama dengan IP hari ini.", always), wrong("Tidak ada", "25 dan 52 memakai angka yang sama, tapi urutannya beda.", digits)],
        reasons: [wrong("HP Kakak pindah Wi-Fi", "IP HP Kakak masih sama dengan catatan.", owner), right("25 tertulis jadi 52"), wrong("Catatannya sudah lama", "Catatannya masih sama dengan IP hari ini.", old)] }),
      brother([25, 25, 25], "Nah, sama semua.", [], { found: "Alamatnya sudah benar. Sebabnya dicari di tempat lain.",
        choices: [wrong("Tujuan paket saja", "Tujuannya sudah sama dengan IP hari ini.", always), wrong("Catatan dan tujuan", "Keduanya sudah sama dengan IP hari ini.", always), right("Tidak ada")],
        reasons: [right("Ketiga IP sama persis"), wrong("IP tidak bisa berganti", "Bisa. Hari ini kebetulan sama dengan catatan.", owner), wrong("Kemarin tersambung", "Yang kemarin belum tentu berlaku. Buktinya IP hari ini.", old)] }),
    ],
  },
];
