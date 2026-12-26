import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const PembukaKesimpulan = summary([
  ["[Browser] itu aplikasi.", panel("Aplikasi", "di HP-mu")],
  ["Ia punya tiga tugas.", panel("Minta", "baca, gambar")],
  ["Satu halaman, banyak file.", panel("3 file", "1 halaman")],
  ["Mesin pencari itu situs.", panel("Situs", "daftar halaman")],
], "Browser meminta file halaman ke server, membacanya, lalu menggambarnya. Mesin pencari adalah situs yang dibuka di dalamnya, dan internet adalah jalurnya.");
