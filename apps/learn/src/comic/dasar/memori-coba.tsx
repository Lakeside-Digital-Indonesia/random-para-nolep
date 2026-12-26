import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tell } from "../../Istilah";
import { type Display, type Experiment, type Marks, picture, spaces } from "../../lessons/Experiment";
import { Inside } from "../../ui/art";
import { ActionButton } from "../../ui/controls/Action";
import { Drawing } from "../Props";
import css from "./memori-dalam.module.css";
import type { trials } from "../../lessons/dasar";

const initial = "KKKMMFF";

const names = { K: "Kamera", M: "Musik", F: "Foto", G: "Game", A: "Peta", B: "Jadwal", P: "Panggilan" };
type Code = keyof typeof names;

/** The drawing is hidden from screen readers, so its label has to carry the same counts. */
function board(work: string, disk: string, capacity = 8, marks: Marks = {}) {
  const codes = (row: string) => [...new Set(row)] as Code[];
  const count = (row: string) => codes(row).map(code => names[code] + " " + (row.split(code).length-1));
  const { freed = 0, waiting = "" } = marks, over = work.length + waiting.length - capacity;
  return { ...spaces(work, disk, capacity, marks),
    label: "RAM " + capacity + " kotak. " + [...count(work), "Kosong " + (capacity-work.length)].join(", ") + ". " +
      (freed ? "Baru kosong " + freed + ". " : "") + (over > 0 ? "Belum muat " + count(waiting) + ", kurang " + over + ". " : "") +
      "Simpan. " + codes(disk).map(code => names[code]).join(", ") + ".",
    legend: [...codes(work + waiting + disk).map(code => code + " " + names[code]), ...(freed && !waiting ? ["+ Baru kosong"] : [])] };
}

export function predict(): Experiment {
  return {
    feedback: "guess",
    ask: "Game perlu 4 kotak RAM. Kata AI, cukup hentikan musik.",
    more: "Hitung kotak M di baris atas.", task: "Kalau musik berhenti, berapa kotak yang kosong?",
    display: board(initial, "F"), says: "1 kotak RAM kosong.",
    moves: [
      ...[3, 4].map(n => ({
        label: n + " kotak", next: () => testClaim(n),
        assessment: n === 3 ? "correct" as const : {
          thought: "Setelah musik dihentikan, RAM akan sisa 4 kotak.",
          truth: "Sisa awal 1. Musik melepas 2 kotak, jadi hanya ada 3.",
        },
      })),
      { label: "Cek pemakaian", next: () => ({
        ask: "Di baris RAM, tiap huruf berarti satu kotak terpakai. Ada 3 K, 2 M dan 2 F.",
        more: "F di baris Simpan adalah foto asli. Saat menghitung RAM, cukup lihat baris atas.",
        display: board(initial, "F"), says: "Totalnya delapan.",
        moves: [{ label: "Buat dugaan", next: predict }],
      }) },
    ],
  };
}

/** The guess is judged when the music has stopped, not when it is made. */
function testClaim(n: number): Experiment {
  return {
    feedback: "guess",
    ask: "Dugaanmu " + n + " kotak. Musik masih menyala.",
    task: "Tekan “Hentikan musik”, dan perhatikan dua kotak M di baris atas.",
    display: board(initial, "F"), says: "Kita buktikan.",
    moves: [{ label: "Hentikan musik", next: () => ({
      feedback: n === 3 ? "right" : "wrong",
      ask: "Dugaanmu " + n + " kotak. Sekarang tersisa 1 + 2 = 3 kotak RAM.",
      more: "Dua kotak musik kini kosong.", task: "Coba buka game yang perlu 4 kotak.",
      display: board("KKKFF", "F", 8, { freed: 2 }), says: "Musik berhenti.",
      moves: [{ label: "Buka game", next: () => launch(true, false) }],
    }) }],
  };
}

