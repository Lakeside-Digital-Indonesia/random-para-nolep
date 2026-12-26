import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="82" fontSize="70" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const WifiKesimpulan = summary([
  ["Wi-Fi sampai router saja.", panel("HP, router", "lewat radio")],
  ["Penuh belum tentu sampai.", panel("4 dari 4", "tapi gagal")],
  ["Cek perangkat lain juga.", panel("HP, laptop", "gagal semua")],
  ["Ada jalan lain ke luar.", panel("Menara", "tanpa router")],
], "Wi-Fi menyambungkan HP ke router, dan garis sinyal hanya mengukur bagian itu. Pesan bisa berhenti di sambungan HP ke router, di jalur ke luar, atau di aplikasi yang mati.");
