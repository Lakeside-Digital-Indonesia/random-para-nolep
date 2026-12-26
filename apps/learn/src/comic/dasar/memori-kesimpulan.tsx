import { spaces, summary } from "../../lessons/dasar";

export const MemoriKesimpulan = summary([
  ["[RAM] sisa 1.", spaces("KKKMMFF", "F")],
  ["Musik berhenti, sisa 3.", spaces("KKKFF", "F", 8, { freed: 2 })],
  ["Kamera ditutup, sisa 4.", spaces("MMFF", "F", 8, { freed: 3 })],
  ["Game jalan, foto aman.", spaces("GGGGMMFF", "F")],
], "Game perlu 4 kotak. Kapan menghentikan musik saja sudah cukup? Saat sisa awalnya 2. Foto di penyimpanan tetap ada, juga saat HP mati.");
