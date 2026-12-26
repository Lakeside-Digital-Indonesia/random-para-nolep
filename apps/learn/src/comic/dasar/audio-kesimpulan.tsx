import { summary } from "../../lessons/dasar";
import { MEOW, plot } from "./audio-kejadian";

export const AudioKesimpulan = summary([
  ["Suara jadi gelombang.", plot(MEOW, { legend: [] })],
  ["Tingginya dicatat.", plot(MEOW, { per: 8, legend: [] })],
  ["Jarang: puncak hilang.", plot(MEOW, { per: 4, played: true, legend: [] })],
  ["Bit sedikit: meleset.", plot(MEOW, { per: 8, bits: 2, played: true, legend: [] })],
], "Rekaman suara adalah deretan [sampel], yaitu tinggi gelombang pada jarak waktu tetap. Sampel per detik mengatur seringnya, bit per sampel telitinya.");
