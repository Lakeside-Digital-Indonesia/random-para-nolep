import { trials } from "../../lessons/dasar";
import type { Experiment } from "../../lessons/Experiment";
import { path } from "./io-kejadian";

type Slip = [thought: string, truth: string, slip: string];

/** 1/4. The same three parts are offered for every place, so the right one moves along the row. */
const places: { ask: string; task: string; says: string; right: string; wrong: Record<string, Slip> }[] = [
  { ask: "Dari jari Dini sampai bunyi do, ada tiga bagian HP yang bekerja berurutan.", task: "Pilih bagian pertama, yang merasakan jari Dini.", says: "Mulai dari mana?",
    right: "Layar sentuh", wrong: {
      "Aplikasi piano": ["Bagian yang pertama merasakan jari Dini adalah aplikasi piano.", "Aplikasi tidak bisa merasakan jari. Ia baru bekerja sesudah layar sentuh mengirim sinyal.", "Aplikasi piano tidak bisa merasakan jari. Ia menunggu sinyal dari bagian lain."],
      Speaker: ["Bagian yang pertama merasakan jari Dini adalah speaker.", "Speaker hanya mengeluarkan bunyi. Yang merasakan jari adalah layar sentuh.", "Speaker hanya mengeluarkan bunyi. Ia tidak merasakan jari."],
    } },
  { ask: "Layar sentuh mengirim sinyal listrik: ada sentuhan di titik ini.", task: "Pilih bagian kedua, yang menentukan apa yang dilakukan HP.", says: "Terus ke mana?",
    right: "Aplikasi piano", wrong: {
      "Layar sentuh": ["Layar sentuh yang menentukan bahwa HP harus membunyikan do.", "Layar sentuh hanya melaporkan di mana jari menyentuh. Aplikasi piano yang tahu bahwa di titik itu ada tuts do.", "Layar sentuh hanya melaporkan letak sentuhan. Ia tidak tahu di situ ada tuts."],
      Speaker: ["Speaker yang menentukan bahwa HP harus membunyikan do.", "Speaker tidak memilih apa-apa. Ia berbunyi kalau disuruh aplikasi.", "Speaker tidak memilih apa-apa. Ia menunggu disuruh."],
    } },
  { ask: "Aplikasi piano menjalankan [instruksi]: bunyikan do.", task: "Pilih bagian ketiga, yang mengubah instruksi itu jadi bunyi.", says: "Satu lagi.",
    right: "Speaker", wrong: {
      "Layar sentuh": ["Bunyi do keluar dari layar sentuh.", "Layar sentuh merasakan jari dan menampilkan gambar. Bunyi keluar dari speaker.", "Layar sentuh merasakan jari dan menampilkan gambar. Bunyi keluar dari bagian lain."],
      "Aplikasi piano": ["Aplikasi piano sendiri yang mengeluarkan bunyi.", "Aplikasi hanya memberi instruksi. Yang bergetar dan mengeluarkan bunyi adalah speaker.", "Aplikasi hanya memberi instruksi. Bagian lain yang mengeluarkan bunyinya."],
    } },
];
const short = (name: string) => name.split(" piano")[0]!;
const row = (placed: number) => path(places.map(({ right }, i) => i < placed ? { name: short(right), found: "", live: true } : { name: "Bagian " + (i + 1) }));

function build(at: number, slip?: string): Experiment {
  if (at === places.length) return {
    ask: "Jalurnya lengkap: layar sentuh, aplikasi piano, lalu speaker.",
    task: "Yang masuk ke HP, seperti sentuhan, disebut [input]. Yang keluar dari HP, seperti bunyi, disebut [output].",
    display: row(at), says: "Masuk, lalu keluar.", complete: true,
  };
  const { ask, task, says, right, wrong } = places[at]!;
  return {
    // A right pick leads to the next question, which is not what the stamp is about.
    feedback: slip ? undefined : null,
    ask: slip ?? ask, task, display: row(at), says: slip ? "Bukan itu, ya." : says,
    moves: places.map(({ right: label }) => {
      const miss = wrong[label];
      if (!miss) return { label, assessment: "correct" as const, next: () => build(at + 1) };
      return { label, assessment: { thought: miss[0], truth: miss[1] }, next: () => build(at, miss[2]) };
    }),
  };
}

