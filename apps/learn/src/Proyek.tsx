import { type ReactNode, useEffect, useRef, useState } from "react";
import { ActionButton, Alert, Area, Board, Field, NavLink, Screen, Submit, useForm } from "./Form";
import type { Project } from "./lib/api/Project";
import { projects, useProjects } from "./lib/projects";
import { treeOf } from "./lib/tree";
import { useJournal } from "./lib/useJournal";
import { tasks } from "./lessons/proyek";
import css from "./Proyek.module.css";

const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" });
/** People paste addresses without the front part. */
const full = (raw: string) => (raw && !/^[a-z]+:/i.test(raw) ? `https://${raw}` : raw);
const linkError = (raw: string) => {
  if (!raw) return undefined;
  try {
    const url = new URL(full(raw));
    return url.protocol === "https:" && url.hostname.includes(".") && !url.username && !url.port && raw.length <= 280 ? undefined : "Pakai alamat https yang bisa dibuka orang lain.";
  } catch { return "Ini belum jadi alamat. Contoh: https://github.com/nama/halaman"; }
};

/** Hand in the project of a parent skill, and follow what happens to it. */
export function ProjectPage({ trunk: id }: { trunk: string }) {
  const trunk = treeOf(useJournal()).find((one) => one.id === id), task = tasks[id], sent = useProjects().find((one) => one.trunk === id);
  const state = trunk?.mastery === 1 ? "accepted" : sent?.status === "waiting" ? "waiting" : trunk?.ready ? (sent ? "returned" : "ready") : "early";
  if (!trunk || !task) return (
    <Screen name="proyek" tone="ulang" mark="?" pose="tanya" title="Belum ada proyeknya" head="Segera hadir" detail={<p>Tugas untuk skill ini lagi disusun.</p>}>
      <Board action={<NavLink variant="primary" href="#/skill">Lihat skill tree</NavLink>}><p>Tugas untuk skill ini lagi disusun.</p></Board>
    </Screen>
  );
  const work = <>
    <p className={css.goal}>{task.goal}</p>
    <ul className="rules">{task.checks.map((check) => <li key={check}>{check}</li>)}</ul>
  </>;
  const done = trunk.subs.filter((sub) => sub.state === "whole").length;
  return (
    <Screen key={state} name={`proyek-${state}`} tone={state === "accepted" ? "lanjut" : state === "returned" ? "catatan" : "peta"} mark={trunk.mark} pose={{ accepted: "keren", waiting: "tanya", returned: "fokus", ready: "sapa", early: "fokus" }[state] as "keren"} title={`Proyek ${task.name}`} bar={<a href="#/skill">Skill</a>}
      told head={{ accepted: "Diterima", waiting: "Lagi diperiksa", returned: "Perlu diperbaiki", ready: "Siap dikirim", early: "Belum bisa dikirim" }[state]}
      detail={{
        accepted: <p>{task.name} utuh di skill tree-mu.</p>,
        waiting: <p>Hasilnya dikirim ke emailmu, dan muncul di sini.</p>,
        returned: <p>Perbaiki, lalu kirim lagi. Bisa berkali-kali.</p>,
        ready: <p>Semua ujiannya sudah lulus. Tinggal ini.</p>,
        early: <p>{done} dari {trunk.subs.length} ujian sudah lulus.</p>,
      }[state]}>
      {state === "accepted" && <Board action={<NavLink variant="primary" href="#/skill">Lihat di skill tree</NavLink>}>{sent?.remark ? <Remark text={sent.remark} /> : <p>{task.goal}</p>}</Board>}
      {state === "waiting" && <Waiting sent={sent!} />}
      {state === "early" && <Board action={<NavLink variant="primary" href="#/skill">Lihat skill tree</NavLink>}>
        <p>Yang belum: <b>{trunk.subs.filter((sub) => sub.state !== "whole").map((sub) => sub.name).join(", ")}</b>.</p>
        {work}
      </Board>}
      {(state === "ready" || state === "returned") && <Send trunk={id} before={sent}>{state === "returned" && <Remark text={sent!.remark!} />}{work}</Send>}
    </Screen>
  );
}

