import { type Experiment, Explore, spaces, type Told } from "../lessons/Experiment";
import { Top } from "../Top";
import css from "./Gallery.module.css";

const board = (...how: Parameters<typeof spaces>) => ({ ...spaces(...how), legend: ["K Kamera", "M Musik", "G Game", "F Foto"] });
/** One moment of the RAM lesson for each kind of feedback, with what the drawing can point at. */
const moments: Record<string, Told & Pick<Experiment, "ask" | "says" | "display" | "feedback" | "mood">> = {
  "Bebas mencoba": { ask: "Game perlu 4 kotak RAM.", task: "Atur kamera dan musik, lalu buka game.", says: "Coba atur sendiri.", display: board("KKKMMFF", "F") },
  Dugaan: { feedback: "guess", ask: "Musik masih menyala.", task: "Kalau musik berhenti, berapa kotak yang kosong?", says: "Hmm, berapa ya?", display: board("KKKMMFF", "F") },
  "Hasil coba": { feedback: "seen", mood: "Kaget", ask: "Game perlu 4 kotak, yang kosong 3.", more: "Musik sudah berhenti, tapi game belum muat.", says: "Belum muat.", display: board("KKKFF", "F", 8, { waiting: "GGGG" }) },
  Belum: { feedback: "wrong", ask: "Dugaanmu 4 kotak. Yang kosong 1 + 2 = 3.", more: "Musik hanya melepas dua kotak.", says: "Kurang satu.", display: board("KKKFF", "F", 8, { freed: 2 }) },
  Mantap: { feedback: "right", ask: "Kamera melepas 3 kotak RAM.", more: "Sekarang ada 4 kotak kosong. Game bisa dibuka.", says: "Cukup!", display: board("MMFF", "F", 8, { freed: 3 }) },
  Petunjuk: { feedback: "hint", ask: "Lihat kotak yang ditunjuk.", task: "Bandingkan jumlah kotak kamera dan musik.", says: "Mana yang lebih besar?", display: board("KKKMMFF", "F", 8, { look: "KM" }) },
};

export function FeedbackExample({ state }: { state: string }) {
  const start = (): Experiment => ({ ...moments[state]!, moves: [{ label: "Ulangi", next: start }] });
  return <div className={css.exercise}><div className="play"><Top home={false} /><main>
    <Explore start={start} part="contoh" number={1} finish={() => {}} />
  </main></div></div>;
}
