import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** The tallest a wave gets in these drawings. */
export const TOP = 7;
/** One second of a meow, slowed down until it can be drawn: its height at the start of each sixteenth, and at the end. */
export const MEOW = [3, 4, 5, 4, 3, 5, 7, 5, 3, 1, 0, 1, 3, 5, 6, 5, 3];
/** The nearest height that so many bits can tell apart. */
export const round = (height: number, bits: number) => { const step = TOP / (2 ** bits - 1); return Math.round(Math.round(height/step)*step); };
/** Every so many-th height is a sample. `per` is how many there are in one second. */
export const samplesOf = (wave: number[], per: number, bits = 4) => Array.from({ length: per }, (_, i) => round(wave[i*(wave.length-1)/per]!, bits));

const LEFT = 40, WIDE = 370, HIGH = 128, FLOOR = 142;
const xOf = (at: number) => LEFT + WIDE*at, yOf = (height: number) => FLOOR - HIGH*height/TOP;
/** Goes through every height without a corner, since sound has none, and turns exactly at the peaks. */
function smooth(wave: number[]) {
  const third = 1/(wave.length-1)/3;
  const slope = (i: number) => { const before = wave[i-1], here = wave[i]!, next = wave[i+1]; return before === undefined || next === undefined || (here-before)*(next-here) <= 0 ? 0 : (next-before)/2; };
  return wave.map((height, i) => {
    const x = i/(wave.length-1);
    return i ? `C${xOf(x-2*third)} ${yOf(wave[i-1]! + slope(i-1)/3)} ${xOf(x-third)} ${yOf(height - slope(i)/3)} ${xOf(x)} ${yOf(height)}` : `M${xOf(x)} ${yOf(height)}`;
  }).join("");
}

type Plot = { per?: number; bits?: number; /** Draws what is played back, over the wave as it was. */ played?: boolean; /** Which heights are written at the side. */ marks?: number[]; /** Numbers the samples from 1. */ numbered?: boolean; legend: string[] };
/** A wave over time, and the samples taken from it. */
export function plot(wave: number[], { per = 0, bits = 4, played, marks = [], numbered, legend }: Plot): Display {
  const taken = samplesOf(wave, per, bits), at = (i: number) => xOf(i/per);
  return { ...picture(<>
    {marks.map(height => <g key={height}>
      <path d={`M${LEFT} ${yOf(height)}H410`} strokeWidth="1.5" strokeDasharray="3 6" />
      <text x="26" y={yOf(height)+6} fontSize={marks.length > 4 ? 18 : 22} fontWeight="bold" stroke="none" textAnchor="end">{height}</text>
    </g>)}
    <path d={`M${LEFT} 8V${FLOOR}H412`} fill="none" strokeWidth="3" />
    <path d={smooth(wave)} fill="none" strokeWidth={played ? 3 : 5} strokeDasharray={played ? "2 7" : undefined} stroke={played ? "currentColor" : "var(--accent-deep)"} />
    {played && <path d={`M${taken.map((height, i) => `${at(i)} ${yOf(height)}`).join("L")}H410`} fill="none" strokeWidth="6" stroke="var(--accent-deep)" />}
    {taken.map((height, i) => <g key={i}>
      {!played && <path d={`M${at(i)} ${FLOOR}V${yOf(height)}`} strokeWidth="4" />}
      <circle cx={at(i)} cy={yOf(height)} r={per > 8 ? 6 : 8} strokeWidth="3" fill="var(--signal)" />
      {numbered && <text x={at(i)} y="170" fontSize="23" fontWeight="bold" stroke="none" textAnchor="middle">{i+1}</text>}
    </g>)}
  </>, per ? `Gelombang dengan ${per} titik. Tingginya ${taken.join(", ")}.` : "Gelombang suara, naik dan turun tanpa putus."), legend };
}

const meow = (): Experiment => ({
  ask: "Moci adalah kucing Dini. Moci mengeong, dan Dini merekamnya dengan HP.", task: "Materi ini tanpa suara. Suaranya digambar sebagai gelombang.",
  display: plot(MEOW, { legend: ["Suara Moci selama 1 detik"] }), says: "Suaranya lucu!",
  moves: [{ label: "Simpan di HP", next: () => ({
    feedback: "seen", mood: "Bingung", ask: "Gelombangnya naik turun tanpa putus. HP cuma bisa menyimpan bilangan.", task: "Jadi HP harus mencatat gelombang itu sebagai deretan bilangan.",
    display: plot(MEOW, { legend: ["Suara Moci selama 1 detik"] }), says: "Bilangan yang mana?", complete: true, go: "Ukur tingginya",
  }) }],
});

export const AudioKejadian = trials("kejadian", null, meow);
