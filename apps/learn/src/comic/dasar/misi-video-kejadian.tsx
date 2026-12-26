import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { sheet } from "../../lessons/kasus-ulang";
import { turns } from "./ganda-kejadian";

/**
 * A mission: a symptom, clues that are opened one by one, a cause to point at, and something to do about it. `S` is what
 * the phone and the house are like, and every clue is worked out from it, so a clue can be read again after something changed.
 */
export type Mission<S> = {
  start: S;
  /** The first screen names no cause and no number. */
  ask: string; more?: string; says: string;
  /** What the owner sees, before and after. */
  view: (now: S, solved: boolean) => Display;
  clues: { label: string; /** One line in the overview, once it was opened. */ row: (now: S) => [name: string, value: string]; show: (now: S) => { ask: string; display: Display } }[];
  legend: string;
  causes: { label: string; holds: (now: S) => boolean; /** What speaks for it or against it. */ reply: (now: S) => string; thought: string; truth: string }[];
  goal: string;
  /** Without `next` it does not help here, and is undone. */
  acts: { label: string; next?: (now: S) => S; ask: string; more: string; /** When it looks different from before, and still is not what is wanted. */ shows?: Display }[];
  solved: (now: S) => boolean;
  hint: string;
  done: { ask: string; more: string; says: string };
};
type At<S> = { now: S; seen: number[]; misses: number };

export const mission = <S,>(m: Mission<S>) => (): Experiment => ({
  ask: m.ask, more: m.more, task: "Buka buktinya dulu.", says: m.says, display: m.view(m.start, false),
  moves: m.clues.map((clue, i) => ({ label: clue.label, next: () => look(m, { now: m.start, seen: [], misses: 0 }, i) })),
});

/** What was found so far. A clue that was not opened says so, and gives nothing away. */
const overview = <S,>(m: Mission<S>, { now, seen }: At<S>) => sheet(m.clues.map((clue, i): [string, string] => { const [name, value] = clue.row(now); return [name, seen.includes(i) ? value : "belum dicek"]; }), [], [m.legend]);

/** Looking is free and can be done again. Only a cause that is pointed at gets judged. */
function look<S>(m: Mission<S>, at: At<S>, i: number): Experiment {
  const then = { ...at, seen: [...new Set([...at.seen, i])] }, { ask, display } = m.clues[i]!.show(at.now);
  return { feedback: null, ask, display, task: "Cukup, atau cek yang lain?", says: then.seen.length < 2 ? "Baru satu bukti." : then.seen.length < 3 ? "Dua bukti." : "Semua sudah dicek.",
    moves: [...m.clues.flatMap((clue, j) => j === i ? [] : [{ label: clue.label, next: () => look(m, then, j) }]), { label: "Tunjuk sebabnya", next: () => point(m, then) }] };
}
function point<S>(m: Mission<S>, at: At<S>): Experiment {
  return { feedback: "guess", ask: `Kamu sudah membuka ${at.seen.length} dari ${m.clues.length} bukti.`, task: "Apa sebabnya?", says: "Hmm, apa ya?", display: overview(m, at),
    moves: m.causes.map(cause => ({ label: cause.label, assessment: cause.holds(at.now) ? "correct" as const : { thought: cause.thought, truth: cause.truth },
      next: () => cause.holds(at.now) ? found(m, at, cause.reply(at.now)) : missed(m, { ...at, misses: at.misses + 1 }, cause.reply(at.now)) })) };
}
const found = <S,>(m: Mission<S>, at: At<S>, ask: string): Experiment => ({ ask, more: "Buktinya cocok. Sekarang pilih tindakannya.", says: "Ketemu!", display: overview(m, at), moves: [{ label: "Pilih tindakan", next: () => act(m, at) }] });
function missed<S>(m: Mission<S>, at: At<S>, ask: string): Experiment {
  return { ask, more: "Berarti sebabnya bukan itu.", says: "Bukan itu.", display: overview(m, at),
    moves: [{ label: "Periksa lagi", next: () => again(m, at) }, ...(at.misses > 1 ? [{ label: "Minta petunjuk", assessment: "hint" as const, next: (): Experiment => ({
      ask: "Cara membaca buktinya:", more: m.hint, says: "Pelan-pelan.", display: overview(m, at), moves: [{ label: "Periksa lagi", next: () => again(m, at) }] }) }] : [])] };
}
const again = <S,>(m: Mission<S>, at: At<S>): Experiment => ({ feedback: null, ask: "Buktinya bisa dibuka lagi kapan saja.", task: "Mana yang mau diperiksa?", says: "Cek lagi.", display: overview(m, at),
  moves: m.clues.map((clue, i) => ({ label: clue.label, next: () => look(m, at, i) })) });

