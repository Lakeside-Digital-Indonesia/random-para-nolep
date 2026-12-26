import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string, bits = "") => picture(<>
  {bits && [...bits].map((bit, i) => <rect key={i} x={6 + i*52} y="4" width="44" height="30" rx="4" strokeWidth="4" fill={bit === "1" ? "var(--accent)" : "var(--text)"} />)}
  <text x="210" y={bits ? 104 : 88} fontSize="78" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="162" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const ByteKesimpulan = summary([
  ["Delapan bit dibaca bersama.", panel("1 byte", "8 bit", "00000101")],
  ["256 pola, termasuk 0.", panel("256", "banyaknya pola")],
  ["Terbesarnya 255.", panel("255", "semua bit 1", "11111111")],
  ["Yang lebih besar perlu byte lagi.", panel("300", "jadi 2 byte")],
], "Satu [byte] adalah delapan bit yang dibaca bersama. Polanya 256, dari 0 sampai 255. Bilangan yang tidak muat terbaca salah, jadi HP memakai byte tambahan.");
