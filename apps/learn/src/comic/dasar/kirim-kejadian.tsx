import { type Display, type Experiment, picture } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";

/** What the phone shows while it sends: how many bytes left, which is not the same as what was kept over there. */
export function sent(percent: number, line: string, legend: string[]): Display {
  return { ...picture(<>
    <text x="210" y="52" fontSize="42" fontWeight="bold" stroke="none" textAnchor="middle">{percent}%</text>
    <rect x="20" y="70" width="380" height="44" rx="8" strokeWidth="5" fill="var(--text)" />
    {percent > 0 && <rect x="26" y="76" width={368*percent/100} height="32" rx="4" strokeWidth="3" fill="var(--accent)" />}
    <text x="210" y="156" fontSize="30" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
  </>, `Garis kemajuan ${percent}%. ${line}.`), legend };
}

const stuck = (): Experiment => ({
  ask: "Dini mengirim foto Moci ke halaman /foto di situs klub-moci.contoh.", more: "Garis di layar menunjukkan berapa banyak yang sudah berangkat.", task: "Kirim fotonya.",
  display: sent(0, "belum dikirim", ["Layar HP Dini"]), says: "Biar semua lihat Moci.",
  moves: [{ label: "Kirim foto", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Garisnya berhenti di 80%. Sambungannya terputus.", more: "Dini mengira sebagian besar fotonya sudah ada di situs.", task: "Minta Raka membuka halamannya.",
    display: sent(80, "terputus", ["Layar HP Dini"]), says: "Tinggal sedikit lagi!",
    moves: [{ label: "Buka di HP Raka", next: () => ({
      feedback: "seen", mood: "Bingung", ask: "Di HP Raka tidak ada foto baru. Sepotong pun tidak.", more: "Jadi 80% di HP Dini bukan berarti 80% foto ada di situs.",
      display: sent(80, "di situs: tidak ada", ["Layar HP Dini"]), says: "Terus, yang 80% ke mana?", complete: true, go: "Lihat sisi server",
    }) }],
  }) }],
});

export const KirimKejadian = trials("kejadian", null, stuck);
