import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { address, type Part } from "./url-kejadian";

const parts = ["Bagian alamat dikenali dari letaknya yang paling panjang.", "Cara membuka diakhiri ://. Nama situs sampai garis miring berikutnya. Sisanya letak halaman."] as const;
const swap = ["Mengubah bagian mana pun membawa ke situs lain.", "Hanya nama situs yang menentukan situsnya. Letak dan keterangan tetap di situs yang sama."] as const;
const extra = ["Yang sesudah tanda tanya adalah halaman lain.", "Itu keterangan tambahan untuk halaman yang sama, misalnya kata yang dicari."] as const;
const left = ["Nama yang disebut paling depan adalah pemilik situsnya.", "Baca dari kanan. Nama tepat sebelum akhiran yang menentukan pemiliknya."] as const;
const slash = ["Nama sesudah garis miring ikut menentukan pemiliknya.", "Sesudah garis miring itu letak halaman. Pemilik situs bebas menamainya."] as const;
const shown = ["Tulisan pada link pasti sama dengan alamatnya.", "Tulisan link bisa diisi apa saja. Yang dibuka alamat di baliknya."] as const;
const rush = ["Pesan yang menyuruh cepat harus dituruti lewat alamat di pesannya.", "Buka situsnya dengan caramu sendiri, lalu cek di sana."] as const;

const WAY = "cara membuka", NAME = "nama situs", PLACE = "letak halaman", MORE = "keterangan";
const legend = (whose: string) => [`Alamat dari ${whose}`];
const way: Part = { name: WAY, text: "https://" };
const full = (name: string, place: string, more = ""): Part[][] => [[way, { name: NAME, text: name }], [{ name: PLACE, text: place }, ...(more ? [{ name: MORE, text: more }] : [])]];

/* 1. Three parts, from the left. */

