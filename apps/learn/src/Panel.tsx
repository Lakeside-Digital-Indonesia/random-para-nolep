import type { ReactNode } from "react";
import fokus from "./assets/kucing-fokus.avif";
import keren from "./assets/kucing-keren.avif";
import sapa from "./assets/kucing-sapa.avif";
import tanya from "./assets/kucing-tanya.avif";
import type { Next } from "./lib/progress";
import { useProjects } from "./lib/projects";
import { type Entry, journal } from "./lib/journal";
import { place } from "./lib/place";
import { examResult, firstStep, knownIn, resumeAt } from "./lib/progress";
import { connections, lookOf, type Reason, type Skill, type Sub, type Trunk } from "./lib/tree";
import type { Lesson } from "./lessons";
import { ASKED, examId, exams } from "./lessons/kasus-ujian";
import { tasks } from "./lessons/proyek";
import { lookAt, noteOf, Sign, WORDS } from "./Sign";
import { Barcode, Wall } from "./Vectors";
import css from "./Panel.module.css";

type Spot = Trunk | Sub | Skill;
type OnPick = (one: Spot) => void;
type Shared = { skills: Skill[]; trunks: Trunk[]; all: Entry[]; next?: Next; onPick: OnPick };
const cats = { fokus, keren, sapa, tanya };
const names = (list: { name: string }[]) => list.map((one) => one.name).join(", ");
const doorOf = (lesson: Lesson, state: string) => (resumeAt(lesson) ? "Lanjut" : ({ again: "Tes ulang", done: "Main lagi", firm: "Main lagi" } as Record<string, string>)[state] ?? "Mulai");

/** One or two words for the state something is in, and the look that goes with it. */
const chipOf = (spot: Spot, trunks: Trunk[]): [look: string, text: string] => {
  if (spot.kind === "skill") { const look = lookAt(spot, trunks); return [look, WORDS[look]]; }
  const look = lookOf(spot);
  return [look, look === "whole" ? "Lulus" : look === "ready" ? (spot.kind === "sub" ? "Siap ujian" : "Proyek") : look === "none" ? WORDS.none : `${spot.passed}/${spot.total}`];
};

/** What is chosen in the tree: what it is, how it stands, and always one way to go on. */
export function About({ spot, ...shared }: { spot: Spot } & Shared) {
  return (
    <section className={`about ${css.about}`} aria-label="Skill yang dipilih">
      <div className={`board ${css.board}`} aria-hidden="true"><Wall lights /></div>
      {spot.kind === "trunk" ? <AboutTrunk trunk={spot} {...shared} /> : spot.kind === "sub" ? <AboutSub sub={spot} {...shared} /> : <AboutSkill skill={spot} {...shared} />}
      {!journal.isKept() && <p className={css.warn}>Browser ini menolak menyimpan. Progresmu hilang saat halaman ditutup.</p>}
    </section>
  );
}

