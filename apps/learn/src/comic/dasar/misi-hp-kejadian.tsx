import { type Display, type Experiment, picture, spaces, type Told } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { Phone } from "../Props";
import { type Code, count, legendOf, names, rows } from "./misi-hp-kotak";
import { withLab } from "./misi-hp-lab";

/** Where a cause can be looked for. */
type Place = "ram" | "disk" | "apps";
type Hp = {
  /** Apps that were closed, out of those that ran at the start. */
  off: string;
  disk: string;
  /** The video on the laptop. `sent` was never played, `cut` was played and stops halfway. */
  copy: "" | "sent" | "cut" | "checked";
  sent: number;
  /** Whether the app that has to see something may use the camera. */
  allowed: boolean;
  fails: number;
};
export type Case = {
  symptom: string; look: Told; says: string; screen: "foto" | "kamera" | "rekam" | "pindai";
  capacity: number; work: string; disk: string;
  /** What still has to open, and what will be written. */
  opens: string; writes: string;
  /** Closed at the start, and only there to compare with. */
  idle?: string;
  forbidden?: boolean;
  /** The first copy stops halfway, so playing it is more than a habit. */
  firstCopyStops?: boolean;
  close: Code[];
  goal: Told; attempt: string;
  notes: { ram: string; disk: string };
  /** What is said when this place is pointed at. The ones in `causes` are right. */
  causes: Place[]; replies: Record<Place, string>;
  /** The mistake as a sentence of its own, for the notes. */
  because: string;
  done: [string, string, string];
};

const workOf = (c: Case, hp: Hp) => [...c.work].filter(code => !hp.off.includes(code)).join("");

function both(c: Case, hp: Hp, work = workOf(c, hp), disk = hp.disk): Display {
  return { ...spaces(work, disk, c.capacity), legend: legendOf(work + disk),
    label: "RAM " + [...count(work), "Kosong " + (c.capacity - work.length)].join(", ") + ". Penyimpanan " + [...count(disk), "Kosong " + (8 - disk.length)].join(", ") + "." };
}
function place(c: Case, hp: Hp, at: Place): Display {
  if (at === "apps") return apps(c, hp);
  const row = at === "ram" ? workOf(c, hp) : hp.disk, size = at === "ram" ? c.capacity : 8;
  return rows([{ name: at === "ram" ? "RAM" : "Simpan", items: row, size, tone: at === "ram" ? "var(--accent)" : "var(--signal)" }],
    (at === "ram" ? "RAM" : "Penyimpanan") + " " + size + " kotak. " + [...count(row), "Kosong " + (size - row.length)].join(", ") + ".", legendOf(row));
}
/** Every app says the same two things, so nothing points at the one that matters. */
function appRows(list: { code: string; boxes: number; camera: boolean }[]) {
  return <>
    <g fontSize="21" fontWeight="bold" stroke="none"><text x="6" y="22">Aplikasi</text><text x="142" y="22">RAM</text><text x="226" y="22">Kamera</text></g>
    {list.map(({ code, boxes, camera }, i) => <g key={code} transform={`translate(4 ${32 + i*46})`} fontSize="25" fontWeight="bold">
      <rect width="312" height="41" rx="5" strokeWidth="3" fill={boxes ? "var(--accent)" : "var(--text)"} />
      <g stroke="none"><text x="10" y="29">{names[code as Code]}</text><text x="138" y="29">{boxes || "tutup"}</text><text x="222" y="29">{camera ? "boleh" : "tidak"}</text></g>
    </g>)}
  </>;
}
function apps(c: Case, hp: Hp): Display {
  const work = workOf(c, hp), list = [...new Set(c.work + (c.idle ?? ""))].map(code => ({
    code, boxes: work.split(code).length - 1, camera: code === "K" || code === "S" && hp.allowed }));
  return { ...picture(appRows(list), list.map(({ code, boxes, camera }) => names[code as Code] + (boxes ? " memakai RAM " + boxes + " kotak" : " tutup") +
    ", kamera " + (camera ? "boleh" : "tidak boleh")).join(". ") + "."), legend: ["Aplikasi dan izinnya"], view: `0 0 320 ${36 + list.length*46}` };
}
export const scannerApps = picture(<g transform="translate(50 0)">{appRows([{ code: "S", boxes: 4, camera: false }, { code: "K", boxes: 0, camera: true }, { code: "M", boxes: 2, camera: false }])}</g>, "");

