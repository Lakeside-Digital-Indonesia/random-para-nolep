import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** A line of time. The button is pressed on the left, and the cat jumps where the line ends. */
export function delay(ms: number, legend: string[], jump = "lompat", scale = 400): Display {
  const x = 40 + 320*Math.min(1, ms/scale);
  return { ...picture(<>
    <path d="M40 104h340" strokeWidth="4" strokeDasharray="4 9" fill="none" />
    <path d={`M40 104H${x}`} strokeWidth="12" stroke="var(--ink-strong)" fill="none" />
    <circle cx="40" cy="104" r="17" strokeWidth="4" fill="var(--accent)" />
    <circle cx={x} cy="104" r="17" strokeWidth="4" fill="var(--tone-hint)" />
    <text x="16" y="154" fontSize="25" fontWeight="bold" stroke="none">tekan</text>
    <text x={Math.max(x, 150)} y="154" fontSize="25" fontWeight="bold" stroke="none" textAnchor="middle">{jump}</text>
    <text x="210" y="56" fontSize="42" fontWeight="bold" stroke="none" textAnchor="middle">{ms} milidetik</text>
  </>, `Dari menekan tombol sampai ${jump}: ${ms} milidetik.`), legend };
}

const late = (): Experiment => ({
  ask: "Dini main game bareng Raka. Unduhannya cepat, dan garis sinyalnya penuh.", more: "Moci berlari, dan ada batu di depannya.", task: "Tekan tombol lompat.",
  display: { ...picture(<>
    <path d="M20 148h380" strokeWidth="5" fill="none" />
    <circle cx="110" cy="112" r="34" strokeWidth="5" fill="var(--text)" /><path d="M84 92l-4-30 24 18M136 92l4-30-24 18" strokeWidth="5" fill="var(--text)" />
    <circle cx="98" cy="110" r="4" stroke="none" /><circle cx="122" cy="110" r="4" stroke="none" />
    <path d="M286 148l14-38 34-8 24 46Z" strokeWidth="5" fill="var(--accent)" /><path d="M172 112h64m-14-14 14 14-14 14" strokeWidth="6" fill="none" />
  </>, "Moci berlari ke arah batu."), legend: ["Moci", "Batu"] }, says: "Lompat, Moci!",
  moves: [{ label: "Tekan lompat", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Moci baru melompat sesudah menabrak batunya. Terlambat 300 milidetik.", more: "1.000 milidetik itu satu detik. Semua angka di sini angka simulasi.", task: "Lebarkan internetnya dua kali.",
    display: delay(300, ["Tekanan tombol Dini"]), says: "Aku sudah menekan!",
    moves: [{ label: "Lebarkan internetnya", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Unduhannya makin cepat, tapi lompatannya tetap terlambat 300 milidetik.", more: "Berarti yang kurang bukan lebar jalurnya.",
      display: delay(300, ["Sesudah dilebarkan"]), says: "Kok sama saja?", complete: true, go: "Ikuti tekanan tombolnya",
    }) }],
  }) }],
});

export const NgelagKejadian = trials("kejadian", null, late);