/** Trying something is no mistake. What did not help is put back, what did stays. What was done already says only that, since its own words are about a change. */
function act<S>(m: Mission<S>, at: At<S>): Experiment {
  return { feedback: null, ask: m.goal, task: "Tindakan mana yang dicoba?", says: "Coba yang mana?", display: overview(m, at),
    moves: m.acts.map(({ label, next, ask, more, shows }) => {
      const now = next?.(at.now) ?? at.now, solved = m.solved(now), done = !!next && JSON.stringify(now) === JSON.stringify(at.now);
      return { label, ...(solved && { assessment: "correct" as const }), next: (): Experiment => solved ? { ...m.done, display: m.view(now, true), complete: true }
        : { feedback: "seen", mood: "Bingung", ...(done ? { ask: "Itu sudah dilakukan tadi.", more: "Hasilnya tetap sama. Cari apa lagi yang masih kurang." } : { ask, more }), says: next && !done ? "Baru separuh." : "Belum beres.", display: shows ?? m.view(now, false),
          moves: [...(next && !done ? [] : [{ label: "Coba tindakan lain", next: () => act(m, at) }]), { label: "Periksa lagi", next: () => again(m, { ...at, now, ...(next && !done && { seen: [] }) }) }] } };
    }) };
}

/** A house with one line, and a phone or laptop with two cores. `share` is what others in the house download with. */
export type House = { line: number; site: number; others: number; need: number; /** Who has the turns of the two cores, eight each. V is the video. */ cores: [string, string] };
export const gets = ({ line, site, others }: House) => Math.min(site, line/(1 + others));
export const turnsOf = ({ cores }: House) => [...cores[0]].filter(app => app === "V").length;
/** Turns out of eight without which the picture cannot keep up. */
export const ENOUGH = 4;
export const plays = (now: House) => gets(now) >= now.need && turnsOf(now) >= ENOUGH;

export function player(solved: boolean, whose: string, blurred = false): Display {
  const runs = solved || blurred;
  return { ...picture(<>
    <rect x="70" y="8" width="280" height="130" rx="10" strokeWidth="6" fill={runs ? "var(--accent)" : "var(--text)"} />
    <path strokeDasharray={blurred ? "3 14" : undefined} d="M170 104V52l16 14h48l16-14v52z" strokeWidth="5" fill="var(--text)" /><circle cx="193" cy="86" r="4" stroke="none" fill="currentColor" /><circle cx="227" cy="86" r="4" stroke="none" fill="currentColor" />
    {!runs && <g strokeWidth="0"><rect x="182" y="24" width="20" height="98" fill="var(--signal)" stroke="currentColor" strokeWidth="4" /><rect x="218" y="24" width="20" height="98" fill="var(--signal)" stroke="currentColor" strokeWidth="4" /></g>}
    <path d="M70 160h280" strokeWidth="8" /><circle cx={runs ? 300 : 180} cy="160" r="13" strokeWidth="5" fill="var(--signal)" />
  </>, blurred ? "Videonya berjalan, tapi buram." : solved ? "Videonya berjalan lancar." : "Videonya berhenti di tengah."), legend: [`Video di ${whose}`, blurred ? "Buram" : solved ? "Lancar" : "Macet"] };
}
/** The part of the video that is there and not yet shown. */
function stock(full: boolean, whose: string): Display {
  const end = full ? 330 : 180;
  return { ...picture(<>
    <text x="6" y="34" fontSize="27" fontWeight="bold" stroke="none">Diputar</text><text x="414" y="34" fontSize="27" stroke="none" textAnchor="end">2 menit</text>
    <rect x="6" y="44" width="408" height="34" rx="4" strokeWidth="4" fill="var(--text)" /><rect x="6" y="44" width="174" height="34" rx="4" strokeWidth="4" fill="var(--signal)" />
    <text x="6" y="118" fontSize="27" fontWeight="bold" stroke="none">Sudah sampai</text><text x="414" y="118" fontSize="27" stroke="none" textAnchor="end">{full ? "2 menit 40 detik" : "2 menit"}</text>
    <rect x="6" y="128" width="408" height="34" rx="4" strokeWidth="4" fill="var(--text)" /><rect x="6" y="128" width={end-6} height="34" rx="4" strokeWidth="4" fill="var(--accent)" />
  </>, `Video diputar sampai 2 menit. Datanya sudah sampai ${full ? "2 menit 40 detik" : "2 menit"}.`), legend: [`Video di ${whose}`] };
}

