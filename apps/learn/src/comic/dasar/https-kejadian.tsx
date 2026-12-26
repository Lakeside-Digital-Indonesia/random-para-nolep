import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { sheet } from "../../lessons/kasus-ulang";

export const SITE = "klub-moci.contoh", SECRET = "HADIAH DI LACI", MIXED = "k7 Rz 9w Qe";
/** What can be made out of a packet by somebody it passes on the way. */
export const passing = (page: string, inside: string, legend: string, look: number[] = [], site = SITE) => sheet([["Situs", site], ["Halaman", page], ["Isi", inside]], look, [legend]);

const postcard = (): Experiment => ({
  ask: "Dini di perpustakaan, memakai Wi-Fi umum. Ia menulis pesan rahasia untuk klubnya di halaman /tamu.", more: `Pesannya: ${SECRET}.`, task: "Kirim pesannya.",
  display: passing("/tamu", SECRET, "Di HP Dini"), says: "Jangan sampai Moci tahu.",
  moves: [{ label: "Kirim pesan", next: () => ({
    feedback: "seen", ask: "Pesannya sampai di server Klub Moci. Di jalan, paketnya diteruskan alat Wi-Fi perpustakaan.", task: "Lihat paketnya dari sisi perpustakaan.",
    display: passing("?", "?", "Lewat perpustakaan"), says: "Cuma lewat, kan?",
    moves: [{ label: "Lihat dari sana", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Isinya terbaca jelas, persis seperti yang diketik Dini.", more: "HTTP mengirim isi apa adanya, seperti kartu pos. Yang ikut meneruskannya bisa membacanya.",
      display: passing("/tamu", SECRET, "Dilihat dari perpustakaan", [1, 2]), says: "Rahasianya kelihatan!", complete: true, go: "Cari cara menutupnya",
    }) }],
  }) }],
});

export const HttpsKejadian = trials("kejadian", null, postcard);
