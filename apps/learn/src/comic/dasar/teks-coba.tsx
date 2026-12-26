import type { Display, Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { bytesOf, CAT, listOf, misread, phones, PLACE, spelled } from "./teks-kejadian";

const order = ["Urutan byte tidak berpengaruh.", "Byte dibaca berurutan. Urutan yang lain jadi kata yang lain."] as const;
const near = ["Satu byte yang berbeda tidak mengubah pesannya.", "Tiap byte menentukan satu huruf di tabel latihan."] as const;
const one = ["Setiap huruf dan emoji selalu satu byte.", "UTF-8 memakai satu sampai empat byte untuk satu huruf atau emoji."] as const;
const longest = ["Semua huruf dan emoji memakai byte sama banyak.", "Huruf A cukup satu byte. Yang lain bisa dua sampai empat."] as const;
const big = ["Emoji perlu banyak byte karena gambarnya besar atau berwarna.", "Byte-nya cuma nomor. Nomor yang tidak muat di satu byte memakai beberapa byte."] as const;
const changed = ["Tulisan yang aneh berarti datanya rusak di jalan.", "Bandingkan byte-nya. Kalau sama, yang berbeda aturan membacanya."] as const;
const kept = ["Data tidak pernah berubah, jadi salahnya selalu di aturan baca.", "Bandingkan byte-nya. Kalau berbeda, datanya memang berubah."] as const;
const screen = ["Tulisan yang aneh berarti layarnya rusak.", "Layar menampilkan hasil bacaan. Cek byte dan aturan membacanya."] as const;
const seen = ["Pesan yang sama panjang di layar memakai ruang yang sama.", "Ruangnya dihitung dari banyaknya byte, bukan dari panjang di layar."] as const;

/* 1. A small table of our own. */

const table = "ABKU";
const code = (word: string) => [...word].map(letter => table.indexOf(letter) + 1).join(" ");
const rows = (word: string, reads: string): Display => sheet([["Tabel", [...table].map((letter, i) => `${letter} ${i+1}`).join(", ")], ["Byte", code(word)], ["Terbaca", reads]], [], ["Tabel latihan"]);
const numbers = (): Experiment => ({
  ask: "HP menyimpan pesan sebagai byte, dan byte cuma berisi bilangan. Jadi tiap huruf perlu nomor.", task: "Tabel latihan ini punya empat huruf. Kata BUKU disimpan sebagai 2 4 3 4.",
  display: rows("BUKU", "BUKU"), says: "Kayak kode rahasia.", moves: [{ label: "Baca pesan lain", next: () => quiz(words, "Cocokkan byte satu per satu dari kiri dengan nomor di tabel.", wordRight) }],
});
const word = (answer: string, says: string, choices: Round["choices"]): Round => ({
  ask: `HP Raka menerima ${code(answer)}.`, task: "Kata apa yang dikirim Dini?", says, choices, before: rows(answer, "?"), after: rows(answer, answer), found: `${code(answer)} terbaca ${answer}.`,
});
const swap = (other: string) => wrong(other, `${other} disimpan sebagai ${code(other)}. Urutannya berbeda.`, order);
const slip = (other: string) => wrong(other, `${other} disimpan sebagai ${code(other)}. Ada byte yang berbeda.`, near);
const words = [
  word("BUKA", "Tebak, ya.", [slip("BUKU"), right("BUKA"), swap("KUBA")]),
  word("KAKU", "Satu lagi.", [right("KAKU"), swap("KUKA"), slip("BAKU")]),
  word("BAKU", "Yang terakhir.", [swap("BUKA"), slip("KAKU"), right("BAKU")]),
];
const wordRight = (now: Round): Experiment => ({ ask: now.found, task: "Raka bisa membacanya karena memakai tabel yang sama dengan Dini, seperti pesan lampu.", display: now.after, says: "Pesannya sampai!", complete: true });

/* 2. The real table, and why one byte is not enough for it. */

const real = (): Experiment => ({
  ask: "HP sungguhan memakai aturan yang jauh lebih lengkap. Namanya [UTF-8].", task: `Di UTF-8, huruf A disimpan sebagai satu byte, yaitu ${listOf("A")}.`,
  display: spelled("A", ["Aturan UTF-8"]), says: "A dapat nomor 65.", moves: [{ label: "Coba yang lain", next: () => quiz(lengths, "Nomor yang muat di satu byte cuma sedikit. Huruf A termasuk. Emoji nomornya jauh lebih besar.", lengthRight) }],
});
function length(sign: string, name: string, says: string): Round {
  const need = bytesOf(sign).length;
  return {
    ask: `Dini mengetik ${name}.`, task: "Berapa byte yang dipakai UTF-8?", says, before: spelled(sign, ["Aturan UTF-8"], false), after: spelled(sign, ["Aturan UTF-8"]),
    choices: [1, 2, 4].map(count => count === need ? right(`${count} byte`) : wrong(`${count} byte`, `UTF-8 menulisnya ${listOf(sign)}. Itu ${need} byte.`, count < need ? one : longest)),
    found: `${name[0]!.toUpperCase() + name.slice(1)} memakai ${need} byte.`,
  };
}
const lengths = [length(CAT, "emoji kucing", "Moci!"), length("é", "huruf é", "Yang ada garisnya."), length("B", "huruf B", "Sesudah A.")];
const three = sheet([["A", listOf("A")], ["é", listOf("é")], [CAT, listOf(CAT)]], [], ["Byte menurut UTF-8"]);
const lengthRight = (now: Round): Experiment => ({ ask: now.found, task: "Di layar sama-sama satu, tapi banyaknya byte bisa berbeda.", display: three, says: "Tepat!", moves: [{ label: "Cari sebabnya", next: () => why() }] });
function why(slipped?: string): Experiment {
  const no = (label: string, miss: string) => ({ label, assessment: { thought: big[0], truth: big[1] }, next: () => why(miss) });
  return {
    feedback: slipped ? "wrong" : null, ask: slipped ?? "UTF-8 memakai satu sampai empat byte.", task: "Kenapa tidak semuanya cukup satu byte?", display: three, says: slipped ? "Bukan itu." : "Kenapa, ya?",
    moves: [
      no("Emoji gambarnya besar", "Yang disimpan cuma nomornya. Gambarnya sudah ada di HP."),
      { label: "Satu byte cuma 256 pola", assessment: "correct", next: () => ({
        ask: "Huruf dan emoji di seluruh dunia lebih dari 150 ribu. Satu byte cuma bisa membedakan 256.", task: "Huruf yang sering dipakai di bahasa Inggris dapat satu byte. Sisanya dua, tiga atau empat.", display: three, says: "Banyak banget!", complete: true,
      }) },
      no("Emoji berwarna", "Warnanya bagian dari gambar di HP, bukan dari pesannya."),
    ],
  };
}

/* 3. The same bytes read by another rule, and back again. */

const bytes = (sent: string, got: string, reads: string, look: number[] = []): Display => sheet([["HP Dini", listOf(sent)], ["HP Raka", listOf(got)], ["Terbaca", reads]], look, ["Byte dikirim dan diterima"]);
const back = (): Experiment => ({
  ask: `Kembali ke pesan tadi. Dini mengetik ${PLACE}, HP Raka menampilkan ${misread(PLACE)}.`, task: "Bandingkan byte di kedua HP.",
  display: phones(PLACE, misread(PLACE)), says: "Sekarang kita cek.", moves: [{ label: "Lihat byte-nya", next: () => quiz(faults, "Bandingkan dua baris byte. Sama atau ada yang berbeda?", faultRight) }],
});
/** Read by the older rule, or changed on the way. The bytes tell which. */
function fault(sent: string, got: string, says: string, spot: 0 | 1 | 2): Round {
  const same = sent === got, reads = same ? misread(sent) : got;
  const answer = right(same ? "Aturan bacanya beda" : "Byte-nya berubah");
  const others = [same ? wrong("Byte-nya berubah", `Dua baris itu sama persis: ${listOf(sent)}.`, changed) : wrong("Aturan bacanya beda", `Byte ketiganya tidak sama. Dikirim ${bytesOf(sent)[2]}, diterima ${bytesOf(got)[2]}.`, kept), wrong("Layarnya rusak", "Layar cuma menampilkan hasil bacaannya.", screen)];
  return {
    ask: `Dini mengetik ${sent}. HP Raka menampilkan ${reads}.`, task: "Apa sebabnya?", says, before: bytes(sent, got, reads), after: bytes(sent, got, reads, [0, 1]), choices: [...others.slice(0, spot), answer, ...others.slice(spot)],
    found: same ? "Byte yang dikirim dan diterima sama persis." : "Byte yang diterima berbeda dari yang dikirim.",
  };
}
const faults = [fault(PLACE, PLACE, "Apa yang beda?", 1), fault("Pita", "Pipa", "Ini lain lagi.", 2), fault("Olé", "Olé", "Yang ini?", 0)];
const faultRight = (now: Round): Experiment => ({ ask: now.found, task: now === faults[1] ? "Kali ini datanya memang berubah, jadi harus dikirim ulang. Pesan Café tadi berbeda." : "Datanya utuh. Yang perlu diganti cuma aturan bacanya.", display: now.after, says: "Ketahuan!",
  moves: [{ label: "Betulkan HP Raka", next: () => repair(false) }] });
const reading = (whole: boolean, says: string): Display => sheet([["Byte", listOf(PLACE)], ["Aturan baca", whole ? "UTF-8" : "1 byte 1 huruf"], ["Terbaca", says]], [1], ["HP Raka"]);
/** Changing the rule leaves the bytes alone, so it can be turned back as often as someone likes. */
function repair(whole: boolean): Experiment {
  return whole ? {
    feedback: "seen", mood: "Senang", ask: `Sekarang terbaca ${PLACE}. Byte 195 dan 169 dibaca bersama sebagai é.`, task: "Byte-nya tidak ada yang diganti. Aturan lama masih bisa dicoba lagi.", display: reading(true, PLACE), says: "Kebaca!",
    moves: [{ label: "Kembali ke aturan lama", next: () => repair(false) }, { label: "Pakai UTF-8", next: () => ({
      ask: "Pengirim dan pembaca harus memakai aturan yang sama.", task: "Kalau tulisan jadi aneh, jangan langsung dihapus. Datanya bisa jadi masih utuh.", display: phones(PLACE, PLACE), says: "Sampai ketemu di sana!", complete: true,
    }) }],
  } : {
    feedback: null, ask: `HP Raka memakai aturan lama, satu byte selalu satu huruf. Jadi 195 terbaca ${misread(PLACE)[3]} dan 169 terbaca ${misread(PLACE)[4]}.`, task: "Ganti aturan bacanya, lalu lihat byte dan tulisannya.", display: reading(false, misread(PLACE)), says: "Aturannya kuno.",
    moves: [{ label: "Baca dengan UTF-8", next: () => repair(true) }],
  };
}

/* 4. A new case: as long on the screen, but not in bytes. */

const size = (text: string) => bytesOf(text).length;
function pair(a: string, b: string, says: string): Round {
  const count = [...a].length, more = size(a) > size(b) ? a : b, few = more === a ? b : a;
  const choose = (text: string) => text === more ? right(text) : wrong(text, `${few} cuma ${size(few)} byte. Semua isinya satu byte.`, longest);
  return {
    ask: `Kasus baru. Dua status ini sama-sama ${count} di layar.`, task: "Mana yang memakai lebih banyak ruang?", says, choices: [choose(a), choose(b), wrong("Sama saja", `Di layar memang sama. ${a} ${size(a)} byte, ${b} ${size(b)} byte.`, seen)],
    before: sheet([[a, "? byte"], [b, "? byte"]], [], [`Sama-sama ${count} di layar`]), after: sheet([[a, `${size(a)} byte`], [b, `${size(b)} byte`]], [more === a ? 0 : 1], [`Sama-sama ${count} di layar`]),
    found: `${a} ${size(a)} byte, ${b} ${size(b)} byte.`,
  };
}
const pairs = [pair("HAI!", "HAI" + CAT, "Pilih yang mana, ya."), pair("Café", "Kopi", "Dua-duanya enak."), pair("YES!", "OLÉ!", "Lagi senang.")];
const pairRight = (now: Round): Experiment => ({ ask: now.found, task: `Emoji kucing 4 byte dan huruf é 2 byte. Huruf biasa, spasi dan tanda seru 1 byte.`, display: now.after, says: "Beda ternyata!", moves: [{ label: "Pilih status", next: () => quiz(fits, "Tulis byte tiap isinya, lalu jumlahkan. Emoji kucing 4, é 2, yang lain 1.", fitRight) }] });
const ROOM = 8;
function fit(says: string, ...texts: [string, string, string]): Round {
  const told = texts.map(text => [text, `${size(text)} byte`] as [string, string]), fine = texts.findIndex(text => size(text) <= ROOM);
  return {
    ask: `Tempat statusnya cuma ${ROOM} byte.`, task: "Status mana yang muat?", says, choices: texts.map((text, i) => i === fine ? right(text) : wrong(text, `Di layar memang ${[...text].length}, tapi ruangnya ${size(text)} byte.`, seen)),
    before: sheet(texts.map(text => [text, "? byte"]), [], [`Tempat ${ROOM} byte`]), after: sheet(told, Array.of(fine), [`Tempat ${ROOM} byte`]), found: told.at(fine)!.join(" memakai ") + ", jadi muat.",
  };
}
const fits = [fit("Pas nggak, ya?", CAT.repeat(3), "MIAU " + CAT, "KUCINGKU"), fit("Kalau yang ini?", CAT.repeat(2), "KUCING" + CAT, "Café Olé"), fit("Pilih lagi.", "MEONG" + CAT, "SELAMAT", "Olé Olé")];
const fitRight = (now: Round): Experiment => ({ ask: now.found, task: "Panjang di layar tidak memberi tahu ruangnya. Ada emoji yang digabung dari beberapa nomor, dan byte-nya bisa lebih dari empat.", display: now.after, says: "Statusku terpasang!", complete: true });

export const TeksCoba = trials("coba", 1, numbers, real, back, () => quiz(pairs, "Emoji kucing 4 byte, é 2 byte, huruf biasa 1 byte. Jumlahkan.", pairRight));