const Remark = ({ text }: { text: string }) => <div className={`remark ${css.remark}`}><h2>Catatan pemeriksa</h2><p>{text}</p></div>;
export const Links = ({ project }: { project: Project }) => (
  <ul className={`links ${css.links}`}>{([["Web", project.live_url], ["Kode", project.code_url]] as const).map(([name, url]) => url && <li key={name}><span>{name}</span><a href={url} target="_blank" rel="noopener noreferrer nofollow">{url.replace("https://", "")}</a></li>)}</ul>
);

const WITHDRAW = "Batalkan kiriman";
function Waiting({ sent }: { sent: Project }) {
  const [error, setError] = useState(""), [sure, setSure] = useState(false), [busy, setBusy] = useState(false);
  const keep = useRef<HTMLButtonElement>(null), ask = useRef<HTMLButtonElement>(null), asked = useRef(false);
  // The pressed button makes room for the others, so the focus goes with it.
  useEffect(() => { if (sure) keep.current?.focus(); else if (asked.current) ask.current?.focus(); asked.current = sure; }, [sure]);
  const withdraw = async () => {
    if (busy) return;
    setBusy(true);
    try { await projects.withdraw(sent.id); } catch { setError("Belum batal. Mungkin sudah selesai diperiksa, atau servernya nggak menjawab."); }
    setBusy(false);
  };
  return (
    <Board action={<NavLink variant="primary" href="#/skill">Lihat skill tree</NavLink>}
      // "Nggak jadi" keeps the whole width of the button it replaces, so a second press can never land on "Ya, batalkan".
      more={sure ? <><span className={css.stay} data-room={WITHDRAW}><button ref={keep} type="button" className="textlink" onClick={() => setSure(false)}>Nggak jadi</button></span><button type="button" className="textlink" aria-disabled={busy || undefined} onClick={withdraw}>Ya, batalkan</button></>
        : <button ref={ask} type="button" className="textlink" onClick={() => setSure(true)}>{WITHDRAW}</button>}>
      <p>Dikirim {day.format(new Date(sent.sent_at))}. Yang memeriksa orang, bukan mesin, jadi bisa makan waktu beberapa hari.</p>
      <Links project={sent} />
      <Alert>{error}</Alert>
    </Board>
  );
}

function Send({ trunk, before, children }: { trunk: string; before?: Project; children: ReactNode }) {
  const { errors, busy, props } = useForm((read) => {
    const live = read("live_url"), code = read("code_url");
    return { live_url: linkError(live) ?? (live || code ? undefined : "Isi minimal satu link."), code_url: linkError(code), story: read("story") ? undefined : "Ceritakan sedikit dulu." };
  }, (read) => projects.send({ trunk, live_url: full(read("live_url")) || null, code_url: full(read("code_url")) || null, story: read("story") }),
    (code) => (code === 409 ? { form: "Kirimannya nggak masuk. Mungkin masih ada yang lagi diperiksa. Muat ulang halamannya." } : code === 400 ? { form: "Ada link yang nggak bisa dipakai. Cek lagi alamatnya." } : {}));
  // The button stays in sight on a long form, but the message is at its end.
  useEffect(() => { if (errors.form) props.ref.current?.querySelector("[role=alert]")?.scrollIntoView({ block: "nearest" }); }, [errors]);
  return (
    <Board form={props} action={<Submit busy={busy}>{before ? "Kirim lagi" : "Kirim proyek"}</Submit>}>
      {children}
      <Field label="Link web-nya" name="live_url" type="text" inputMode="url" autoComplete="off" defaultValue={before?.live_url ?? ""} hint="Halaman yang bisa langsung dibuka." error={errors.live_url} />
      <Field label="Link kodenya" name="code_url" type="text" inputMode="url" autoComplete="off" defaultValue={before?.code_url ?? ""} hint="GitHub atau tempat lain. Repo publik bisa menampilkan nama dan email dari Git, jadi cek dulu." error={errors.code_url} />
      <Area label="Bagian paling susah" name="story" maxLength={1000} defaultValue={before?.story ?? ""} hint="Yang mana, dan gimana kamu memecahkannya?" error={errors.story} />
      <Alert>{errors.form}</Alert>
    </Board>
  );
}