/** Nothing is marked here: which boxes came free is the next question. */
function adjust(camera: boolean, music: boolean): Experiment {
  const work = (camera ? "KKK" : "") + (music ? "MM" : "") + "FF";
  return {
    ask: "Buka game sambil melihat foto. Game perlu 4 kotak RAM.",
    more: "Sekarang ada " + (8-work.length) + " kotak kosong.", task: "Atur kamera dan musik, lalu tekan “Buka game”.",
    display: board(work, "F"), says: "Coba atur sendiri.",
    moves: [
      { label: camera ? "Tutup kamera" : "Buka kamera", next: () => adjust(!camera, music) },
      { label: music ? "Hentikan musik" : "Putar musik", next: () => adjust(camera, !music) },
      { label: "Buka game", next: () => launch(camera, music) },
    ],
  };
}

function launch(camera: boolean, music: boolean): Experiment {
  if (camera) return {
    feedback: "seen", mood: "Kaget",
    ask: music ? "Game kurang 3 kotak. Hanya 1 yang kosong." : "Game kurang satu kotak. Tersedia 3 dari 4.",
    ...(music ? { task: "Ubah aplikasi yang aktif lalu coba lagi." } : { more: "Musik sudah berhenti, tapi game belum muat.", task: "Coba atur aplikasi lain." }),
    display: withInside(board(music ? initial : "KKKFF", "F", 8, { waiting: "GGGG" })), says: "Belum muat.",
    moves: [
      { label: "Mulai dari awal", next: () => adjust(true, true) },
      { label: "Atur aplikasi", next: () => adjust(true, music) },
    ],
  };
  return evidence(music);
}

/** Asked while the freed boxes are still empty. The sum, and the marks on those boxes, come only after the answer. */
function evidence(music: boolean): Experiment {
  const work = music ? "MMFF" : "FF", display = board(work, "F");
  const again = [{ label: "Periksa lagi", next: () => evidence(music) }];
  return {
    feedback: "seen",
    ask: "Kamera sudah ditutup. Sekarang game muat.",
    more: "Sebelum game dibuka, cari buktinya.", task: "Apa yang berubah karena kamera ditutup?",
    display, says: "Kok sekarang bisa?",
    moves: [
      { label: "Foto tersimpan hilang", assessment: {
        thought: "Game muat karena menutup kamera menghapus foto tersimpan.",
        truth: "Kamera melepas 3 kotak RAM. F di penyimpanan tetap ada.",
      }, next: () => ({
        ask: "Lihat baris Simpan. Foto (F) masih ada.",
        more: "Kamera tidak memakai baris Simpan.", task: "Periksa baris satunya.",
        display: board(work, "F", 8, { lookSaved: true }), says: "Fotonya aman.", moves: again,
      }) },
      { label: "RAM jadi lebih besar", assessment: {
        thought: "Game muat karena menutup kamera menambah ukuran RAM.",
        truth: "RAM tetap 8 kotak. Tiga kotak bekas kamera sekarang kosong.",
      }, next: () => ({
        ask: "Hitung semua kotak di baris RAM, termasuk yang kosong.",
        more: "Jumlahnya tetap 8. Yang berubah adalah isinya.",
        display, says: "Masih delapan.", moves: again,
      }) },
      { label: "3 kotak RAM jadi kosong", assessment: "correct", next: () => ({
        ask: music ? "Ada 1 kotak kosong ditambah 3 bekas kamera, jadi 4." : "Ada 1 kotak kosong, ditambah 2 bekas musik dan 3 bekas kamera, jadi 6.",
        more: "Game perlu 4 kotak. Foto tersimpan tidak berubah.",
        display: board(work, "F", 8, { freed: music ? 3 : 5 }), says: "Sekarang cukup!", moves: [{ label: "Jalankan game", next: () => ({
          feedback: "seen", mood: "Senang",
          ask: music ? "Game (G) memakai 4 kotak. Foto dan musik tetap terbuka." : "Game (G) memakai 4 kotak. Foto tetap terbuka.",
          more: "Menghentikan musik saja tadi masih kurang satu kotak.", task: "Sekarang coba situasi lain.",
          display: board(music ? "GGGGMMFF" : "GGGGFF", "F"), says: "Game jalan!",
          moves: [{ label: "Coba panggilan", next: () => call(0) }],
        }) }],
      }) },
    ],
  };
}

