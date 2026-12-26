import { place } from "./lib/place";
import { sizeOf } from "./lessons";
import { progressOf, resumeAt } from "./lib/progress";
import { badgesOf, lookOf, treeOf } from "./lib/tree";
import { useJournal } from "./lib/useJournal";
import { lookAt, noteOf, Sign } from "./Sign";
import { Hex } from "./SkillTree";
import tree from "./SkillTree.module.css";
import css from "./Profile.module.css";

/** What someone has to show: proof, the tree in small, and the lessons behind it. */
export function Profile() {
  const all = useJournal(), trunks = treeOf(all), { skills } = progressOf(all), going = place.all().map((one) => one.lesson);
  const own = trunks.flatMap((trunk) => trunk.subs.flatMap((sub) => sub.skills));
  const worked = skills.filter(({ lesson, state }) => ["done", "again", "firm"].includes(state) || resumeAt(lesson) > 0)
    .sort((a, b) => Number(going.includes(b.lesson.id)) - Number(going.includes(a.lesson.id)));
  const badges = badgesOf(all).sort((a, b) => Number(b.got) - Number(a.got));
  return (
    <>
      <section aria-labelledby="p-badge">
        <h2 id="p-badge">Badge</h2>
        <ul className={css.trunks} data-trunks>{trunks.map((trunk) => (
          <li key={trunk.id} className={`trunk ${tree.trunk}`} data-state={lookOf(trunk)}><Hex className={css.cellOf} mark={trunk.mark} broken={1 - trunk.mastery} /><b>{trunk.name}</b><small>{trunk.passed}/{trunk.total}<span className="sr"> lulus</span></small></li>
        ))}</ul>
        <ul className={css.badges}>{badges.map((badge) => (
          <li key={badge.id} data-got={badge.got || undefined}><Hex mark={badge.mark} /><p><b>{badge.name}</b><span className="sr">{badge.got ? "" : ", belum dapat"}</span><br />{badge.how}</p></li>
        ))}</ul>
      </section>
      <section aria-labelledby="p-skill">
        <h2 id="p-skill">Skill</h2>
        <ul className={css.bars}>{trunks.flatMap((trunk) => trunk.subs).filter((sub) => sub.skills.some((skill) => skill.lesson)).map((sub) => (
          <li key={sub.key}><b>{sub.name}</b><span className={css.cells} aria-hidden="true">{sub.skills.map((skill) => <i key={skill.key} data-look={lookAt(skill, trunks)} />)}</span>
            <small>{sub.state === "whole" ? "Lulus ujian" : <>{sub.passed}/{sub.total}<span className="sr"> lulus</span></>}</small></li>
        ))}</ul>
        <a className="textlink" href="#/skill">Buka skill tree</a>
      </section>
      <section aria-labelledby="p-materi">
        <h2 id="p-materi">Materi</h2>
        {worked.length ? <ul className={css.played}>{worked.map((skill) => {
          const at = resumeAt(skill.lesson), look = lookAt(own.find((one) => one.lesson?.id === skill.lesson.id)!, trunks);
          return <li key={skill.lesson.id}><a href={`#/${skill.lesson.id}`}><Sign look={look} /><b>{skill.lesson.name}</b><small>{at ? `Bagian ${at + 1} dari ${sizeOf(skill.lesson)}` : noteOf({ ...skill, state: look })}</small></a></li>;
        })}</ul> : <p>Belum ada. Materi yang kamu mainkan muncul di sini. <a href="#/">Mulai main</a></p>}
      </section>
    </>
  );
}
