import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const GandaKesimpulan = summary([
  ["Satu inti bergantian.", panel("G L G L", "satu inti")],
  ["Pekerjaannya tetap sama.", panel("3 + 3", "tetap 6 giliran")],
  ["Dua inti bisa bersamaan.", panel("2 inti", "dua bersamaan")],
  ["Yang menunggu dilewati.", panel("Tunggu", "data atau giliran")],
], "Satu inti mengerjakan satu proses dalam satu waktu. Sistem operasi membagi gilirannya. Kalau aplikasi diam, cek apa yang ditunggunya.");
