import { tell } from "../Istilah";
import { ActionButton } from "../ui/controls/Action";
import type { Briefing } from "./briefing";
import css from "./Brief.module.css";

/** What a lesson is for, how to play it, and what may confuse. */
export const Brief = ({ name, brief, onDone }: { name: string; brief: Briefing; onDone: () => void }) => (
  <div className={css.brief}>
    <div className={css.read}>
      <div>
        <h1 tabIndex={-1}>{name}</h1>
        <p className={css.why}>{tell(brief.why)}</p>
        <p><b>Habis ini kamu bisa</b> {tell(brief.can)}</p>
        <div className={css.note}><h2>Catatan penting</h2><p>{tell(brief.note)}</p></div>
      </div>
      <div>
        <h2>Cara main</h2>
        <ol>{brief.how.map((step) => <li key={step}>{tell(step)}</li>)}</ol>
        {brief.example && <><h2>Contohnya</h2><dl>{brief.example.map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what}</dd></div>)}</dl></>}
      </div>
    </div>
    <ActionButton onClick={onDone}>Paham</ActionButton>
  </div>
);
