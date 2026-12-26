import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { sheet } from "../../lessons/kasus-ulang";

/** The six kinds of work. `label` is what a button calls it. */
export const WORK = [
  { name: "Merancang", does: "susun alurnya", label: "Merancang" },
  { name: "Tampilan", does: "buat layarnya", label: "Membuat tampilan" },
  { name: "Server", does: "buat programnya", label: "Membuat server" },
  { name: "Jaringan", does: "jaga tetap nyala", label: "Mengurus jaringan" },
  { name: "Menguji", does: "cari yang salah", label: "Menguji" },
  { name: "Keamanan", does: "tutup celahnya", label: "Menjaga keamanan" },
] as const;
export type Job = 0 | 1 | 2 | 3 | 4 | 5;
/** No numbers on the cards: this is no row that has to be walked in order. */
export function crew({ seen = [0, 1, 2, 3, 4, 5], look = [] }: { seen?: number[]; look?: number[] }, legend: string[]): Display {
  return { ...picture(<>{WORK.map(({ name, does }, i) => {
    const there = seen.includes(i);
    return <g key={name} transform={`translate(${6 + (i%2)*206} ${3 + Math.floor(i/2)*59})`}>
      <rect width="202" height="55" rx="6" strokeWidth={look.includes(i) ? 5 : 3} strokeDasharray={there ? undefined : "7 6"} fill={look.includes(i) ? "var(--tone-hint)" : there ? "var(--accent)" : "var(--text)"} />
      <text x="101" y={there ? 26 : 38} fontSize={there ? 25 : 30} fontWeight="bold" stroke="none" textAnchor="middle">{there ? name : "?"}</text>
      {there && <text x="101" y="47" fontSize="20" stroke="none" textAnchor="middle">{does}</text>}
    </g>;
  })}</>, WORK.map(({ name, does }, i) => seen.includes(i) ? `${name}: ${does}${look.includes(i) ? ", ditunjuk" : ""}.` : "Belum dikenal.").join(" ")), legend };
}

/** What is wrong with the app, and who mends it. */
export const FAULTS: { name: string; value: string; job: Job }[] = [
  { name: "Tombol Makan", value: "tertutup foto", job: 1 },
  { name: "Simpan", value: "kode 500", job: 2 },
  { name: "Jam 7 pagi", value: "tidak terbuka", job: 3 },
  { name: "Jadwal Dini", value: "terbaca Raka", job: 5 },
];
export const list = (mended: number[] = [], look: number[] = [], legend = "Aplikasi Jadwal Moci") => sheet(FAULTS.map(({ name, value }, i) => [name, mended.includes(i) ? "beres" : value]), look, [legend]);

const broken = (): Experiment => ({
  ask: "Jadwal Moci mengingatkan Dini kapan Moci makan. Teman-temannya juga memakainya untuk kucing mereka.", task: "Lihat keluhan yang masuk pagi ini.",
  display: sheet([["Moci", "makan jam 7"], ["Pemakai", "Dini dan teman"]], [], ["Aplikasi Jadwal Moci"]), says: "Punyaku sendiri!",
  moves: [{ label: "Lihat keluhan", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Ada empat keluhan, dan rusaknya di tempat yang berlainan.", more: "Dini mengira cukup memanggil satu orang yang jago komputer.", task: "Cari tahu siapa yang mengurus apa.",
    display: list(), says: "Empat sekaligus?",
    moves: [{ label: "Cari tahu", next: () => ({
      feedback: "seen", ask: "Membuat aplikasi ternyata terdiri dari enam macam tugas.", more: "Hasil beberapa di antaranya sudah kamu lihat, misalnya tampilan dan server.",
      display: crew({ seen: [] }, ["Enam macam tugas"]), says: "Enam? Apa saja?", complete: true, go: "Kenali tugasnya",
    }) }],
  }) }],
});

export const PilihKejadian = trials("kejadian", null, broken);