/** Boxes used by the map (A) and the schedule (B). The answer changes sides, so a miss never leaves it as the only button left. */
const rounds = [{ A: 3, B: 2 }, { A: 2, B: 4 }, { A: 4, B: 2 }];
const CALL = 6, ROOM = 10, MUSIC = "MM";
type Page = "A" | "B";
const roundAt = (misses: number) => {
  const use = rounds[misses % rounds.length]!;
  return { use, work: "A".repeat(use.A) + "B".repeat(use.B) + MUSIC, free: ROOM - use.A - use.B - MUSIC.length };
};
const nameOf = (page: Page) => names[page].toLowerCase();
const otherOf = (page: Page): Page => page === "A" ? "B" : "A";

function call(misses: number, marked = false): Experiment {
  const { work } = roundAt(misses);
  return {
    ask: "Dini membuka peta dan jadwal. Panggilan video perlu 6 kotak RAM, dan musik harus tetap menyala.",
    task: "Tutup peta atau jadwal supaya panggilan muat.",
    display: board(work, "F", ROOM, { look: marked ? "M" : "" }), says: marked ? "Musik harus hidup." : "Ada panggilan!",
    moves: [
      ...(["A", "B"] as const).map(page => ({ label: "Pilih " + nameOf(page) + " (" + page + ")", next: () => prove(misses, marked, page) })),
      ...(misses >= 2 && !marked ? [{ label: "Minta petunjuk", assessment: "hint" as const, next: () => hint(misses) }] : []),
    ],
  };
}

function hint(misses: number): Experiment {
  const { work, free } = roundAt(misses);
  return {
    ask: "Ada " + free + " kotak kosong. Panggilan perlu 6. Berapa yang masih kurang?",
    task: "Tandai musik agar tetap menyala, lalu bandingkan jumlah kotak peta dan jadwal.",
    display: board(work, "F", ROOM, { look: "AB" }), says: "Ingat tujuanmu.",
    moves: [{ label: "Tandai musik", next: () => call(misses, true) }],
  };
}

/** The evidence comes before anything is closed. `slip` says what was wrong with the reason just picked. */
function prove(misses: number, marked: boolean, page: Page, slip?: string): Experiment {
  const { use, work, free } = roundAt(misses), name = nameOf(page), order = page === "A" ? "pertama" : "terakhir";
  const again = (why: string) => () => prove(misses, marked, page, why);
  return {
    ask: slip ?? "Kamu memilih " + name + ". Belum ada yang ditutup.",
    task: slip ? "Lihat baris RAM lagi, bukti mana yang kamu pakai?" : "Bukti mana yang kamu pakai untuk mengecek ruangnya?",
    display: board(work, "F", ROOM, { look: page }), says: "Buktinya apa?",
    moves: [
      { label: "Yang dibuka " + order + " pasti berat", assessment: {
        thought: names[page] + " paling berat karena dibuka " + order + ".",
        truth: "Urutan membuka tidak menentukan ukuran. Hitung kotak yang dipakai.",
      }, next: again("Yang dibuka " + order + " belum tentu berat.") },
      { label: "Peta dan jadwal sama besar", assessment: {
        thought: "Menutup peta atau jadwal memberi ruang yang sama banyak.",
        truth: "Peta memakai " + use.A + " kotak, jadwal " + use.B + ". Ruang yang kosong berbeda.",
      }, next: again("Peta dan jadwal tidak sama besar.") },
      // Counting is the way to check, also when the count says that this page is not enough. So it gets no verdict yet.
      { label: free + " kosong + " + use[page] + " dari " + name, next: () => decide(misses, marked, page) },
    ],
  };
}