/** The top, in the colour of the state, with a cell for every skill inside. */
const Head = ({ tag, spot, cells, trunks }: { tag: string; spot: Spot; cells?: Skill[]; trunks: Trunk[] }) => {
  const [look, chip] = chipOf(spot, trunks);
  return (
    <header className={`head ${css.head}`} data-look={look}>
      <Wall /><b aria-hidden="true">{spot.mark}</b>
      <p className={css.tags}><span className="serial">{tag}</span><span className={`chip ${css.chip}`}><Sign look={look} />{chip}</span></p>
      <h2 tabIndex={-1}>{spot.kind === "skill" ? spot.label ?? spot.name : spot.name}</h2>
      {cells && <div className={`meter ${css.meter}`} aria-hidden="true">{cells.map((skill) => <i key={skill.key} data-look={lookAt(skill, trunks)} />)}</div>}
    </header>
  );
};
/** Everything named here can be pressed to go and see it in the tree. `data-to` is how SkillTree finds the row again on the way back. With a reason a skill goes by its name on the map, since the reason uses that name. */
const Rows = ({ title, items, trunks, onPick }: { title: string; items: { spot: Spot; done: boolean; reason?: Reason }[]; trunks: Trunk[]; onPick: OnPick }) => (
  <div className={css.rows}><h3>{title}</h3>
    <ul className={`needed ${css.needed}`}>{items.map(({ spot, done, reason }) => { const [look, chip] = chipOf(spot, trunks), why = reason && `why-${spot.key}`; return <li key={spot.key} data-done={done} data-look={look}><button type="button" data-to={spot.key} aria-describedby={why} onClick={() => onPick(spot)}><span>{reason && spot.kind === "skill" ? spot.label ?? spot.name : spot.name}</span><small><Sign look={look} />{chip}</small></button>{reason && <p id={why} className={css.why}>{reason.why} <span>{reason.change}</span></p>}</li>; })}</ul>
  </div>
);
/** The parts of a lesson, with those already behind you filled in. */
const Parts = ({ lesson, at }: { lesson: Lesson; at: number }) => lesson.stages && (
  <div className={css.parts}><h3>Isinya</h3><ol>{lesson.stages.map((stage, i) => <li key={i} data-on={i < at || undefined}>{stage}</li>)}</ol></div>
);
/** The way on, with the cat beside it. */
const Foot = ({ pose, label, children }: { pose: keyof typeof cats; label: string; children: ReactNode }) => (
  <footer className={`foot ${css.foot}`}><div>{children}</div><div className={css.mate} aria-hidden="true"><img src={cats[pose]} width="520" height="520" alt="" /><Barcode label={label} /></div></footer>
);
/** Everything left here is locked, so point at what opens it. */
const Unlock = ({ own, all }: { own: Skill[]; all: Entry[] }) => {
  const shut = own.find((skill) => skill.state === "locked")!, first = firstStep(shut.lesson!, all);
  return <><p className={`soon ${css.soon}`}>Skill di sini masih terkunci. Ini yang membukanya.</p><a className="go" href={`#/${first.id}`}>Kerjakan {first.name}</a></>;
};
/** Nothing to do here yet, so point at what there is. */
const Instead = ({ next, say }: { next?: Next; say: string }) => (
  <>
    <p className={`soon ${css.soon}`}>{say}</p>
    {next && <a className="go" href={`#/${next.id}`}>{next.kind === "lesson" ? `Coba dulu: ${next.lesson.name}` : next.kind === "exam" ? `Coba dulu: Ujian ${exams[next.part]!.name}` : `Coba dulu: Proyek ${tasks[next.trunk]!.name}`}</a>}
  </>
);
const isShut = (own: Skill[]) => own.some((skill) => skill.state === "locked");
const isDone = (skill: Skill) => ["done", "again", "firm"].includes(skill.state);
/** What to suggest. Skills an exam covered can still be played, but are left out here, unless one was left halfway. */
const toDo = (own: Skill[], trunks: Trunk[]) => { const rank = ["now", "open", "again"]; return own.filter((skill) => skill.state === "now" || rank.includes(lookAt(skill, trunks))).sort((a, b) => rank.indexOf(a.state) - rank.indexOf(b.state))[0]; };