const read = (): Experiment => ({
  ask: "Ini alamat lengkap dari Raka. Baris bawah sambungan baris atas.", more: "Garis di atasnya menunjukkan sampai mana tiap bagian.", task: "Baca dari kiri, mulai dari cara membuka.",
  display: address(full("klub-moci.contoh", "/lompat"), legend("Raka")), says: "Ternyata ada depannya.",
  moves: [{ label: "Lihat cara membuka", next: () => ({
    feedback: "seen", ask: "https:// memberi tahu [browser] cara membukanya. Biasanya ditulis otomatis, jadi Dini tidak perlu mengetiknya.", task: "Lanjut ke nama situs.",
    display: address(full("klub-moci.contoh", "/lompat"), legend("Raka"), { look: "https://" }), says: "Pantas nggak pernah kuketik.",
    moves: [{ label: "Lihat nama situs", next: () => ({
      feedback: "seen", ask: "klub-moci.contoh menunjukkan situsnya. Bagian ini berakhir di garis miring berikutnya.", task: "Terakhir, letak halaman.",
      display: address(full("klub-moci.contoh", "/lompat"), legend("Raka"), { look: "klub-moci.contoh" }), says: "Ini yang kuketik tadi.",
      moves: [{ label: "Lihat letak halaman", next: () => ({
        feedback: "seen", ask: "/lompat menunjukkan halaman mana di situs itu. Kalau kosong, yang terbuka halaman depan.", more: "Alamat lengkap ini sering disebut URL.",
        display: address(full("klub-moci.contoh", "/lompat"), legend("Raka"), { look: "/lompat" }), says: "Itu yang kulewatkan!",
        moves: [{ label: "Baca alamat lain", next: () => quiz(names, "Cari :// dulu. Sesudahnya nama situs, sampai garis miring berikutnya. Sisanya letak halaman.", nameRight) }],
      }) }],
    }) }],
  }) }],
});
const kinds = ["Cara membuka", "Nama situs", "Letak halaman"];
function name(at: 0 | 1 | 2, lines: Part[][], says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no], look = lines.flat()[at]!.text;
  return { ask: "Ini alamat lain, tanpa nama bagiannya.", task: "Bagian yang kuning namanya apa?", says, found, before: address(lines, legend("Bibi"), { look, named: false }), after: address(lines, legend("Bibi"), { look }), choices: kinds.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const names = [
  name(2, full("kebun-bibi.contoh", "/bunga/mawar"), "Bunga mawar!", "/bunga/mawar menunjukkan halamannya.",
    [wrong(kinds[0]!, "Cara membuka diakhiri ://.", parts), wrong(kinds[1]!, "Nama situsnya sudah berakhir di garis miring sebelumnya.", parts)]),
  name(0, full("kebun-bibi.contoh", "/sayur"), "Yang paling depan.", "https:// adalah cara membukanya.",
    [wrong(kinds[1]!, "Nama situs dimulai sesudah ://.", parts), wrong(kinds[2]!, "Letak halaman ada sesudah nama situs.", parts)]),
  name(1, full("mawar.contoh", "/kebun-bibi/bunga"), "Lho, mawar di depan.", "mawar.contoh ada di antara :// dan garis miring berikutnya, jadi itu nama situsnya.",
    [wrong(kinds[0]!, "Cara membuka diakhiri ://.", parts), wrong(kinds[2]!, "Letak halaman baru mulai sesudahnya.", parts)]),
];
const nameRight = (now: Round): Experiment => ({ ask: now.found, more: "Yang menentukan bagian adalah tandanya, bukan artinya.", display: now.after, says: "Cari tandanya.", complete: true });

/* 2. What changes when one part does, and what comes after the question mark. */

const FIND = "cariin.contoh";
const query = (): Experiment => ({
  ask: "Dini mencari kucing di Cariin. Sesudah tanda tanya ada bagian baru.", more: "Itu keterangan tambahan. Di sini isinya kata yang dicari.", task: "Ganti kucing jadi ikan di alamatnya.",
  display: address(full(FIND, "/cari", "?kata=kucing"), legend("hasil pencarian")), says: "Kata kucingnya di situ!",
  moves: [{ label: "Ganti jadi ikan", next: () => ({
    feedback: "seen", ask: "Halamannya tetap halaman pencarian Cariin. Yang berubah daftar hasilnya, sekarang tentang ikan.", task: "Sekarang ganti letak halamannya jadi /tentang.",
    display: address(full(FIND, "/cari", "?kata=ikan"), legend("hasil pencarian"), { look: "?kata=ikan" }), says: "Bisa diganti sendiri.",
    moves: [{ label: "Ganti jadi /tentang", next: () => ({
      feedback: "seen", ask: "Yang terbuka halaman lain, tapi masih di situs Cariin.", more: "Tidak semua alamat punya keterangan. Kalau tidak perlu, bagian itu tidak ada.",
      display: address(full(FIND, "/tentang"), legend("Cariin"), { look: "/tentang" }), says: "Masih di Cariin juga.",
      moves: [{ label: "Bandingkan alamat", next: () => quiz(pairs, "Bandingkan bagian per bagian. Nama situs berbeda: situs lain. Letak berbeda: halaman lain. Selebihnya keterangan.", pairRight) }],
    }) }],
  }) }],
});
const changes = ["Situsnya", "Halamannya", "Keterangannya saja"];
function pair(at: 0 | 1 | 2, one: Part[], two: Part[], look: string, says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask: "Dua alamat ini cuma berbeda di satu bagian. Baris atas yang lama, baris bawah yang baru.", task: "Apa yang berganti?", says, found, before: address([one, two], ["Atas: lama", "Bawah: baru"], { named: false }), after: address([one, two], ["Atas: lama", "Bawah: baru"], { look }), choices: changes.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const s = (text: string): Part => ({ name: NAME, text }), p = (text: string): Part => ({ name: "letak", text }), q = (text: string): Part => ({ name: MORE, text });
const pairs = [
  pair(1, [s("klub-moci.contoh"), p("/foto")], [s("klub-moci.contoh"), p("/jadwal")], "/jadwal", "Foto jadi jadwal.", "Letaknya berbeda, jadi halamannya lain di situs yang sama.",
    [wrong(changes[0]!, "Nama situsnya sama-sama klub-⁠moci.contoh.", swap), wrong(changes[2]!, "Tidak ada tanda tanya di kedua alamat itu.", extra)]),
  pair(2, [s("toko.contoh"), p("/bola"), q("?urut=baru")], [s("toko.contoh"), p("/bola"), q("?urut=murah")], "?urut=murah", "Diurutkan, ya?", "Yang berganti keterangannya: urutan bolanya. Halamannya tetap /bola.",
    [wrong(changes[0]!, "Nama situsnya sama-sama toko.contoh.", swap), wrong(changes[1]!, "Letaknya sama-sama /bola.", extra)]),
  pair(0, [s("toko.contoh"), p("/bola")], [s("klub.contoh"), p("/bola")], "klub.contoh", "Bolanya sama.", "Nama situsnya berbeda, jadi situsnya lain, walau letaknya sama-sama /bola.",
    [wrong(changes[1]!, "Letaknya sama-sama /bola. Yang berbeda situsnya.", swap), wrong(changes[2]!, "Tidak ada tanda tanya di kedua alamat itu.", extra)]),
];
const pairRight = (now: Round): Experiment => ({ ask: now.found, more: "Situs lain dimiliki orang lain, walau nama halamannya sama persis.", display: now.after, says: "Jelas bedanya.", complete: true });

/* 3. Whose site it is, read from the right. */

const END = "akhiran", OWNER = "pemilik", SUB = "bagian miliknya";
/** A site name cut at its dots. The owner is what stands right before the ending. */
const owned = (sub: string, owner: string, tail = "", look?: string) => address([[...(sub ? [{ name: SUB, text: `${sub}.` }] : []), { name: OWNER, text: owner }, { name: END, text: ".contoh" }], ...(tail ? [[{ name: PLACE, text: tail }]] : [])], legend("Raka"), { look });
const whole = (name: string, tail = "", whose = "Raka") => address([[{ name: NAME, text: name }], ...(tail ? [[{ name: PLACE, text: tail }]] : [])], legend(whose));
const owner = (): Experiment => ({
  ask: "Raka mengirim alamat lain. Di depan nama situsnya ada tambahan foto.", more: "Alamat dibaca dari kiri, tapi pemilik situs dicari dari kanan.", task: "Mulai dari ujung kanan.",
  display: whole("foto.klub-moci.contoh"), says: "Ini masih Klub Moci?",
  moves: [{ label: "Lihat paling kanan", next: () => ({
    feedback: "seen", ask: "Paling kanan .contoh. Itu akhiran, dan banyak situs memakainya.", more: "Ada akhiran yang terdiri dari dua bagian, misalnya .co.id.", task: "Geser satu bagian ke kiri.",
    display: owned("foto", "klub-moci", "", ".contoh"), says: "Akhiran dulu.",
    moves: [{ label: "Geser ke kiri", next: () => ({
      feedback: "seen", ask: "Tepat sebelum akhiran ada klub-moci. Itu pemiliknya, jadi situs ini memang milik Klub Moci.", more: "Pemilik bebas menambah apa pun di depan namanya, seperti foto tadi.",
      display: owned("foto", "klub-moci", "", "klub-moci"), says: "Masih Klub Moci!",
      moves: [{ label: "Cari pemilik lain", next: () => quiz(owners, "Buang dulu yang sesudah garis miring. Lalu dari kanan: akhiran, dan tepat sebelumnya pemiliknya.", ownerRight) }],
    }) }],
  }) }],
});
const who = ["klub-moci", "hadiah", "foto"];
function belongs(at: 0 | 1 | 2, name: string, tail: string, cut: [string, string], says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask: "Alamat ini memuat nama klub-moci, hadiah dan foto sekaligus.", task: "Siapa pemilik situsnya?", says, found, before: whole(name, tail), after: owned(cut[0], cut[1], tail, cut[1]), choices: who.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const owners = [
  belongs(1, "klub-moci.hadiah.contoh", "/foto", ["klub-moci", "hadiah"], "Ada Klub Moci-nya.", "Tepat sebelum akhiran ada hadiah. Klub Moci cuma ditempel di depannya.",
    [wrong(who[0]!, "klub-moci ada di depan, bukan tepat sebelum akhiran.", left), wrong(who[2]!, "/foto ada sesudah garis miring. Itu letak halaman.", slash)]),
  belongs(0, "foto.klub-moci.contoh", "/hadiah", ["foto", "klub-moci"], "Hadiahnya di belakang.", "Tepat sebelum akhiran ada klub-moci, jadi ini milik Klub Moci.",
    [wrong(who[1]!, "/hadiah ada sesudah garis miring. Itu letak halaman.", slash), wrong(who[2]!, "foto ada di depan. Itu bagian milik Klub Moci.", left)]),
  belongs(2, "klub-moci.foto.contoh", "/hadiah", ["klub-moci", "foto"], "Dibolak-balik terus.", "Tepat sebelum akhiran ada foto. Klub Moci cuma ditempel di depannya.",
    [wrong(who[0]!, "klub-moci ada di depan, bukan tepat sebelum akhiran.", left), wrong(who[1]!, "/hadiah ada sesudah garis miring. Itu letak halaman.", slash)]),
];
const ownerRight = (now: Round): Experiment => ({ ask: now.found, more: "Siapa pun boleh menempelkan nama orang lain di depan namanya. Karena itu bacanya dari kanan.", display: now.after, says: "Dari kanan, ya.", complete: true });

/* 4. A new case: the right name in the wrong place. */

const shop = (): Experiment => ({
  ask: "Kasus baru. Bibi langganan toko-⁠layang.contoh. Ada pesan masuk: “Ada tagihan, bayar di sini.”", more: "Nama tokonya memang ada di alamat itu.", task: "Baca dulu susunannya.",
  display: whole("toko-layang.contoh", "", "toko langganan"), says: "Jangan ditekan dulu, Bi.",
  moves: [{ label: "Baca susunannya", next: () => quiz(fakes, "Potong di garis miring pertama. Kiri potongan itu nama situsnya. Lalu dari kanan: akhiran, dan pemiliknya.", fakeRight) }],
});
const spots = ["Di tempat pemilik", "Cuma di depannya", "Cuma di letak halaman"];
function fake(at: 0 | 1 | 2, name: string, place: string, more: string, cut: [string, string], says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no], tail: Part[] = [{ name: PLACE, text: place }, ...(more ? [{ name: MORE, text: more }] : [])];
  return { ask: "Nama toko Bibi ada di alamat ini.", task: "Di bagian mana toko-layang ditaruh?", says, found, before: address([[{ name: NAME, text: name }], tail], legend("pesan Bibi"), { named: false }),
    after: address([[...(cut[0] ? [{ name: SUB, text: `${cut[0]}.` }] : []), { name: OWNER, text: cut[1] }, { name: END, text: ".contoh" }], tail], legend("pesan Bibi"), { look: cut[1] }), choices: spots.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const fakes = [
  fake(2, "tagihan.contoh", "/toko-layang.contoh", "", ["", "tagihan"], "Lengkap dengan .contoh-nya.", "Nama itu sesudah garis miring, jadi cuma letak halaman. Pemilik situsnya tagihan.",
    [wrong(spots[0]!, "Nama situsnya berakhir di garis miring pertama, dan pemiliknya tagihan.", slash), wrong(spots[1]!, "Sebelum tagihan tidak ada apa-apa.", left)]),
  fake(0, "bayar.toko-layang.contoh", "/masuk", "?dari=tagihan", ["bayar", "toko-layang"], "Ada kata tagihan juga.", "Tepat sebelum akhiran ada toko-layang. Situs ini memang milik tokonya.",
    [wrong(spots[1]!, "Yang di depan itu bayar. toko-layang tepat sebelum akhiran.", left), wrong(spots[2]!, "Letak halamannya /masuk.", slash)]),
  fake(1, "toko-layang.tagihan.contoh", "/bayar", "", ["toko-layang", "tagihan"], "Di depan, tuh.", "Nama tokonya cuma ditaruh di depan. Pemilik situsnya tagihan.",
    [wrong(spots[0]!, "Tepat sebelum akhiran ada tagihan.", left), wrong(spots[2]!, "Letak halamannya /bayar.", slash)]),
];
const fakeRight = (now: Round): Experiment => ({ ask: now.found, more: "Nama yang dikenal bisa ditaruh di bagian mana pun. Yang dihitung cuma tempat pemilik.", display: now.after, says: "Tempatnya yang penting.",
  moves: [{ label: "Bantu Bibi", next: () => quiz(cares, "Yang dibuka selalu alamat di balik link, bukan tulisannya. Kalau ragu, ketik sendiri alamat yang kamu kenal.", careRight) }] });
const note = (rows: [string, string][], look: number[] = []) => sheet(rows, look, ["Pesan untuk Bibi"]);
const LINK: [string, string][] = [["Tulisan link", "toko-layang.contoh"], ["Alamatnya", "tagihan.contoh"]];
const cares: Round[] = [
  { ask: "Tulisan link-nya toko-⁠layang.contoh. Saat ditekan lama, yang muncul tagihan.contoh.", task: "Situs mana yang akan terbuka?", says: "Kok beda?", before: note(LINK), after: note(LINK, [1]), found: "Yang terbuka tagihan.contoh. Tulisan pada link bisa diisi apa saja.",
    choices: [wrong("toko-layang.contoh", "Itu cuma tulisannya. Pengirim bebas menulis apa pun.", shown), right("tagihan.contoh"), wrong("Dua-duanya", "Satu link membuka satu alamat.", shown)] },
  { ask: "Bibi tidak membuka link itu, tapi mau tahu apakah tagihannya benar.", task: "Langkah mana yang cocok?", says: "Biar tenang.", before: note([["Link di pesan", "tagihan.contoh"], ["Tagihannya", "?"]]), after: note([["Diketik", "toko-layang.contoh"], ["Tagihannya", "dicek di situ"]], [0, 1]), found: "Bibi mengetik sendiri alamat tokonya, lalu mengecek tagihannya di sana.",
    choices: [right("Ketik sendiri alamatnya"), wrong("Balas pesannya", "Yang membalas belum tentu tokonya.", rush), wrong("Buka sebentar saja", "Yang terbuka tetap situs milik tagihan.", rush)] },
  { ask: "Bibi terlanjur membuka tagihan.contoh, tapi belum mengisi apa pun.", task: "Langkah mana yang cocok?", says: "Bibi deg-degan.", before: note([["Halaman", "terbuka"], ["Yang diisi", "belum ada"]]), after: note([["Halaman", "ditutup"], ["Yang diisi", "belum ada"]], [0]), found: "Halamannya ditutup. Belum ada yang diserahkan, jadi Bibi tidak perlu panik.",
    choices: [wrong("Isi dengan data asal", "Tidak perlu memberi apa pun. Cukup ditutup.", rush), wrong("Bayar sedikit dulu", "Uangnya sampai ke pemilik situs itu, bukan ke tokonya.", left), right("Tutup halamannya")] },
];
const careRight = (now: Round): Experiment => ({ ask: now.found, more: "Baca alamatnya sebelum mengisi apa pun. Kalau ragu, ketik sendiri alamat yang kamu kenal.", display: now.after, says: "Baca dulu, baru isi.", complete: true });

export const UrlCoba = trials("coba", 1, read, query, owner, shop);
