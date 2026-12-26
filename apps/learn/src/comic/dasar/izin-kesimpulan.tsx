import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const IzinKesimpulan = summary([
  ["Aplikasi harus meminta.", panel("Minta", "kamu memilih")],
  ["Satu aplikasi, satu hal.", panel("1 izin", "untuk 1 hal")],
  ["Beri secukupnya.", panel("Sekali?", "atau tiap dipakai")],
  ["Tidak cocok? Cabut.", panel("Cabut", "bisa kapan saja")],
], "Aplikasi meminta, kamu memilih, sistem operasi membuka atau menutup jalannya. Diizinkan belum tentu bisa dipercaya, jadi cocokkan dengan tugasnya.");
