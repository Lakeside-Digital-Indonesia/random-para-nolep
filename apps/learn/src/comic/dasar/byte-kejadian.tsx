import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { worth } from "./biner-kejadian";
import { codeOf } from "./data-digital-kejadian";

const Box = ({ x, y, wide, tall, digit, dashed }: { x: number; y: number; wide: number; tall: number; digit: string; dashed?: boolean }) => <g transform={`translate(${x} ${y})`}>
  <rect width={wide} height={tall} rx="4" strokeWidth="3" strokeDasharray={dashed ? "6 5" : undefined} fill={digit === "1" && !dashed ? "var(--accent)" : "var(--text)"} />
  <text x={wide/2} y={tall/2 + wide*.29} fontSize={wide*.82} fontWeight="bold" stroke="none" textAnchor="middle">{digit}</text>
</g>;

/** How many bits have room to be drawn large next to each other. */
const ACROSS = 10;
/**
 * Bits one after another, the way they are kept. `cuts` are the groups they are read in, with what each comes to.
 * More groups than fit next to each other get a line each, unless they have a name. Then they stay in one row, as they are
 * kept, with a bracket over each: the worth of a bit is counted from the right, and the groups are not.
 */
export function row(cuts: { bits: string; says?: string; name?: string }[], legend: string[]): Display {
  const all = cuts.map(({ bits }) => bits).join(""), told = cuts.some(({ says }) => says), long = all.length > ACROSS, named = cuts.some(({ name }) => name), split = long && !named, gap = named ? 8 : 14;
  const lines = split ? cuts.map(one => Array.of(one)) : [cuts];
  const wide = split ? told ? 32 : 41 : named ? (412 - gap*(cuts.length-1))/all.length : 41, tall = 48, step = 57, top = split ? (180 - lines.length*step + step-tall)/2 : named ? 78 : 44;
  return { ...picture(<>{lines.map((line, down) => {
    let at = split && told ? 5 : split ? (420 - wide*line[0]!.bits.length)/2 : (420 - wide*all.length - gap*(cuts.length-1))/2;
    return <g key={down} transform={`translate(0 ${top + down*step})`}>{line.map(({ bits, says, name }, group) => {
      const from = at;
      at += bits.length*wide + gap;
      return <g key={group}>
        {[...bits].map((digit, i) => <Box key={i} x={from + i*wide} y={0} wide={wide-3} tall={tall} digit={digit} />)}
        {name && <>
          <path d={`M${from} -8v-8h${bits.length*wide-3}v8`} fill="none" strokeWidth="4" />
          <text x={from + bits.length*wide/2} y="-25" fontSize="28" fontWeight="bold" stroke="none" textAnchor="middle">{name}</text>
        </>}
        {says && (split ? <text x={from + bits.length*wide + 6} y="33" fontSize="26" fontWeight="bold" stroke="none">{says}</text> : <>
          <path d={`M${from} 60v8h${bits.length*wide-3}v-8`} fill="none" strokeWidth="4" />
          <text x={from + bits.length*wide/2} y="104" fontSize="32" fontWeight="bold" stroke="none" textAnchor="middle">{says}</text>
        </>)}
      </g>;
    })}</g>;
  })}</>, told ? cuts.map(({ bits, says }) => `${bits} terbaca ${says}.`).join(" ") : named ? cuts.map(({ bits, name }) => `${name}: ${bits}.`).join(" ") : cuts.length > 1 ? `Bit ${cuts.map(({ bits }) => bits).join(", ")}.` : `Deretan bit ${all}.`), legend };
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
  ask: "Dini dan Raka mengoleksi stiker tempel. HP Dini mencatat jumlahnya sebagai biner: Dini 5 jadi 101, Raka 3 jadi 11.",
  more: "Keduanya disimpan berderet di HP.",
  display: row([{ bits: "101", says: "Dini 5" }, { bits: "11", says: "Raka 3" }], ["Yang dicatat"]), says: "Punyaku lebih banyak.",
  moves: [{ label: "Simpan berderet", next: () => ({
    feedback: "seen", ask: "Yang tersimpan cuma 10111, tanpa tanda batas.", more: "Sekarang HP harus membacanya lagi.",
    display: row([{ bits: "10111" }], ["Yang tersimpan"]), says: "Batasnya di mana?",
    moves: [{ label: "Baca lagi", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "HP bisa memotongnya jadi 10 dan 111. Stiker Dini terbaca 2, stiker Raka 7.",
      more: "Bitnya tidak ada yang berubah. HP perlu tahu berapa bit yang dibaca sekaligus.",
      display: row([{ bits: "10", says: "Dini 2" }, { bits: "111", says: "Raka 7" }], ["Yang terbaca"]), says: "Stikerku kok dua?", complete: true, go: "Buat aturan panjangnya",
    }) }],
  }) }],
});

export const ByteKejadian = trials("kejadian", null, kept);