/** Whoever counts can still change their mind here, and that is no mistake. */
function decide(misses: number, marked: boolean, page: Page): Experiment {
  const { use, work, free } = roundAt(misses), name = nameOf(page), other = otherOf(page), room = free + use[page];
  const rest = other.repeat(use[other]) + MUSIC;
  return {
    feedback: "guess",
    ask: "Ada " + free + " kotak kosong dan " + name + " memakai " + use[page] + ". Panggilan perlu 6.",
    more: "Cukup atau belum?", task: "Tutup " + name + ", atau pilih yang lain.",
    display: board(work, "F", ROOM, { look: page }), says: "Hitung dulu.",
    moves: [
      room >= CALL ? { label: "Tutup " + name, assessment: "correct", next: () => ({
        ask: free + " + " + use[page] + " = " + room + ". Panggilan video (P) muat. Musik dan " + nameOf(other) + " tetap terbuka.",
        more: "Ukuran tiap aplikasi bisa berubah. Periksa pemakaian RAM sebelum memilih yang ditutup.",
        display: board(rest + "P".repeat(CALL), "F", ROOM), says: "Halo, Moci!", complete: true,
      }) } : { label: "Tutup " + name, assessment: {
        thought: "Menutup " + name + " yang memakai " + use[page] + " kotak cukup untuk panggilan video.",
        truth: "Dari " + free + " kotak kosong, " + name + " hanya menambah " + use[page] + ". Panggilan perlu 6.",
      }, next: () => ({
        ask: names[page] + " ditutup. RAM kosong " + free + " + " + use[page] + " = " + room + " kotak.",
        more: "Panggilan perlu 6.", task: "Coba lagi dengan pemakaian yang berbeda.",
        display: board(rest, "F", ROOM, { waiting: "P".repeat(CALL) }), says: "Masih kurang.",
        moves: [{ label: "Coba lagi", next: () => call(misses+1, marked) }],
      }) },
      { label: "Pilih yang lain", next: () => call(misses, marked) },
    ],
  };
}

function photo(): Experiment {
  const truth = "Galeri menyalin foto ke RAM. Foto asli tetap ada di penyimpanan.";
  const pick = (label: string, thought: string, ask: string) => ({ label, assessment: { thought, truth }, next: () => copied(ask) });
  return {
    ask: "Kotak kerja tadi disebut [RAM]. Foto Moci (F) ada di penyimpanan.",
    task: "Apa yang terjadi pada F saat galeri membuka fotonya?",
    display: board("KKKMM", "F"), says: "Aku pilih Moci.",
    moves: [
      pick("Pindah ke RAM", "Membuka foto memindahkan foto dari penyimpanan ke RAM.", "F di baris Simpan masih ada, jadi fotonya tidak pindah. Yang ada di RAM adalah salinannya."),
      { label: "Disalin ke RAM", assessment: "correct", next: () => copied("F di baris Simpan masih ada. RAM mendapat salinannya.") },
      pick("Tetap di Simpan saja", "Foto bisa dilihat tanpa memakai RAM.", "Galeri memakai RAM untuk menampilkan foto. F di baris Simpan juga masih ada."),
    ],
  };
}

function copied(ask: string): Experiment {
  return {
    ask, more: "Fotonya sama, tapi memakai 1 kotak di Simpan dan 2 kotak di RAM.", task: "Kenapa bisa beda?",
    display: board("KKKMMFF", "F"), says: "Kok jadi dua?",
    moves: [{ label: "Lihat satu baris foto", next: row }],
  };
}

const BLACK = 5, WHITE = 3, DOTS = BLACK + WHITE;
/** One line of a picture, short as it is stored and in full as the screen needs it. */
function line(open: boolean): Display {
  return { ...picture(<>
    <text x="4" y="55" fontWeight="bold" stroke="none" fontSize="25">RAM</text>
    <text x="4" y="139" fontWeight="bold" stroke="none" fontSize="19">Simpan</text>
    {open ? Array.from({ length: DOTS }, (_, i) =>
      <rect key={i} x={87 + i*41} y="31" width="29" height="29" fill={i < BLACK ? "var(--ink-strong)" : "var(--text)"} />)
      : <><rect x="84" y="16" width="322" height="60" rx="5" strokeDasharray="7 6" fill="var(--text)" />
        <text x="245" y="58" fontSize="34" fontWeight="bold" stroke="none" textAnchor="middle">?</text></>}
    {[[BLACK, "hitam"], [WHITE, "putih"]].map(([n, name], i) => <g key={name} transform={`translate(${84 + i*166} 100)`}>
      <rect width="156" height="62" rx="5" fill="var(--signal)" />
      <text x="78" y="42" fontSize="32" fontWeight="bold" stroke="none" textAnchor="middle">{n} {name}</text>
    </g>)}
  </>, "Simpan. Catatan 5 hitam dan 3 putih. RAM. " + (open ? "8 titik, 5 hitam lalu 3 putih." : "Belum diisi.")),
    legend: ["Satu baris foto"] };
}

