import type { ReactNode } from "react";
import { NavLink } from "./Form";
import { cases } from "./lessons/ulang";
import { ENOUGH, PER_DAY } from "./lib/journal";
import { later } from "./lib/later";
import { place } from "./lib/place";
import { progressOf, resumeAt } from "./lib/progress";
import { useJournal } from "./lib/useJournal";
import { Block, Empty, Page } from "./Page";
import { Steps } from "./Side";
import { countOf, whenOf } from "./Sign";
import css from "./Reviews.module.css";

type Row = ReturnType<typeof progressOf>["skills"][number];

const List = ({ rows, action }: { rows: Row[]; action: (row: Row, i: number) => ReactNode }) => (
  <ul className={css.rows}>{rows.map((row, i) => (
    <li key={row.lesson.id}>
      <div>
        <h3>{row.lesson.name}</h3>
        <p className={css.count}><Steps at={row.reviews} of={ENOUGH} />{countOf(row.reviews)}</p>
        {!cases[row.lesson.id] && resumeAt(row.lesson) > 0 && <p>Terakhir berhenti di bagian {resumeAt(row.lesson) + 1}. Tes ulang mulai lagi dari awal.</p>}
      </div>
      {action(row, i)}
    </li>
  ))}</ul>
);

/** The one way into the reviews: what waits today, in any order, and what comes back tomorrow. */
export function Reviews() {
  const all = useJournal(), { skills, next, behind } = progressOf(all);
  const byDue = (a: Row, b: Row) => a.due!.getTime() - b.due!.getTime();
  const due = skills.filter((skill) => skill.state === "again").sort(byDue), coming = skills.filter((skill) => skill.state === "done" && skill.due).sort(byDue);
  return (
    <Page bar={<a href="#/">Menu</a>} title={<>Tes <em>ulang</em></>}>
      {due.length > 0 && <>
        <p className={css.lead}>Main sampai tamat, tanpa salah dan tanpa bantuan. Setelah {ENOUGH} hari berhasil, pengingatnya berhenti.{behind > 0 && ` Paling banyak ${PER_DAY} per hari, ${behind} lagi menyusul.`}</p>
        <Block id="u-now" title="Hari ini">
          {/* A short round leaves the bookmark alone. A whole lesson only counts from the first part, so there an old one goes. */}
          <List rows={due} action={({ lesson }, i) => <NavLink variant={i ? "quiet" : "primary"} href={cases[lesson.id] ? `#/ulang/${lesson.id}` : `#/${lesson.id}`} onClick={() => { if (!cases[lesson.id]) place.clear(lesson.id); }}>Mulai<span className="sr"> {lesson.name}</span></NavLink>} />
        </Block>
        <div className={css.later}>
          {later.isToday() ? <p>Kamu pilih nanti. Menu mengingatkan lagi besok.</p> : <>
            <NavLink variant="quiet" href="#/" onClick={() => later.choose()}>Nanti aja</NavLink>
            <p>Diingatkan lagi besok. Hari yang kelewat nggak menumpuk dan hasil sebelumnya tetap ada.</p></>}
        </div>
      </>}
      {!due.length && <Empty pose={coming.length || behind ? "keren" : "tanya"}>
        <p>{behind ? `Cukup buat hari ini. ${behind} lagi menyusul, paling banyak ${PER_DAY} per hari.` : coming.length ? "Hari ini nggak ada yang perlu dites ulang." : "Belum ada yang perlu dites ulang. Materi yang baru tamat muncul di sini besoknya."}</p>
        <NavLink variant="primary" href={next ? `#/${next.id}` : "#/skill"}>{!next ? "Lihat skill tree" : all.length ? "Lanjut main" : "Mulai main"}</NavLink>
      </Empty>}
      {coming.length > 0 && <Block id="u-next" title={`Mulai ${whenOf(coming[0]!.due)}`}>
        <List rows={coming} action={({ lesson }) => <NavLink href={`#/${lesson.id}`}>Main lagi<span className="sr"> {lesson.name}</span></NavLink>} />
        <p className={css.note}>Main lagi hari ini boleh, tapi belum dihitung.</p>
      </Block>}
      {skills.some((skill) => skill.state === "firm") && <p className={css.lead}>Yang udah nempel nggak diingatkan lagi. Kamu tetap bisa memainkannya dari <a href="#/skill">skill tree</a>.</p>}
    </Page>
  );
}