const videoOf = (c: Case) => [...c.disk].filter(code => code === "V").join("");
function laptop(c: Case, hp: Hp): Display {
  const video = videoOf(c), there = !hp.copy ? "" : hp.copy === "cut" ? video.slice(0, video.length/2) : video;
  return rows([{ name: "HP", items: hp.disk, size: 8, tone: "var(--signal)" }, { name: "Laptop", items: there, size: 8, dashed: hp.copy === "sent", tone: "var(--signal)" }],
    "HP " + [...count(hp.disk), "Kosong " + (8 - hp.disk.length)].join(", ") + ". Laptop " +
      ({ "": "belum punya salinan", sent: "punya salinan yang belum diputar", cut: "cuma punya sebagian video", checked: "punya salinan yang sudah diputar" })[hp.copy] + ".",
    legendOf(hp.disk + there));
}

/** What Dini sees. When it fails it looks much the same every time, whatever the cause. */
function screen(kind: Case["screen"], ok = false): Display {
  const dark = kind === "pindai" && !ok, moci = kind === "foto" || kind === "rekam" || ok;
  return { ...picture(<>
    <Phone dead={dark}>
      {moci && <image href="/foto/moci.png" x="24" y="48" width="66" height="66" />}
      {kind === "kamera" && !ok && <g strokeWidth="4"><path d="M31 72h13l6-9h14l6 9h13v38H31z" fill="none" /><circle cx="57" cy="91" r="11" fill="none" /></g>}
      {kind === "rekam" && <circle cx="57" cy="131" r="9" fill="var(--signal)" strokeWidth="3" />}
      {kind === "pindai" && <path d="M30 60V46h14M70 46h14v14M84 108v14H70M44 122H30v-14" fill="none" strokeWidth="4" stroke={dark ? "var(--text)" : "currentColor"} />}
    </Phone>
    {!ok && <g transform="translate(101 142)"><circle r="21" fill="var(--text)" /><path d="M-8-8 8 8M8-8-8 8" /></g>}
  </>, ""), view: "-65 6 244 172", label: kind === "pindai" ? (ok ? "Pemindai memperlihatkan Moci." : "Layar pemindai hitam.") : "HP menolak.",
    legend: [ok ? "Berhasil" : kind === "pindai" ? "Layar hitam" : "Nggak bisa"] };
}

export function open(c: Case): Experiment {
  return hub(c, { off: "", disk: c.disk, copy: "", sent: 0, allowed: !c.forbidden, fails: 0 });
}
const LOOK: Record<Place, string> = { ram: "Periksa RAM", disk: "Periksa penyimpanan", apps: "Periksa aplikasi" };
const PLACES: Place[] = ["ram", "disk", "apps"];

function hub(c: Case, hp: Hp): Experiment {
  return { ask: c.symptom, ...c.look, says: c.says, display: screen(c.screen),
    moves: PLACES.map(at => ({ label: LOOK[at], next: () => inspect(c, hp, at) })) };
}

/** Looking is free. Only pointing at a cause is judged, and once one is found the way on is to act. */
function inspect(c: Case, hp: Hp, at: Place, found = false): Experiment {
  return {
    ask: at === "apps" ? "Kolom Kamera menunjukkan aplikasi mana yang boleh memakainya." : c.notes[at],
    task: found ? "Apa yang masih perlu diatur?" : "Ini sebabnya, atau periksa yang lain?",
    display: place(c, hp, at), says: found ? "Cek lagi." : "Ini bukan, ya?",
    // The first button has the focus, so pointing is the last one.
    moves: [
      ...(found ? [{ label: "Atur HP", next: () => act(c, hp) }] : []),
      ...PLACES.filter(one => one !== at).map(one => ({ label: LOOK[one], next: () => inspect(c, hp, one, found) })),
      ...(found ? [] : [{ label: "Ini sebabnya", next: () => point(c, hp, at),
        assessment: c.causes.includes(at) ? "correct" as const : {
          thought: c.because + { ram: "RAM-nya kurang.", disk: "penyimpanannya penuh.", apps: "aplikasinya tidak boleh memakai kamera." }[at], truth: c.replies[at] } }]),
    ],
  };
}
function point(c: Case, hp: Hp, at: Place): Experiment {
  if (c.causes.includes(at)) return act(c, hp, c.replies[at]);
  return { ask: c.replies[at], more: "Berarti sebabnya bukan di sini.", task: "Cari bukti lain.", display: place(c, hp, at), says: "Bukan itu.",
    moves: PLACES.filter(one => one !== at).map(one => ({ label: LOOK[one], next: () => inspect(c, hp, one) })) };
}

function act(c: Case, hp: Hp, news = "Atur HP-nya. Urutannya bebas."): Experiment {
  const missing = problem(c, hp);
  return {
    ask: news, ...c.goal, display: both(c, hp), says: "Aku siap.",
    moves: [
      { label: "Atur aplikasi", next: () => setApps(c, hp) },
      { label: "Atur penyimpanan", next: () => store(c, hp) },
      { label: c.attempt, assessment: missing ? undefined : "correct", next: () => missing ? failed(c, { ...hp, fails: hp.fails + 1 }, missing) : done(c, hp) },
    ],
  };
}

