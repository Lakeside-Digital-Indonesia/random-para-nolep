import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const BagiKesimpulan = summary([
  ["Tiap proses punya ruang.", panel("Dibagi", "satu-satu")],
  ["Ruang lain ditolak.", panel("Ditolak", "bukan ruangnya")],
  ["Kurang? Minta kotak kosong.", panel("Minta", "kotak kosong")],
  ["Penuh? Ada yang berhenti.", panel("Penuh", "yang diam dulu")],
], "Sistem operasi memberi tiap proses ruangnya sendiri di [RAM]. Karena itu catatan satu aplikasi tidak tertimpa aplikasi lain.");
