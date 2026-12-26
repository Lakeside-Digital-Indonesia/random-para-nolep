import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";
import { bytesOf, CAT, listOf, misread, PLACE } from "./teks-kejadian";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="80" fontSize="80" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="156" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const TeksKesimpulan = summary([
  ["Tiap huruf punya nomor.", panel("A", `byte ${listOf("A")}`)],
  ["Bisa lebih dari satu byte.", panel(`é ${CAT}`, `${bytesOf("é").length} dan ${bytesOf(CAT).length} byte`)],
  ["Aturan lain, tulisan aneh.", panel(misread(PLACE), "byte-nya sama")],
  ["Aturan sama, terbaca lagi.", panel(PLACE, "UTF-8")],
], "Teks disimpan sebagai byte menurut sebuah aturan, misalnya [UTF-8]. Pembaca harus memakai aturan yang sama. Panjang di layar belum tentu sama dengan banyaknya byte.");
