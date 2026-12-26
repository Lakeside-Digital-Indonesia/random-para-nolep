import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { gameCauses } from "./misi-game-kejadian";

const [far, busy, slow] = gameCauses.map(({ thought, truth }) => [thought, truth] as const) as [readonly [string, string], readonly [string, string], readonly [string, string]];
const wide = ["Internet yang lebih besar membuat game mulus.", "Game cuma perlu sedikit data. Yang ditunggu lamanya pulang pergi, atau gambarnya."] as const;
const proof = ["Bukti apa pun cukup untuk menentukan sebabnya.", "Pilih bukti yang membedakan sebabnya dari sebab lain."] as const;
const skip = ["Periksa semuanya lagi dari awal tiap kali.", "Bukti yang sudah ada mencoret sebagian sebab. Buka bukti yang membedakan sisanya."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const causes = ["Server-nya jauh", "Jalurnya penuh unduhan", "HP lambat menggambar"];
const ball = (says: string, [distance, queue, drawn]: [number, number, number], look: number, own: Own): Variant => {
  const show = (rows: number[]) => sheet([["Jarak", `${distance} milidetik`], ["Queue di router", `${queue} milidetik`], ["Gambar tiap detik", String(drawn)]], rows, ["Game bola di HP Tante"]);
  return { ask: "Game bola di HP Tante tersendat. Ia perlu [latency] paling besar 100 dan 30 gambar tiap detik.", task: "Apa sebabnya?", says, why: "Baris mana buktinya?", before: show([]), after: show(Array.of(look)), ...own };
};
const opens = ["Gambar tiap detik", "Jarak ke server", "Unduhan lain"];
const next = (known: [string, string][], ask: string, says: string, found: [string, string], own: Own): Variant => ({
  ask: `Game kartu Nenek tersendat. ${ask}`, task: "Bukti mana yang dibuka berikutnya?", says, why: "Kenapa bukti itu?", before: sheet(known, [], ["Game di HP Nenek"]), after: sheet([...known, found], [known.length], ["Game di HP Nenek"]), ...own,
});

export const misiGameCases: Cases = [
  {
    hint: "Jarak dan [queue] dijumlahkan jadi latency. Kalau jumlahnya kecil, lihat gambar tiap detiknya.",
    same: { ask: "HP Dini dan HP Tante diperiksa dengan cara yang sama.", more: "Cari angka yang tidak memenuhi syarat, lalu baca itu bagian apa.", lesson: ["HP Dini", "queue 180,", "jeda unduhan"], today: ["HP Tante", "cari angka", "yang meleset"] },
    variants: [
      ball("Golnya telat!", [40, 10, 14], 2, { found: "Latency-nya kecil, tapi HP cuma menggambar 14 gambar tiap detik.",
        choices: [wrong(causes[0]!, "Jaraknya cuma 40 milidetik.", far), wrong(causes[1]!, "Queue-nya cuma 10 milidetik, jadi jalurnya tidak penuh.", busy), right(causes[2]!)],
        reasons: [wrong("Jarak 40", "40 masih jauh di bawah 100.", far), right("Gambar 14"), wrong("Queue 10", "10 milidetik hampir tidak terasa.", busy)] }),
      ball("Babak dua, nih.", [30, 210, 60], 1, { found: "Queue di router 210 milidetik. Ada unduhan yang memenuhi jalurnya.",
        choices: [wrong(causes[0]!, "Jaraknya cuma 30 milidetik.", far), right(causes[1]!), wrong(causes[2]!, "HP-nya menggambar 60 tiap detik, lebih dari cukup.", slow)],
        reasons: [wrong("Gambar 60", "Itu malah menunjukkan HP-nya cukup cepat.", slow), wrong("Jarak 30", "30 masih jauh di bawah 100.", far), right("Queue 210")] }),
      ball("Lawannya di luar negeri.", [240, 10, 60], 0, { found: "Jaraknya sudah 240 milidetik, jadi server-nya jauh.",
        choices: [right(causes[0]!), wrong(causes[1]!, "Queue-nya cuma 10 milidetik, jadi jalurnya tidak penuh.", busy), wrong(causes[2]!, "HP-nya menggambar 60 tiap detik, lebih dari cukup.", slow)],
        reasons: [right("Jarak 240"), wrong("Queue 10", "10 milidetik hampir tidak terasa.", busy), wrong("Gambar 60", "Itu malah menunjukkan HP-nya cukup cepat.", slow)] }),
    ],
  },
  {
    hint: "Coret dulu yang sudah terbukti baik. Dari sisanya, buka bukti yang bisa memastikan.",
    same: { ask: "Bukti yang sudah ada memberi tahu bukti berikutnya.", more: "Tidak perlu membuka semuanya. Buka yang membedakan sebab yang tersisa.", lesson: ["HP Raka", "latency kecil,", "cek gambar"], today: ["HP Nenek", "coret, lalu", "buka satu"] },
    variants: [
      next([["Latency", "45 milidetik"], ["Sinyal", "penuh"]], "[Latency]-nya cuma 45 milidetik.", "Internetnya cepat, dong.", ["Gambar tiap detik", "11"], { found: "Gambarnya cuma 11 tiap detik. HP-nya yang lambat.",
        choices: [right(opens[0]!), wrong(opens[1]!, "Jarak bagian dari latency, dan jumlahnya sudah kecil.", far), wrong(opens[2]!, "Kalau jalurnya penuh, latency-nya pasti besar.", busy)],
        reasons: [wrong("HP Nenek sudah tua", "Umur HP bukan bukti. Hitung gambarnya.", proof), right("Latency sudah tercoret"), wrong("Internetnya kecil", "Game kartu cuma perlu sedikit data.", wide)] }),
      next([["Latency", "290 milidetik"], ["Jarak", "20 milidetik"], ["Router", "20 milidetik"]], "[Latency]-nya 290, tapi jaraknya cuma 20 milidetik.", "Sisanya dari mana?", ["Unduhan lain", "19 dari 20 Mbps"], { found: "Unduhan lain memakai 19 dari 20 [Mbps], jadi queue-nya panjang.",
        choices: [wrong(opens[0]!, "Latency-nya sudah terlalu besar. Cari dulu sebabnya.", slow), wrong(opens[1]!, "Jaraknya sudah diketahui, cuma 20 milidetik.", skip), right(opens[2]!)],
        reasons: [wrong("Latency-nya besar", "Benar, tapi itu belum memilih bukti berikutnya.", proof), wrong("Semua harus dibuka", "Jarak dan router sudah tercoret.", skip), right("Sisanya pasti queue")] }),
      next([["Latency", "280 milidetik"], ["Queue", "0 milidetik"], ["Gambar tiap detik", "60"]], "[Latency]-nya 280, tapi queue-nya 0.", "Nggak ada yang menunggu.", ["Jarak", "240 milidetik"], { found: "Jaraknya 240 milidetik. Server-nya yang jauh.",
        choices: [wrong(opens[0]!, "Gambarnya sudah dihitung, 60 tiap detik.", skip), right(opens[1]!), wrong(opens[2]!, "Queue-nya 0, jadi jalurnya tidak penuh.", busy)],
        reasons: [right("Queue sudah tercoret"), wrong("Server biasanya jauh", "Tidak selalu. Ukur dulu.", far), wrong("Internetnya kurang besar", "Kalau kurang, queue-nya tidak 0.", wide)] }),
    ],
  },
];