function AboutTrunk({ trunk, trunks, all, next, onPick }: { trunk: Trunk } & Shared) {
  const own = trunk.subs.flatMap((sub) => sub.skills), needs = trunks.filter((other) => trunk.needs.includes(other.id)), todo = toDo(own, trunks), ready = trunk.subs.find((sub) => sub.state === "ready");
  const task = tasks[trunk.id], sent = useProjects().find((one) => one.trunk === trunk.id), whole = trunk.mastery === 1;
  return (
    <>
      <Head tag="SKILL INDUK" trunks={trunks} spot={trunk} cells={own} />
      <p>{trunk.about}</p>
      {needs.length > 0 && <Rows title="Syaratnya" items={needs.map((spot) => ({ spot, done: spot.mastery === 1 }))} trunks={trunks} onPick={onPick} />}
      {!whole && <Rows title="Lulus ujian semua ini" items={trunk.subs.map((spot) => ({ spot, done: spot.state === "whole" }))} trunks={trunks} onPick={onPick} />}
      <Foot pose={whole ? "keren" : trunk.ready ? "sapa" : "fokus"} label={trunk.mark}>
        {whole ? <p className={css.proven}>Proyekmu diterima. {trunk.name} sudah kamu kuasai.</p> : !trunk.ready && <p className={css.free}>{task ? "Terakhir, kirim proyekmu." : "Terakhir, kirim proyek. Tugasnya lagi disusun."}</p>}
        {sent?.status === "waiting" && <p className={css.free}>Proyekmu lagi diperiksa.</p>}
        {sent?.status === "returned" && trunk.ready && <p className={css.free}>Proyekmu perlu diperbaiki sedikit lagi.</p>}
        {trunk.ready ? <a className="go" href={`#/proyek/${trunk.id}`}>{sent?.status === "waiting" ? "Lihat kiriman" : sent ? "Perbaiki proyek" : "Kirim proyek"}</a>
          : whole ? <a className="quiet" href={`#/proyek/${trunk.id}`}>Lihat proyek</a>
          : ready ? <a className="go" href={`#/${examId(ready.id)}`}>Ujian {ready.name}</a>
          : todo && !needs.length ? <a className="go" href={`#/${todo.lesson!.id}`}>{doorOf(todo.lesson!, todo.state)}: {todo.name}</a>
          : isShut(own) ? <Unlock own={own} all={all} />
          : <Instead next={next} say={!todo && own.some((skill) => skill.lesson) ? "Semua yang sudah jadi di sini sudah kamu kuasai. Sisanya lagi disiapkan." : "Belum ada yang bisa dikerjakan di sini."} />}
        {task && !trunk.ready && !whole && <a className={css.over} href={`#/proyek/${trunk.id}`}>Lihat tugas proyeknya</a>}
      </Foot>
    </>
  );
}

function AboutSub({ sub, trunks, all, next, onPick }: { sub: Sub } & Shared) {
  const todo = toDo(sub.skills, trunks), last = sub.exam ? examResult(all, sub.id) : null, unmade = sub.skills.every((skill) => !skill.lesson), exam = `#/${examId(sub.id)}`;
  return (
    <>
      <Head tag={trunks.find((trunk) => trunk.subs.some((one) => one.key === sub.key))!.name.toUpperCase()} trunks={trunks} spot={sub} cells={sub.skills} />
      <p>{sub.about}</p>
      <Rows title={sub.state === "whole" ? "Yang kamu kuasai" : sub.exam ? "Sebelum ujian" : "Isinya"} items={sub.skills.map((spot) => ({ spot, done: isDone(spot) || sub.state === "whole" }))} trunks={trunks} onPick={onPick} />
      <Foot pose={sub.state === "whole" ? "keren" : sub.state === "ready" ? "sapa" : unmade ? "tanya" : "fokus"} label={sub.id.toUpperCase().slice(0, 9)}>
        {sub.state === "whole" && <p className={css.proven}>Lulus ujian. Bagian ini sudah kamu kuasai.</p>}
        {last && !last.passed && <p className={css.free}>Ujian terakhir: {last.right} dari {ASKED}. Masih lemah di {names(sub.skills.filter((skill) => last.weak.includes(skill.lesson?.id ?? "")))}.</p>}
        {!sub.exam && !unmade && <p className={css.free}>{sub.skills.every((skill) => skill.lesson) ? "Ujiannya lagi disiapkan." : "Ujiannya dibuka setelah semua skill di sini jadi."}</p>}
        {unmade ? <Instead next={next} say="Semua skill di sini lagi disiapkan." />
          : sub.state === "ready" ? <a className="go" href={exam}>{last ? "Coba ujian lagi" : "Ikut ujian"}</a>
          : sub.state === "whole" ? <a className="quiet" href={exam}>Latihan ujian</a>
          : <>
            {todo ? <a className="go" href={`#/${todo.lesson!.id}`}>{doorOf(todo.lesson!, todo.state)}: {todo.name}</a> : isShut(sub.skills) ? <Unlock own={sub.skills} all={all} /> : <Instead next={next} say={sub.skills.every((skill) => skill.lesson) ? "Semua skill di sini sudah lulus." : "Yang sudah jadi di sini sudah lulus."} />}
            {sub.exam && <a className={css.over} href={exam}>Udah bisa? Langsung ujian</a>}
          </>}
      </Foot>
    </>
  );
}