type Found = [word: string, told: string];
/** A part with what it shows when it passes on what it got, when it is the first that does not, and when nothing reaches it. */
type Part = { name: string; as: string; fine: Found; broken: Found; idle?: Found };
type Line = {
  parts: [Part, Part, Part];
  /** The case in one sentence, for the notes. */
  what: string;
  /** How the round opens: the first time, and after a miss. */
  opens: [string, string];
  says: string;
  /** Which part breaks first, round after round. A miss moves it, so the claim that was just explained is never the one left. */
  causes?: number[];
  done: (cause: number) => Experiment;
};
type Turn = { seen: number; misses: number; hinted?: boolean; slip?: string };

const foundAt = ({ parts }: Line, cause: number, i: number) => i < cause ? parts[i]!.fine : i === cause ? parts[i]!.broken : parts[i]!.idle!;
const shown = (line: Line, cause: number, seen: number, look = -1) =>
  path(line.parts.map(({ name }, i) => i < seen ? { name, found: foundAt(line, cause, i)[0], live: i < cause } : { name }), look);

/** The parts are opened from the front, one a press. Each one opened can be named as the place where the path breaks. */
function inspect(line: Line, { seen, misses, hinted, slip }: Turn): Experiment {
  const { parts, causes } = line, cause = causes ? causes[misses % causes.length]! : 2, broken = parts[cause]!;
  const go = (turn: Partial<Turn>) => () => inspect(line, { seen, misses, hinted, ...turn, slip: turn.slip });
  return {
    feedback: slip ? undefined : seen ? "seen" : null,
    ask: slip ?? (seen ? foundAt(line, cause, seen - 1)[1] : line.opens[misses ? 1 : 0]),
    task: !seen ? "Periksa jalurnya dari depan, mulai dari " + parts[0].as + "."
      : seen < 3 ? "Kalau jalurnya putus di sini, pilih itu. Kalau belum, periksa bagian berikutnya."
      : "Pilih bagian pertama yang membuat jalurnya putus.",
    display: shown(line, cause, seen, hinted && !seen ? 0 : -1), says: slip ? "Cek lagi." : seen ? "Hmm." : line.says,
    moves: [
      ...(seen < 3 ? [{ label: "Periksa " + parts[seen]!.as, next: go({ seen: seen + 1 }) }] : []),
      ...parts.slice(0, seen).map((part, i) => {
        const label = "Putus di " + part.as;
        if (i === cause) return { label, assessment: "correct" as const, next: () => line.done(cause) };
        const works = i < cause, told = foundAt(line, cause, i)[1];
        return { label, assessment: {
          thought: line.what + " Jalurnya putus di " + part.as + ".",
          truth: part.name + (works ? " masih meneruskan yang ia terima." : " tidak menerima apa-apa.") + " Yang pertama putus " + broken.as + ".",
        }, next: !causes ? go({ slip: told + " Jalurnya belum putus di sini." }) : (): Experiment => ({
          ask: told,
          task: (works ? "Bagian ini masih meneruskan yang ia terima." : "Bagian ini hanya menunggu, karena jalurnya sudah putus sebelum sampai ke sini.") + " Coba keadaan lain.",
          display: shown(line, cause, 3), says: "Oh, bukan di situ.",
          moves: [{ label: "Coba keadaan lain", next: go({ seen: 0, misses: misses + 1 }) }],
        }) };
      }),
      ...(causes && !seen && misses >= 2 && !hinted ? [{ label: "Minta petunjuk", assessment: "hint" as const, next: (): Experiment => ({
        ask: "Bagian yang pertama putus masih menerima sesuatu, tapi tidak meneruskannya.",
        task: "Kembali ke jalur. Periksa satu per satu dari depan, dan berhenti di bagian pertama yang tidak meneruskan.",
        display: shown(line, cause, 0, 0), says: "Dari depan, ya.",
        moves: [{ label: "Kembali ke jalur", next: go({ hinted: true }) }],
      }) }] : []),
    ],
  };
}

