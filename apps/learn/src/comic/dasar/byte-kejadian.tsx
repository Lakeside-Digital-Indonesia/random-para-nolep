import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { worth } from "./biner-kejadian";
import { codeOf } from "./data-digital-kejadian";

const Box = ({ x, y, wide, tall, digit, dashed }: { x: number; y: number; wide: number; tall: number; digit: string; dashed?: boolean }) => <g transform={`translate(${x} ${y})`}>
  <rect width={wide} height={tall} rx="4" strokeWidth="3" strokeDasharray={dashed ? "6 5" : undefined} fill={digit === "1" && !dashed ? "var(--accent)" : "var(--text)"} />
  <text x={wide/2} y={tall/2 + wide*.29} fontSize={wide*.82} fontWeight="bold" stroke="none" textAnchor="middle">{digit}</text>
</g>;

/** How many bits still read well next to each other on a small phone. Not eight, or the end of a line would give the byte away. */
const ACROSS = 10;
/**
 * Bits one after another, the way they are kept. `cuts` are the groups they are read in, with what each comes to.
 * A long row goes on in the next line, and once it is read every group has a line of its own.
 */
export function row(cuts: { bits: string; says?: string }[], legend: string[]): Display {
  const all = cuts.map(({ bits }) => bits).join(""), told = cuts.some(({ says }) => says), long = all.length > ACROSS;
  const lines = !long ? [cuts] : told ? cuts.map(one => Array.of(one)) : Array.from({ length: Math.ceil(all.length/ACROSS) }, (_, i) => [{ bits: all.slice(i*ACROSS, (i+1)*ACROSS), says: undefined }]);
  const wide = long && told ? 32 : 41, tall = 48, step = 57, top = long ? (180 - lines.length*step + step-tall)/2 : 44;
  return { ...picture(<>{lines.map((line, down) => {
    let at = long ? 5 : (420 - wide*all.length - 14*(cuts.length-1))/2;
    return <g key={down} transform={`translate(0 ${top + down*step})`}>{line.map(({ bits, says }, group) => {
      const from = at;
      at += bits.length*wide + 14;
      return <g key={group}>
        {[...bits].map((digit, i) => <Box key={i} x={from + i*wide} y={0} wide={wide-3} tall={tall} digit={digit} />)}
        {says && (long ? <text x={from + bits.length*wide + 6} y="33" fontSize="26" fontWeight="bold" stroke="none">{says}</text> : <>
          <path d={`M${from} 60v8h${bits.length*wide-3}v-8`} fill="none" strokeWidth="4" />
          <text x={from + bits.length*wide/2} y="104" fontSize="32" fontWeight="bold" stroke="none" textAnchor="middle">{says}</text>
        </>)}
      </g>;
    })}</g>;
  })}</>, told ? cuts.map(({ bits, says }) => `${bits} terbaca ${says}.`).join(" ") : `Deretan bit ${all}.`), legend };
}

/** One group of bits with what each stands for. A number that does not fit leaves its first bit outside. */
export function group(value: number, line: string, legend: string[], size = 8): Display {
  const over = value >= 2 ** size, places = over ? size+1 : size, wide = Math.min(56, 412/places), left = (420 - wide*places)/2;
  return { ...picture(<>{worth(places).map((one, i) => <g key={one}>
      <Box x={left + i*wide} y={26} wide={wide-4} tall={56} digit={value & one ? "1" : "0"} dashed={over && !i} />
      <text x={left + (i+.5)*wide - 2} y="106" fontSize={places > 8 ? 17 : 21} fontWeight="bold" stroke="none" textAnchor="middle">{one}</text>
    </g>)}
    {over && <path d={`M${left + wide - 2} 14v98`} strokeWidth="5" />}
    <text x="210" y="158" fontSize="33" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
  </>, `${over ? `${codeOf(value, places)}. Bit paling kiri tidak muat, tersisa ${codeOf(value, places).slice(1)}` : codeOf(value, size)}. ${line}.`), legend };
}

/** Without a length of their own, two numbers in a row can be cut in more than one way. */
const kept = (): Experiment => ({
  ask: "HP Dini mencatat jumlah stiker sebagai biner. Stiker Dini 5, jadi 101. Stiker Raka 3, jadi 11.",
  task: "Keduanya disimpan berderet di HP.",
  display: row([{ bits: "101", says: "Dini 5" }, { bits: "11", says: "Raka 3" }], ["Yang dicatat"]), says: "Punyaku lebih banyak.",
  moves: [{ label: "Simpan berderet", next: () => ({
    feedback: "seen", ask: "Yang tersimpan cuma 10111, tanpa tanda batas.", task: "Sekarang HP harus membacanya lagi.",
    display: row([{ bits: "10111" }], ["Yang tersimpan"]), says: "Batasnya di mana?",
    moves: [{ label: "Baca lagi", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "HP bisa memotongnya jadi 10 dan 111. Stiker Dini terbaca 2, stiker Raka 7.",
      task: "Bitnya tidak ada yang berubah. HP perlu tahu berapa bit yang dibaca sekaligus.",
      display: row([{ bits: "10", says: "Dini 2" }, { bits: "111", says: "Raka 7" }], ["Yang terbaca"]), says: "Stikerku kok dua?", complete: true, go: "Buat aturan panjangnya",
    }) }],
  }) }],
});

export const ByteKejadian = trials("kejadian", null, kept);
