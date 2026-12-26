import { summary } from "../../lessons/dasar";
import { scene } from "./simpan-kejadian";

export const SimpanKesimpulan = summary([
  ["Foto berbintang disimpan.", scene("bintang", "bintang")],
  ["Hati ditempel, belum disimpan.", scene("hati", "bintang")],
  ["HP mati.", scene("mati", "bintang")],
  ["Dibuka lagi, hatinya hilang.", scene("bintang", "bintang")],
], "Yang muncul lagi adalah versi terakhir yang selesai disimpan. Perubahan sesudahnya hilang saat HP mati. Ada aplikasi yang menunggu diminta, ada yang menyimpan sendiri.");
