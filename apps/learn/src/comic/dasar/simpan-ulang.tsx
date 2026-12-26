import { type Cases, right, wrong } from "../../lessons/kasus-ulang";
import { type Display, picture } from "../../lessons/Experiment";
import { history, type Moment } from "./simpan-kejadian";

const typed = ["Yang terakhir diketik pasti ada saat dibuka lagi.", "Yang ada adalah versi terakhir yang selesai disimpan."] as const;
const step = ["HP selalu mundur satu langkah saat mati.", "HP membuka versi terakhir yang selesai disimpan, berapa pun langkahnya."] as const;
const first = ["Judul yang pertama ditulis selalu aman.", "Judul pertama tertimpa begitu versi baru selesai disimpan."] as const;
const auto = ["Simpan otomatis aktif, jadi tidak ada yang bisa hilang.", "Yang ditulis sesudah penyimpanan terakhir bisa hilang."] as const;

const title = (word: string) => [word];
const log = (moments: Moment[]) => ({ before: history(moments, false), after: history(moments) });

const same = ["Gambar asli dan salinannya selalu ikut berubah bersama.", "Sesudah disalin, keduanya disimpan sendiri-sendiri."] as const;
const gone = ["Gambar asli hilang sesudah disimpan sebagai salinan.", "Simpan salinan membuat gambar baru. Yang asli tetap ada."] as const;
const over = ["Simpan dan Simpan salinan menghasilkan hal yang sama.", "Simpan menimpa gambar yang dibuka. Simpan salinan membuat gambar baru."] as const;
/** Two pictures in the storage. Without `hats` nobody has looked yet. */
function pair(hats?: string): Display {
  return { ...picture(<>{["A", "B"].map((name, i) => <g key={name} transform={`translate(${40 + i*190} 8)`}>
    <rect width="150" height="164" rx="8" strokeWidth="4" fill={hats ? "var(--text)" : "var(--accent)"} />
    <text x="16" y="36" fontSize="30" fontWeight="bold" stroke="none">{name}</text>
    {hats ? <>
      <image href="/foto/moci.png" x="28" y="52" width="100" height="100" />
      {hats.includes(name) && <path d="M44 66h74l-12-9V30H60v27Z" strokeWidth="4" fill="var(--signal)" />}
    </> : <text x="75" y="118" fontSize="74" fontWeight="bold" stroke="none" textAnchor="middle">?</text>}
  </g>)}</>, hats ? ["A", "B"].map(name => `Gambar ${name} ${hats.includes(name) ? "bertopi" : "tanpa topi"}.`).join(" ") : "Gambar A dan B belum dibuka."), legend: ["Gambar A", "Gambar B"] };
}

