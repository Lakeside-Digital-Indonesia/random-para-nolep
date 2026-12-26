import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

const SPOTS: Record<string, [x: number, y: number]> = { "Rumah Dini": [44, 90], Elang: [146, 90], Pari: [210, 30], Rusa: [210, 150], Lebah: [274, 90], "Rumah Raka": [376, 90] };
const LINKS: [string, string][] = [["Rumah Dini", "Elang"], ["Elang", "Pari"], ["Elang", "Rusa"], ["Pari", "Lebah"], ["Rusa", "Lebah"], ["Lebah", "Rumah Raka"]];

type Now = { /** The networks the packet went through. */ trail?: string[]; /** Networks that are switched off. */ off?: string[]; /** Networks nobody has looked into yet. */ hidden?: string[]; /** All of them together. */ whole?: boolean };
/** Networks side by side, each of them many routers in truth. None of them is in the middle of all. */
export function world({ trail = [], off = [], hidden = [], whole }: Now, legend: string[]): Display {
  const went = (one: string, two: string) => whole || trail.some((name, i) => i > 0 && [trail[i-1], name].includes(one) && [trail[i-1], name].includes(two));
  const shown = Object.keys(SPOTS).filter(name => !hidden.includes(name));
  return { ...picture(<>
    {LINKS.filter(([one, two]) => shown.includes(one) && shown.includes(two)).map(([one, two]) => {
      const [[x1, y1], [x2, y2]] = [SPOTS[one]!, SPOTS[two]!];
      return <path key={one + two} d={`M${x1} ${y1}L${x2} ${y2}`} strokeWidth={went(one, two) ? 11 : 4} strokeDasharray={off.includes(one) || off.includes(two) ? "4 9" : undefined} fill="none" />;
    })}
    {shown.map(name => {
      const [x, y] = SPOTS[name]!, home = name.includes(" "), high = home ? 64 : 46, words = name.split(" ");
      return <g key={name}>
        <rect x={x-40} y={y - high/2} width="80" height={high} rx={home ? 8 : 22} strokeWidth="4" strokeDasharray={off.includes(name) ? "7 6" : undefined} fill={whole || trail.includes(name) ? "var(--accent)" : "var(--text)"} />
        {(off.includes(name) ? [name, "mati"] : words).map((word, line, all) => <text key={word} x={x} y={y + 8 + (line - (all.length-1)/2)*(home ? 24 : 19)} fontSize={all.length > 1 && !home ? 18 : 21} fontWeight="bold" stroke="none" textAnchor="middle">{word}</text>)}
      </g>;
    })}
  </>, `${whole ? `Semua ditandai: ${shown.join(", ")}.` : trail.length ? `Paket lewat ${trail.join(", ")}.` : `Jaringan yang terlihat: ${shown.join(", ")}.`}${off.length ? ` Jaringan ${off.join(" dan ")} mati.` : ""}`), legend };
}

export const HIGH = ["Rumah Dini", "Elang", "Pari", "Lebah", "Rumah Raka"], LOW = ["Rumah Dini", "Elang", "Rusa", "Lebah", "Rumah Raka"];
const far = (): Experiment => ({
  ask: "Raka sedang di pulau lain. Dini mengirim pesan HALO kepadanya.", more: "Dini mengira internet itu satu komputer raksasa.", task: "Ikuti pesannya keluar dari rumah Dini.",
  display: world({ hidden: ["Elang", "Pari", "Rusa", "Lebah"] }, ["Di antaranya apa?"]), says: "Komputernya sebesar apa, ya?",
  moves: [{ label: "Ikuti pesannya", next: () => ({
    feedback: "seen", ask: "Pesannya masuk ke jaringan Elang, milik perusahaan yang dibayar keluarga Dini tiap bulan.", more: "Isinya banyak router, bukan satu komputer raksasa.", task: "Ikuti lagi sampai ke Raka.",
    display: world({ trail: ["Rumah Dini", "Elang"], hidden: ["Pari", "Rusa", "Lebah"] }, ["Jaringan Elang"]), says: "Ini belum internetnya?",
    moves: [{ label: "Ikuti sampai Raka", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Pesannya lewat jaringan Pari dan Lebah, milik perusahaan lain, lalu sampai di rumah Raka.", more: "Tidak ada komputer raksasa di sepanjang jalan.",
      display: world({ trail: HIGH }, ["Jaringan yang dilewati"]), says: "Terus, internetnya yang mana?", complete: true, go: "Cari internetnya",
    }) }],
  }) }],
});

export const InternetKejadian = trials("kejadian", null, far);
