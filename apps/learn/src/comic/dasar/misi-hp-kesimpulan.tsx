import { spaces, summary } from "../../lessons/dasar";
import { scannerApps } from "./misi-hp-kejadian";
import { withLab } from "./misi-hp-lab";

export const MisiHpKesimpulan = withLab(summary([
  ["Penyimpanan penuh.", spaces("KKKMM", "VVVVFFFF")],
  ["[RAM] kurang.", spaces("EEGGGMM", "FFFFF")],
  ["Dua-duanya kurang.", spaces("GGGGGMM", "VVVFFF")],
  ["Belum diizinkan.", scannerApps],
], "Dari luar semuanya terlihat gagal. Periksa dulu, baru atur. Menutup aplikasi menambah ruang di RAM, bukan di penyimpanan, dan tidak mengubah izin."));
