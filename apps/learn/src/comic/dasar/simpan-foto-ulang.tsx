import { type Display, picture } from "../../lessons/Experiment";
import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { type Colour, shade } from "./simpan-foto-kejadian";

const order = ["Urutan tiga bilangan warna tidak berpengaruh.", "Bilangan pertama merah, kedua hijau, ketiga biru."] as const;
const mix = ["Satu warna selalu cukup dengan satu bilangan yang menyala.", "Warna campuran didapat dari beberapa bilangan yang menyala."] as const;
const full = ["Bilangan 255 selalu berarti merah.", "255 berarti menyala penuh. Warnanya ditentukan urutannya."] as const;
const where = ["Letak piksel menentukan warnanya.", "Warna piksel ditentukan oleh bilangannya."] as const;
const side = ["Lebar dan tinggi dua kali berarti pikselnya dua kali.", "Pikselnya lebar kali tinggi. Dua kali dua jadi empat kali."] as const;
const all = ["Mengubah satu sisi melipatgandakan sisi lainnya juga.", "Hitung lebar dan tinggi yang baru, lalu kalikan."] as const;
const add = ["Ukuran baru didapat dengan menambah, bukan mengalikan.", "Hitung lebar dan tinggi yang baru, lalu kalikan."] as const;

const NAMES = new Map<string, string>([["255, 0, 0", "merah"], ["0, 255, 0", "hijau"], ["0, 0, 255", "biru"], ["255, 255, 0", "kuning"], ["255, 0, 255", "ungu"], ["255, 255, 255", "putih"]]);
const GOOD: Colour[] = [[255, 0, 0], [255, 255, 0], [0, 255, 0]];
/** Three pixels under each other, with their numbers and the name of what is seen. */
function lights(colours: Colour[], legend: string, look: number): Display {
  return { ...picture(<>{colours.map((colour, i) => <g key={i} transform={`translate(6 ${6 + i*58})`}>
    <rect width="408" height="52" rx="5" strokeWidth={i === look ? 5 : 2.5} fill={i === look ? "var(--tone-hint)" : "var(--text)"} />
    <rect x="8" y="7" width="38" height="38" strokeWidth="3" fill={shade(colour)} />
    <text x="60" y="35" fontSize="24" stroke="none">{i+1}</text>
    <text x="88" y="35" fontSize="26" fontWeight="bold" stroke="none">{colour.join(", ")}</text>
    <text x="398" y="35" fontSize="25" stroke="none" textAnchor="end">{NAMES.get(colour.join(", "))}</text>
  </g>)}</>, colours.map((colour, i) => `Baris ${i+1}: ${colour.join(", ")}, ${NAMES.get(colour.join(", "))}.`).join(" ")), legend: Array.of(legend) };
}
function traffic(row: 0 | 1 | 2, now: Colour, says: string, options: [Colour, string?, (readonly [string, string])?][], reasons: Choice[]): Variant {
  const goal = GOOD[row]!, name = (colour: Colour) => NAMES.get(colour.join(", "))!, drawn = (colour: Colour) => GOOD.map((one, i) => i === row ? colour : one);
  return { ask: `Raka menggambar lampu lalu lintas dari tiga piksel. Piksel di baris ${row+1} harusnya ${name(goal)}, tapi terlihat ${name(now)}.`, task: "Bilangannya diganti jadi apa?", says, before: lights(drawn(now), `Baris ${row+1} keliru`, row), after: lights(drawn(goal), "Sesudah diganti", row),
    found: `Baris ${row+1} sekarang ${name(goal)}.`, why: "Kenapa bilangan itu?", reasons,
    choices: options.map(([colour, miss, belief]) => miss && belief ? wrong(colour.join(", "), miss, belief, { found: `Baris ${row+1} jadi ${name(colour)}.`, after: lights(drawn(colour), "Sesudah diganti", row) }) : right(colour.join(", "))) };
}
function board(change: string, wide: number, high: number, says: string, own: Pick<Variant, "choices" | "reasons">): Variant {
  const rows = (w: number, h: number): [string, string][] => [["Lebar", `${w} piksel`], ["Tinggi", `${h} piksel`], ["Data mentah", `${w*h} byte`]];
  return { ask: `Papan toko 6 × 4 piksel, satu byte tiap piksel. ${change}`, more: "Data mentahnya tadi 24 byte.", task: "Jadi berapa?", says, before: sheet(rows(6, 4), [], ["Papan sekarang"]), after: sheet(rows(wide, high), [2], ["Papan baru"]), found: `${wide} × ${high} = ${wide*high} byte.`, why: "Dari mana angka itu?", ...own };
}

