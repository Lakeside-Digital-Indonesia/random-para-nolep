import { useState } from "react";
import { Board, NavLink, Screen } from "./Form";
import type { Lesson } from "./lessons";
import { briefings } from "./lessons/briefing";
import { exams } from "./lessons/kasus-ujian";
import { tasks } from "./lessons/proyek";
import { useAccount } from "./lib/account";
import { statusOf } from "./lib/journal";
import { firstStep, knownIn, progressOf } from "./lib/progress";
import { treeOf } from "./lib/tree";
import { useJournal } from "./lib/useJournal";
import { lookAt, Sign, WORDS } from "./Sign";
import css from "./Posters.module.css";

const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" });

/** Someone followed a link to a lesson that is still locked. */
export function Locked({ lesson }: { lesson: Lesson }) {
  const all = useJournal(), known = knownIn(all), first = firstStep(lesson, all, known), trunks = treeOf(all);
  const needs = trunks.flatMap((trunk) => trunk.subs.flatMap((sub) => sub.skills)).filter((skill) => skill.lesson && lesson.needs.includes(skill.lesson.id));
  return (
    <Screen name={`kunci-${lesson.id}`} tone="catatan" mark={lesson.code.slice(-2)} pose="tanya" title={`${lesson.name} masih terkunci`} bar={<a href="#/skill">Skill</a>} kind="end" tape={{ front: "Terkunci", back: lesson.name }}
      detail={<><p className="serial">{lesson.code}</p><h2>{lesson.name}</h2><p>{lesson.about}</p></>}>
      <Board action={<NavLink variant="primary" href={`#/${first.id}`}>Kerjakan {first.name}</NavLink>} more={<NavLink href="#/skill">Lihat skill tree</NavLink>}>
        <p>{lesson.needs.length > 1 ? `Syaratnya, ${lesson.needs.filter((id) => known.has(id)).length} dari ${lesson.needs.length} beres` : "Syaratnya satu"}</p>
        <ul className={css.needs}>{needs.map((skill) => { const look = lookAt(skill, trunks); return <li key={skill.key} data-look={look}><b>{skill.name}</b><small><Sign look={look} />{WORDS[look]}</small></li>; })}</ul>
        {!lesson.needs.includes(first.id) && <p className={css.aside}>Yang terkunci punya syarat juga. Jalannya mulai dari “{first.name}”.</p>}
      </Board>
    </Screen>
  );
}

/** Asked once. After "Nanti aja" the way in stays on the menu. */
const LATER = "rpn.learn.offer.v1";

export function Done({ lesson }: { lesson: Lesson }) {
  const all = useJournal();
  const { due, firm } = statusOf(all, lesson.id), { next } = progressOf(all);
  const { status, user } = useAccount();
  const [later, setLater] = useState(() => { try { return !!localStorage.getItem(LATER); } catch { return false; } });
  const offer = status === "ready" && !user && !later, can = briefings[lesson.id]?.can ?? lesson.can, nailed = firm || !due;
  const door = next && { href: `#/${next.id}`, text: next.kind === "lesson" ? `Lanjut: ${next.lesson.name}` : next.kind === "exam" ? `Ikut ujian ${exams[next.part]!.name}` : `Kirim proyek ${tasks[next.trunk]!.name}` };
  return (
    <Screen name={`tamat-${lesson.id}`} tone="lanjut" mark={lesson.code.slice(-2)} pose="keren" title={firm ? "Ini udah nempel." : "Bisa. Hari ini."} bar={<a href="#/">Menu</a>} kind="end" tape={{ front: `Lulus ${lesson.name}`, back: lesson.code }}
      detail={<><p className="serial">{lesson.code}</p><h2>{lesson.name}</h2><p>{lesson.about}</p></>}>
      <Board action={<NavLink variant="primary" href={door?.href ?? "#/skill"}>{door?.text ?? "Lihat di skill tree"}</NavLink>} more={door && <NavLink href="#/skill">Lihat di skill tree</NavLink>}>
        <p className={css.lead}>{can ? `Kamu bisa ${can}` : lesson.about}</p>
        <p className={css.aside}><Sign look={nailed ? "firm" : "done"} />{nailed ? "Kamu masih bisa setelah lebih dari seminggu." : `Tes ulang mulai ${day.format(due!).replace(" ", "\u00a0")}. Yang nempel beneran baru ketahuan nanti.`}</p>
      </Board>
      {offer && <section className={css.offer} aria-labelledby="offer">
        <h2 id="offer">Simpan progres ini?</h2>
        <p>Sekarang cuma ada di browser ini. Dengan akun, kamu bisa lanjut di HP atau laptop lain.</p>
        <div className="moves"><NavLink variant="quiet" href="#/daftar">Simpan progresku</NavLink>
          <button type="button" className="textlink" onClick={() => { setLater(true); try { localStorage.setItem(LATER, "1"); } catch {} }}>Nanti aja</button></div>
      </section>}
      {lesson.tease && <p className={`tease ${css.tease}`}><b>Bikin penasaran:</b> {lesson.tease} Jawabannya lagi disiapkan.</p>}
    </Screen>
  );
}
