import { useRef, useState } from "react";
import { ActionButton, Board, NavLink, Screen } from "../Form";
import { lessons } from "./index";
import { journal } from "../lib/journal";
import { examResult } from "../lib/progress";
import { useJournal } from "../lib/useJournal";
import { Editor, TidyButton } from "../toys/Editor";
import { Fit } from "../toys/Fit";
import { Page } from "../toys/Page";
import { arrived, Preview } from "../toys/Preview";
import { unfinished } from "../toys/tidy";
import { ASKED, type Case, draw, examId, exams, FORGIVEN, isEnough, LAPTOP, PHONE } from "./kasus-ujian";
import { SettingsButton } from "../Top";
import { Leaving } from "../Leaving";
import { Scene } from "./Scene";
import css from "./Ujian.module.css";

/** Remembered while the app is open, so trying again brings other cases. */
const last: Record<string, string[]> = {};
const nameOf = (skill: string) => lessons.find((lesson) => lesson.id === skill)!.name;

/** The exam that closes a part: six pages to repair, no help, and the answer only at the end. */
export function Exam({ part }: { part: string }) {
  const { name, skills } = exams[part]!, id = examId(part);
  const [round, setRound] = useState<Case[] | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const at = answers.length, done = !!round && at === round.length;
  const start = () => { const next = draw(part, last[part]); last[part] = next.map((one) => one.id); setAnswers([]); setRound(next); };
  const answer = (ok: boolean) => {
    const next = [...answers, ok];
    setAnswers(next);
    if (next.length < round!.length) return;
    // Written in one go at the end. Leaving halfway leaves nothing behind.
    const right = next.filter(Boolean).length;
    round!.forEach((one, i) => { if (!next[i]) journal.add({ lesson: id, scene: one.skill, kind: "guess", ok: false, thought: `"${one.symptom}" sudah kubetulkan`, truth: one.truth }); });
    journal.add({ lesson: id, scene: "nilai", kind: "record", value: right });
    if (isEnough(right)) journal.add({ lesson: id, scene: "akhir", kind: "passed" });
  };
  if (!round) return <Door name={name} part={part} skills={skills} onStart={start} />;
  const leaving = <Leaving on={!done} title="Keluar dari ujian?" stay="Lanjut ujian">Jawabanmu di ujian ini tidak disimpan. Nanti ujiannya mulai lagi dari kasus pertama.</Leaving>;
  if (done) return <><Result name={name} round={round} answers={answers} onAgain={start} />{leaving}</>;
  return (
    <div className="play">
      <header className="bar">
        <a href="#/skill">Keluar</a>
        <span className="serial">UJIAN</span>
        <ol aria-label={`Kasus ${at + 1} dari ${round.length}`}>{round.map((one, i) => <li key={one.id} data-state={i < at ? "done" : i === at ? "now" : "next"} />)}</ol>
        <SettingsButton />
      </header>
      <main><Question key={round[at]!.id} one={round[at]!} at={at} id={id} name={name} onAnswer={answer} /></main>
      {leaving}
    </div>
  );
}

function Door({ name, part, skills, onStart }: { name: string; part: string; skills: string[]; onStart: () => void }) {
  const before = examResult(useJournal(), part);
  return (
    <Screen name="ujian" tone="peta" mark="!" pose="fokus" title={`Ujian ${name}`} bar={<a href="#/skill">Skill</a>} kind="end" tape={{ front: `Ujian ${name}`, back: "Tanpa petunjuk" }} told={!!before}
      detail={before ? <><h2>Terakhir {before.right} dari {ASKED}</h2><p>{before.passed ? "Sudah lulus. Ini cuma latihan." : `Masih lemah: ${before.weak.map(nameOf).join(", ")}.`}</p></> : <><h2>Belum pernah dicoba</h2><p>Isinya dari {skills.length} skill yang sudah kamu kenal.</p></>}>
      <Board action={<ActionButton onClick={onStart}>Mulai ujian</ActionButton>} more={<NavLink href="#/skill">Nanti dulu</NavLink>}>
        <p>Ada {ASKED} halaman rusak dari {skills.map(nameOf).join(", ").replace(/, ([^,]*)$/, ", dan $1")}. Benerin satu per satu.</p>
        <ul className="rules">
          <li>Tanpa petunjuk. Hasilnya keluar di akhir.</li>
          <li>Lulus kalau salahnya paling banyak {FORGIVEN}.</li>
          <li>Belum lulus? Coba lagi kapan saja, kasusnya ganti.</li>
        </ul>
      </Board>
    </Screen>
  );
}

