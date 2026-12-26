import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="66" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const HttpsKesimpulan = summary([
  ["Isinya diacak di jalan.", panel("k7 Rz 9w", "bukan kartu pos")],
  ["Nama server dicocokkan.", panel("Sertifikat", "nama sama")],
  ["Gembok bukan janji jujur.", panel("Gembok", "jalur dan nama")],
  ["Cek namanya dulu.", panel("moci, mocii", "beda situs")],
], "[HTTPS] mengacak isi di jalan, dan [sertifikat] membuktikan nama server-nya. Situs penipu juga bisa punya gembok, jadi eja dulu alamatnya sebelum mengirim yang rahasia.");
