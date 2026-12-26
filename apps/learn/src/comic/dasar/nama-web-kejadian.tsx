import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { sheet } from "../../lessons/kasus-ulang";

/** The made-up site of this lesson. Both numbers come from the ranges that are set aside for examples. */
export const SITE = "klub-moci.contoh", FIRST = "203.0.113.7", SECOND = "198.51.100.20";
export const packet = (to: string, state: string, legend: string, look: number[] = []) => sheet([["Ke", to], ["Isi", "minta halaman"], ["Keadaan", state]], look, [legend]);

const typing = (): Experiment => ({
  ask: `Dini mengetik nama situs, ${SITE}. HP-nya menyiapkan paket untuk meminta halamannya.`, task: "Tulis nama itu di bagian Ke.",
  display: packet("?", "belum berangkat", "Paket dari HP Dini"), says: "Gampang, tinggal ketik.",
  moves: [{ label: "Tulis namanya", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Paketnya tidak bisa berangkat. Bagian Ke harus berisi [IP], bukan nama.", more: `Raka pernah mencatat IP situs itu: ${FIRST}.`, task: "Pakai IP dari catatan Raka.",
    display: packet(SITE, "tertahan", "Paket dari HP Dini", [0, 2]), says: "Router nggak kenal nama?",
    moves: [{ label: "Tulis IP-nya", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Paketnya berangkat, dan halamannya terbuka.", more: "Padahal sehari-hari Dini cuma mengetik nama, dan situsnya selalu terbuka.",
      display: packet(FIRST, "sampai", "Paket dari HP Dini", [0, 2]), says: "Biasanya siapa yang mengisi?", complete: true, go: "Cari yang mengisi IP-nya",
    }) }],
  }) }],
});

export const NamaWebKejadian = trials("kejadian", null, typing);
