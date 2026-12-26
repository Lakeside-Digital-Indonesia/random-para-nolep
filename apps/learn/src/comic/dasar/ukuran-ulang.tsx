import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { bytes, card, count, kb, sizeOf, type Sound } from "./ukuran-kejadian";

const plus = ["Mengubah satu angka hanya mengubah ukurannya sedikit.", "Kalau satu angka jadi separuh, ukurannya juga separuh."] as const;
const same = ["Pengaturan mana pun yang diganti, akibatnya sama.", "Akibatnya sebesar kelipatan angka yang diganti."] as const;
const fits = ["Yang penting muat, syarat lainnya boleh dilewat.", "Pilih yang muat dan tetap memenuhi semua syarat."] as const;
const best = ["Pilih angka yang paling tinggi.", "Hitung dulu ukurannya. Angka tinggi belum tentu muat."] as const;
const time = ["Ukuran hanya ditentukan lamanya.", "Sampel per detik, bit per sampel dan kanal ikut dikalikan."] as const;

const STEPS: Sound = { long: 3, per: 8, bits: 8, channels: 2 };
/** One thing is to change so that a given size comes out. Each choice says what it would give instead. */
function aim(goal: number, says: string, options: [label: string, change: Partial<Sound>, miss?: string, belief?: readonly [string, string]][], row: number, reasons: Choice[]): Variant {
  const made = options.map(([, change]) => ({ ...STEPS, ...change })), hit = made.find(sound => bytes(sound) === goal)!;
  return { ask: `Rekaman langkah kaki Raka ${sizeOf(STEPS)}. Raka mau ukurannya jadi ${goal} byte, dengan mengubah satu hal saja.`, task: "Apa yang diubah?", says, before: card(STEPS, [`Sekarang ${sizeOf(STEPS)}`]),
    after: card(hit, [`Jadi ${sizeOf(hit)}`], Array.of(row)), found: `Ukurannya jadi ${sizeOf(hit)}.`, why: "Dari mana angka itu?", reasons,
    choices: options.map(([label, , miss, belief], i) => miss && belief ? wrong(label, miss, belief, { found: `Ukurannya jadi ${sizeOf(made[i]!)}.`, after: card(made[i]!, [`Jadi ${sizeOf(made[i]!)}`]) }) : right(label)) };
}

type Offer = [name: string, sound: Sound, miss?: string, belief?: readonly [string, string]];
function alarm(room: number, wish: string, says: string, offers: Offer[], why: string, reasons: Choice[]): Variant {
  const fine = offers.findIndex(([, , miss]) => !miss);
  return { ask: `Alarm mainan muat ${room} KB data mentah. ${wish}`, task: "Rekaman mana yang dipasang?", says, before: sheet(offers.map(([name, { per, channels }]) => [name, `${count(per)}, 8 bit, ${channels} kanal`]), [], ["Semuanya 5 detik"]),
    after: sheet(offers.map(([name, sound]) => [name, kb(sound)]), Array.of(fine), [`Tempatnya ${room} KB`]), found: `Rekaman ${offers.at(fine)![0]} ${kb(offers.at(fine)![1])}, jadi muat.`, why, reasons,
    choices: offers.map(([name, , miss, belief]) => miss && belief ? wrong(`Rekaman ${name}`, miss, belief) : right(`Rekaman ${name}`)) };
}
const tone = (per: number, channels: number): Sound => ({ long: 5, per, bits: 8, channels });

