import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** The lines that say how strong a connection is. `count` of the four are filled. */
const Bars = ({ x, y, count, size = 1 }: { x: number; y: number; count: number; size?: number }) => <g transform={`translate(${x} ${y}) scale(${size})`}>
  {[14, 22, 30, 38].map((tall, i) => <rect key={i} x={i*14} y={38-tall} width="10" height={tall} rx="2" strokeWidth="3" fill={i < count ? "var(--accent)" : "var(--text)"} />)}
</g>;

/** What Dini sees: the lines on the phone, and what became of the message. */
export function screen(count: number, line: string, legend: string[]): Display {
  return { ...picture(<>
    <Bars x={150} y={14} count={count} size={2.2} />
    <text x="210" y="154" fontSize="38" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
  </>, `Garis sinyal ${count} dari 4. ${line}.`), legend };
}

export type Way = {
  /** The three stops. The first is a phone, with its lines. */
  stops?: [string, string, string];
  bars?: number;
  /** Which of the two connections is broken. */
  cut?: 0 | 1;
  /** What stands under the second and the third stop. */
  under?: [string, string];
  /** Look at a connection, or at the last stop. */
  look?: 0 | 1 | 2;
};
/** From the phone to the computer of the app. Dashes are radio, a line is a cable. */
export function way({ stops = ["HP Dini", "Router", "Perantara"], bars = 4, cut, under = ["nyala", "nyala"], look }: Way, legend: string[]): Display {
  return { ...picture(<>
    {look !== undefined && look < 2 && <rect x={106 + look*152} y="26" width="56" height="124" rx="6" strokeWidth="3" fill="var(--tone-hint)" />}
    {[0, 1].map(i => <g key={i} transform={`translate(${112 + i*152} 88)`}>
      <path d="M3 0h38" strokeWidth="6" fill="none" strokeDasharray={i ? undefined : "5 10"} />
      {cut === i && <path d="M9-15l26 30M35-15 9 15" strokeWidth="7" fill="none" />}
    </g>)}
    {stops.map((name, i) => <g key={name} transform={`translate(${4 + i*152} 26)`}>
      <rect width="108" height="124" rx="8" strokeWidth={look === i && i === 2 ? 5 : 3} fill={look === i && i === 2 ? "var(--tone-hint)" : "var(--text)"} />
      <text x="54" y="36" fontSize="20" fontWeight="bold" stroke="none" textAnchor="middle">{name}</text>
      {i ? <text x="54" y="92" fontSize="25" stroke="none" textAnchor="middle">{under[i-1]}</text> : <Bars x={18} y={54} count={bars} size={1.38} />}
    </g>)}
  </>, `Jalurnya ${stops.join(", ")}. Garis sinyal ${bars} dari 4. ${stops[1]} ${under[0]}, ${stops[2]} ${under[1]}.${cut === undefined ? "" : ` ${stops.at(cut)} ke ${stops.at(cut+1)} putus.`}`), legend };
}

const stuck = (): Experiment => ({
  ask: "Dini mau mengirim pesan ke Raka lewat Wi-Fi rumah. Garis sinyalnya penuh, empat dari empat.", task: "Kirim pesannya.",
  display: screen(4, "siap dikirim", ["HP Dini"]), says: "Penuh, berarti lancar.",
  moves: [{ label: "Kirim pesan", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Pesannya tidak terkirim. Garis sinyalnya masih penuh.", more: "Dini mengira ia terlalu jauh dari kotak Wi-Fi.", task: "Coba dekati kotak Wi-Fi-nya.",
    display: screen(4, "belum terkirim", ["HP Dini"]), says: "Lho, kan penuh?",
    moves: [{ label: "Dekati kotaknya", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Dini sudah berdiri di sebelah kotak Wi-Fi. Pesannya tetap tidak terkirim.", more: "Berarti garis sinyal penuh belum menjamin pesannya sampai.",
      display: screen(4, "belum terkirim", ["HP di sebelah kotak"]), says: "Terus, apa yang rusak?", complete: true, go: "Ikuti jalur pesannya",
    }) }],
  }) }],
});

export const WifiKejadian = trials("kejadian", null, stuck);
