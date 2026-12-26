import type { Display, Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { layout, PHOTO, TITLE } from "./tulisan-kejadian";

/** The album with one button under the photo. What is written on it is all that a press can change. */
export const album = (button: string, legend: string[], pressed?: boolean): Display => layout([TITLE, PHOTO, { name: button, kind: "button" }], legend, { finger: pressed ? 3 : undefined, look: button });

const deaf = (): Experiment => ({
  ask: "Dini membuka Album Moci. Tulisan, foto dan tombol Suka sudah tampil. Sudah ada 4 orang yang suka.", task: "Tekan tombol Suka.",
  display: album("Suka 4", ["Layar HP Dini"]), says: "Aku yang kelima!",
  moves: [{ label: "Tekan Suka", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Tombolnya diam. Angkanya tetap 4.", more: "Tidak ada yang bergeser kali ini. Jari Dini tepat di tombolnya.", task: "Tekan sekali lagi.",
    display: album("Suka 4", ["Layar HP Dini", "Ditekan"], true), says: "Rusak, ya?",
    moves: [{ label: "Tekan sekali lagi", next: () => ({
      feedback: "seen", ask: "Masih diam. Dini menunggu beberapa detik.", task: "Coba untuk ketiga kalinya.",
      display: album("Suka 4", ["Layar HP Dini", "Ditekan lagi"], true), says: "Sabar...",
      moves: [{ label: "Tekan ketiga kali", next: () => ({
        feedback: "seen", mood: "Bingung", ask: "Sekarang angkanya jadi 5.", more: "Tombolnya sama, tekanannya sama. Yang berbeda cuma waktunya.",
        display: album("Suka 5", ["Layar HP Dini", "Ditekan"], true), says: "Kok baru sekarang?", complete: true, go: "Cari yang terlambat",
      }) }],
    }) }],
  }) }],
});

export const BereaksiKejadian = trials("kejadian", null, deaf);