const phone: Line["parts"] = [
  { name: "Layar sentuh", as: "layar sentuh",
    fine: ["terasa", "Layar sentuh merasakan jari Dini dan mengirim sinyal listrik."],
    broken: ["tak terasa", "Layar sentuh tidak merasakan apa pun. Tidak ada sinyal yang dikirim."] },
  { name: "Aplikasi", as: "aplikasi",
    fine: ["bunyikan do", "Aplikasi piano menerima sinyal dan menjalankan instruksi: bunyikan do."],
    broken: ["menulis", "Yang terbuka aplikasi catatan. Ia menerima sinyal, lalu menulis huruf. Tidak ada instruksi untuk speaker."],
    idle: ["menunggu", "Aplikasi tidak menerima sinyal apa pun, jadi ia hanya menunggu."] },
  { name: "Speaker", as: "speaker",
    fine: ["berbunyi", "Speaker menerima instruksi dan berbunyi: do."],
    broken: ["bisu", "Speaker menerima instruksinya, tapi HP dibisukan. Ia tidak mengeluarkan bunyi."],
    idle: ["diam", "Speaker tidak menerima instruksi apa pun, jadi ia diam."] },
];
const working = (parts: Line["parts"]) => path(parts.map(({ name, fine }) => ({ name, found: fine[0], live: true })));

/** 2/4. The cause is known, the phone was muted. What is looked for is where on the path that shows, and what still works before it. */
const muted: Line = {
  parts: phone, what: "HP dibisukan dan tuts disentuh.", says: "Bunyinya hilang di mana?",
  opens: ["Dini membisukan HP, lalu menyentuh tuts. Tuts menyala, tapi senyap.", ""],
  done: () => ({
    ask: "Jalurnya putus di speaker. Layar sentuh dan aplikasi tetap bekerja.",
    task: "Tuts yang menyala adalah buktinya: sentuhan Dini sampai ke aplikasi. Yang hilang hanya bunyinya.",
    display: shown(muted, 2, 3), says: "Pantas tutsnya nyala.", complete: true,
  }),
};

/** 3/4. Other things that carry something into the phone or out of it. The part asked for changes sides after a miss. */
const pairs: { ask: string; role: "input" | "output"; parts: [string, string, string]; right: number; why: [string, string, string]; done: string; says: string }[] = [
  { ask: "Dini merekam suaranya dengan HP, lalu memutar rekamannya.", role: "input", parts: ["Mikrofon", "Aplikasi perekam", "Speaker"], right: 0, says: "Tes, tes.",
    why: ["", "Aplikasi perekam ada di dalam HP. Ia menerima sinyal dari mikrofon, lalu menyimpannya.", "Speaker mengeluarkan suara dari HP. Itu output."],
    done: "Mikrofon membawa suara Dini masuk ke HP, jadi ia input. Speaker mengeluarkannya lagi, jadi ia output." },
  { ask: "Dini memotret, lalu melihat fotonya di layar.", role: "output", parts: ["Kamera", "Aplikasi galeri", "Layar"], right: 2, says: "Cekrek.",
    why: ["Kamera membawa cahaya masuk ke HP. Itu input.", "Aplikasi galeri ada di dalam HP. Ia memilih foto yang ditampilkan, lalu layar yang mengeluarkannya.", ""],
    done: "Layar mengeluarkan gambar dari HP, jadi ia output. Kamera membawa cahaya masuk, jadi ia input." },
  { ask: "Ada pesan masuk dan HP bergetar. Dini menekan tombol samping, lalu getarnya berhenti.", role: "input", parts: ["Tombol samping", "Aplikasi pesan", "Penggetar"], right: 0, says: "Bergetar terus.",
    why: ["", "Aplikasi pesan ada di dalam HP. Ia menerima sinyal dari tombol, lalu menghentikan getarnya.", "Penggetar mengeluarkan getaran dari HP. Itu output."],
    done: "Tombol samping membawa tekanan jari masuk ke HP, jadi ia input. Penggetar mengeluarkan getaran, jadi ia output." },
];

