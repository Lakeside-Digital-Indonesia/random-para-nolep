import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";
import { sumOf, worth } from "./biner-kejadian";
import { codeOf } from "./data-digital-kejadian";

/** Only the digits and one line, so a quarter of a small screen can carry them. */
function panel(digits: (string | number)[], line: string, lit = digits.map(String)) {
  const wide = 416/digits.length;
  return picture(<>
    {digits.map((digit, i) => <g key={i} transform={`translate(${2 + wide*i} 6)`}>
      <rect width={wide-10} height="88" rx="8" strokeWidth="5" fill={lit[i] === "0" ? "var(--text)" : "var(--accent)"} />
      <text x={wide/2-5} y="67" fontSize="66" fontWeight="bold" stroke="none" textAnchor="middle">{digit}</text>
    </g>)}
    <text x="210" y="158" fontSize="56" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
  </>, line);
}
const board = (value: number, size = 4) => panel([...codeOf(value, size)], sumOf(value, size));

export const BinerKesimpulan = summary([
  ["Tiap letak punya artinya.", panel(worth(4), "dua kali lipat")],
  ["0101 berarti 5.", board(5)],
  ["1100 berarti 12.", board(12)],
  ["Tiga lampu cuma sampai 7.", board(7, 3)],
], "Menulis bilangan dengan 0 dan 1 disebut [biner]. Tiap letak berarti dua kali letak di kanannya. Kalau bilangannya tidak muat, tambah satu lampu.");