function AboutSkill({ skill, skills, trunks, all, next, onPick }: { skill: Skill } & Shared) {
  const { lesson, state } = skill;
  const links = connections(skills);
  const related = links.flatMap(({ from, to, required, reason }) =>
    required ? [] : from === skill ? [{ spot: to, reason }] : to === skill ? [{ spot: from, reason }] : []);
  const more = related.length > 0 && <Rows title="Garis putus-putus · terkait" items={related.map(one => ({ ...one, done: isDone(one.spot) }))} trunks={trunks} onPick={onPick} />;
  const sub = trunks.flatMap((trunk) => trunk.subs).find((one) => one.skills.some((own) => own.key === skill.key))!;
  if (!lesson) return <><Head tag={sub.name.toUpperCase()} trunks={trunks} spot={skill} />
    <div className={css.askBig}><p>Nanti kamu bisa menjawab</p><blockquote>{skill.ask}</blockquote></div>
    <Rows title={`Sebagian dari ${sub.name}`} items={sub.skills.filter((one) => one.key !== skill.key).map((spot) => ({ spot, done: isDone(spot) }))} trunks={trunks} onPick={onPick} />
    {more}
    <Foot pose="tanya" label={WORDS.none.toUpperCase()}><Instead next={next} say="Skill ini lagi disiapkan." /></Foot></>;
  const known = knownIn(all), at = resumeAt(lesson), look = lookAt(skill, trunks), opens = links.filter(({ from, required }) => required && from === skill), needs = links.filter(({ to, required }) => required && to === skill), told = needs.filter(({ reason }) => reason);
  if (state === "locked") {
    const first = firstStep(lesson, all, known);
    return (
      <>
        <Head tag={lesson.code} trunks={trunks} spot={skill} />
        <p><strong>{lesson.name}</strong> · {lesson.about}</p>
        <Rows title={`Syaratnya, ${lesson.needs.filter((id) => known.has(id)).length} dari ${lesson.needs.length} beres`} items={needs.map(({ from, reason }) => ({ spot: from, done: known.has(from.lesson!.id), reason }))} trunks={trunks} onPick={onPick} />
        {more}
        <Parts lesson={lesson} at={0} />
        <Foot pose="fokus" label={lesson.code}>
          <a className="go" href={`#/${first.id}`}>Kerjakan {first.name}</a>
          {sub.exam && <a className={css.over} href={`#/${examId(sub.id)}`}>Udah bisa? Ujian {sub.name}</a>}
        </Foot>
      </>
    );
  }
  return (
    <>
      <Head tag={lesson.code} trunks={trunks} spot={skill} />
      <p><strong>{lesson.name}</strong> · {lesson.about}</p>
      {(at > 0 || !["open", "now"].includes(look)) && <p className={css.where}>{at ? `Berhenti di bagian ${at + 1} dari ${lesson.scenes.length}${state === "again" ? ". Tes ulang dihitung kalau main dari awal" : ""}` : noteOf({ ...skill, state: look })}</p>}
      {lesson.id === "penjawab" && !known.has("nurut") && <Rows title="Baru kenal komputer? Mulai dari nol" items={[{ spot: skills.find(one => one.lesson?.id === "nurut")!, done: false }]} trunks={trunks} onPick={onPick} />}
      <Parts lesson={lesson} at={isDone(skill) && !at ? lesson.scenes.length : at} />
      {told.length > 0 && <Rows title="Lanjutan dari" items={told.map(({ from, reason }) => ({ spot: from, done: isDone(from), reason }))} trunks={trunks} onPick={onPick} />}
      {opens.length > 0 && <Rows title="Membuka" items={opens.map(({ to, reason }) => ({ spot: to, done: isDone(to), reason }))} trunks={trunks} onPick={onPick} />}
      {more}
      <Foot pose={isDone(skill) ? "keren" : "sapa"} label={lesson.code}>
        <a className="go" href={`#/${lesson.id}`}>{doorOf(lesson, state)}</a>
        {at > 0 && <a className={css.over} href={`#/${lesson.id}`} onClick={() => place.clear(lesson.id)}>Ulang dari awal</a>}
      </Foot>
    </>
  );
}
