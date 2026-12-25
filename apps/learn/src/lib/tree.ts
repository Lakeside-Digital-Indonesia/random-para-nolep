import { type Lesson, lessons } from "../lessons";
import { exams } from "../lessons/kasus-ujian";
import type { Entry } from "./journal";
import { isAccepted, mayHandIn, progressOf, type SkillState } from "./progress";

/** A skill is a finished lesson by its id, or one still to be made, written out here. */
type Leaf = string | { id: string; name: string; mark: string; /** The question it is going to answer. */ ask: string };
type SubPlan = { id: string; name: string; mark: string; about: string; /** Degrees around the parent, clockwise from the right. */ turn: number; skills: Leaf[] };
type TrunkPlan = { id: string; name: string; mark: string; about: string; at: [x: number, y: number]; needs: string[]; subs: SubPlan[] };

/**
 * Three levels: a parent skill, its parts, and the skills inside them. A new
 * subject is a new entry here. Skills without a lesson count too, so nobody is
 * told they master frontend after the first eight lessons.
 */
const PLAN: TrunkPlan[] = [
  { id: "wawasan", name: "Cara Kerja", mark: "?!", about: "Apa yang terjadi waktu kamu memencet sebuah link. Tanpa kode sama sekali.", at: [680, -1010], needs: [], subs: [
    { id: "komputer", name: "Komputer", mark: "PC", about: "Komputer itu pintar, atau cuma nurut?", turn: 198, skills: [{ id: "nurut", name: "Cuma nurut", mark: "1", ask: "Komputer bisa mikir sendiri, atau cuma menjalankan perintah?" }, { id: "aplikasi", name: "Aplikasi itu apa", mark: "2", ask: "Waktu kamu pencet ikon, apa yang sebenarnya dibuka?" }, { id: "simpan-foto", name: "Foto jadi apa", mark: "3", ask: "Kok foto bisa masuk HP, padahal isinya cuma angka?" }] },
    { id: "ngobrol", name: "Ngobrol", mark: "<>", about: "Gimana dua komputer saling kirim pesan.", turn: 270, skills: [{ id: "pesan", name: "Kirim pesan", mark: "1", ask: "Gimana pesanmu sampai ke HP teman?" }, { id: "nyasar", name: "Kok nggak nyasar", mark: "2", ask: "Di antara jutaan HP, kok pesannya tahu harus ke mana?" }, { id: "ngelag", name: "Kenapa ngelag", mark: "3", ask: "Kenapa game bisa ngelag padahal HP-nya bagus?" }] },
    { id: "server-itu", name: "Yang menjawab", mark: "24", about: "Siapa yang membalas waktu kamu membuka halaman.", turn: 330, skills: ["penjawab", "ramai"] },
    { id: "halaman", name: "Halaman", mark: "Aa", about: "Apa yang sebenarnya dikirim, dan siapa yang menggambarnya.", turn: 54, skills: [{ id: "tulisan", name: "Gambar atau tulisan", mark: "1", ask: "Yang dikirim ke HP-mu itu gambar, atau tulisan yang digambar ulang?" }, { id: "bereaksi", name: "Kenapa bereaksi", mark: "2", ask: "Kenapa tombol di web bisa bereaksi waktu dipencet?" }, { id: "ingat", name: "Kok ingat aku", mark: "3", ask: "Kok web masih ingat namamu besok?" }] },
    { id: "siapa", name: "Siapa mengerjakan apa", mark: "all", about: "Satu klik dilihat dari banyak pekerjaan.", turn: 126, skills: [{ id: "klik", name: "Perjalanan satu klik", mark: "1", ask: "Dari satu klik, siapa saja yang ikut bekerja?" }, { id: "pilih", name: "Pilih jalanmu", mark: "2", ask: "Bagian mana yang paling bikin kamu penasaran?" }] },
  ] },
  { id: "frontend", name: "Frontend", mark: "FE", about: "Semua yang dilihat dan dipencet orang di halaman web.", at: [0, 0], needs: [], subs: [
    { id: "isi-halaman", name: "Isi halaman", mark: "</>", about: "Menulis isi halaman dan memberi tandanya.", turn: 150, skills: ["isi", "struktur", "alamat"] },
    { id: "tampilan", name: "Tampilan", mark: "{ }", about: "Mengatur jarak dan ukuran, sampai muat di layar mana pun.", turn: 217, skills: ["jarak", "layar"] },
    { id: "interaksi", name: "Interaksi", mark: "( )", about: "Membuat halaman bereaksi waktu dipencet.", turn: 283, skills: [{ id: "logika", name: "Logika", mark: "if", ask: "Gimana cara menyuruh halaman: kalau begini, lakukan itu?" }, { id: "javascript", name: "JavaScript", mark: "JS", ask: "Gimana tombolmu bisa melakukan sesuatu?" }, { id: "baca-error", name: "Membaca error", mark: "x", ask: "Tulisan merah itu sebenarnya mau bilang apa?" }] },
    { id: "cara-kerja", name: "Cara kerja", mark: "ok", about: "Memeriksa, membetulkan, dan menyimpan pekerjaanmu.", turn: 350, skills: ["periksa-ai", "bengkel", { id: "git", name: "Git", mark: "git", ask: "Kalau kodenya rusak, gimana balik ke yang kemarin?" }] },
  ] },
  { id: "backend", name: "Backend", mark: "BE", about: "Yang bekerja di belakang halaman: server, data, dan penjaganya.", at: [1360, 0], needs: [], subs: [
    { id: "server", name: "Server", mark: "://", about: "Tempat halaman tinggal dan cara orang sampai ke sana.", turn: 190, skills: ["online", { id: "log", name: "Membaca log", mark: "log", ask: "Semalam servernya bermasalah. Jejaknya dicari di mana?" }] },
    { id: "data", name: "Data", mark: "[ ]", about: "Menyimpan data dan mengirimnya ke halaman.", turn: 257, skills: [{ id: "api", name: "API", mark: "API", ask: "Gimana halaman meminta data ke server?" }, { id: "database", name: "Database", mark: "DB", ask: "Di mana data disimpan supaya nggak hilang waktu server mati?" }] },
    { id: "keamanan", name: "Keamanan", mark: "***", about: "Menjaga supaya data orang nggak bocor.", turn: 323, skills: [{ id: "login", name: "Login", mark: "@", ask: "Gimana server tahu itu beneran kamu?" }, { id: "aman", name: "Keamanan dasar", mark: "key", ask: "Dari mana biasanya data orang bocor?" }] },
    { id: "tahan-banting", name: "Tahan banting", mark: "24h", about: "Tetap jalan waktu ramai atau ada yang rusak.", turn: 30, skills: [{ id: "pulih", name: "Pemulihan data", mark: "bak", ask: "Datanya terhapus. Masih bisa balik?" }, { id: "ukur", name: "Mengukur", mark: "ms", ask: "Katanya lemot. Seberapa lemot, dan di bagian mana?" }, { id: "mentok", name: "Cari yang mentok", mark: "max", ask: "Servernya sudah ditambah, kok tetap lemot?" }] },
  ] },
  { id: "fullstack", name: "Fullstack", mark: "FS", about: "Menyatukan depan dan belakang jadi satu aplikasi yang dipakai orang.", at: [680, 640], needs: ["frontend", "backend"], subs: [
    { id: "satukan", name: "Satukan", mark: "+", about: "Menyambungkan halaman ke server buatanmu.", turn: 150, skills: [{ id: "sambung", name: "Sambungkan API", mark: "get", ask: "Gimana halamanmu ngobrol dengan server buatanmu sendiri?" }, { id: "aplikasi-utuh", name: "Aplikasi utuh", mark: "app", ask: "Bisa nggak kamu bikin satu aplikasi dari depan sampai belakang?" }] },
    { id: "dipakai", name: "Dipakai orang", mark: "10", about: "Membuat aplikasi yang dipakai 10 orang beneran.", turn: 30, skills: [{ id: "dengar", name: "Mendengar pengguna", mark: "?", ask: "Orang bilang bingung. Apa yang sebenarnya perlu diubah?" }, { id: "benerin", name: "Benerin yang rusak", mark: "fix", ask: "Ada yang rusak waktu dipakai orang. Mana dulu yang dibereskan?" }] },
  ] },
];

