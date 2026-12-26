import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

const encoder = new TextEncoder(), older = new TextDecoder("windows-1252");
/** One emoji with a single number. Some others are put together from several, and would take more than four bytes. */
export const CAT = "🐱";
/** The bytes of UTF-8 as ordinary numbers, worked out here and never typed in. é is kept as one letter, not as e with a mark. */
export const bytesOf = (text: string) => [...encoder.encode(text.normalize("NFC"))];
/** The same bytes read by a rule from before, where every byte is a letter of its own. */
export const misread = (text: string) => older.decode(encoder.encode(text.normalize("NFC")));
export const listOf = (text: string) => bytesOf(text).join(" ");

/** A message with the bytes of each letter under it. */
export function spelled(text: string, legend: string[], open = true): Display {
  const letters = [...text.normalize("NFC")].map(letter => ({ letter, own: bytesOf(letter) })), all = letters.flatMap(({ own }) => own);
  const count = open ? all.length : letters.length, wide = Math.min(76, 412/count);
  let at = (420 - wide*count)/2;
  return { ...picture(<>{letters.map(({ letter, own }, i) => {
    const from = at, places = open ? own : ["?"];
    at += places.length*wide;
    return <g key={i}>
      <text x={from + places.length*wide/2} y="60" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{letter === " " ? "␣" : letter}</text>
      {places.length > 1 && <path d={`M${from+6} 84v-8h${places.length*wide-12}v8`} fill="none" strokeWidth="4" />}
      {places.map((byte, j) => <g key={j} transform={`translate(${from + j*wide + 2} 92)`}>
        <rect width={wide-4} height="58" rx="5" strokeWidth="3" fill={places.length > 1 ? "var(--signal)" : "var(--accent)"} />
        <text x={wide/2-2} y={29 + wide*.15} fontSize={Math.min(30, wide*.46)} fontWeight="bold" stroke="none" textAnchor="middle">{byte}</text>
      </g>)}
    </g>;
  })}</>, letters.map(({ letter, own }) => `${letter === " " ? "Spasi" : letter === CAT ? "Emoji kucing" : letter} ${open ? own.join(" ") : "belum diketahui"}.`).join(" ")), legend };
}

/** Two screens with what they show, for a message on its way. */
export function phones(dini: string, raka: string, legend = ["HP Dini", "HP Raka"]): Display {
  return { ...picture(<>{[dini, raka].map((text, i) => <g key={i} transform={`translate(${6 + i*210} 30)`}>
    <rect width="198" height="120" rx="14" strokeWidth="6" fill={i ? "var(--signal)" : "var(--accent)"} />
    <rect x="12" y="24" width="174" height="72" rx="8" strokeWidth="3" fill="var(--text)" />
    <text x="99" y="74" fontSize={[...text].length > 5 ? 32 : 40} fontWeight="bold" stroke="none" textAnchor="middle">{text || "…"}</text>
  </g>)}</>, `Di HP Dini tertulis ${dini}. Di HP Raka ${raka ? `tertulis ${raka}` : "belum ada pesan"}.`), legend };
}

export const PLACE = "Café";
const send = (): Experiment => ({
  ask: `Dini dan Raka janjian. Dini mengetik nama tempatnya, ${PLACE}.`, task: "Kirim pesannya ke HP Raka.",
  display: phones(PLACE, ""), says: "Ketemu di sana, ya!",
  moves: [{ label: "Kirim pesan", next: () => ({
    feedback: "seen", mood: "Kaget", ask: `Di HP Raka tertulis ${misread(PLACE)}. Huruf é jadi dua huruf aneh.`, task: "Untuk tahu sebabnya, lihat dulu bagaimana HP menyimpan huruf.",
    display: phones(PLACE, misread(PLACE)), says: "Kok jadi begitu?", complete: true, go: "Lihat caranya",
  }) }],
});

export const TeksKejadian = trials("kejadian", null, send);