export const simpanCases: Cases = [
  {
    hint: "Cari jam terakhir Simpan selesai. Judul mana yang sudah ditulis pada jam itu?",
    same: { ask: "Foto dan judul mengikuti aturan yang sama.", task: "Yang muncul lagi adalah versi terakhir yang selesai disimpan.",
      lesson: ["Foto Moci", "bintang ikut", "kalau disimpan"], today: ["Judul gambar", "ikut kalau", "disimpan"] },
    variants: [
      { ask: "Judul Pagi diganti Sore, lalu tersimpan otomatis 16.10. Senja ditulis 16.12, lalu HP mati.", task: "Judul mana yang muncul lagi?", says: "Ganti judul terus.",
        ...log([{ did: "Simpan", at: "16.10", screen: title("Sore"), saved: title("Sore") }, { did: "Tulis", at: "16.12", screen: title("Senja"), saved: title("Sore") }, { did: "Mati", at: "16.13", screen: "mati", saved: title("Sore") }]),
        choices: [wrong("Pagi", "Pagi sudah tertimpa Sore jam 16.10.", first), right("Sore"), wrong("Senja", "Senja ditulis sesudah 16.10. HP mati sebelum menyimpan lagi.", typed)],
        found: "Judul Sore yang muncul.", why: "Apa yang menentukannya?",
        reasons: [wrong("HP mundur satu langkah", "Kalau Senja sempat tersimpan, yang muncul Senja.", step), wrong("Otomatis selalu aman", "Senja hilang walau simpan otomatisnya aktif.", auto), right("Simpan selesai 16.10")] },
      { ask: "Judulnya Sore. Senja ditulis 16.22, lalu tersimpan otomatis 16.25. Sesudah itu HP mati.", task: "Judul mana yang muncul lagi?", says: "Kali ini gimana?",
        ...log([{ did: "Tulis", at: "16.22", screen: title("Senja"), saved: title("Sore") }, { did: "Simpan", at: "16.25", screen: title("Senja"), saved: title("Senja") }, { did: "Mati", at: "16.26", screen: "mati", saved: title("Senja") }]),
        choices: [wrong("Pagi", "Pagi sudah lama tertimpa.", first), wrong("Sore", "Sore tertimpa saat Senja selesai disimpan 16.25.", step), right("Senja")],
        found: "Judul Senja yang muncul.", why: "Apa yang menentukannya?",
        reasons: [right("Simpan selesai 16.25"), wrong("Senja ditulis terakhir", "Ditulis terakhir saja belum cukup. Senja aman karena sudah disimpan.", typed), wrong("Otomatis selalu aman", "Kalau HP mati 16.24, Senja hilang.", auto)] },
      { ask: "Judul Pagi tersimpan 16.30. Sore ditulis 16.31, Senja 16.33, lalu HP mati.", task: "Judul mana yang muncul lagi?", says: "Dua kali ganti.",
        ...log([{ did: "Simpan", at: "16.30", screen: title("Pagi"), saved: title("Pagi") }, { did: "Tulis", at: "16.31", screen: title("Sore"), saved: title("Pagi") }, { did: "Tulis", at: "16.33", screen: title("Senja"), saved: title("Pagi") }]),
        choices: [right("Pagi"), wrong("Sore", "Sore juga ditulis sesudah 16.30, jadi belum tersimpan.", step), wrong("Senja", "Senja ditulis sesudah 16.30, jadi belum tersimpan.", typed)],
        found: "Judul Pagi yang muncul.", why: "Apa yang menentukannya?",
        reasons: [wrong("Judul pertama selalu aman", "Pagi muncul karena tersimpan 16.30, bukan karena ditulis pertama.", first), right("Simpan selesai 16.30"), wrong("HP mundur satu langkah", "Satu langkah sebelum Senja adalah Sore. Yang muncul Pagi.", step)] },
    ],
  },
  {
    hint: "Ikuti urutannya. Saat salinan B dibuat, apakah topinya sudah ada? Lalu apakah A disimpan?",
    same: { ask: "Simpan menimpa. Simpan salinan membuat gambar baru.", task: "Yang tersimpan mengikuti urutan tindakannya, bukan gambar yang terakhir terlihat.",
      lesson: ["Simpan edit:", "foto asli", "tertimpa"], today: ["Salin ke B:", "gambar A", "tetap ada"] },
    variants: [
      { ask: "Dini membuka gambar A dan menambah topi. Ia memilih Simpan salinan dengan nama B.", task: "Gambar mana yang bertopi?", says: "Topinya lucu.", before: pair(), after: pair("B"),
        choices: [wrong("A saja", "Topinya disimpan ke B. Gambar A tidak pernah ditimpa.", over), right("B saja"), wrong("A dan B", "A hanya berubah di layar. Yang disimpan adalah salinannya.", same)],
        found: "Hanya B yang bertopi. A tetap ada tanpa topi.", why: "Kenapa A tidak bertopi?",
        reasons: [right("A tidak pernah ditimpa"), wrong("A terhapus", "Gambar A masih ada, dan bisa dibuka.", gone), wrong("Topi hanya bisa sekali", "Topinya bisa ada di dua gambar kalau A juga disimpan.", same)] },
      { ask: "Dini menambah topi di A dan menekan Simpan. Sesudah itu ia membuat salinan B.", task: "Gambar mana yang bertopi?", says: "Simpan dulu.", before: pair(), after: pair("AB"),
        choices: [wrong("A saja", "B disalin dari A yang sudah bertopi.", gone), wrong("B saja", "Simpan menimpa A, jadi A juga bertopi.", over), right("A dan B")],
        found: "A dan B sama-sama bertopi.", why: "Kenapa keduanya bertopi?",
        reasons: [wrong("Salinan selalu ikut A", "Kalau A diubah sesudah ini, B tidak ikut berubah.", same), right("A disimpan, lalu disalin"), wrong("B menimpa A", "Salinan membuat gambar baru dan tidak menimpa A.", over)] },
      { ask: "Dini membuat salinan B dulu. Baru sesudah itu ia menambah topi di A dan menekan Simpan.", task: "Gambar mana yang bertopi?", says: "Salin dulu.", before: pair(), after: pair("A"),
        choices: [right("A saja"), wrong("B saja", "Yang diubah dan disimpan adalah A.", over), wrong("A dan B", "B dibuat sebelum topinya ada, dan tidak ikut berubah.", same)],
        found: "Hanya A yang bertopi.", why: "Kenapa B tidak bertopi?",
        reasons: [wrong("B sudah hilang", "Gambar B masih ada, tanpa topi.", gone), wrong("Salinan tidak bisa diubah", "B bisa diubah sendiri kalau dibuka.", same), right("B dibuat sebelum topi")] },
    ],
  },
];