export const ukuranCases: Cases = [
  {
    hint: "Bagi ukuran yang dimau dengan ukuran sekarang. Cari angka yang bisa diubah sebanyak kelipatan itu.",
    same: { ask: "Suara Moci dan langkah kaki dihitung dengan perkalian yang sama.", task: "Kalau satu angka berubah sekian kali, ukurannya ikut berubah sekian kali.", lesson: ["Suara Moci", "2 kanal:", "dua kali"], today: ["Langkah kaki", "cari", "kelipatannya"] },
    variants: [
      aim(24, "Harus separuhnya.", [["Lama jadi 2 detik", { long: 2 }, "Dari 3 jadi 2 detik baru berkurang sepertiga, belum separuh.", plus], ["Kanal jadi 1", { channels: 1 }], ["Bit jadi 2", { bits: 2 }, "Dari 8 jadi 2 bit itu seperempatnya, bukan separuh.", same]], 3,
        [wrong("48 dikurangi 1 kanal", "Kanal tidak dikurangkan. Semua sampelnya jadi separuh.", plus), wrong("Suaranya lebih pelan", "Kerasnya suara tidak mengubah ukurannya.", time), right("48 dibagi 2")]),
      aim(16, "Sepertiganya.", [["Lama jadi 1 detik", { long: 1 }], ["Kanal jadi 1", { channels: 1 }, "Dari 2 jadi 1 kanal itu separuhnya, bukan sepertiga.", same], ["Bit jadi 4", { bits: 4 }, "Dari 8 jadi 4 bit itu separuhnya, bukan sepertiga.", same]], 0,
        [right("48 dibagi 3"), wrong("48 dikurangi 2 detik", "Detik tidak dikurangkan dari byte. Dari 3 jadi 1, ukurannya sepertiga.", plus), wrong("Semua jadi separuh", "Yang diubah cuma lamanya, jadi sepertiga.", same)]),
      aim(96, "Malah dua kali.", [["Lama jadi 4 detik", { long: 4 }, "Dari 3 jadi 4 detik belum dua kali.", plus], ["Bit jadi 12", { bits: 12 }, "Dari 8 jadi 12 bit baru satu setengah kali.", same], ["Sampel jadi 16", { per: 16 }]], 1,
        [wrong("48 ditambah 16", "Sampel tidak ditambahkan ke byte. Dari 8 jadi 16, ukurannya dua kali.", plus), right("48 dikali 2"), wrong("Rekamannya lebih lama", "Lamanya tetap 3 detik.", time)]),
    ],
  },
  {
    hint: "Hitung tiap rekaman: 5 × sampel × kanal, karena 8 bit pas satu byte. Lalu cek syaratnya.",
    same: { ask: "Kartu ucapan dan alarm sama-sama punya tempat terbatas.", task: "Hitung ukurannya, coret yang tidak muat, lalu cek syarat lainnya.", lesson: ["Kartu ucapan", "hitung KB,", "cek syarat"], today: ["Alarm mainan", "hitung KB,", "cek syarat"] },
    variants: [
      alarm(50, "Nadanya harus utuh 5 detik.", "Kring!", [["A", tone(16000, 1), "80 KB tidak muat.", best], ["B", tone(8000, 2), "Dua kanal, jadi 80 KB. Tidak muat.", time], ["C", tone(8000, 1)]], "Dari mana 40 KB itu?",
        [wrong("8.000 dibagi 5", "Lamanya dikalikan, bukan dibagi.", plus), right("5 × 8.000 = 40.000 byte"), wrong("5 detik selalu 40 KB", "Rekaman A dan B juga 5 detik, tapi 80 KB.", time)]),
      alarm(100, "Nadanya harus dua kanal.", "Kiri, kanan!", [["A", tone(8000, 1), "Muat, tapi cuma satu kanal.", fits], ["B", tone(8000, 2)], ["C", tone(16000, 2), "Dua kanal, tapi 160 KB tidak muat.", best]], "Kenapa bukan rekaman A?",
        [wrong("A tidak muat", "A cuma 40 KB, jadi muat.", best), wrong("A lebih pendek", "Semuanya 5 detik.", time), right("A cuma satu kanal")]),
      alarm(90, "Pilih yang sampelnya paling rapat.", "Biar nyaring.", [["A", tone(16000, 1)], ["B", tone(8000, 1), "Muat, tapi A lebih rapat dan tetap muat.", fits], ["C", tone(44100, 1), "Paling rapat, tapi 220,5 KB tidak muat.", best]], "Kenapa bukan rekaman C?",
        [right("C lebih dari 90 KB"), wrong("C cuma satu kanal", "A juga satu kanal.", fits), wrong("C lebih lama", "Semuanya 5 detik.", time)]),
    ],
  },
];