function sort(misses: number): Experiment {
  const { ask, role, parts, right, why, done, says } = pairs[misses % pairs.length]!;
  const display = path(parts.map(name => ({ name: name.replace("Aplikasi ", "").replace(/^./, first => first.toUpperCase()), found: "" })));
  return {
    ask, task: "Pilih bagian yang menjadi " + role + ".", display, says,
    moves: parts.map((label, i) => i === right ? { label, assessment: "correct" as const, next: (): Experiment => ({
      ask: done, task: "Layar sentuh bisa dua-duanya: merasakan jari, dan menampilkan gambar.", display, says: "Masuk dan keluar.", complete: true,
    }) } : { label, assessment: { thought: ask + " " + label + " adalah " + role + ".", truth: why[i]! }, next: (): Experiment => ({
      ask: why[i]!, task: "Coba keadaan lain. Tanya dulu: bagian ini membawa sesuatu masuk ke HP, atau mengeluarkan sesuatu dari HP?",
      display, says: "Kebalik, ya?", moves: [{ label: "Coba keadaan lain", next: () => sort(misses + 1) }],
    }) }),
  };
}

/** 4/4. The screen is out of sight, so the same silence can come from any of the three parts. */
const unseen: Line = {
  parts: phone, what: "Tuts piano disentuh tanpa melihat layar, dan senyap.", says: "Kok sepi?", causes: [0, 1, 2],
  opens: ["Dini menyentuh tuts sambil menoleh ke jalan. Senyap, dan ia tidak melihat layarnya.", "Keadaan lain. Dini menyentuh tuts tanpa melihat layar, dan senyap lagi."],
  done: cause => ({
    ask: ["Layar sentuh tidak merasakan jari Dini, karena ia masih memakai sarung tangan.", "Yang terbuka aplikasi catatan, jadi sentuhan Dini menjadi huruf, bukan bunyi.", "Speaker menerima instruksinya, tapi HP masih dibisukan."][cause]!,
    task: "Tekan “Kasus bel”. " + ["Dini sudah melepas sarung tangan", "Dini sudah membuka aplikasi piano lagi", "Dini sudah mengembalikan HP supaya tidak dibisukan"][cause] + ", dan tutsnya berbunyi.",
    display: working(phone), says: "Bunyi lagi!",
    moves: [{ label: "Kasus bel", next: () => inspect(bell, { seen: 0, misses: 0 }) }],
  }),
};

/** A path without a phone: the reasoning is the same, the parts are not. */
const bell: Line = {
  parts: [
    { name: "Tombol bel", as: "tombol bel",
      fine: ["ditekan", "Tombol bel merasakan tekanan jari dan mengirim sinyal listrik."],
      broken: ["macet", "Tombol bel macet. Tekanan jari tidak mengubah apa-apa, jadi tidak ada sinyal yang dikirim."] },
    { name: "Kabel", as: "kabel",
      fine: ["tersambung", "Kabel tersambung. Sinyal dari tombol sampai ke kotak bel."],
      broken: ["putus", "Kabel putus di tengah. Sinyal dari tombol berhenti di situ."],
      idle: ["kosong", "Kabel tidak membawa apa-apa, karena tombol tidak mengirim sinyal."] },
    { name: "Kotak bel", as: "kotak bel",
      fine: ["berbunyi", "Kotak bel menerima sinyal dan berbunyi: ting tong."],
      broken: ["dimatikan", "Kotak bel menerima sinyal, tapi sakelarnya dimatikan. Ia tidak berbunyi."],
      idle: ["diam", "Kotak bel tidak menerima sinyal apa pun, jadi ia diam."] },
  ],
  what: "Tombol bel rumah ditekan, dan senyap.", says: "Belnya rusak?", causes: [1, 0, 2],
  opens: ["Di pagar rumah Dini ada tombol bel. Kabel menyambungkannya ke kotak bel di dalam rumah. Tombol ditekan, tapi senyap.", "Keadaan lain. Tombol bel ditekan, dan senyap lagi."],
  done: cause => ({
    ask: ["Tombolnya macet, jadi tidak ada sinyal yang dikirim sama sekali.", "Kabelnya putus, jadi sinyal dari tombol tidak sampai ke kotak bel.", "Kotak bel menerima sinyal, tapi sakelarnya dimatikan."][cause]!,
    task: "Tombol bel itu input, bunyi bel itu output. Bendanya lain, cara mencarinya sama: periksa dari depan, cari bagian pertama yang putus.",
    display: shown(bell, cause, 3), says: "Ketemu!", complete: true,
  }),
};

export const IoCoba = trials("coba", 1, () => build(0), () => inspect(muted, { seen: 0, misses: 0 }), () => sort(0), () => inspect(unseen, { seen: 0, misses: 0 }));