export const simpanFotoCases: Cases = [
  {
    hint: "Urutannya merah, hijau, biru. Kuning didapat kalau merah dan hijau menyala bersama.",
    same: { ask: "Pita Moci dan lampu lalu lintas memakai aturan yang sama.", more: "Tiap [piksel] berisi tiga bilangan, dan urutannya menentukan warna mana yang menyala.", lesson: ["Pita", "merah, hijau,", "biru"], today: ["Lampu", "tiga piksel", "berwarna"] },
    variants: [
      traffic(0, [0, 0, 255], "Kok berhenti biru?", [[[0, 255, 0], "Bilangan kedua untuk hijau.", order], [[255, 0, 0]], [[255, 255, 255], "Ketiganya menyala, jadi putih.", mix]],
        [wrong("Baris 1 selalu merah", "Baris cuma menunjuk letaknya. Warnanya dari bilangan.", where), wrong("255 selalu merah", "255 di urutan ketiga tadi terlihat biru.", full), right("Bilangan pertama merah")]),
      traffic(1, [255, 0, 0], "Merahnya dua.", [[[255, 255, 0]], [[0, 255, 0], "Cuma hijau yang menyala.", mix], [[255, 0, 255], "Yang menyala merah dan biru, jadi ungu.", order]],
        [right("Merah dan hijau menyala"), wrong("Bilangan kedua kuning", "Bilangan kedua untuk hijau. Kuning itu campuran.", order), wrong("Baris 2 selalu kuning", "Baris cuma menunjuk letaknya. Warnanya dari bilangan.", where)]),
      traffic(2, [255, 255, 0], "Boleh jalan, nggak?", [[[255, 0, 0], "Bilangan pertama untuk merah.", order], [[0, 0, 255], "Bilangan ketiga untuk biru.", order], [[0, 255, 0]]],
        [wrong("Bilangan ketiga hijau", "Bilangan ketiga untuk biru.", order), right("Hanya hijau yang menyala"), wrong("255 selalu hijau", "255 di urutan pertama terlihat merah.", full)]),
    ],
  },
  {
    hint: "Hitung lebar dan tinggi papan baru dulu. Kalikan keduanya, lalu satu piksel satu byte.",
    same: { ask: "Gambar Moci dan papan toko sama-sama dihitung dari lebar kali tinggi.", more: "Ini ukuran data mentah. File yang menyimpan [piksel] itu bisa lebih kecil.", lesson: ["Moci", "5 × 4 jadi", "10 × 8"], today: ["Papan toko", "6 × 4", "diperbesar"] },
    variants: [
      board("Lebar dan tingginya dibuat dua kali.", 12, 8, "Tokonya makin besar.", {
        choices: [wrong("48 byte", "Itu kalau cuma satu sisi yang dua kali.", side), right("96 byte"), wrong("28 byte", "Lebar dan tingginya dikalikan dua, bukan ditambah dua.", add)],
        reasons: [right("12 × 8"), wrong("24 × 2", "Dua sisi yang berubah, jadi dua kali dua.", side), wrong("24 + 4", "Pikselnya dikalikan, bukan ditambah.", add)] }),
      board("Lebarnya dibuat dua kali, tingginya tetap.", 12, 4, "Memanjang, ya.", {
        choices: [wrong("96 byte", "Tingginya tetap 4, jadi cuma dua kali.", all), wrong("30 byte", "Lebarnya dikalikan dua, bukan ditambah.", add), right("48 byte")],
        reasons: [wrong("12 × 8", "Tingginya tidak berubah.", all), right("12 × 4"), wrong("24 + 6", "Tiap baris bertambah 6 piksel, dan barisnya ada 4.", add)] }),
      board("Lebar dan tingginya dibuat tiga kali.", 18, 12, "Sekalian yang besar.", {
        choices: [right("216 byte"), wrong("72 byte", "Itu kalau cuma satu sisi yang tiga kali.", side), wrong("144 byte", "Itu enam kali. Tiga kali tiga jadi sembilan kali.", add)],
        reasons: [wrong("24 × 3", "Dua sisi yang berubah, jadi tiga kali tiga.", side), wrong("24 × 6", "Tiga kali tiga itu sembilan, bukan enam.", add), right("18 × 12")] }),
    ],
  },
];