function row(): Experiment {
  return {
    feedback: "guess",
    ask: "Baris ini disimpan singkat sebagai 5 hitam lalu 3 putih.",
    more: "Layar perlu setiap titiknya di RAM.", task: "Berapa titik yang ditulis?",
    display: line(false), says: "Titiknya kecil banget.",
    moves: [2, BLACK, DOTS].map(n => ({
      label: n + " titik", next: () => unpacked(n),
      assessment: n === DOTS ? "correct" as const : {
        thought: "Baris foto yang disimpan sebagai 5 hitam dan 3 putih menjadi " + n + " titik di RAM.",
        truth: "Semua titik ditulis satu per satu, jadi 5 + 3 = 8.",
      },
    })),
  };
}

function unpacked(n: number): Experiment {
  return {
    ask: "Dugaanmu " + n + ". Di RAM ada 5 + 3 = 8 titik, dari dua catatan yang tersimpan.",
    more: "Karena itu foto bisa perlu ruang lebih besar saat dibuka. Selisihnya berbeda untuk tiap foto.",
    display: line(true), says: "Oh, dijabarkan!", complete: true,
  };
}

type Look = "asli" | "kumis" | "pita";
const looks: Record<Look, string> = { asli: "asli", kumis: "berkumis", pita: "berpita" };
function moci(look: Look) {
  return <>
    <rect width="150" height="150" rx="6" fill="var(--text)" />
    <image href="/foto/moci.png" x="5" y="5" width="140" height="140" />
    {look !== "asli" && <path d="M79 69c-6-7-15-5-19 0-3 4-8 4-12 1 3 10 21 13 31 5 10 8 28 5 31-5-4 3-9 3-12-1-4-5-13-7-19 0Z" fill="var(--ink-strong)" strokeWidth="1" />}
    {look === "pita" && <path d="M106 30l-22-13v26zl22-13v26zM100 24h12v12h-12z" strokeWidth="3" fill="var(--signal)" />}
  </>;
}
/** The copy being worked on beside the one that was saved. */
function copies(work: Look | null, saved: Look): Display {
  return { ...picture(<>
    {[work, saved].map((look, i) => <g key={i} transform={`translate(${30 + i*210} 5)`}>
      {look ? moci(look) : <rect width="150" height="150" rx="6" strokeDasharray="9 7" fill="var(--text)" />}
    </g>)}
  </>, "Foto di RAM " + (work ? looks[work] : "tidak ada") + ". Foto di Simpan " + looks[saved] + "."),
    legend: ["RAM " + (work ? looks[work] : "kosong"), "Simpan " + looks[saved]], view: "0 0 420 160" };
}

/** After a miss the saved photo is another one, so the answer changes sides. */
const edits: { saved: Look; work: Look; ask: string; lost: string }[] = [
  { saved: "asli", work: "kumis", ask: "Dini menggambar kumis pada Moci. Ia belum menyimpannya.", lost: "Kumisnya" },
  { saved: "kumis", work: "pita", ask: "Foto berkumis sudah disimpan. Dini menambah pita dan belum menyimpannya.", lost: "Pitanya" },
];
function edit(misses = 0): Experiment {
  const { saved, work, ask } = edits[misses % edits.length]!;
  const options: Look[] = misses % 2 ? [saved, work] : [work, saved];
  return {
    ask, more: "Tidak ada simpan otomatis.", task: "Kalau HP mati sekarang, foto mana yang terbuka nanti?",
    display: copies(work, saved), says: "Lucu, kan?",
    moves: options.map(look => ({ label: "Foto " + looks[look], next: () => restart(misses, look) })),
  };
}