export const videoClues = (whose: string): Mission<House>["clues"] => [
  { label: "Cek cadangan video", row: now => ["Cadangan", gets(now) >= now.need ? "40 detik" : "0 detik"],
    show: now => ({ ask: "Cadangan adalah video yang sudah sampai, tapi belum diputar.", display: stock(gets(now) >= now.need, whose) }) },
  { label: "Cek jalurnya", row: now => ["Data yang datang", `${gets(now)} Mbps`],
    show: now => ({ ask: `Supaya lancar, video ini perlu ${now.need} [Mbps].`, display: sheet([["Kabel rumah", `${now.line} Mbps`], ["Mengunduh juga", now.others ? `${now.others} perangkat` : "tidak ada"], ["Yang didapat", `${gets(now)} Mbps`]], [], [`Jalur ke ${whose}`]) }) },
  { label: "Cek CPU", row: now => ["Giliran video", `${turnsOf(now)} dari 8`],
    show: now => ({ ask: `Video (V) perlu ${ENOUGH} dari 8 giliran [CPU].`, display: turns([{ title: "Inti 1", order: now.cores[0] }, { title: "Inti 2", order: now.cores[1] }], 8) }) },
];
export const videoCauses: Mission<House>["causes"] = [
  { label: "Situsnya telat mengirim", holds: now => gets(now) < now.need && !now.others,
    reply: now => gets(now) >= now.need ? "Datanya datang lebih cepat daripada yang diperlukan video." : now.others ? "Yang didapat kecil karena kabel rumahnya dipakai beberapa perangkat." : "Kabel rumahnya longgar dan tidak dibagi, tapi data yang datang sedikit. Situsnya yang telat.",
    thought: "Video macet pasti karena situsnya telat mengirim.", truth: "Bandingkan data yang datang dengan yang diperlukan, lalu lihat apakah jalurnya sedang dibagi." },
  { label: "Jalurnya dibagi", holds: now => gets(now) < now.need && now.others > 0,
    reply: now => !now.others ? "Tidak ada perangkat lain yang sedang mengunduh." : "Beberapa perangkat memakai kabel rumah bersamaan, jadi bagian untuk video terlalu kecil.",
    thought: "Video macet pasti karena ada yang ikut memakai internet.", truth: "Cek apakah ada perangkat lain yang mengunduh, dan berapa yang masih didapat video." },
  { label: "CPU-nya sibuk", holds: now => turnsOf(now) < ENOUGH,
    reply: now => turnsOf(now) >= ENOUGH ? "Video sudah mendapat giliran CPU yang ia perlukan." : "CPU dipakai aplikasi lain, jadi video tidak mendapat cukup giliran.",
    thought: "Video macet pasti karena CPU sibuk.", truth: "Hitung giliran yang didapat video. Kalau cukup, cari sebab lain." },
];
export const videoHint = "Cadangan 0 berarti datanya telat, jadi baca jalurnya. Cadangan masih ada berarti datanya sudah sampai, jadi baca CPU.";
const where = "Bisa datanya, jalurnya, atau [CPU].";
/** What each action comes to when it is not the one that helps. */
export const idle = {
  pause: { label: "Jeda unduhan lain", ask: "Tidak ada unduhan lain yang bisa dijeda. Videonya masih macet.", more: "Jalurnya memang tidak sedang dibagi." },
  close: { label: "Tutup aplikasi lain", ask: "Aplikasi lain ditutup, tapi videonya masih macet.", more: "Giliran CPU bertambah, padahal yang kurang datanya. Aplikasinya dibuka lagi." },
  blur: { label: "Turunkan mutu video", ask: "Videonya jalan, tapi tulisannya buram dan tidak terbaca.", more: "Mutu rendah memang perlu lebih sedikit data. Mutunya dikembalikan." },
};

const sewing: Mission<House> = {
  start: { line: 20, site: 60, others: 3, need: 8, cores: ["V V V V ", "G   G   "] },
  ask: "Video menjahit di HP Ibu macet terus.", more: where, says: "Ibu jadi bingung.",
  view: (_, solved) => player(solved, "HP Ibu"), clues: videoClues("HP Ibu"), legend: "HP Ibu", causes: videoCauses,
  goal: "Ibu perlu membaca tulisan kecil di video itu, jadi gambarnya harus tetap tajam.",
  acts: [idle.close, { ...idle.pause, next: now => ({ ...now, others: 0 }) }, { ...idle.blur, shows: player(false, "HP Ibu", true) }],
  solved: plays, hint: videoHint, done: { ask: "Unduhan lain dijeda. HP Ibu mendapat 20 Mbps, dan videonya lancar.", more: "Yang kurang bagian jalurnya. Aplikasi lain dan mutunya tidak perlu diubah.", says: "Ibu bisa lanjut!" },
};
const drawing: Mission<House> = {
  start: { line: 20, site: 60, others: 0, need: 8, cores: ["FFVFFFVF", "GGGGGGGG"] },
  ask: "Video menggambar di laptop Raka macet terus.", more: where, says: "Persis seperti Ibu.",
  view: (_, solved) => player(solved, "laptop Raka"), clues: videoClues("laptop Raka"), legend: "Laptop Raka", causes: videoCauses,
  goal: "Raka mau videonya lancar sekarang. Foto dan Game boleh dilanjutkan nanti.",
  acts: [idle.pause, { ...idle.blur, ask: "Mutunya turun, tapi videonya masih macet.", more: "Datanya sudah cukup dari tadi. Yang kurang giliran CPU. Mutunya dikembalikan." }, { ...idle.close, next: now => ({ ...now, cores: ["V V V V ", "        "] }) }],
  solved: plays, hint: videoHint, done: { ask: "Foto dan Game ditutup. Video mendapat 4 giliran, dan gambarnya lancar.", more: "Gejalanya sama dengan HP Ibu, tapi sebabnya lain. Cadangan videonya dari tadi masih ada.", says: "Beda sebab, ternyata." },
};

export const MisiVideoKejadian = trials("kejadian", 1, mission(sewing), mission(drawing));
