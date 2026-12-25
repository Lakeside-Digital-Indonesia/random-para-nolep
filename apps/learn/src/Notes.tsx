import { type ChangeEvent, useState } from "react";
import { NavLink } from "./Form";
import { lessons } from "./lessons";
import { examId, exams } from "./lessons/kasus-ujian";
import { useAccount } from "./lib/account";
import { type Entry, journal, wrongGuesses } from "./lib/journal";
import { progressOf } from "./lib/progress";
import { useJournal } from "./lib/useJournal";
import { Block, Empty, Page } from "./Page";
import css from "./Notes.module.css";

type Guess = { thought: string; truth: string; times: number };
type Group = { id: string; name: string; guesses: Guess[] };

const nameOf = (id: string) => {
  const part = Object.keys(exams).find((one) => examId(one) === id);
  return part ? `Ujian ${exams[part]!.name}` : lessons.find((lesson) => lesson.id === id)?.name ?? "Materi lama";
};
/** By lesson, the newest first. The same mistake made twice is one row that says so. */
export function groupsOf(wrong: Entry[]): Group[] {
  const groups = new Map<string, Group>();
  for (const { lesson, thought = "", truth = "" } of wrong) {
    const group = groups.get(lesson) ?? { id: lesson, name: nameOf(lesson), guesses: [] };
    groups.set(lesson, group);
    const same = group.guesses.find((one) => one.thought === thought && one.truth === truth);
    if (same) same.times++; else group.guesses.push({ thought, truth, times: 1 });
  }
  return [...groups.values()];
}

/** Guesses that missed, and the file that carries progress to another device. */
export function Notes() {
  const { user } = useAccount(), all = useJournal(), groups = groupsOf(wrongGuesses(all)), { next } = progressOf(all);
  const [message, setMessage] = useState("");
  function save() {
    const url = URL.createObjectURL(new Blob([journal.export()], { type: "application/json" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `progres-rpn-${new Date().toISOString().slice(0, 10)}.json` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function load(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const added = journal.import(await file.text());
      setMessage(added ? `${added} catatan masuk.` : "Isinya sudah ada semua di sini.");
    } catch {
      setMessage("File itu bukan progres dari sini.");
    }
  }
  return (
    <Page bar={<a href="#/">Menu</a>} title={<>Kukira, <em>ternyata</em></>}>
      {groups.length ? <>
        <p className={css.lead}>Tebakanmu yang meleset. Ini bagian paling berguna buat dibaca lagi.</p>
        {groups.map((group) => (
          <Block key={group.id} id={`n-${group.id}`} title={group.name} aside={group.name !== "Materi lama" && <NavLink href={`#/${group.id}`}>Main lagi<span className="sr"> {group.name}</span></NavLink>}>
            <ul className={css.guesses}>{group.guesses.map((one) => (
              <li key={one.thought + one.truth}>
                <p><b>Kukira</b>{one.thought}{one.times > 1 && <small>{one.times} kali</small>}</p>
                <p><b>Ternyata</b>{one.truth}</p>
              </li>
            ))}</ul>
          </Block>
        ))}
      </> : <Empty pose="tanya">
        <p>Belum ada tebakan yang meleset. Kalau nanti ada, isinya muncul di sini. Nggak usah takut salah tebak.</p>
          {next && <NavLink variant="primary" href={`#/${next.id}`}>{all.length ? "Lanjut main" : "Mulai main"}</NavLink>}
      </Empty>}
      <section className={css.file} aria-labelledby="pindah">
        <h2 id="pindah">Pindah perangkat</h2>
        <p>{user ? "Progresmu ikut akun, jadi cukup masuk di perangkat lain. File ini cadangan tambahan." : "Progres cuma ada di browser ini. Simpan sebagai file kalau mau dibawa."}</p>
        <div className={css.moves}><button type="button" className="quiet" onClick={save}>Simpan ke file</button><label className="quiet">Muat dari file<input type="file" accept="application/json,.json" onChange={load} /></label></div>
        <p role="status">{message}</p>
      </section>
    </Page>
  );
}
