import { ASKED, exams } from "./lessons/kasus-ujian";
import { tasks } from "./lessons/proyek";
import { useAccount } from "./lib/account";
import { wrongGuesses } from "./lib/journal";
import { later } from "./lib/later";
import { sizeOf } from "./lessons";
import { progressOf, resumeAt } from "./lib/progress";
import { useJournal } from "./lib/useJournal";
import { Steps } from "./Side";
import { countOf, whenOf } from "./Sign";
import { type Item, MenuView } from "./MenuView";
import css from "./Menu.module.css";

/** The first screen: pick where to go. The chosen line grows and its side of the screen follows. */
export function Menu() {
  const all = useJournal();
  const { made, passed, next, skills, behind } = progressOf(all);
  const { status, user } = useAccount();
  const fresh = !all.length;
  const due = skills.filter((skill) => skill.state === "again"), quiet = later.isToday();
  const waiting = skills.filter((skill) => skill.state === "done" && skill.due).sort((a, b) => a.due!.getTime() - b.due!.getTime())[0];
  const wrong = wrongGuesses(all);
  const lesson = next?.kind === "lesson" ? next.lesson : undefined, at = lesson ? resumeAt(lesson) : 0;

  const items: Item[] = [];
  if (next?.kind === "exam") items.push({
    id: "lanjut", word: "Ujian", href: `#/${next.id}`, mark: "!", pose: "fokus", tape: { front: `Ujian ${exams[next.part]!.name}`, back: "Tanpa petunjuk", label: "UJIAN" }, fill: 1,
    detail: <>
      <p className="serial">SIAP UJIAN</p>
      <h2>{exams[next.part]!.name}</h2>
      <p>Semua skill di sini sudah lulus. Tinggal {ASKED} kasus tanpa petunjuk.</p>
    </>,
  });
  if (next?.kind === "project") items.push({
    id: "lanjut", word: "Proyek", href: `#/${next.id}`, mark: "!", pose: "sapa", tape: { front: `Proyek ${tasks[next.trunk]!.name}`, back: "Kirim halamanmu", label: "PROYEK" }, fill: 1,
    detail: <>
      <p className="serial">SIAP DIKIRIM</p>
      <h2>{tasks[next.trunk]!.name}</h2>
      <p>Semua ujiannya lulus. Tinggal kirim halaman buatanmu.</p>
    </>,
  });
  if (lesson) items.push({
    id: "lanjut", word: fresh ? "Mulai" : "Lanjut", href: `#/${lesson.id}`, mark: lesson.code.slice(-2), pose: "sapa", tape: { front: lesson.name, back: lesson.about, label: lesson.code }, fill: at / sizeOf(lesson),
    detail: <>
      <p className="serial">{lesson.code}</p>
      <h2>{lesson.name}</h2>
      {fresh ? <p>{lesson.about}. Nggak perlu ngerti komputer dulu.</p>
        : at ? <><p>Bagian {at + 1} dari {sizeOf(lesson)}{lesson.stages && `: ${lesson.stages[at]}`}</p><Steps at={at} of={sizeOf(lesson)} /></>
        : <p>{lesson.about}</p>}
    </>,
  });
  const review: Item | undefined = due[0] && {
    id: "ulang", word: "Tes ulang", href: "#/ulang", ...(!quiet && { count: [`${due.length}`, `${due.length} skill`] as [string, string] }), mark: `${due.length}x`, pose: "tanya", tape: { front: due[0].lesson.name, back: "Latihan harian", label: "TES ULANG" },
    detail: quiet ? <><h2>Tes ulang</h2><p>Kamu pilih nanti. Besok diingatkan lagi.</p></>
      : due.length > 1 ? <><h2>{due.length} skill</h2><p>Pilih mana dulu. Coba lagi tanpa salah dan tanpa bantuan.</p></>
      : <><p className="serial">{due[0].lesson.code}</p><h2>{due[0].lesson.name}</h2><p>Coba lagi tanpa salah dan tanpa bantuan. {countOf(due[0].reviews)}.</p></>,
  };
  if (review && !quiet) items.push(review);
  items.push({
    id: "peta", word: "Skill", href: "#/skill", count: [`${passed.size}/${made.length}`, `${passed.size} dari ${made.length} lulus`], mark: `${passed.size}/${made.length}`, pose: "keren", tape: { front: "Skill tree", back: `${passed.size} dari ${made.length} lulus`, label: `SKILL ${passed.size}/${made.length}` }, fill: passed.size / made.length,
    detail: <>
      <h2>Skill tree</h2>
      <p>{passed.size === made.length ? "Semua materi lulus" : `${passed.size} dari ${made.length} materi yang ada sudah lulus`}{!due.length && (waiting ? `. Tes ulang ${whenOf(waiting.due)}.` : behind > 0 && ". Tes ulang besok.")}</p>
      <Steps at={passed.size} of={made.length} />
    </>,
  });
  if (!fresh) items.push({
    id: "catatan", word: "Catatanku", href: "#/catatan", ...(wrong.length && { count: [`${wrong.length}`, `${wrong.length} tebakan meleset`] as [string, string] }), mark: wrong.length ? `${wrong.length}x` : "0", pose: "fokus", tape: { front: "Kukira, ternyata", back: `${wrong.length} tebakan meleset`, label: "CATATAN" },
    detail: wrong.length
      ? <><h2>Kukira, ternyata</h2><p className={css.guessed}><b>Kukira</b> {wrong[0]!.thought}</p><p className={css.guessed}><b>Ternyata</b> {wrong[0]!.truth}</p></>
      : <><h2>Kukira, ternyata</h2><p>Belum ada tebakan yang meleset. Simpan progres ke file juga dari sini.</p></>,
  });
  // Put off for today: still there, but last and without a count.
  if (review && quiet) items.push(review);

  return (
    <MenuView items={items} fresh={fresh}>
        {user ? <a className="me" href={user.username ? "#/akun" : "#/kenalan"}><img src={user.photo ?? "/kucing.png"} width="32" height="32" alt="" /><span>{user.username ?? "Pilih username"}</span></a>
          : status === "ready" ? <a href="#/masuk">Masuk</a>
          : fresh && <a href="#/catatan">Muat progres</a>}
    </MenuView>
  );
}
