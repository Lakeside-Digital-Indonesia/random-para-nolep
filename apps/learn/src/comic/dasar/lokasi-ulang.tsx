import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { shelf } from "./lokasi-kejadian";

const beside = ["Kotak di sebelahnya ikut terbaca atau ikut berubah.", "Yang dibaca atau ditulis hanya kotak dengan alamat yang disebut."] as const;
const old = ["Isi lama tetap tersimpan sesudah ditulis.", "Menulis mengganti isi lama dengan angka yang baru."] as const;
const mixed = ["Alamat dan isi itu angka yang sama.", "Alamat menunjuk kotaknya. Isi adalah angka di dalam kotak itu."] as const;
const size = ["Besar kecilnya angka menentukan kotak yang ditulis.", "Kotak yang ditulis ditentukan oleh alamatnya."] as const;
const change = ["Yang ditulis cukup perubahannya.", "Yang ditulis adalah hasil akhirnya, karena isi lama diganti."] as const;
const proof = ["Angka yang aneh selalu berarti hitungannya salah.", "Lihat kotak mana yang berubah, lalu cocokkan dengan alamatnya."] as const;

type Own = Pick<Variant, "choices" | "reasons">;
/** An alarm of three numbers, and one of them is written. */
function alarm(value: number, address: 70 | 71 | 72, found: string, says: string, own: Own): Variant {
  const was = [6, 30, 4], draw = (cells: number[], legend: string, look: number[] = []) => shelf(cells, Array.of(legend), { first: 70, names: ["Jam", "Menit", "Volume"], look });
  return { ask: "Alarm Dini diatur jam 6.30. Jamnya di alamat 70, menitnya di 71, volumenya di 72.", more: `[CPU] menulis ${value} ke alamat ${address}.`, task: `Alarmnya jadi jam berapa?`, says,
    before: draw(was, "Sebelum ditulis"), after: draw(was.map((one, i) => 70+i === address ? value : one), "Sesudah ditulis", [address-70]), found, why: "Kenapa begitu?", ...own };
}
/** Two scores next to each other. The board shows what was really written. */
function board(who: "Biru" | "Hijau", more: number, shown: [number, number], found: string, says: string, own: Own): Variant {
  const was = [8, 5], draw = (cells: number[], legend: string, look: number[] = []) => shelf(cells, Array.of(legend), { first: 20, names: ["Biru", "Hijau"], look });
  return { ask: `Skor tim Biru 8, di alamat 20. Skor tim Hijau 5, di alamat 21. Tim ${who} dapat ${more}, lalu papannya jadi ${shown[0]} dan ${shown[1]}.`, task: "Instruksi apa yang tadi dijalankan?", says,
    before: draw(shown, "Papan skor sekarang"), after: draw(shown, "Yang tertimpa", shown.flatMap((one, i) => one === was[i] ? [] : [i])), found, why: "Apa buktinya?", ...own };
}

