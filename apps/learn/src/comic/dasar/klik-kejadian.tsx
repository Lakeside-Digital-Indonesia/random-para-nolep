import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { win } from "./pembuka-kejadian";

/** Everybody who works between the tap and the page, in order. The browser is there twice. */
export const STAGES: [who: string, does: string][] = [["Layar", "rasakan jari"], ["Browser", "baca alamat"], ["DNS", "cari IP"], ["Router", "teruskan"], ["Server", "kirim isi"], ["Browser", "gambar"]];
export type Trail = { /** How many have been seen at work. */ seen?: number; /** Which ones to look at, by place. */ look?: number[]; /** The one that is missing or does not work. */ gone?: number; /** What stands in the gap. */ mark?: string };
export function trail({ seen = STAGES.length, look = [], gone, mark = "?" }: Trail, legend: string[]): Display {
  return { ...picture(<>{STAGES.map(([who, does], i) => {
    const x = 4 + (i%3)*140, y = i < 3 ? 4 : 96, hidden = i >= seen || i === gone;
    return <g key={i} transform={`translate(${x} ${y})`}>
      <rect width="132" height="80" rx="6" strokeWidth={look.includes(i) ? 5 : 3} strokeDasharray={hidden ? "7 6" : undefined} fill={look.includes(i) ? "var(--tone-hint)" : hidden ? "var(--text)" : "var(--accent)"} />
      <text x="7" y="18" fontSize="17" fontWeight="bold" stroke="none">{i+1}</text>
      <text x="66" y={hidden ? 56 : 46} fontSize={hidden ? 34 : 25} fontWeight="bold" stroke="none" textAnchor="middle">{hidden ? i === gone ? mark : "?" : who}</text>
      {!hidden && <text x="66" y="70" fontSize="19" stroke="none" textAnchor="middle">{does}</text>}
    </g>;
  })}</>, STAGES.map(([who, does], i) => `${i+1}: ${i >= seen ? "belum terlihat" : i === gone ? mark === "?" ? "belum diisi" : `${who} ${mark === "kurang" ? "kurang programnya" : mark}` : `${who} ${does}`}.`).join(" ")), legend };
}

export const LINK = "klub-moci.contoh/lompat";
const tapped = (): Experiment => ({
  ask: "Raka mengirim link foto Moci melompat. Dini tinggal mengetuknya.", task: "Ketuk link itu.",
  display: win("", {}, ["Layar HP Dini"], "link dari Raka"), says: "Lompat lagi!",
  moves: [{ label: "Ketuk link", next: () => ({
    feedback: "seen", mood: "Senang", ask: "Fotonya tampil. Dari ketukan sampai gambar cuma setengah detik.", more: "Dini mengira cuma HP-nya yang bekerja.", task: "Putar ulang setengah detik itu, pelan-pelan.",
    display: win(LINK, { text: true, style: true, photo: "there" }, ["Layar HP Dini"], "", "Moci Lompat"), says: "Gampang, sekali ketuk.",
    moves: [{ label: "Putar pelan-pelan", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Ternyata ada enam pekerjaan dalam setengah detik, dan sebagian terjadi jauh dari HP Dini.", more: "Semuanya sudah pernah kamu temui, misalnya yang mencari [IP].",
      display: trail({ seen: 0 }, ["Enam pekerjaan, berurutan"]), says: "Siapa saja itu?", complete: true, go: "Ikuti dari awal",
    }) }],
  }) }],
});

export const KlikKejadian = trials("kejadian", null, tapped);
