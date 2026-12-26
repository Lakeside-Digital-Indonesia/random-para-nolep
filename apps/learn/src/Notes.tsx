import { type ChangeEvent, useState } from "react";
import { NavLink } from "./Form";
import { useAccount } from "./lib/account";
import { journal } from "./lib/journal";
import { progressOf, resumeAt } from "./lib/progress";
import { useJournal } from "./lib/useJournal";
import { groupsOf, type Trace } from "./mistakes";
import { Block, Empty, Page } from "./Page";
import css from "./Notes.module.css";

const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" });
const Day = ({ at }: { at: string }) => <time dateTime={at}>{day.format(new Date(at))}</time>;

/** What the journal knows about this mistake, so whoever reads it can judge whether it was a slip. */
function Facts({ times, trace: { part, last, since } }: { times: number; trace: Trace }) {
  return <div className={css.facts}>
    {part && <strong>{part}</strong>}
    <span>{times > 1 ? "Terakhir meleset" : "Meleset sekali,"} <Day at={last} />.</span>
    {part && <span>{since.state === "clean" ? <>Bagian ini selesai lagi <Day at={since.at} />, tanpa meleset atau petunjuk.</>
      : since.state === "done" ? "Sesudah itu bagian ini selesai." : "Bagian ini belum selesai sejak itu."}</span>}
  </div>;
}

/** Guesses that missed, and the file that carries progress to another device. */
export function Notes() {
  const { user } = useAccount(), all = useJournal(), groups = groupsOf(all), { next } = progressOf(all);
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
        {groups.some((group) => group.nol) && <p className={css.lead}>Tebakan yang sama persis dijadikan satu. Yang berulang dan belum beres ada di atas. Yang cuma sekali bisa jadi salah tekan.</p>}
        {groups.map((group) => (
          <Block key={group.id} id={`n-${group.id}`} title={group.name} aside={group.name !== "Materi lama" && <NavLink href={`#/${group.id}`}>Main lagi<span className="sr"> {group.name}</span></NavLink>}>
            {group.nol && <p className={css.about}>{group.nol.code}. {group.nol.about}{resumeAt(group.nol) > 0 && ` Kamu berhenti di bagian ${group.nol.stages?.[resumeAt(group.nol)]}.`}</p>}
            <ul className={css.guesses}>{group.guesses.map((one) => (
              <li key={JSON.stringify([one.trace?.scene, one.thought, one.truth])}>
                <p><b>Kukira</b>{one.thought}{one.times > 1 && <small>{one.times} kali</small>}</p>
                {one.truth && <p><b>Ternyata</b>{one.truth}</p>}
                {one.trace && <Facts times={one.times} trace={one.trace} />}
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
