import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { CAT, pieces } from "./pesan-kejadian";

const order = ["Paket dibaca sesuai urutan datangnya.", "Paket disusun menurut nomor urutnya, kapan pun datangnya."] as const;
const number = ["Nomor di paket tidak berpengaruh ke isi pesan.", "Nomor urut menentukan letak isinya di dalam pesan."] as const;
const whole = ["Kalau satu paket hilang, seluruh pesan harus dikirim ulang.", "Yang dikirim ulang cukup paket yang belum sampai."] as const;
const late = ["Paket yang datang tidak urut berarti rusak.", "Paket boleh datang tidak urut. Nomornya yang dipakai untuk menyusun."] as const;
const sense = ["HP tahu ada yang hilang karena kalimatnya terasa aneh.", "HP tidak menilai kalimatnya. Ia mencari nomor yang belum datang."] as const;
const gone = ["Satu paket hilang berarti semuanya hilang.", "Tiap paket berangkat sendiri. Yang lain tetap bisa sampai."] as const;
const rest = ["Sisa yang tidak memenuhi satu paket tidak ikut dikirim.", "Sisa isinya tetap perlu satu paket, walau tidak penuh."] as const;
const extra = ["Selalu ada satu paket tambahan.", "Paket ditambah hanya kalau masih ada sisa isi."] as const;
const single = ["Tiap byte memakai satu paket sendiri.", "Satu paket memuat beberapa byte sekaligus."] as const;

/** Packets in the order they came, by number. */
const came = (words: string[], numbers: number[], look: number[] = []) => pieces(numbers.map(one => ({ text: words.at(one-1)!, number: one })), numbers.length === 1 ? ["Yang datang"] : ["Datang pertama", "Datang terakhir"], look);
/** Packets in their places, with a gap for every number that is not there. */
const placed = (words: string[], numbers: number[], legend: string, look: number[] = []) => pieces(words.map((text, i) => ({ text, number: i+1, lost: !numbers.includes(i+1) })), Array.of(legend), look);

/* 1. A number on every piece, and a message read by it. */

const first = (): Experiment => ({
  ask: "Sekarang tiap potongan membawa nomor urut dan tujuannya. Namanya [paket].", more: "Ini bukan paket data yang kamu beli. Yang kamu beli itu kuota internet.", task: "Kirim ketiga paketnya.",
  display: pieces(CAT.map((text, i) => ({ text, number: i+1, to: "ke Raka" })), ["Di HP Dini"]), says: "Bukan kuota, ya.",
  moves: [{ label: "Kirim paketnya", next: () => ({
    feedback: "seen", ask: "Datangnya tetap tidak urut: nomor 3, 2, lalu 1.", more: "Kali ini tiap isi punya nomor.", task: "Susun menurut nomornya.",
    display: came(CAT, [3, 2, 1]), says: "Nomornya kelihatan.",
    moves: [{ label: "Susun paketnya", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Di HP Raka terbaca MOCI MAKAN IKAN, sama seperti yang diketik Dini.", more: "Urutan datangnya tidak perlu diubah. Yang dibaca nomornya.",
      display: placed(CAT, [1, 2, 3], "Sesudah disusun"), says: "Nah, begitu!", moves: [{ label: "Susun pesan lain", next: () => quiz(orders, "Cari No. 1 dulu, lalu No. 2, lalu No. 3. Kotak paling kiri belum tentu yang pertama.", orderRight) }],
    }) }],
  }) }],
});
/** Read in any order these three words still make sense, so only the numbers can tell. */
function message(words: string[], numbers: number[], says: string, choices: Round["choices"]): Round {
  return { ask: `HP Raka menerima paket nomor ${numbers.join(", ")}.`, task: "Pesan apa yang dikirim Dini?", says, choices, before: came(words, numbers), after: placed(words, [1, 2, 3], "Sesudah disusun"), found: `Menurut nomornya, pesannya ${words.join(" ")}.` };
}
const asCame = (label: string) => wrong(label, "Itu urutan datangnya. Yang datang duluan belum tentu nomor 1.", order);
const mixed = (label: string) => wrong(label, "Nomor 1 sampai 3 belum berurutan di situ.", number);
const orders = [
  message(["INI", "TOPI", "BARU"], [2, 1, 3], "Beda urutan lagi.", [asCame("TOPI INI BARU"), right("INI TOPI BARU"), mixed("BARU TOPI INI")]),
  message(["DINI", "CARI", "MOCI"], [3, 2, 1], "Siapa cari siapa?", [right("DINI CARI MOCI"), mixed("CARI DINI, MOCI"), asCame("MOCI CARI DINI")]),
  message(["TAS", "RAKA", "BESAR"], [2, 1, 3], "Apanya yang besar?", [asCame("RAKA TAS BESAR"), mixed("BESAR TAS RAKA"), right("TAS RAKA BESAR")]),
];
const orderRight = (now: Round): Experiment => ({ ask: now.found, more: "Paket boleh datang tidak urut. Nomor urut memberi tahu letak tiap isinya.", display: now.after, says: "Rapi lagi!", complete: true });