export const lokasiCases: Cases = [
  {
    hint: "Lihat alamat yang ditulis, lalu cari data apa yang ada di sana. Data di alamat lain tetap.",
    same: { ask: "Koin dan alarm sama-sama punya alamatnya sendiri.", more: "Menulis ke satu alamat mengganti isi di sana saja.", lesson: ["Koin", "alamat 43", "isi berganti"], today: ["Alarm", "alamat 70–72", "satu berganti"] },
    variants: [
      alarm(45, 71, "Alarmnya jadi 6.45.", "Lima belas menit lagi.", {
        choices: [wrong("6.30", "30 itu isi lama alamat 71. Sudah diganti.", old), right("6.45"), wrong("45.30", "Jam ada di alamat 70, dan alamat itu tidak ditulis.", beside)],
        reasons: [right("Alamat 71 berisi menit"), wrong("45 terlalu besar untuk jam", "HP tidak memilih kotak dari besar angkanya.", size), wrong("71 lebih besar dari 70", "Alamat cuma nomor kotak. Besarnya tidak berarti apa-apa di sini.", mixed)] }),
      alarm(7, 72, "Alarmnya tetap 6.30.", "Biar kedengaran.", {
        choices: [wrong("7.30", "Jam ada di alamat 70, dan alamat itu tidak ditulis.", beside), wrong("6.07", "Menit ada di alamat 71, dan alamat itu tidak ditulis.", beside), right("6.30")],
        reasons: [wrong("7 terlalu kecil", "HP tidak memilih kotak dari besar angkanya.", size), right("Alamat 72 berisi volume"), wrong("Isi lama tidak bisa diganti", "Bisa. Volumenya tadi 4, sekarang 7.", old)] }),
      alarm(5, 70, "Alarmnya jadi 5.30.", "Harus bangun pagi.", {
        choices: [right("5.30"), wrong("6.05", "Menit ada di alamat 71, dan alamat itu tidak ditulis.", beside), wrong("6.30", "6 itu isi lama alamat 70. Sudah diganti.", old)],
        reasons: [wrong("70 adalah jam pertama", "70 itu alamatnya. Jamnya ada di dalam kotak.", mixed), wrong("5 cocok untuk jam", "HP tidak memilih kotak dari besar angkanya.", size), right("Alamat 70 berisi jam")] }),
    ],
  },
  {
    hint: "Cari skor yang berubah. Alamatnya memberi tahu ke mana ditulis, dan isinya memberi tahu apa yang ditulis.",
    same: { ask: "Pemutar lagu dan papan skor sama-sama menampilkan isi [RAM].", more: "Data yang berubah menunjukkan alamat mana yang ditulis. Skor yang tertimpa harus ditulis lagi.", lesson: ["Lagu 12", "ke alamat", "volume"], today: ["Skor", "cek alamat", "dan isinya"] },
    variants: [
      board("Hijau", 1, [6, 5], "Skor Biru tertimpa angka 6.", "Kok Biru turun?", {
        choices: [right("Tulis 6 ke alamat 20"), wrong("Tulis 6 ke alamat 21", "Itu yang seharusnya. Papannya akan jadi 8 dan 6.", proof), wrong("Tulis 20 ke alamat 6", "Terbalik. 20 itu alamatnya, 6 itu isinya.", mixed)],
        reasons: [wrong("6 lebih kecil dari 8", "Angka lebih kecil bisa juga benar. Lihat kotak mana yang berubah.", proof), right("Isi alamat 20 yang berubah"), wrong("Skor Hijau masih 5", "Itu cuma menunjukkan alamat 21 tidak ditulis. Belum menunjukkan alamat yang ditulis.", proof)] }),
      board("Hijau", 1, [8, 1], "Skor Hijau diganti angka 1.", "Hijau malah turun.", {
        choices: [wrong("Tulis 1 ke alamat 20", "Alamat 20 punya tim Biru, dan skornya tidak berubah.", beside), wrong("Tulis 6 ke alamat 21", "Itu yang seharusnya. Papannya akan jadi 8 dan 6.", change), right("Tulis 1 ke alamat 21")],
        reasons: [right("Isi alamat 21 jadi 1"), wrong("Tim Hijau dapat 1", "Dapat 1 seharusnya jadi 6. Lihat apa yang tertulis.", change), wrong("21 lebih besar dari 20", "Alamat cuma nomor kotak. Besarnya tidak berarti apa-apa di sini.", mixed)] }),
      board("Biru", 1, [8, 9], "Skor Hijau tertimpa angka 9.", "Hijau naik sendiri?", {
        choices: [wrong("Tulis 9 ke alamat 20", "Itu yang seharusnya. Papannya akan jadi 9 dan 5.", proof), right("Tulis 9 ke alamat 21"), wrong("Tulis 1 ke alamat 20", "Alamat 20 akan berisi 1, padahal di papan masih 8.", change)],
        reasons: [wrong("Skor Biru masih 8", "Itu cuma menunjukkan alamat 20 tidak ditulis. Belum menunjukkan alamat yang ditulis.", proof), wrong("9 adalah skor tertinggi", "HP tidak memilih kotak dari besar angkanya.", size), right("Isi alamat 21 yang berubah")] }),
    ],
  },
];
