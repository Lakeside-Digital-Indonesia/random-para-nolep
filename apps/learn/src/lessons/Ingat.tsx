import { type FormEvent, useState } from "react";
import { journal } from "../lib/journal";
import { Submit } from "../ui/controls/Action";
import { Scene, type SceneProps } from "./Scene";

export type Question = { ask: string; answer: string; /** Other words for the same thing. */ also?: string[]; fact: string; card: number };
/** Brackets, quotes and case never decide whether someone remembered. */
const plain = (text: string) => (text.trim() === "/" ? "/" : text.toLowerCase().replace(/[<>/="'\s]/g, ""));

/** From memory, without anything on the screen to copy. A miss comes back at the end. */
export function Recall({ asked, ...props }: SceneProps & { asked: Question[] }) {
  const [queue, setQueue] = useState(asked);
  const [typed, setTyped] = useState("");
  const [missed, setMissed] = useState(false);
  const now = queue[0], solved = !now;
  const check = (event: FormEvent) => {
    event.preventDefault();
    const mine = plain(typed);
    if (!now || !mine) return;
    if (missed) { setQueue([...queue.slice(1), now]); setMissed(false); }
    else if (mine === now.answer || now.also?.includes(mine)) setQueue(queue.slice(1));
    else {
      setMissed(true);
      journal.add({ lesson: props.lesson, scene: "ingat-lagi", kind: "guess", ok: false, thought: `${now.ask} ${mine}`, truth: `Jawabannya ${now.answer}` });
      return;
    }
    setTyped("");
  };
  return (
    <Scene {...props} id="ingat-lagi" title="Ingat lagi" solved={solved} next="Selesai" card={missed ? now!.card : undefined}
      ask={solved ? "Semuanya dari ingatanmu sendiri." : "Tanpa contekan. Lupa itu wajar, nanti ditanya lagi."} todo={solved ? "Materi ini selesai." : "Ketik jawabannya, pendek saja."}
      say={solved ? <p><b>Semua ingat.</b> Mengingat sendiri kayak gini bikin lebih nempel daripada baca ulang.</p> : missed ? <p>Jawabannya <b>{now!.answer}</b>. Nanti pertanyaan ini muncul lagi.</p> : <p>{asked.length - queue.length} dari {asked.length} sudah ingat.</p>}>
      <form className="ask-me" tabIndex={solved ? 0 : undefined} onSubmit={check}>
        {now ? <>
          <label htmlFor="ingat">{now.ask}</label>
          <div><input id="ingat" key={now.ask} autoFocus value={typed} readOnly={missed} maxLength={10} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} onChange={(event) => setTyped(event.target.value)} />
            <Submit disabled={!typed.trim()}>{missed ? "Lanjut" : "Cek"}</Submit></div>
        </> : <ul>{asked.map((one) => <li key={one.answer}><code>{one.answer}</code>{one.fact}</li>)}</ul>}
      </form>
    </Scene>
  );
}
