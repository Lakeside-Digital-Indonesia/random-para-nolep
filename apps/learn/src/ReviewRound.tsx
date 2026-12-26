import { useEffect, useRef, useState } from "react";
import { ActionButton, Board, NavLink, Screen } from "./Form";
import { type Lesson, lessons } from "./lessons";
import { Fetched } from "./Fetched";
import css from "./lessons/Brief.module.css";
import { Explore } from "./lessons/Experiment";
import { Leaving } from "./Leaving";
import { type Case, play } from "./lessons/kasus-ulang";
import { ROUND, turnOf } from "./lessons/ulang";
import { journal, startLesson, statusOf } from "./lib/journal";
import { progressOf } from "./lib/progress";
import { useJournal } from "./lib/useJournal";
import { countOf, Sign, whenOf } from "./Sign";
import posters from "./Posters.module.css";
import { SettingsButton } from "./Top";

/**
 * A review as one short case. Whether it is its turn is asked once, on the way in: finishing it is what ends the turn,
 * and the result has to stay on the screen after that.
 */
export function ReviewRound({ id }: { id: string }) {
  const [round] = useState(() => {
    const all = journal.all(), lesson = lessons.find((one) => one.id === id);
    if (!lesson?.load || !progressOf(all).skills.some((skill) => skill.lesson === lesson && skill.state === "again")) return null;
    return { lesson, load: lesson.load, ...turnOf(all, id) };
  });
  // The list has another address, so its links to this round keep working.
  useEffect(() => { if (!round) location.replace("#/ulang"); }, [round]);
  return round && <Fetched lesson={round.lesson} load={round.load}>{({ cases }) => <Round lesson={round.lesson} one={cases[round.which]} turn={round.turn} />}</Fetched>;
}

function Round({ lesson, one, turn }: { lesson: Lesson; one: Case; turn: number }) {
  const [run] = useState(() => startLesson(lesson.id, 0));
  useEffect(run.listen, [run]);
  const [missed, miss] = useState(false), [hinted, hint] = useState(false), [asking, ask] = useState(false), [done, finish] = useState(false), [begun, begin] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!asking) return;
    box.current?.showModal();
    box.current?.querySelector("h1")?.focus();
  }, [asking]);
  const leaving = <Leaving on={begun && !done} title="Keluar dari tes ulang?" stay="Lanjut kerjakan">Tes ulang ini belum selesai, jadi hari ini belum dihitung. Kamu bisa mulai lagi kapan saja hari ini.</Leaving>;
  if (done) return <><Result lesson={lesson} missed={missed} hinted={hinted} />{leaving}</>;
  return (
    <div className="play">
      <header className="bar">
        <a href="#/ulang">Keluar</a>
        <span className="serial">{lesson.code}</span>
        <button type="button" className="help" onClick={() => ask(true)}>Petunjuk</button>
        <span className="stage">Tes ulang</span>
        <SettingsButton />
      </header>
      <main onClickCapture={() => begin(true)}>
        <Explore start={() => play(one, turn)} part={ROUND}
          onMove={(assessment, complete) => {
            if (typeof assessment === "object") miss(true);
            if (assessment) journal.add({ lesson: lesson.id, scene: ROUND, kind: "guess", ok: assessment === "correct", ...(typeof assessment === "object" && assessment) });
            if (complete) journal.add({ lesson: lesson.id, scene: ROUND, kind: "solved" });
          }}
          finish={() => { run.finish(); finish(true); }} />
      </main>
      {leaving}
      {asking && <dialog ref={box} className="guide" aria-label="Petunjuk" onClose={() => ask(false)}>
        <div className={css.brief}>
          <div className={css.read}><div>
            <h1 tabIndex={-1}>Petunjuk</h1>
            {hinted ? <p className={css.why}>{one.hint}</p>
              : <p className={css.why}>{missed ? "Tadi ada yang meleset, jadi hari ini memang belum dihitung. Petunjuknya boleh dibuka." : "Kalau petunjuknya dibuka, tes ulang hari ini belum dihitung. Besok bisa dicoba lagi."}</p>}
          </div></div>
          {hinted ? <ActionButton onClick={() => box.current?.close()}>Kembali ke kasus</ActionButton>
            : <div className="moves">
              <ActionButton variant="quiet" onClick={() => { journal.add({ lesson: lesson.id, scene: ROUND, kind: "hint" }); hint(true); }}>Buka petunjuk</ActionButton>
              <ActionButton onClick={() => box.current?.close()}>Coba sendiri dulu</ActionButton>
            </div>}
        </div>
      </dialog>}
    </div>
  );
}

/** Whether today counted and why, before anything else is offered. */
function Result({ lesson, missed, hinted }: { lesson: Lesson; missed: boolean; hinted: boolean }) {
  const all = useJournal(), { firm, reviews } = statusOf(all, lesson.id), { skills, next } = progressOf(all);
  const ok = all.filter((entry) => entry.lesson === lesson.id && entry.kind === "passed").at(-1)?.ok;
  const left = skills.filter((skill) => skill.state === "again").length, due = skills.find((skill) => skill.lesson.id === lesson.id)!.due;
  const why = ok ? "Kamu menyelesaikan kasusnya tanpa salah dan tanpa petunjuk, jadi hari ini dihitung."
    // Only when another tab finished the same review first.
    : ok === undefined ? "Tes ulang ini sudah dimainkan hari ini, jadi putaran barusan tidak mengubah hitungannya."
    : `${missed && hinted ? "Tadi ada yang meleset dan petunjuknya dibuka" : hinted ? "Tadi petunjuknya dibuka" : "Tadi ada yang meleset"}, jadi hari ini belum dihitung. Hasil sebelumnya tetap ada.`;
  return (
    <Screen name={`ulang-${lesson.id}`} tone="lanjut" mark={lesson.code.slice(-2)} pose={ok ? "keren" : "tanya"} title={ok ? firm ? "Ini udah nempel." : "Berhasil hari ini." : "Belum dihitung."} bar={<a href="#/">Menu</a>} kind="end"
      tape={{ front: `Tes ulang ${lesson.name}`, back: lesson.code }} detail={<><p className="serial">{lesson.code}</p><h2>{lesson.name}</h2><p>{lesson.about}</p></>}>
      <Board action={left ? <NavLink variant="primary" href="#/ulang">Tes ulang, {left} lagi</NavLink> : <NavLink variant="primary" href={next ? `#/${next.id}` : "#/skill"}>{next?.kind === "lesson" ? `Lanjut: ${next.lesson.name}` : next ? "Lanjut main" : "Lihat skill tree"}</NavLink>}
        more={<NavLink href={`#/${lesson.id}`}>Main materinya lagi</NavLink>}>
        <p className={posters.lead}>{why}</p>
        <p className={posters.aside}><Sign look={firm ? "firm" : "done"} />{firm ? `${countOf(reviews)}. Nggak diingatkan lagi.` : `Tes ulang ${whenOf(due)}, ${countOf(reviews)}.`}</p>
      </Board>
    </Screen>
  );
}
