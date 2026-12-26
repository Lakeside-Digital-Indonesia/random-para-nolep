import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="60" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const PilihKesimpulan = summary([
  ["Membuat aplikasinya.", panel("Membuat", "rancang, tulis")],
  ["Menjaganya tetap baik.", panel("Menjaga", "uji, aman, nyala")],
  ["Boleh rangkap tugas.", panel("1 orang", "3 tugas")],
  ["Baca tugasnya dulu.", panel("Jabatan?", "lihat kerjanya")],
], "Aplikasi lahir dari enam macam tugas: merancang, membuat tampilan, membuat server, mengurus jaringan, menguji, dan menjaga keamanan. Kamu boleh mulai dari yang paling ingin kamu coba.");