function setApps(c: Case, hp: Hp): Experiment {
  return {
    ask: "Aplikasi yang terbuka memakai RAM.", task: "Pilih yang mau diubah.", display: apps(c, hp), says: "Yang mana?",
    moves: [
      ...c.close.map(code => {
        const off = hp.off.includes(code), name = names[code].toLowerCase();
        const [stop, start] = code === "M" ? ["Hentikan", "Putar"] : ["Tutup", "Buka"];
        return { label: (off ? start : stop) + " " + name, next: () => act(c, { ...hp, off: off ? hp.off.replace(code, "") : hp.off + code },
          names[code] + (off ? " jalan lagi." : " berhenti.") + " Yang berubah hanya baris RAM.") };
      }),
      ...(c.forbidden ? [{ label: hp.allowed ? "Larang pemindai pakai kamera" : "Izinkan pemindai pakai kamera", next: () =>
        act(c, { ...hp, allowed: !hp.allowed }, "Pemindai sekarang " + (hp.allowed ? "tidak boleh" : "boleh") + " memakai kamera. Kotaknya tetap.") }] : []),
      { label: "Kembali", next: () => act(c, hp) },
    ],
  };
}

function store(c: Case, hp: Hp, news = "Video lama (V) ada di HP, belum ada di laptop."): Experiment {
  const back = { label: "Kembali", next: () => act(c, hp) };
  if (c.forbidden) {
    const gone = hp.disk.length < c.disk.length;
    return { ask: "Penyimpanan berisi foto (F) dan video (V).", task: "Pilih yang mau diubah.", display: both(c, hp), says: "Itu foto-fotoku.",
      moves: [gone ? { label: "Kembalikan foto", next: () => act(c, { ...hp, disk: c.disk }, "Fotonya kembali.") }
        : { label: "Hapus satu foto", next: () => act(c, { ...hp, disk: hp.disk.replace("F", "") }, "Satu foto dihapus. Yang berubah hanya baris Simpan.") }, back] };
  }
  if (!hp.disk.includes("V")) return { ask: "Di HP tinggal foto. Video lama sudah aman di laptop.", more: "Dini mau menyimpan semua fotonya.", display: both(c, hp), says: "Itu foto-fotoku.", moves: [back] };
  const good = !(c.firstCopyStops && hp.sent === 1);
  return {
    ask: news, task: "Jaga supaya video itu tidak hilang.", display: laptop(c, hp), says: "Itu video Moci kecil.",
    moves: [
      ...(hp.copy === "sent" ? [{ label: "Putar salinan di laptop", next: () => store(c, { ...hp, copy: good ? "checked" : "cut" },
        good ? "Salinannya diputar sampai akhir. Utuh." : "Salinannya berhenti di tengah. Yang sampai cuma separuh.") }]
      : hp.copy === "checked" ? [] : [{ label: hp.copy ? "Salin lagi" : "Salin ke laptop", next: () => store(c, { ...hp, copy: "sent", sent: hp.sent + 1 },
        "Laptop bilang salinannya selesai. Belum ada yang memutarnya.") }]),
      { label: "Hapus video di HP", next: () => hp.copy === "checked"
        ? act(c, { ...hp, disk: hp.disk.replaceAll("V", "") }, "Video di HP dihapus. Salinannya aman di laptop.") : tooSoon(c, hp) },
      back,
    ],
  };
}
/** Nothing is lost for good here, so whoever deletes first sees what it would have cost. */
function tooSoon(c: Case, hp: Hp): Experiment {
  const good = !(c.firstCopyStops && hp.sent === 1), disk = hp.disk.replaceAll("V", "");
  return {
    feedback: "seen", mood: "Kaget",
    ask: !hp.copy ? "Videonya hilang. Di laptop belum ada salinannya." : good ? "Videonya terhapus sebelum salinannya diputar. Kalau salinannya rusak, videonya hilang."
      : "Video di HP terhapus, padahal salinan di laptop cuma separuh.",
    more: "Ini simulasi, jadi videonya bisa kembali.", display: laptop(c, { ...hp, disk, copy: hp.copy && !good ? "cut" : hp.copy }), says: "Eh, videoku!",
    moves: [{ label: "Kembalikan video", next: () => store(c, { ...hp, copy: hp.copy && !good ? "cut" : hp.copy }, "Videonya kembali ke HP.") }],
  };
}