function restart(misses: number, look: Look): Experiment {
  const { saved, work, lost } = edits[misses % edits.length]!, right = look === saved;
  return {
    feedback: "guess",
    ask: "HP mati, lalu dinyalakan lagi. Dugaanmu foto " + looks[look] + ".",
    more: "RAM kehilangan isinya karena tidak ada listrik.", task: "Buka fotonya untuk mengecek.",
    display: copies(null, saved), says: "Semoga masih ada.",
    moves: [{ label: "Buka foto", assessment: right ? "correct" : {
      thought: "Sesudah HP mati, foto " + looks[work] + " yang belum disimpan masih ada.",
      truth: "Edit itu hanya ada di RAM. Yang terbuka adalah foto " + looks[saved] + " dari penyimpanan.",
    }, next: () => ({
      ask: "Yang terbuka foto " + looks[saved] + ". " + lost + " hilang karena hanya ada di RAM.",
      more: "Penyimpanan menjaga datanya tanpa listrik. Galeri menyalin foto itu lagi ke RAM.",
      display: copies(saved, saved), says: right ? "Untung ada aslinya." : "Lupa kusimpan.",
      moves: [right ? { label: "Bandingkan dengan HP asli", next: real } : { label: "Coba foto lain", next: () => edit(misses+1) }],
    }) }],
  };
}

function real(): Experiment {
  return {
    ask: "Delapan kotak tadi cuma gambaran. RAM di HP asli jauh lebih besar.",
    more: "HP juga bisa menutup aplikasi lama sendiri saat perlu ruang. Kalau HP lambat, penyebabnya belum tentu RAM.",
    display: withInside(board("GGGGMMFF", "F")), says: "Cek dulu, baru tutup.", complete: true,
  };
}

/* A look inside the real thing, for whoever wants it. It lies over the exercise and writes nothing down, so closing it leaves everything as it was. */

/** Free boxes that do not touch, for the question on the way back. */
function Apart() {
  return <svg viewBox="0 0 320 90" aria-hidden="true" stroke="var(--ink-strong)" strokeWidth="3">{[..."+M+F +MF"].map((app, i) => {
    const used = app === "M" || app === "F";
    return <g key={i} transform={`translate(${4 + i*39.5} 14)`}>
      <rect width="35" height="62" rx="5" strokeDasharray={app === "+" ? "7 6" : undefined} fill={used ? "var(--accent)" : "var(--text)"} />
      <text x="17.5" y="42" fontSize="29" fontWeight="bold" stroke="none" fill="var(--ink-strong)" textAnchor="middle">{app}</text>
    </g>;
  })}</svg>;
}

const FULL = 9, LEAK = 3;
const levels: { title: string; text: string }[] = [
  { title: "RAM-nya di mana?", text: "Di dalam HP ada papan kecil penuh chip. Kita mendekat ke papan yang ditandai kuning." },
  { title: "Yang mana RAM?", text: "RAM adalah salah satu chip di papan ini. Di banyak HP, chipnya ditumpuk di atas [CPU]." },
  { title: "Isinya seperti apa?", text: "Chipnya berisi miliaran petak kecil. Data game (G) dan musik (M) boleh tersebar, tidak harus bersebelahan." },
  { title: "Bagaimana petak mengingat?", text: "Di RAM jenis [DRAM], satu petak menyimpan satu [bit] sebagai muatan listrik." },
];
const LIES = levels.length, BACK = LIES + 1;

