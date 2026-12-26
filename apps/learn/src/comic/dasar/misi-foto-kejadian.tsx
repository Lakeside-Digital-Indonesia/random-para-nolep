import { type Display, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { sheet } from "../../lessons/kasus-ulang";
import { type Mission, mission } from "./misi-video-kejadian";

/** What sending a photo depends on. Sizes in MB. The app first keeps a copy of the photo on the phone, so it needs that much room. */
export type Sending = { size: number; free: number; via: "Wi-Fi" | "data seluler"; /** Whether the way out of the house works, which the bars do not show. */ out: boolean; /** The largest photo the site takes. */ limit: number };
const fits = ({ size, free }: Sending) => free >= size;
/** The server can only answer what reaches it, so a refusal stays unseen until the two before it are in order. */
export const codeOf = (now: Sending) => !fits(now) || !now.out ? null : now.size > now.limit ? 413 : 201;
export const arrived = (now: Sending) => codeOf(now) === 201;

export function card(solved: boolean, whose: string): Display {
  return { ...picture(<>
    <rect x="110" y="6" width="200" height="118" rx="8" strokeWidth="6" fill="var(--text)" />
    <path d="M168 110V52l20 16h44l20-16v58z" strokeWidth="5" fill="var(--accent)" /><circle cx="194" cy="88" r="4" stroke="none" fill="currentColor" /><circle cx="226" cy="88" r="4" stroke="none" fill="currentColor" />
    <rect x="70" y="134" width="280" height="42" rx="6" strokeWidth="4" fill={solved ? "var(--accent)" : "var(--signal)"} />
    <text x="210" y="164" fontSize="28" fontWeight="bold" stroke="none" textAnchor="middle">{solved ? "Terkirim" : "Gagal terkirim"}</text>
  </>, solved ? "Fotonya terkirim." : "Fotonya gagal terkirim."), legend: [whose] };
}

export const photoClues = (whose: string): Mission<Sending>["clues"] => [
  { label: "Cek ruang HP", row: now => ["Ruang HP", `${now.free} MB, perlu ${now.size}`],
    show: now => ({ ask: "Sebelum mengirim, aplikasinya menyimpan salinan foto dulu di HP.", display: sheet([["Ruang kosong", `${now.free} MB`], ["Salinan foto", `${now.size} MB`]], [], [`Penyimpanan ${whose}`]) }) },
  { label: "Cek jaringan", row: now => ["Situs lain", now.out ? "lancar" : "gagal dibuka"],
    show: now => ({ ask: "Garis sinyal cuma sampai router atau menara. Situs lain menguji jalur sesudahnya.", display: sheet([["Lewat", now.via], ["Garis sinyal", "penuh"], ["Situs lain", now.out ? "lancar" : "gagal dibuka"]], [], [`Jaringan ${whose}`]) }) },
  { label: "Baca kode server", row: now => ["Kode server", String(codeOf(now) ?? "tidak ada")],
    show: now => { const code = codeOf(now); return { ask: code ? `Kode ${code} berarti file-nya terlalu besar untuk server itu. Jadi tidak disimpan.` : "Tidak ada kode. Berarti server belum memberi kabar apa pun.",
      display: sheet([["Garis di HP", code ? "100%" : "0%"], ["Kode server", String(code ?? "tidak ada")], ["Ukuran foto", `${now.size} MB`]], [], [`Kiriman ${whose}`]) }; } },
];
export const photoCauses: Mission<Sending>["causes"] = [
  { label: "Ruang HP-nya habis", holds: now => !fits(now),
    reply: now => fits(now) ? `Ruang kosongnya ${now.free} MB. Salinan fotonya cuma perlu ${now.size} MB.` : `Salinan fotonya perlu ${now.size} MB, padahal ruang kosongnya ${now.free} MB. Fotonya belum berangkat.`,
    thought: "Foto gagal terkirim pasti karena HP-nya penuh.", truth: "Bandingkan ruang kosong dengan ukuran fotonya. Kalau cukup, cari sebab lain." },
  { label: "Jaringannya putus", holds: now => !now.out,
    reply: now => now.out ? "Situs lain lancar dibuka, jadi jaringannya jalan." : "Garis sinyalnya penuh, tapi situs lain juga gagal dibuka. Jalur ke luarnya yang putus.",
    thought: "Foto gagal terkirim pasti karena sinyalnya jelek.", truth: "Coba buka situs lain. Kalau lancar, jaringannya jalan." },
  { label: "Server-nya menolak", holds: now => codeOf(now) === 413,
    reply: now => codeOf(now) === 413 ? "Kode 413 dibuat server. Berarti jaringannya sampai, tapi fotonya ditolak." : "Belum ada kode dari server, jadi belum ada yang ditolak.",
    thought: "Foto gagal terkirim pasti karena server-nya menolak.", truth: "Server yang menolak memberi kode. Tanpa kode, cari sebab lain dulu." },
];
export const photoHint = "Ada kode penolakan? Server-nya. Tanpa kode, coba situs lain. Kalau situs lain lancar, lihat ruang HP-nya.";
export const where = "Bisa HP-nya, jaringannya, atau [server]-nya.";
/** What each action comes to when it is not the one that helps. */
export const tries = {
  move: { label: "Pindahkan video lama", ask: "Video lama dipindah ke laptop, tapi fotonya masih gagal terkirim.", more: "Ruang HP-nya dari tadi cukup. Videonya dikembalikan." },
  mobile: { label: "Pakai data seluler", ask: "Sudah lewat data seluler, tapi fotonya masih gagal terkirim.", more: "Jaringannya dari tadi jalan. Wi-Fi-nya dipakai lagi." },
  shrink: { label: "Perkecil fotonya", ask: "Fotonya diperkecil, tapi masih gagal terkirim.", more: "Belum ada kode dari server, jadi bukan ukurannya yang menahan. Ukurannya dikembalikan." },
};

const cable: Mission<Sending> = {
  start: { size: 3, free: 900, via: "Wi-Fi", out: false, limit: 5 },
  ask: "Foto Moci di HP Dini gagal terkirim.", more: where, says: "Lho, kok gagal?",
  view: (_, solved) => card(solved, "HP Dini"), clues: photoClues("HP Dini"), legend: "HP Dini", causes: photoCauses,
  goal: "Kabel dari router ke luar rumah baru dibetulkan besok. Dini mau fotonya terkirim sekarang.",
  acts: [tries.shrink, { ...tries.mobile, next: now => ({ ...now, via: "data seluler", out: true }) }, tries.move],
  solved: arrived, hint: photoHint, done: { ask: "Lewat data seluler, fotonya terkirim. Kode 201 datang dari server.", more: "Garis sinyal Wi-Fi dari tadi penuh, tapi cuma sampai router.", says: "Terkirim, Moci!" },
};
const crammed: Mission<Sending> = {
  start: { size: 4, free: 1, via: "Wi-Fi", out: true, limit: 5 },
  ask: "Foto sepeda di HP Raka juga gagal terkirim.", more: where, says: "Tulisannya sama persis.",
  view: (_, solved) => card(solved, "HP Raka"), clues: photoClues("HP Raka"), legend: "HP Raka", causes: photoCauses,
  goal: "Raka tidak mau kehilangan video apa pun. Laptopnya masih lega.",
  acts: [tries.mobile, { ...tries.shrink, ask: "Foto kecilnya tidak bisa dibuat. HP-nya tidak punya ruang untuk menyimpannya.", more: "Fotonya masih gagal terkirim." }, { ...tries.move, next: now => ({ ...now, free: 600 }) }],
  solved: arrived, hint: photoHint, done: { ask: "Video lama dipindah ke laptop. Fotonya terkirim, dan kode 201 datang.", more: "Tulisan gagalnya sama dengan di HP Dini, padahal jaringan Raka dari tadi jalan.", says: "HP-ku yang penuh!" },
};

export const MisiFotoKejadian = trials("kejadian", 1, mission(cable), mission(crammed));
