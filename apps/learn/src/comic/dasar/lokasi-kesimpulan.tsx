import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two boxes at most, in large print, so a quarter of a small screen can carry them. */
const panel = (...boxes: [inside: string, address: string, lit?: boolean][]) => picture(<>{boxes.map(([inside, address, lit], i) => <g key={i} transform={`translate(${210 - boxes.length*95 + i*190} 0)`}>
  <rect x="8" y="6" width="174" height="96" rx="8" strokeWidth="5" fill={lit ? "var(--accent)" : "var(--text)"} />
  <text x="95" y="81" fontSize="76" fontWeight="bold" stroke="none" textAnchor="middle">{inside}</text>
  <text x="95" y="162" fontSize="56" stroke="none" textAnchor="middle">{address}</text>
</g>)}</>, boxes.map(([inside, address]) => `Alamat ${address}, isi ${inside}.`).join(" "));

export const LokasiKesimpulan = summary([
  ["Tiap kotak punya alamat.", panel(["3", "43"])],
  ["Isi berubah, alamat tetap.", panel(["4", "43", true])],
  ["Alamat lain tidak berubah.", panel(["4", "43"], ["9", "44", true])],
  ["Salah alamat, data tertimpa.", panel(["12", "60", true], ["3", "61"])],
], "[CPU] membaca dan menulis isi [RAM] lewat alamatnya. Menulis mengganti isi di satu alamat saja. Membaca tidak menghapusnya.");