type Tally = { passed: number; firm: number; total: number; /** 0 is untouched, 1 is proven: a part by its exam, a parent by its project. */ mastery: number };
type Point = { key: string; x: number; y: number; name: string; mark: string };
export type Skill = Point & { kind: "skill"; state: SkillState; due: Date | null; lesson?: Lesson; ask?: string };
/** Learning, all skills passed and the exam waiting, or proven by the exam. */
export type SubState = "learning" | "ready" | "whole";
export type Sub = Point & Tally & { kind: "sub"; id: string; about: string; skills: Skill[]; /** Whether an exam exists yet. */ exam: boolean; state: SubState };
export type Trunk = Point & Tally & { kind: "trunk"; id: string; about: string; needs: string[]; subs: Sub[]; /** Every exam is passed, the project is what is left. */ ready: boolean };

const out = (x: number, y: number, turn: number, far: number) => { const a = (turn * Math.PI) / 180; return { x: Math.round(x + Math.cos(a) * far), y: Math.round(y + Math.sin(a) * far) }; };
const tally = (skills: Skill[]): Tally => {
  const firm = skills.filter((skill) => skill.state === "firm").length, passed = firm + skills.filter((skill) => skill.state === "done" || skill.state === "again").length;
  return { passed, firm, total: skills.length, mastery: (0.75 * passed) / skills.length };
};

