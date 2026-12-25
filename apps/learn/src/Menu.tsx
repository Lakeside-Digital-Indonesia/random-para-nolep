import { ASKED, exams } from "./lessons/kasus-ujian";
import { tasks } from "./lessons/proyek";
import { useAccount } from "./lib/account";
import { wrongGuesses } from "./lib/journal";
import { progressOf, resumeAt } from "./lib/progress";
import { useJournal } from "./lib/useJournal";
import { Steps } from "./Side";
import { type Item, MenuView } from "./MenuView";
import css from "./Menu.module.css";

const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" });

/** The first screen: pick where to go. The chosen line grows and its side of the screen follows. */
export function Menu() {
  const all = useJournal();
  const { made, passed, next, skills } = progressOf(all);
  const { status, user } = useAccount();
  const fresh = !all.length;
  const due = skills.filter((skill) => skill.state === "again");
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
    id: "lanjut", word: fresh ? "Mulai" : "Lanjut", href: `#/${lesson.id}`, mark: lesson.code.slice(-2), pose: "sapa", tape: { front: lesson.name, back: lesson.about, label: lesson.code }, fill: at / lesson.scenes.length,
    detail: <>
      <p className="serial">{lesson.code}</p>
      <h2>{lesson.name}</h2>
      {fresh ? <p>{lesson.about}. Nggak perlu ngerti komputer dulu.</p>
        : at ? <><p>Bagian {at + 1} dari {lesson.scenes.length}{lesson.stages && `: ${lesson.stages[at]}`}</p><Steps at={at} of={lesson.scenes.length} /></>
        : <p>{lesson.about}</p>}
    </>,
  });
  if (due.length) items.push({
    id: "ulang", word: "Tes ulang", href: `#/${due[0]!.lesson.id}`, count: [`${due.length}`, `${due.length} skill`], mark: due[0]!.lesson.code.slice(-2), pose: "tanya", tape: { front: due[0]!.lesson.name, back: "Lewat seminggu", label: due[0]!.lesson.code },
    detail: <>
      <p className="serial">{due[0]!.lesson.code}</p>
      <h2>{due[0]!.lesson.name}</h2>
      <p>Udah lewat seminggu. Coba lagi tanpa contekan.{due.length > 1 && ` Habis ini masih ada ${due.length - 1} lagi.`}</p>
    </>,
  });
  items.push({
    id: "peta", word: "Skill", href: "#/skill", count: [`${passed.size}/${made.length}`, `${passed.size} dari ${made.length} lulus`], mark: `${passed.size}/${made.length}`, pose: "keren", tape: { front: "Skill tree", back: `${passed.size} dari ${made.length} lulus`, label: `SKILL ${passed.size}/${made.length}` }, fill: passed.size / made.length,
    detail: <>
      <h2>Skill tree</h2>
      <p>{passed.size === made.length && waiting ? `Semua materi lulus. Tes ulang mulai ${day.format(waiting.due!).replace(" ", "\u00a0")}.` : `${passed.size} dari ${made.length} materi yang ada sudah lulus`}</p>
      <Steps at={passed.size} of={made.length} />
    </>,
  });
  if (!fresh) items.push({
    id: "catatan", word: "Catatanku", href: "#/catatan", ...(wrong.length && { count: [`${wrong.length}`, `${wrong.length} tebakan meleset`] as [string, string] }), mark: wrong.length ? `${wrong.length}x` : "0", pose: "fokus", tape: { front: "Kukira, ternyata", back: `${wrong.length} tebakan meleset`, label: "CATATAN" },
    detail: wrong.length
      ? <><h2>Kukira, ternyata</h2><p className={css.guessed}><b>Kukira</b> {wrong[0]!.thought}</p><p className={css.guessed}><b>Ternyata</b> {wrong[0]!.truth}</p></>
      : <><h2>Kukira, ternyata</h2><p>Belum ada tebakan yang meleset. Simpan progres ke file juga dari sini.</p></>,
  });

  return (
    <MenuView items={items} fresh={fresh}>
        {user ? <a className="me" href={user.username ? "#/akun" : "#/kenalan"}><img src={user.photo ?? "/kucing.png"} width="32" height="32" alt="" /><span>{user.username ?? "Pilih username"}</span></a>
          : status === "ready" ? <a href="#/masuk">Masuk</a>
          : fresh && <a href="#/catatan">Muat progres</a>}
    </MenuView>
  );
}