function Depth({ onDone }: { onDone: () => void }) {
  const [at, go] = useState(0);
  const [cell, set] = useState({ charge: FULL, news: "Muatan banyak terbaca 1. Tapi muatannya bocor sendiri. Tekan Tunggu." });
  const [answer, pick] = useState<boolean | null>(null);
  const { charge, news } = cell, level = levels[at], root = useRef<HTMLDivElement>(null);
  // Some buttons are gone once they are pressed. The next one to press takes over the focus.
  useLayoutEffect(() => {
    if (document.activeElement === document.body) root.current!.querySelector<HTMLElement>(at === LIES - 1 ? `.${css.tools} button` : `.${css.moves} button`)?.focus();
  });
  const wait = () => set({ charge: charge - LEAK, news: charge - LEAK > 4 ? "Sebagian muatan bocor. Masih terbaca 1." : "Muatannya tinggal sedikit. Sekarang terbaca 0." });
  const refill = () => set(charge > 4 ? { charge: FULL, news: "Terbaca 1, jadi ditulis 1 lagi. HP mengulang ini berkali-kali tiap detik." }
    : { charge: 0, news: "Terlambat. Yang terbaca 0, jadi yang ditulis ulang juga 0." });
  let body: ReactNode;
  if (level) body = <>
    <div className={css.art}><Inside at={at} charge={charge} /></div>
    <p>{tell(level.text)}</p>
    {at === LIES - 1 && <>
      <p className={css.news}>{news}</p>
      <div className={css.tools} role="group" aria-label="Coba petaknya">
        {charge > 0 ? <>
          <button type="button" onClick={wait}>Tunggu</button>
          <button type="button" onClick={refill}>Isi ulang</button>
          <button type="button" onClick={() => set({ charge: 0, news: "Tanpa listrik tidak ada yang mengisi ulang. Muatannya habis dan isinya hilang." })}>Matikan HP</button>
        </> : <button type="button" onClick={() => set({ charge: FULL, news: "Listrik menyala dan 1 ditulis lagi." })}>Tulis 1 lagi</button>}
      </div>
    </>}
  </>;
  else if (at === LIES) body = <ul className={css.lies}>
    <li>Delapan kotak itu satuan hitung buatan kita. Di chip tidak ada kotak sebesar itu.</li>
    <li>Kotak satu aplikasi digambar berjejer. Di chip, datanya boleh tersebar.</li>
    <li>Di simulasi isi RAM langsung hilang saat HP mati. Aslinya memudar dalam hitungan detik.</li>
    <li>Yang tetap benar adalah hitungannya. Aplikasi perlu ruang yang cukup.</li>
  </ul>;
  else body = <>
    <div className={css.art}><Apart /></div>
    <p>Kamera ditutup dan melepas 3 kotak (+) yang terpisah. Ada 1 kotak kosong lain. Game perlu 4. Muat?</p>
    <div className={css.tools} role="group" aria-label="Jawabanmu">
      <button type="button" aria-pressed={answer === true} onClick={() => pick(true)}>Muat</button>
      <button type="button" aria-pressed={answer === false} onClick={() => pick(false)}>Tidak, harus berjejer</button>
    </div>
    <p className={css.news}>{answer === null ? "Hitung kotak yang kosong." : answer ? "Iya, 3 + 1 = 4 dan datanya boleh tersebar. Di simulasi pun cukup menghitung."
      : "Berjejer hanya cara kita menggambar. Datanya boleh tersebar, jadi 3 + 1 = 4 sudah cukup."}</p>
  </>;
  return <div ref={root} className={css.depth}>
    <div className={css.head}>
      <h1 tabIndex={-1} id="dalam">{level?.title ?? (at === LIES ? "Analoginya bohong di mana?" : "Balik ke kotak tadi")}</h1>
      {at < BACK && <button type="button" className={css.close} onClick={onDone}>Keluar</button>}
    </div>
    <div className={css.body} data-art={at !== LIES || undefined} tabIndex={0} role="group" aria-labelledby="dalam" aria-live="polite">{body}</div>
    <div className={css.moves}>
      {at > 0 && <ActionButton variant="quiet" onClick={() => go(at - 1)}>Mundur</ActionButton>}
      <span aria-label={"Langkah " + (at + 1) + " dari " + (BACK + 1)} role="img">{at + 1}/{BACK + 1}</span>
      <ActionButton key="on" onClick={() => at < BACK ? go(at + 1) : onDone()}>{at === BACK ? "Ke simulasi" : at < LIES - 1 ? "Lebih dekat" : "Lanjut"}</ActionButton>
    </div>
  </div>;
}

/** The browser keeps the page behind the dialog still, closes it on Escape and gives the focus back to this button. */
function LookInside() {
  const [open, show] = useState(false), box = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    box.current!.showModal();
    box.current!.querySelector("h1")!.focus();
  }, [open]);
  return <>
    <button type="button" className={css.open} aria-haspopup="dialog" onClick={() => show(true)}>Lihat RAM asli</button>
    {open && createPortal(<dialog ref={box} className="guide" aria-labelledby="dalam" onClose={() => show(false)}><Depth onDone={() => box.current!.close()} /></dialog>, document.body)}
  </>;
}
const withInside = (display: Display): Display => ({ ...display, canvas: true,
  art: <div className={css.stage}><Drawing view={display.view ?? "0 0 420 180"}>{display.art}</Drawing><LookInside /></div> });

export const memoryPractice = ["coba", 2, photo, predict, edit] satisfies Parameters<typeof trials>;