export function treeOf(all: Entry[]): Trunk[] {
  const { skills, cleared } = progressOf(all);
  return PLAN.map(({ at: [x, y], ...plan }) => {
    const subs = plan.subs.map((sub): Sub => {
      const spot = out(x, y, sub.turn, 300), step = sub.skills.length > 2 ? 52 : 60;
      const own = sub.skills.map((leaf, i): Skill => {
        const place = out(spot.x, spot.y, sub.turn + (i - (sub.skills.length - 1) / 2) * step, 168);
        if (typeof leaf !== "string") return { kind: "skill", key: `skill/${leaf.id}`, ...place, name: leaf.name, mark: leaf.mark, ask: leaf.ask, state: "none", due: null };
        const { lesson, state, due } = skills.find((skill) => skill.lesson.id === leaf)!;
        return { kind: "skill", key: `skill/${leaf}`, ...place, name: lesson.name, mark: lesson.mark, state, due, lesson };
      });
      const sum = tally(own), exam = sub.id in exams, state = cleared.has(sub.id) ? "whole" : exam && sum.passed === sum.total ? "ready" : "learning";
      return { kind: "sub", key: `${plan.id}/${sub.id}`, id: sub.id, ...spot, name: sub.name, mark: sub.mark, about: sub.about, skills: own, exam, state, ...sum, ...(state === "whole" && { mastery: 1 }) };
    });
    return { kind: "trunk", key: plan.id, id: plan.id, x, y, name: plan.name, mark: plan.mark, about: plan.about, needs: plan.needs, subs, ...tally(subs.flatMap((sub) => sub.skills)),
      ready: mayHandIn(all, plan.id, cleared),
      // The last bit belongs to the project.
      mastery: isAccepted(all, plan.id) ? 1 : (0.85 * subs.reduce((sum, sub) => sum + sub.mastery, 0)) / subs.length };
  });
}

/** How a parent or a part looks: black when nothing in it is made, torn until its skills stay. */
export const lookOf = (one: Trunk | Sub) => (one.mastery === 1 ? "whole" : (one.kind === "sub" ? one.state === "ready" : one.ready) ? "ready" : one.passed ? "part" : (one.kind === "sub" ? one.skills : one.subs.flatMap((sub) => sub.skills)).some((skill) => skill.lesson) ? "raw" : "none");

/** Proof of something done, never of time spent. Those not earned yet say how to get them. */
export function badgesOf(all: Entry[]) {
  const { made, passed, skills, cleared } = progressOf(all), firm = skills.filter((skill) => skill.state === "firm").length;
  const web = made.filter((lesson) => lesson.code.startsWith("WEB")), done = web.filter((lesson) => passed.has(lesson.id)).length;
  return [
    { id: "nempel", mark: "7+", name: "Nempel", got: firm > 0, how: firm ? `${firm} skill lulus lagi setelah seminggu` : "Lulus tes ulang setelah seminggu" },
    { id: "ujian", mark: "!", name: "Tanpa contekan", got: passed.has("bengkel"), how: "Lulus Hari ujian tanpa nanya pelanggan" },
    { id: "sub", mark: "ok", name: "Lulus ujian", got: cleared.size > 0, how: cleared.size ? `${cleared.size} sub-induk lulus ujian` : "Lulus ujian satu sub-induk" },
    { id: "proyek", mark: "h1", name: "Halaman sendiri", got: done === web.length, how: done === web.length ? "Semua materi web pertama lulus" : `Luluskan semua materi web, baru ${done} dari ${web.length}` },
  ];
}

if (import.meta.env.DEV) {
  const used = PLAN.flatMap((trunk) => trunk.subs.flatMap((sub) => sub.skills)).filter((leaf) => typeof leaf === "string");
  for (const lesson of lessons) if (!used.includes(lesson.id)) console.error(`Materi "${lesson.id}" belum punya tempat di skill tree.`);
}