function Question({ one, at, id, name, onAnswer }: { one: Case; at: number; id: string; name: string; onAnswer: (ok: boolean) => void }) {
  const key = one.file === "gaya.css" ? "css" : "html";
  const [source, setSource] = useState(one.start);
  const [phone, setPhone] = useState(true), [busy, setBusy] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const lock = async () => {
    if (busy) return;
    setBusy(true);
    const doc = frame.current!.contentDocument!;
    await arrived(doc);
    // A page can look right with a line left half written, and break on the next change.
    let ok = !unfinished(one.file, source[key]);
    try { ok &&= one.ok(doc); } catch { ok = false; }
    onAnswer(ok);
  };
  return (
    <Scene lesson={id} onNext={() => {}} id={one.id} title={`Ujian ${name}`} solved={false} step={one.id}
      controls={one.sizes && <span className="levels" role="group" aria-label="Ukuran layar">{([["HP", true], ["Laptop", false]] as const).map(([label, small]) => <button type="button" key={label} aria-pressed={phone === small} onClick={() => setPhone(small)}>{label}</button>)}</span>}
      ask={`Kasus ${at + 1} dari ${ASKED}. Kata pengunjung:`} todo={<>"{one.symptom}" Benerin kodenya.</>}
      action={<ActionButton busy={busy} onClick={lock}>{at === ASKED - 1 ? "Kumpulkan" : "Kunci jawaban"}</ActionButton>}
      say={<p>{one.given ?? (one.sizes ? "Harus enak di HP dan di laptop." : "Hasilnya baru ketahuan di akhir.")}</p>}>
      <Page address={one.address}><Fit tall={340} wide={one.sizes ? LAPTOP : undefined}><Preview frame={frame} source={source} width={one.sizes ? (phone ? PHONE : LAPTOP) : undefined} /></Fit></Page>
      <section className="files" aria-label="Kode">
        <div className="tabs"><span>{one.file}</span><TidyButton title={one.file} /></div>
        <div className="sheet"><Editor title={one.file} value={source[key]} readOnly={busy} onChange={(text) => setSource({ ...source, [key]: text })} /></div>
      </section>
    </Scene>
  );
}

function Result({ name, round, answers, onAgain }: { name: string; round: Case[]; answers: boolean[]; onAgain: () => void }) {
  const right = answers.filter(Boolean).length, passed = isEnough(right), missed = round.filter((_, i) => !answers[i]);
  const weak = [...new Set(missed.map((one) => one.skill))];
  return (
    <Screen name={`hasil-${passed}`} tone={passed ? "lanjut" : "catatan"} mark={`${right}/${ASKED}`} pose={passed ? "keren" : "fokus"} title={passed ? "Lulus ujian" : "Belum lulus"} bar={<a href="#/skill">Skill</a>} kind="end" tape={{ front: passed ? `${name} dikuasai` : "Coba lagi", back: `${right} dari ${ASKED} betul` }}
      detail={<><h2>{right} dari {ASKED} betul</h2><p>{passed ? `${name} sekarang utuh di skill tree-mu.` : `Paling banyak boleh salah ${FORGIVEN}.`}</p></>}>
      <Board action={passed ? <NavLink variant="primary" href="#/skill">Lihat di skill tree</NavLink> : <ActionButton onClick={onAgain}>Coba lagi</ActionButton>}>
        <p className={css.lead}><b>{right} dari {ASKED} betul.</b> {passed ? `${name} sekarang utuh di skill tree-mu.` : "Ulangi yang masih lemah, lalu coba lagi."}</p>
        {weak.map((skill) => (
          <section key={skill} className={css.weak} aria-label={nameOf(skill)}>
            <ul className={`wrongs ${css.wrongs}`}>{missed.filter((one) => one.skill === skill).map((one) => <li key={one.id}><p>{`"${one.symptom}"`}</p><p>{one.truth}</p></li>)}</ul>
            {!passed && <NavLink href={`#/${skill}`}>Ulangi {nameOf(skill)}</NavLink>}
          </section>
        ))}
      </Board>
    </Screen>
  );
}
