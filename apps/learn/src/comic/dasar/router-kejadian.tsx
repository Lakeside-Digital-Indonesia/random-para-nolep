import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** Places on the map. The first and the last are where people are, the ones between are routers. */
export type Net = { spots: Record<string, [x: number, y: number]>; links: [string, string][] };
export const TOWN: Net = {
  spots: { "Rumah Dini": [44, 90], A: [134, 90], B: [210, 38], C: [210, 142], D: [286, 90], "Rumah Raka": [376, 90] },
  links: [["Rumah Dini", "A"], ["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"], ["D", "Rumah Raka"]],
};
/** Three ways next to each other, so a way that starts well can still end nowhere. */
export function three(from: string, to: string, [first, high, middle, low, last]: [string, string, string, string, string]): Net {
  return {
    spots: { [from]: [44, 90], [first]: [122, 90], [high]: [210, 28], [middle]: [210, 90], [low]: [210, 152], [last]: [298, 90], [to]: [376, 90] },
    links: [[from, first], ...[high, middle, low].flatMap((one): [string, string][] => [[first, one], [one, last]]), [last, to]],
  };
}

type Now = { /** Where the packet has been. */ trail?: string[]; cut?: [string, string][]; /** Did it end there, or is it on its way. */ look?: string };
const joins = (pair: string[], one: [string, string]) => pair.includes(one[0]) && pair.includes(one[1]);
/** The map, with the way of a packet as a thick line and a cross on each broken cable. */
export function map({ spots, links }: Net, { trail = [], cut = [], look = trail.at(-1) }: Now, legend: string[]): Display {
  const gone = (link: [string, string]) => cut.some(one => joins(one, link)), went = (link: [string, string]) => trail.some((name, i) => i > 0 && joins([trail[i-1]!, name], link));
  return { ...picture(<>
    {links.map(link => {
      const [[x1, y1], [x2, y2]] = [spots[link[0]]!, spots[link[1]]!];
      return <g key={link.join()}>
        <path d={`M${x1} ${y1}L${x2} ${y2}`} strokeWidth={went(link) ? 11 : 4} strokeDasharray={gone(link) ? "5 9" : undefined} fill="none" />
        {gone(link) && <path d={`M${(x1+x2)/2 - 11} ${(y1+y2)/2 - 11}l22 22m0-22l-22 22`} strokeWidth="7" fill="none" />}
      </g>;
    })}
    {Object.entries(spots).map(([name, [x, y]], i, all) => {
      const fill = name === look ? "var(--tone-hint)" : trail.includes(name) ? "var(--accent)" : "var(--text)", words = name.split(" ");
      return i && i < all.length-1 ? <g key={name}>
        <circle cx={x} cy={y} r="24" strokeWidth="4" fill={fill} />
        <text x={x} y={y+11} fontSize="31" fontWeight="bold" stroke="none" textAnchor="middle">{name}</text>
      </g> : <g key={name}>
        <rect x={x-40} y={y-32} width="80" height="64" rx="8" strokeWidth="4" fill={fill} />
        {words.map((word, line) => <text key={word} x={x} y={y + 8 + (line - (words.length-1)/2)*24} fontSize={word.length > 5 ? 18 : 21} fontWeight="bold" stroke="none" textAnchor="middle">{word}</text>)}
      </g>;
    })}
  </>, `${trail.length ? `Paket lewat ${trail.join(", ")}.` : `Router ${Object.keys(spots).slice(1, -1).join(", ")} di antara ${Object.keys(spots).at(0)} dan ${Object.keys(spots).at(-1)}.`}${cut.map(([a, b]) => ` Kabel ${a} ke ${b} putus.`).join("")}`), legend };
}

export const HIGH = ["Rumah Dini", "A", "B", "D", "Rumah Raka"], LOW = ["Rumah Dini", "A", "C", "D", "Rumah Raka"];
const cable: [string, string] = ["B", "D"];
const leaving = (): Experiment => ({
  ask: "Paket Dini keluar dari router di rumah. Rumah Raka jauh, jadi paketnya melewati router lain.", more: "Di gambar, A sampai D adalah router di luar rumah.", task: "Kirim satu paket ke rumah Raka.",
  display: map(TOWN, {}, ["Jalan yang ada"]), says: "Banyak juga, ya.",
  moves: [{ label: "Kirim paket pertama", next: () => ({
    feedback: "seen", ask: "Paketnya lewat A, B, lalu D, dan sampai di rumah Raka.", more: "Sekarang kabel antara B dan D putus.", task: "Kirim satu paket lagi.",
    display: map(TOWN, { trail: HIGH }, ["Jalan paket pertama"]), says: "Yah, kabelnya putus.",
    moves: [{ label: "Kirim paket kedua", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Paket kedua tetap sampai. Kali ini jalannya A, C, lalu D.", more: "Dini tidak mengubah apa pun, dan tujuannya masih sama.",
      display: map(TOWN, { trail: LOW, cut: [cable] }, ["Jalan paket kedua"]), says: "Siapa yang membelokkan?", complete: true, go: "Cari siapa yang memilih",
    }) }],
  }) }],
});

export const RouterKejadian = trials("kejadian", null, leaving);
