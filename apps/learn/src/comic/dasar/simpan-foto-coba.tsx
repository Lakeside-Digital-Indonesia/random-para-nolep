import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { type Choice, right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { at, both, type Colour, grey, MOCI, Pixels, put, shade, type Spot } from "./simpan-foto-kejadian";

const swap = ["Kolom dan baris boleh ditukar.", "Kolom dihitung dari kiri ke kanan, baris dari atas ke bawah."] as const;
const dark = ["Bilangan yang besar berarti lebih gelap.", "0 hitam dan 255 putih. Makin besar, makin terang."] as const;
const order = ["Urutan tiga bilangan warna tidak berpengaruh.", "Bilangan pertama merah, kedua hijau, ketiga biru."] as const;
const light = ["Warna terang didapat dari bilangan yang kecil.", "0 berarti tidak menyala, 255 menyala penuh."] as const;
const mix = ["Satu warna selalu cukup dengan satu bilangan yang menyala.", "Warna campuran didapat dari beberapa bilangan yang menyala."] as const;
const side = ["Lebar dan tinggi dua kali berarti pikselnya dua kali.", "Pikselnya lebar kali tinggi. Dua kali dua jadi empat kali."] as const;
const extra = ["Menggandakan ukuran gambar melipatgandakan piksel lebih dari empat kali.", "Pikselnya lebar kali tinggi. Dua kali dua jadi empat kali."] as const;
const three = ["Satu piksel selalu satu byte.", "Kalikan jumlah piksel dengan banyaknya byte untuk tiap piksel."] as const;
const add = ["Byte tiap piksel ditambahkan ke jumlah piksel.", "Kalikan jumlah piksel dengan banyaknya byte untuk tiap piksel."] as const;
const repeat = ["Baris yang sama panjang selalu bisa ditulis sama ringkas.", "Yang bisa diringkas adalah bilangan sama yang berurutan."] as const;
const cause = ["Beda ukuran file bisa dijelaskan tanpa membandingkan isinya.", "Bandingkan jumlah piksel, bilangan per piksel, dan bilangan yang berulang."] as const;

const place = ([column, row]: Spot) => `kolom ${column}, baris ${row}`;

/* 1. One number, one pixel. The learner moves to it and changes it. */

const GOAL: Spot = [4, 3], WINK = put(MOCI, GOAL, 0);
const same = (a: number[][], b: number[][]) => a.join() === b.join();
function edit(rows: number[][], spot: Spot, changed: boolean): Experiment {
  if (changed && same(rows, WINK)) return {
    feedback: "right", ask: `Bilangan di ${place(GOAL)} jadi 0. Cuma piksel itu yang jadi hitam.`, task: "Bilangan lain tidak berubah, jadi bagian gambar lainnya tetap.",
    display: both(rows, undefined, GOAL), says: "Moci berkedip!", moves: [{ label: "Ganti piksel lain", next: () => quiz(marks, "Baca angka kolom di atas gambar, lalu angka baris di kirinya. 0 hitam, 180 abu-abu, 255 putih.", markRight) }],
  };
  const value = at(rows, spot), next = value === 0 ? 255 : 0;
  return {
    feedback: null, ask: changed ? `Yang berubah cuma ${place(spot)}. Bilangannya sekarang ${value}.` : `Terpilih: ${place(spot)}. Bilangannya ${value}.`,
    task: `Dini mau mata di ${place(GOAL)} jadi hitam, bagian lainnya tetap.`, display: both(rows, undefined, spot), says: changed ? "Eh, belum itu." : "Yang mana, ya?",
    moves: [
      { label: "Geser ke kanan", next: () => edit(rows, [spot[0] % 5 + 1, spot[1]], false) },
      { label: "Geser ke bawah", next: () => edit(rows, [spot[0], spot[1] % 4 + 1], false) },
      { label: `Ganti jadi ${next}`, next: () => edit(put(rows, spot, next), spot, true) },
    ],
  };
}
const paint = (): Experiment => ({ ...edit(MOCI, [3, 3], false),
  ask: "Petak gambar disebut [piksel]. Bilangan 0 hitam, 180 abu-abu, 255 putih.", task: `Dini mau mata di ${place(GOAL)} jadi hitam.` });

/** Marked in the picture only, so its number has to be found by column and row. */
const alone = (rows: number[][], look: Spot) => both(rows, undefined, look, false);
const nameOf = (value: number) => value === 0 ? "hitam" : value === 255 ? "putih" : "abu-abu";
function mark(spot: Spot, value: number, says: string, options: [Spot, number][]): Round {
  const after = (where: Spot, to: number) => both(put(WINK, where, to), undefined, where), label = (where: Spot, to: number) => `Kolom ${where[0]}, baris ${where[1]}: ${to}`;
  return { ask: `Piksel yang ditandai sekarang ${nameOf(at(WINK, spot))}. Dini mau piksel itu jadi ${nameOf(value)}.`, task: "Bilangan mana yang diganti, dan jadi berapa?", says, before: alone(WINK, spot), after: after(spot, value),
    found: `Yang ditandai ${place(spot)}. Untuk ${nameOf(value)}, bilangannya ${value}.`,
    choices: options.map(([where, to]): Choice => where !== spot ? wrong(label(where, to), `Kolom dan barisnya tertukar, jadi yang diganti ${place(where)}.`, swap, { after: after(where, to) })
      : to !== value ? wrong(label(where, to), `Letaknya tepat, tapi ${to} itu ${nameOf(to)}.`, dark, { after: after(where, to) }) : right(label(where, to))) };
}
const EAR: Spot = [4, 1], CHIN: Spot = [3, 4], CORNER: Spot = [1, 4];
const marks = [
  mark(EAR, 255, "Yang di atas itu.", [[[1, 4], 255], [EAR, 255], [EAR, 0]]),
  mark(CHIN, 180, "Dagunya, deh.", [[CHIN, 180], [[4, 3], 180], [CHIN, 0]]),
  mark(CORNER, 0, "Yang di pojok.", [[[4, 1], 0], [CORNER, 255], [CORNER, 0]]),
];
const markRight = (now: Round): Experiment => ({ ask: now.found, task: "Dengan kolom dan baris, tiap piksel bisa ditunjuk tanpa menyebut warnanya.", display: now.after, says: "Kena!", complete: true });

/* 2. Three numbers make a colour. */

const numbers = (colour: Colour) => colour.join(", ");
/** One pixel from close by, with its three numbers written out. */
function pixel(colour: Colour, name: string): Display {
  return { ...picture(<>
    <rect x="14" y="18" width="144" height="144" rx="4" strokeWidth="4" fill={shade(colour)} />
    {["Merah", "Hijau", "Biru"].map((lamp, i) => <g key={lamp} transform={`translate(182 ${18 + i*50})`}>
      <rect width="226" height="44" rx="4" strokeWidth="3" fill={colour[i] ? "var(--tone-hint)" : "var(--text)"} />
      <text x="14" y="32" fontSize="28" stroke="none">{lamp}</text>
      <text x="212" y="32" fontSize="30" fontWeight="bold" stroke="none" textAnchor="end">{colour[i]}</text>
    </g>)}
  </>, `Satu piksel ${name}: merah ${colour[0]}, hijau ${colour[1]}, biru ${colour[2]}.`), legend: [`Terlihat ${name}`] };
}
const colours = (): Experiment => ({
  ask: "Satu bilangan cuma mencatat gelap terang. Supaya berwarna, tiap piksel menyimpan tiga bilangan.", task: "Urutannya merah, hijau, biru. 0 berarti tidak menyala, 255 menyala penuh.",
  display: pixel([255, 0, 0], "merah"), says: "Ini merah.",
  moves: [{ label: "Nyalakan hijau juga", next: () => ({
    feedback: "seen", ask: "Bilangannya jadi 255, 255, 0. Cahaya merah dan hijau yang bercampur terlihat kuning.", task: "Di layar yang bercampur adalah cahaya, jadi hasilnya lain dengan mencampur cat.",
    display: pixel([255, 255, 0], "kuning"), says: "Lho, jadi kuning!",
    moves: [{ label: "Buat warna lain", next: () => quiz(ribbons, "Lihat warna apa saja yang harus menyala. Isi 255 di urutannya: merah, hijau, biru. Sisanya 0.", ribbonRight) }],
  }) }],
});
function ribbon(wish: string, says: string, options: [Colour, string, string?, (readonly [string, string])?][]): Round {
  const [colour, name] = options.find(([, , miss]) => !miss)!;
  return { ask: `Satu piksel pita Moci masih hitam: 0, 0, 0. Dini mau piksel itu ${wish}.`, task: "Tiga bilangan mana yang dipakai? Urutannya merah, hijau, biru.", says, before: pixel([0, 0, 0], "hitam"), after: pixel(colour, name), found: `Untuk ${name}, bilangannya ${numbers(colour)}.`,
    choices: options.map(([value, seen, miss, belief]) => miss && belief ? wrong(numbers(value), miss, belief, { after: pixel(value, seen) }) : right(numbers(value))) };
}
const ribbons = [
  ribbon("hijau", "Pita hijau, yuk.", [[[255, 0, 0], "merah", "Yang menyala bilangan pertama, jadi merah.", order], [[0, 255, 0], "hijau"], [[0, 0, 255], "biru", "Yang menyala bilangan ketiga, jadi biru.", order]]),
  ribbon("putih, yaitu ketiga warnanya menyala penuh", "Kalau putih?", [[[255, 255, 255], "putih"], [[0, 0, 0], "hitam", "Tidak ada yang menyala, jadi tetap hitam.", light], [[255, 0, 0], "merah", "Baru merah yang menyala.", mix]]),
  ribbon("ungu, campuran merah dan biru", "Ungu cantik juga.", [[[0, 0, 255], "biru", "Baru biru yang menyala.", mix], [[255, 255, 0], "kuning", "Yang menyala merah dan hijau, jadi kuning.", order], [[255, 0, 255], "ungu"]]),
];
const ribbonRight = (now: Round): Experiment => ({ ask: now.found, task: "Tiga bilangan sudah cukup untuk warna satu piksel.", display: now.after, says: "Cantik!", moves: [{ label: "Bandingkan dua warna", next: () => why() }] });
function why(slip?: string): Experiment {
  const no = (label: string, miss: string) => ({ label, assessment: { thought: order[0], truth: order[1] }, next: () => why(miss) }), rows = sheet([["255, 0, 0", "merah"], ["0, 0, 255", "biru"]], [], ["Dua piksel"]);
  return {
    feedback: slip ? "wrong" : null, ask: slip ?? "Dua piksel ini sama-sama berisi satu 255 dan dua 0.", task: "Kenapa warnanya berbeda?", display: rows, says: slip ? "Bukan itu." : "Kenapa, ya?",
    moves: [
      no("Jumlahnya berbeda", "Dua-duanya berjumlah 255."), no("Yang terakhir lebih terang", "255 di urutan mana pun sama-sama menyala penuh."),
      { label: "Letak 255-nya berbeda", assessment: "correct", next: () => ({
        ask: "Bilangan pertama selalu untuk merah, kedua hijau, ketiga biru.", task: "Tiap bilangan memakai satu byte, jadi satu piksel berwarna di sini memakai tiga byte.", display: rows, says: "Urutannya penting.", complete: true,
      }) },
    ],
  };
}

/* 3. Twice as wide and twice as high, and what that takes. */

/** The new grid. Every part holds as many pixels as the old picture did. */
function grown(wide: number, high: number, times: number): Display {
  const w = wide*times, h = high*times, size = Math.min(26, 260/w, 164/h), left = 14, top = (180 - h*size)/2, x = left + w*size + 24;
  return { ...picture(<>
    {Array.from({ length: times*times }, (_, i) => {
      const column = i % times, row = Math.floor(i/times), px = left + column*wide*size, py = top + row*high*size;
      return <g key={i}>
        <rect x={px} y={py} width={wide*size} height={high*size} strokeWidth="4" fill={(column+row) % 2 ? "var(--accent)" : "var(--text)"} />
        <path d={`${Array.from({ length: wide-1 }, (_, n) => `M${px + (n+1)*size} ${py}v${high*size}`).join("")}${Array.from({ length: high-1 }, (_, n) => `M${px} ${py + (n+1)*size}h${wide*size}`).join("")}`} strokeWidth="1.5" />
      </g>;
    })}
    <text x={x} y="82" fontSize="34" fontWeight="bold" stroke="none">{w} × {h}</text>
    <text x={x} y="122" fontSize="26" stroke="none">{times > 1 ? `${times*times} × ${wide*high} piksel` : `${wide*high} piksel`}</text>
  </>, `Kisi ${w} kali ${h}, ${times > 1 ? `${times*times} bagian berisi ${wide*high} piksel` : `${wide*high} piksel`}.`), legend: [times > 1 ? "Gambar baru" : "Gambar sekarang"] };
}
function grow(wide: number, high: number, says: string, factors: [number, number, number]): Round {
  const now = wide*high;
  return { ask: `Gambar ini lebarnya ${wide} dan tingginya ${high}, jadi ${now} piksel. Lebar dan tingginya lalu dibuat dua kali.`, task: "Berapa piksel di gambar baru?", says, before: grown(wide, high, 1), after: grown(wide, high, 2),
    found: `${wide*2} × ${high*2} = ${now*4} piksel. Itu empat kali ${now}.`,
    choices: factors.map(times => times === 4 ? right(`${now*4} piksel`) : times === 2 ? wrong(`${now*2} piksel`, "Itu kalau cuma lebarnya atau cuma tingginya yang dua kali.", side) : wrong(`${now*8} piksel`, "Yang dua kali cuma lebar dan tinggi, jadi dua kali dua.", extra)) };
}
const bigger = () => quiz([grow(5, 4, "Biar lebih halus.", [2, 4, 8]), grow(3, 2, "Yang ini kecil.", [4, 8, 2]), grow(4, 4, "Yang ini persegi.", [8, 2, 4])], "Hitung lebar baru dan tinggi baru dulu. Lalu kalikan keduanya.", growRight);
const growRight = (now: Round): Experiment => ({ ask: now.found, task: "Hitung sendiri di kisi baru: ada empat bagian, dan tiap bagian sebanyak gambar lama.", display: now.after, says: "Pas empat!", moves: [{ label: "Hitung byte-nya", next: () => quiz(sizes, "Kalikan jumlah piksel dengan banyaknya bilangan tiap piksel. Satu bilangan satu byte.", sizeRight) }] });
function size(wide: number, high: number, each: 1 | 3, says: string, options: [number, string?, (readonly [string, string])?][]): Round {
  const count = wide*high, rows: [string, string][] = [["Jumlah piksel", String(count)], ["Bilangan tiap piksel", String(each)]];
  return { ask: `Gambar ${each === 3 ? "berwarna" : "abu-abu"} ${wide} × ${high} punya ${count} piksel. Tiap piksel menyimpan ${each === 3 ? "tiga bilangan" : "satu bilangan"}.`, task: "Satu bilangan satu byte. Berapa byte semuanya?", says,
    before: sheet(rows, [], ["Belum dikalikan"]), after: sheet([...rows, ["Semuanya", `${count*each} byte`]], [2], ["Sudah dikalikan"]), found: `${count} × ${each} = ${count*each} byte.`,
    choices: options.map(([value, miss, belief]) => miss && belief ? wrong(`${value} byte`, miss, belief) : right(`${value} byte`)) };
}
const sizes = [
  size(10, 8, 3, "Berwarna semua.", [[80, "Itu kalau satu piksel cuma satu bilangan.", three], [240], [83, "Tiga byte itu untuk tiap piksel, bukan sekali saja.", add]]),
  size(10, 8, 1, "Yang ini abu-abu.", [[80], [240, "Gambar abu-abu cuma menyimpan satu bilangan tiap piksel.", three], [81, "Satu byte itu untuk tiap piksel, bukan sekali saja.", add]]),
  size(6, 4, 3, "Kecil, tapi berwarna.", [[24, "Itu kalau satu piksel cuma satu bilangan.", three], [27, "Tiga byte itu untuk tiap piksel, bukan sekali saja.", add], [72]]),
];
const sizeRight = (now: Round): Experiment => ({ ask: `${now.found} Ini ukuran data mentahnya, yaitu semua bilangan ditulis satu per satu.`, task: "File foto di HP biasanya lebih kecil dari data mentahnya.", display: now.after, says: "Kok bisa lebih kecil?", complete: true });

/* 4. A new case: the raw size is the same, the file is not. */

const SKY: Colour[][] = Array.from({ length: 8 }, () => Array.from({ length: 10 }, (): Colour => [110, 180, 255]));
/** Every pebble another grey. The steps only have to keep neighbours apart. */
const STONES: Colour[][] = Array.from({ length: 8 }, (_, y) => Array.from({ length: 10 }, (_, x): Colour => {
  const value = 75 + (x*67 + y*101 + x*y*29) % 180;
  return [value, Math.round(value*.86), Math.round(value*.7)];
}));
const photos = (): Experiment => ({
  ask: "Kasus baru. Raka punya foto langit dan foto kerikil, sama-sama berwarna dan 10 × 8 piksel.", task: "Data mentahnya sama, 240 byte. Tapi file foto langit lebih kecil dari file foto kerikil.",
  display: { ...picture(<><Pixels rows={SKY} x={10} y={12} size={19} /><Pixels rows={STONES} x={220} y={12} size={19} /></>, "Foto langit satu warna. Foto kerikil banyak warna."), legend: ["Foto langit", "Foto kerikil"] }, says: "Padahal sama besar.",
  moves: [{ label: "Lihat cara menulisnya", next: () => ({
    feedback: "seen", ask: "Di foto langit, bilangan merah satu baris sama semua. HP bisa menulis “10 kali 110”.", task: "Semua piksel tetap bisa dibangun lagi. Ada juga cara yang membuang sedikit rincian.",
    display: lines([Array(10).fill(110)], ["Ditulis: 10 kali 110"]), says: "Hemat tulisan.",
    moves: [{ label: "Cek baris lain", next: () => quiz(shorts, "Cari bilangan yang sama dan berurutan. Makin panjang urutannya, makin ringkas tulisannya.", shortRight) }],
  }) }],
});
/** Numbers of a few rows of a picture, one box for each. */
function lines(rows: number[][], legend: string[], look?: number): Display {
  const top = (180 - rows.length*56 + 12)/2, wide = 384/rows[0]!.length;
  return { ...picture(<>{rows.map((line, row) => <g key={row} transform={`translate(30 ${top + row*56})`}>
    <text x="-16" y="31" fontSize="24" fontWeight="bold" stroke="none" textAnchor="middle">{row+1}</text>
    {line.map((value, i) => <g key={i} transform={`translate(${i*wide} 0)`}>
      <rect width={wide-3} height="44" rx="3" strokeWidth="2.5" fill={row === look ? "var(--tone-hint)" : "var(--text)"} />
      <text x={wide/2 - 1.5} y="30" fontSize={Math.min(22, wide*.49)} fontWeight="bold" stroke="none" textAnchor="middle">{value}</text>
    </g>)}
  </g>)}</>, rows.map((line, i) => `Baris ${i+1}: ${line.join(", ")}.`).join(" ")), legend };
}
/** The short way of writing a row: how often, then what. */
export const brief = (line: number[]) => line.reduce<[number, number][]>((runs, value) => {
  const last = runs.at(-1);
  if (last?.[1] === value) last[0]++; else runs.push([1, value]);
  return runs;
}, []);
function short(rows: number[][], says: string): Round {
  const lengths = rows.map(line => brief(line).length), best = lengths.indexOf(Math.min(...lengths)), text = brief(rows[best]!).map(([times, value]) => `${times} kali ${value}`).join(", ");
  return { ask: "Ini bilangan dari tiga baris sebuah foto abu-abu.", task: "Baris mana yang paling ringkas kalau ditulis dengan cara tadi?", says, before: lines(rows, ["Tiga baris foto"]), after: lines(rows, [`Baris ${best+1}: ${text}`], best), found: `Baris ${best+1} cukup ditulis “${text}”.`,
    choices: rows.map((_, i) => i === best ? right(`Baris ${i+1}`) : wrong(`Baris ${i+1}`, `Di baris ${i+1} bilangannya berganti terus, jadi harus ditulis satu per satu.`, repeat)) };
}
const shorts = [
  short([[12, 200, 45, 90, 180, 33, 7, 150], Array(8).fill(200), [0, 255, 0, 255, 0, 255, 0, 255]], "Yang mana, ya?"),
  short([[40, 40, 40, 40, 90, 90, 90, 90], [40, 90, 40, 90, 40, 90, 40, 90], [5, 6, 7, 8, 9, 10, 11, 12]], "Yang ini agak beda."),
  short([[255, 0, 255, 0, 255, 0, 255, 0], [10, 20, 30, 40, 50, 60, 70, 80], Array(8).fill(90)], "Sekali lagi."),
];
const shortRight = (now: Round): Experiment => ({ ask: now.found, task: "Banyaknya piksel tidak berkurang. Yang lebih pendek cuma tulisannya di file.", display: now.after, says: "Ringkas!", moves: [{ label: "Bandingkan file lain", next: () => quiz(causes, "Bandingkan jumlah pikselnya dulu, lalu bilangan tiap piksel. Kalau keduanya sama, lihat apakah bilangannya banyak yang berulang.", causeRight) }] });
const LABELS = ["Jumlah piksel", "Bilangan tiap piksel", "Bilangan yang berulang"];
type Photo = [name: string, size: string, kind: string, look: string];
function compare(ask: string, photos: [Photo, Photo], spot: 0 | 1 | 2, misses: string[], found: string, says: string): Round {
  const cards = (look?: number): Display => ({ ...picture(<>{photos.map(([name, ...facts], i) => <g key={i} transform={`translate(${4 + i*210} 6)`}>
    <rect width="202" height="168" rx="6" strokeWidth="3" fill="var(--text)" />
    <text x="12" y="31" fontSize="25" fontWeight="bold" stroke="none">{name}</text>
    {facts.map((fact, row) => <g key={row}>{row === look && <rect x="5" y={46 + row*40} width="192" height="36" rx="3" stroke="none" fill="var(--tone-hint)" />}<text x="12" y={73 + row*40} fontSize="25" stroke="none">{fact}</text></g>)}
  </g>)}</>, photos.map(([name, ...facts]) => `${name}: ${facts.join(", ")}.`).join(" ")), legend: ["Lebih kecil", "Lebih besar"] });
  return { ask, task: "Apa yang membuat ukuran file-nya berbeda?", says, before: cards(), after: cards(spot), found, choices: LABELS.map((label, i) => i === spot ? right(label) : wrong(label, misses[i]!, cause)) };
}
const causes = [
  compare("Foto langit dan foto kerikil tadi. File foto langit lebih kecil.", [["Langit", "10 × 8", "3 bilangan", "warna polos"], ["Kerikil", "10 × 8", "3 bilangan", "warna beragam"]], 2, ["Dua-duanya 10 × 8, jadi sama-sama 80 piksel.", "Dua-duanya berwarna, jadi tiga bilangan tiap piksel."], "Foto langit lebih banyak berulang, jadi tulisannya lebih ringkas.", "Kenapa, ya?"),
  compare("Raka memotret kerikil yang sama dua kali, dengan ukuran berbeda.", [["Foto A", "10 × 8", "3 bilangan", "warna beragam"], ["Foto B", "20 × 16", "3 bilangan", "warna beragam"]], 0, ["", "Dua-duanya berwarna, jadi tiga bilangan tiap piksel.", "Dua-duanya foto kerikil, sama-sama jarang berulang."], "Foto B punya empat kali lebih banyak piksel.", "Kerikil lagi."),
  compare("Foto kerikil 10 × 8 disimpan dua kali, abu-abu dan berwarna.", [["Abu-abu", "10 × 8", "1 bilangan", "terang beragam"], ["Berwarna", "10 × 8", "3 bilangan", "warna beragam"]], 1, ["Dua-duanya 10 × 8, jadi sama-sama 80 piksel.", "", "Dua-duanya foto kerikil, sama-sama jarang berulang."], "Yang berwarna menyimpan tiga bilangan tiap piksel, yang abu-abu satu.", "Warnanya dihapus."),
];
const causeRight = (now: Round): Experiment => ({ ask: now.found, task: "Saat foto dibuka, semua piksel dibangun lagi. Jadi data mentahnya tetap utuh besarnya, walau file-nya lebih kecil.", display: now.after, says: "Oh, dua ukuran!", complete: true });

export const SimpanFotoCoba = trials("coba", 1, paint, colours, bigger, photos);
