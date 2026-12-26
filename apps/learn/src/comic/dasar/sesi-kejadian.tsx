import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { greet } from "./ingat-kejadian";

const again = (): Experiment => ({
  ask: "Kemarin Dini masuk ke Klub Moci dengan kata sandinya, lalu melihat-lihat.", task: "Buka halaman fotonya, seperti kemarin.",
  display: greet("Sudah masuk", "Kemarin"), says: "Sandinya sudah kuketik.",
  moves: [{ label: "Buka halaman foto", next: () => ({
    feedback: "seen", ask: "Halaman foto terbuka tanpa menanyakan kata sandi. Halaman lain juga begitu.", more: "Kata sandinya cuma diketik satu kali, di awal.", task: "Sekarang buka lagi hari ini.",
    display: greet("Foto klub", "Kemarin"), says: "Lancar semua.",
    moves: [{ label: "Buka hari ini", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Hari ini situsnya meminta Dini masuk lagi.", more: "Dini mengira akunnya terhapus. HP dan aplikasinya masih sama dengan kemarin.",
      display: greet("Masuk dulu, ya", "Hari ini"), says: "Kemarin kan sudah?", complete: true, go: "Cari sebabnya",
    }) }],
  }) }],
});

export const SesiKejadian = trials("kejadian", null, again);