type Problem = "ram" | "disk" | "camera" | "music" | "photo";
/** Only the state at the end counts, so any order that gets there will do. */
function problem(c: Case, hp: Hp): Problem | undefined {
  if (c.capacity - workOf(c, hp).length < c.opens.length) return "ram";
  if (8 - hp.disk.length < c.writes.length) return "disk";
  if (!hp.allowed) return "camera";
  if (hp.off.includes("M")) return "music";
  if (c.forbidden && hp.disk.length < c.disk.length) return "photo";
}
function failed(c: Case, hp: Hp, why: Problem): Experiment {
  const half = why === "music" || why === "photo";
  const ask = { ram: "Kameranya belum mau terbuka.", disk: "Kameranya jalan, tapi hasilnya tidak tersimpan.", camera: "Pemindainya terbuka, tapi layarnya masih hitam.",
    music: "Berhasil, tapi lagunya berhenti.", photo: "Berhasil, tapi satu foto Dini hilang." }[why];
  return {
    feedback: "seen", mood: "Kaget", ask, ...(half ? c.goal : { task: "Cari lagi apa yang masih kurang." }),
    display: screen(c.screen, half), says: half ? "Yah, kok gitu?" : "Masih nggak bisa.",
    moves: [
      { label: "Atur lagi", next: () => act(c, hp) },
      { label: "Periksa lagi", next: () => inspect(c, hp, "ram", true) },
      ...(hp.fails >= 2 && !half ? [{ label: "Minta petunjuk", assessment: "hint" as const, next: () => hint(c, hp, why) }] : []),
    ],
  };
}
function hint(c: Case, hp: Hp, why: Problem): Experiment {
  const at: Place = why === "ram" ? "ram" : why === "disk" ? "disk" : "apps";
  return { ask: at === "apps" ? "Lihat baris Pemindai. Apa yang ia perlukan untuk melihat gambar?" : "Hitung kotak yang kosong. " + (at === "ram" ? "Kamera perlu " + c.opens.length : "Yang mau disimpan perlu " + c.writes.length) + ".",
    task: "Lalu pilih yang perlu diubah.", display: place(c, hp, at), says: "Coba lihat ini.", moves: [{ label: "Atur HP", next: () => act(c, hp) }] };
}
function done(c: Case, hp: Hp): Experiment {
  const [ask, more, says] = c.done;
  return { ask, more, says, display: c.screen === "pindai" ? screen("pindai", true) : both(c, hp, workOf(c, hp) + c.opens, hp.disk + c.writes), complete: true };
}

const photo: Case = {
  symptom: "Dini memotret Moci, tapi fotonya nggak masuk galeri.", look: { more: "Bisa di [RAM], penyimpanan, atau aplikasinya.", task: "Cari sebabnya dulu." },
  says: "Kok nggak bisa?", screen: "foto",
  capacity: 8, work: "KKKMM", disk: "VVVVFFFF", opens: "", writes: "F", firstCopyStops: true, close: ["M"],
  goal: { more: "Musik tetap jalan dan video lama jangan hilang.", task: "Simpan foto baru." }, attempt: "Simpan foto",
  notes: { ram: "Kamera (K) sudah terbuka bersama musik (M).", disk: "Foto baru (F) perlu 1 kotak kosong di sini." },
  causes: ["disk"], because: "Foto baru gagal disimpan karena ",
  replies: { ram: "Kamera sudah terbuka, dan RAM masih punya 3 kotak kosong.", disk: "Penyimpanan penuh. Foto baru tidak punya tempat.", apps: "Kamera boleh dipakai dan sudah memotret." },
  done: ["Foto baru masuk ke penyimpanan. Video lama aman di laptop.", "Menghentikan musik cuma menambah ruang di RAM, padahal yang penuh penyimpanan.", "Fotonya ada!"],
};
const camera: Case = {
  symptom: "Besoknya Dini mau memotret lagi. Kali ini kameranya nggak mau terbuka.", look: { task: "Periksa dulu, apa sebabnya sama seperti kemarin?" },
  says: "Nggak bisa lagi?", screen: "kamera",
  capacity: 8, work: "EEGGGMM", disk: "FFFFF", opens: "KKK", writes: "", idle: "K", close: ["E", "G", "M"],
  goal: { more: "Musik harus tetap jalan.", task: "Buka kamera." }, attempt: "Buka kamera",
  notes: { ram: "Kamera perlu 3 kotak kosong di sini supaya bisa terbuka.", disk: "Foto berikutnya perlu 1 kotak kosong di sini." },
  causes: ["ram"], because: "Kamera gagal terbuka karena ",
  replies: { ram: "RAM cuma punya 1 kotak kosong, kamera perlu 3.", disk: "Penyimpanan masih punya 3 kotak kosong. Foto berikutnya muat.", apps: "Kamera boleh dipakai. Ia cuma belum terbuka." },
  done: ["Kamera (K) terbuka dan musik tetap jalan.", "Kemarin penyimpanannya yang penuh, sekarang RAM-nya. Keduanya terlihat waktu diperiksa.", "Senyum, Moci!"],
};
/** Whoever has solved this mission once can go to the lab without playing it all again. */
export const MisiHpKejadian = withLab(trials("kejadian", 1, () => open(photo), () => open(camera)), true);
