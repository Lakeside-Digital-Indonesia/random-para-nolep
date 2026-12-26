import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const TulisanKesimpulan = summary([
  ["Yang datang dulu digambar.", panel("Bertahap", "tulisan dulu")],
  ["Yang menyusul mendorong.", panel("Geser", "ke bawah")],
  ["Sediakan tempatnya dulu.", panel("Kotak", "belum terisi")],
  ["Menggulir tidak meminta.", panel("Gulir", "gambar ulang")],
], "Halaman digambar bertahap, jadi yang datang belakangan bisa menggeser. Menggulir cuma menggambar ulang, dan perubahan kecil tidak meminta semuanya lagi.");