/* 2. A packet that never comes. */

const RAIN = ["HUJAN", "BAWA", "PAYUNG"];
const lost = (): Experiment => ({
  ask: "Dini mengirim HUJAN BAWA PAYUNG, tiga paket. HP Raka sudah menerima nomor 1 dan 3.", task: "Tunggu paket yang belum datang.",
  display: placed(RAIN, [1, 3], "Di HP Raka"), says: "Raka kehujanan, nih.",
  moves: [{ label: "Tunggu sebentar", next: () => ({
    feedback: "seen", mood: "Bingung", ask: "Paket nomor 2 tidak datang juga.", more: "Paket bisa hilang di jalan, misalnya karena sinyalnya terganggu.", task: "Minta HP Dini mengirimnya lagi.",
    display: placed(RAIN, [1, 3], "Di HP Raka", [1]), says: "Hilang di mana?",
    moves: [{ label: "Minta nomor 2", next: () => ({
      feedback: "seen", mood: "Senang", ask: "HP Dini mengirim ulang paket nomor 2 saja. Pesannya sekarang lengkap.", more: "HP melakukannya sendiri. Raka tidak perlu menekan apa pun.",
      display: placed(RAIN, [1, 2, 3], "Di HP Raka", [1]), says: "Cuma satu, ya.", moves: [{ label: "Cari sebabnya", next: () => quiz(whys, "Lihat nomor yang sudah ada, lalu nomor yang belum. Isi kalimatnya tidak perlu dinilai.", whyRight) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "HP Dini mengirim ulang nomor 2 saja, bukan ketiganya.", task: "Kenapa itu sudah cukup?", says: "Hemat, ya.", before: placed(RAIN, [1, 2, 3], "Di HP Raka"), after: placed(RAIN, [1, 2, 3], "Di HP Raka", [0, 2]), found: "Nomor 1 dan 3 sudah ada di HP Raka.",
    choices: [wrong("Semua paket ikut hilang", "Tiap paket berangkat sendiri. Yang hilang cuma nomor 2.", gone), right("Nomor 1 dan 3 sudah ada"), wrong("Isi 1 dan 3 tidak penting", "Tanpa isinya, pesannya tidak lengkap.", number)] },
  { ask: "Pesan lain tiga paket. Yang ada baru nomor 1 dan 2, terbaca JANGAN LARI.", task: "Dari mana HP Raka tahu ada yang belum datang?", says: "Kelihatannya sudah pas.", before: placed(["JANGAN", "LARI", "DULU"], [1, 2], "Di HP Raka"), after: placed(["JANGAN", "LARI", "DULU"], [1, 2], "Di HP Raka", [2]), found: "Nomor 3 belum ada.",
    choices: [wrong("Kalimatnya terasa aneh", "JANGAN LARI terdengar biasa, padahal belum lengkap.", sense), wrong("Datangnya tidak urut", "Nomor 1 dan 2 datang urut, tapi pesannya tetap belum lengkap.", late), right("Nomor 3 belum ada")] },
  { ask: "Paket nomor 2 yang dikirim ulang datang paling akhir.", task: "Di mana isinya ditaruh?", says: "Telat, tuh.", before: came(RAIN, [1, 3, 2]), after: placed(RAIN, [1, 2, 3], "Sesudah disusun", [1]), found: "Isinya ditaruh di antara nomor 1 dan 3.",
    choices: [right("Antara nomor 1 dan 3"), wrong("Di akhir pesan", "Datang terakhir bukan berarti dibaca terakhir.", order), wrong("Dibuang, sudah terlambat", "Paket yang terlambat tetap dipakai. Letaknya menurut nomor.", late)] },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Nomor urut dipakai dua kali: untuk menyusun, dan untuk tahu mana yang belum datang.", display: now.after, says: "Nomornya berguna!", complete: true });

/* 3. How many packets a message needs. */

/** Every box is one byte. `size` cuts them into packets, and says how many bytes each of them got. */
function bytes(total: number, legend: string[], size = total): Display {
  const groups = Array.from({ length: Math.ceil(total/size) }, (_, i) => Math.min(size, total - i*size)), gap = 12;
  const cell = Math.min(30, (412 - gap*(groups.length-1))/total), left = (420 - cell*total - gap*(groups.length-1))/2;
  return { ...picture(<>{groups.map((count, group) => {
    const from = left + group*(size*cell + gap), wide = count*cell - 3;
    return <g key={group}>
      {Array.from({ length: count }, (_, i) => <rect key={i} x={from + i*cell} y="58" width={cell-3} height="50" rx="3" strokeWidth="3" fill="var(--accent)" />)}
      {groups.length > 1 && <><path d={`M${from} 50v-8h${wide}v8`} fill="none" strokeWidth="4" /><text x={Math.min(from + wide/2, 385)} y="33" fontSize="26" fontWeight="bold" stroke="none" textAnchor="middle">No. {group+1}</text></>}
      <text x={from + wide/2} y="143" fontSize="26" fontWeight="bold" stroke="none" textAnchor="middle">{groups.length > 1 ? count : `${count} byte`}</text>
    </g>;
  })}</>, groups.length > 1 ? `${groups.map((count, i) => `Paket nomor ${i+1}: ${count} byte.`).join(" ")}` : `Pesan ${total} byte, belum dipotong.`), legend };
}
const long = (): Experiment => ({
  ask: "Pesan Dini 12 byte. Di latihan ini satu paket memuat paling banyak 5 byte isi.", more: "Paket sungguhan jauh lebih besar, bisa lebih dari seribu byte.", task: "Potong pesannya.",
  display: bytes(12, ["Satu petak, satu byte"]), says: "Kepanjangan, ya?",
  moves: [{ label: "Potong per 5 byte", next: () => ({
    feedback: "seen", ask: "Jadi tiga paket: 5, 5, lalu 2 byte.", more: "Paket terakhir tidak penuh, tapi tetap dikirim. Tanpa itu, ujung pesannya hilang.",
    display: bytes(12, ["Bawah: byte per paket"], 5), says: "Sisanya ikut juga.", moves: [{ label: "Hitung pesan lain", next: () => quiz(counts, "Isi paket satu per satu sampai penuh. Kalau masih ada sisa, tambah satu paket lagi.", countRight) }],
  }) }],
});
function count(total: number, size: number, says: string, choices: Round["choices"]): Round {
  const need = Math.ceil(total/size), left = total % size;
  return { ask: `Pesannya ${total} byte. Satu paket memuat paling banyak ${size} byte isi.`, task: "Paling sedikit berapa paket?", says, choices, before: bytes(total, ["Satu petak, satu byte"]), after: bytes(total, ["Bawah: byte per paket"], size),
    found: left ? `${need-1} paket penuh, dan sisa ${left} byte memakai satu paket lagi. Jadi ${need} paket.` : `${need} paket, semuanya penuh.` };
}
const counts = [
  count(11, 4, "Dipotong per 4.", [wrong("2 paket", "Dua paket baru memuat 8 byte. Masih ada sisa.", rest), right("3 paket"), wrong("11 paket", "Satu paket memuat sampai 4 byte, bukan satu.", single)]),
  count(15, 5, "Yang ini pas nggak?", [right("3 paket"), wrong("4 paket", "Tidak ada sisa, jadi paket keempat akan kosong.", extra), wrong("5 paket", "5 itu isi tiap paket, bukan banyaknya paket.", single)]),
  count(17, 5, "Tambah dua byte.", [wrong("15 paket", "Tiap paket bisa memuat sampai 5 byte sekaligus.", single), wrong("3 paket", "Tiga paket baru memuat 15 byte. Sisa 2 byte belum terkirim.", rest), right("4 paket")]),
];
const countRight = (now: Round): Experiment => ({ ask: now.found, more: "Nomor urut dan tujuan juga memakai beberapa byte. Di hitungan ini keduanya belum ikut.", display: now.after, says: "Pas!", complete: true });

/* 4. A new case: what came in tells what went wrong, not how the sentence reads. */

const SHOP = ["BELI", "APEL", "DUA", "SAJA"];
const mother = (): Experiment => ({
  ask: "Kasus baru. Ayah mengirim pesan belanja ke Ibu, dipotong jadi empat paket.", more: "Sinyal di pasar sering putus.", task: "Periksa paket yang sampai di HP Ibu.",
  display: pieces([1, 2, 3, 4].map(one => ({ text: "?", number: one, lost: true })), ["Belum ada yang datang"]), says: "Semoga lengkap.",
  moves: [{ label: "Periksa HP Ibu", next: () => quiz(cases, "Cek nomor 1 sampai 4 satu per satu. Lengkap dulu, baru lihat urutannya.", caseRight) }],
});
const kinds = ["Ada paket yang hilang", "Cuma datang tidak urut", "Lengkap dan urut"];
function claim(at: 0 | 1 | 2, numbers: number[], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], missing = SHOP.flatMap((_, i) => numbers.includes(i+1) ? [] : Array.of(i));
  return { ask: `Tidak ada paket lain yang datang lagi. Kalau dijajarkan sesuai urutan datang, terbaca ${numbers.map(one => SHOP.at(one-1)).join(" ")}.`, task: "Apa yang terjadi?", says, found, before: came(SHOP, numbers), after: placed(SHOP, numbers, "Menurut nomor", missing),
    choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const cases = [
  claim(0, [1, 2, 4], "Kedengarannya benar.", "Nomor 3 belum ada, walau kalimatnya terdengar benar.",
    [wrong(kinds.at(1)!, "Nomor 1, 2, 4 datang urut. Yang kurang nomor 3.", late), wrong(kinds.at(2)!, "Kalimatnya terdengar wajar, tapi nomor 3 tidak ada.", sense)]),
  claim(2, [1, 2, 3, 4], "Yang ini?", "Nomor 1 sampai 4 ada dan datang urut.",
    [wrong(kinds.at(0)!, "Pesannya empat paket, dan keempatnya ada.", sense), wrong(kinds.at(1)!, "Datangnya 1, 2, 3, 4. Itu sudah urut.", order)]),
  claim(1, [2, 1, 4, 3], "Kok begini?", "Nomor 1 sampai 4 ada, tapi datangnya 2, 1, 4, 3.",
    [wrong(kinds.at(0)!, "Kalimatnya aneh, tapi keempat nomornya ada.", sense), wrong(kinds.at(2)!, "Memang lengkap, tapi nomor 2 datang sebelum nomor 1.", order)]),
];
const caseRight = (now: Round): Experiment => ({ ask: now.found, more: "Yang diperiksa nomornya, bukan kalimatnya.", task: "Sekarang tentukan apa yang dikirim ulang.", display: now.after, says: "Ketahuan!",
  moves: [{ label: "Bantu HP Ibu", next: () => quiz(fixes, "Tulis nomor 1 sampai 4, lalu coret yang sudah datang. Sisanya yang dikirim ulang.", fixRight) }] });
function fix(numbers: number[], says: string, found: string, choices: Round["choices"]): Round {
  return { ask: `Pesan empat paket. Yang datang nomor ${numbers.join(", ")}.`, task: "Paling sedikit, apa yang dikirim ulang?", says, found, choices, before: came(SHOP, numbers), after: placed(SHOP, [1, 2, 3, 4], "Sesudah dikirim ulang", SHOP.flatMap((_, i) => numbers.includes(i+1) ? [] : Array.of(i))) };
}
const all = (miss: string) => wrong("Semua paket", miss, whole);
const fixes = [
  fix([4, 1, 3], "Satu lagi kurang.", "Cukup nomor 2, lalu pesannya lengkap.", [all("Nomor 1, 3 dan 4 sudah ada. Tidak perlu dikirim lagi."), wrong("Nomor 4", "Nomor 4 sudah ada. Ia cuma datang paling awal.", late), right("Nomor 2")]),
  fix([4, 1], "Kurangnya dua.", "Cukup nomor 2 dan 3, lalu pesannya lengkap.", [right("Nomor 2 dan 3"), wrong("Nomor 1 dan 4", "Nomor 1 dan 4 sudah ada. Yang belum datang 2 dan 3.", late), all("Nomor 1 dan 4 sudah ada. Tidak perlu dikirim lagi.")]),
  fix([3, 4, 2, 1], "Acak sekali.", "Keempatnya sudah ada. HP Ibu tinggal menyusunnya.", [all("Keempatnya sudah ada, cuma datang tidak urut."), right("Tidak ada"), wrong("Nomor 1", "Nomor 1 sudah ada. Ia cuma datang paling akhir.", late)]),
];
const fixRight = (now: Round): Experiment => ({ ask: now.found, more: "Yang hilang dikirim ulang. Yang tidak urut cukup disusun.", display: now.after, says: "Beres!", complete: true });

export const PesanCoba = trials("coba", 1, first, lost, long, mother);
