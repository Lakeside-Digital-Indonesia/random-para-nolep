import { useEffect, useMemo, useRef, useState } from "react";
import { journal, localDay, startLesson } from "./lib/journal";
import { place } from "./lib/place";
import { isOpen, resumeAt } from "./lib/progress";
import { examId, exams } from "./lessons/kasus-ujian";
import { Exam } from "./lessons/Ujian";
import { useJournal } from "./lib/useJournal";
import { type Lesson, lessons, type Scenes, sizeOf } from "./lessons";
import { Theory, TheoryBook } from "./lessons/Teori";
import { Brief } from "./lessons/Brief";
import { briefings } from "./lessons/briefing";
import { shotOf, Steps } from "./Steps";
import { account } from "./lib/account";
import "./lib/sync";
import { Ended } from "./Ended";
import { Fetched } from "./Fetched";
import { Gate, isGate } from "./Gate";
import { Leaving } from "./Leaving";
import { Menu } from "./Menu";
import { Notes } from "./Notes";
import { Done, Locked } from "./Posters";
import { ReviewRound } from "./ReviewRound";
import { Reviews } from "./Reviews";
import { SkillTree } from "./SkillTree";
import { SettingsButton } from "./Top";

void account.load();

const useHash = () => {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const read = () => setHash(location.hash);
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  return hash.replace(/^#\/?/, "");
};

const NAMES: Record<string, string> = { skill: "Skill tree", peta: "Skill tree", catatan: "Catatanku", ulang: "Tes ulang", masuk: "Masuk", daftar: "Bikin akun", lupa: "Lupa kata sandi", "atur-ulang": "Kata sandi baru", kenalan: "Nama akun", akun: "Akun", proyek: "Proyek", admin: "Periksa proyek" };
const nameOf = (route: string) => {
  const part = Object.keys(exams).find((one) => examId(one) === route);
  return lessons.find((one) => one.id === route)?.name ?? (part ? `Ujian ${exams[part]!.name}` : NAMES[route.split("/")[0]!] ?? "Belajar");
};
/** Names the tab, and puts the focus on the title of a screen that does not take it itself. Without that a screen reader says nothing on arrival. */
const useArrival = (route: string) => {
  const last = useRef(route);
  useEffect(() => {
    document.title = `${nameOf(route)} | Random Para Nolep`;
    if (last.current === route) return;
    last.current = route;
    const title = document.querySelector("h1");
    if (!title || document.activeElement !== document.body) return;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }, [route]);
};

export function App() {
  const route = useHash(), playing = route.startsWith(examId("")) || route.startsWith("ulang/") || lessons.some((lesson) => lesson.id === route);
  useArrival(route);
  return <>{!isGate(route) && <Ended playing={playing} />}<Screen route={route} /></>;
}

function Screen({ route }: { route: string }) {
  const all = useJournal();
  // Refresh the menu and map at local midnight, also after the browser has slept.
  const [, setDay] = useState(() => localDay(new Date()));
  useEffect(() => {
    let timer: number;
    function refreshDay() {
      window.clearTimeout(timer);
      const now = new Date();
      setDay(localDay(now));
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1);
      timer = window.setTimeout(refreshDay, next.getTime() - now.getTime());
    }
    refreshDay();
    document.addEventListener("visibilitychange", refreshDay);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshDay);
    };
  }, []);
  const lesson = lessons.find((candidate) => candidate.id === route && sizeOf(candidate));
  if (lesson) return !isOpen(lesson, all) ? <Locked lesson={lesson} />
    : lesson.load ? <Fetched key={lesson.id} lesson={lesson} load={lesson.load}>{({ scenes }) => <Play lesson={lesson} scenes={scenes} />}</Fetched>
    : <Play key={lesson.id} lesson={lesson} scenes={lesson.scenes} />;
  const part = Object.keys(exams).find((one) => examId(one) === route);
  if (part) return <Exam key={part} part={part} />;
  if (isGate(route)) return <Gate route={route} />;
  if (route === "catatan") return <Notes />;
  if (route === "ulang") return <Reviews />;
  if (route.startsWith("ulang/")) return <ReviewRound key={route} id={route.slice("ulang/".length)} />;
  // "peta" is the old address.
  return route === "skill" || route === "peta" ? <SkillTree /> : <Menu />;
}

function Play({ lesson, scenes }: { lesson: Lesson; scenes: Scenes }) {
  const [at, setAt] = useState(() => resumeAt(lesson));
  const [run] = useState(() => startLesson(lesson.id, at));
  useEffect(run.listen, [run]);
  const Current = scenes[at], brief = briefings[lesson.id];
  // The guide opens on the way in, but not for a first visit (straight to playing) or halfway through.
  // The first scene starts over once it is read, so no clock runs behind it.
  const [asking, setAsking] = useState(() => !!brief && at === 0 && journal.all().length > 0);
  const [ready, setReady] = useState(!asking);
  const guide = useRef<HTMLDialogElement>(null);
  const [card, setCard] = useState<number | null>(null);
  const book = useRef<HTMLDialogElement>(null);
  const theory = useMemo(() => ({ cards: lesson.theory ?? [], open: setCard }), [lesson]);
  const stage = lesson.stages?.[at];
  const main = useRef<HTMLElement>(null), [shots] = useState(() => new Map<number, HTMLElement>());
  const [begun, begin] = useState(false);
  useEffect(() => {
    if (card === null) return;
    run.help();
    book.current?.showModal();
    book.current?.querySelector("h1")?.focus();
  }, [card, run]);
  useEffect(() => {
    if (!asking) return;
    guide.current?.showModal();
    // Start reading at the top, not at the button.
    guide.current?.querySelector("h1")?.focus();
  }, [asking]);
  const leaving = <Leaving on={begun && !!Current} title="Keluar dari materi?" stay="Lanjut belajar">
    {at ? "Langkah yang sudah selesai tetap tersimpan. Langkah yang sedang kamu kerjakan nanti dimulai dari awal." : "Kamu masih di langkah pertama, jadi nanti dimulai dari awal."}
    {run.review && " Tes ulang hari ini juga belum dihitung."}
  </Leaving>;
  if (!Current) return <><Done lesson={lesson} />{leaving}</>;
  return (
    <div className="play">
      <header className="bar">
        <a href="#/">Keluar</a>
        <span className="serial">{lesson.code}</span>
        {brief && Current && <button type="button" className="help" data-how="" onClick={() => setAsking(true)}>Cara main</button>}
        {lesson.theory && Current && at > 0 && stage !== "Teori" && stage !== "Ingat lagi" && <button type="button" className="help" onClick={() => setCard(0)}>Teori</button>}
        {stage && <span className="stage">{stage}</span>}
        <Steps lesson={lesson} at={at} shots={shots} counts={run.review} onHelp={run.help} onHow={brief && (() => setAsking(true))}
          replay={(i, done) => { const Earlier = scenes[i]!; return <Theory.Provider value={theory}><Earlier lesson={lesson.id} onNext={done} /></Theory.Provider>; }} />
        <SettingsButton />
      </header>
      <main ref={main} onClickCapture={() => begin(true)}>
        <Theory.Provider value={theory}>
        <Current key={`${at}${ready}`} lesson={lesson.id} onNext={() => {
              shots.set(at, shotOf(main.current!));
              if (at === scenes.length - 1) {
                place.clear(lesson.id);
                run.finish();
              } else place.keep(lesson.id, at + 1);
              setAt(at + 1);
            }} />
        </Theory.Provider>
      </main>
      {leaving}
      {card !== null && <dialog ref={book} className="guide" aria-label="Teori" onClose={() => setCard(null)}><TheoryBook cards={theory.cards} start={card} onDone={() => book.current?.close()} /></dialog>}
      {asking && brief && <dialog ref={guide} className="guide" aria-label="Cara main" onClose={() => { setAsking(false); setReady(true); }}><Brief name={lesson.name} brief={brief} onDone={() => guide.current?.close()} /></dialog>}
    </div>
  );
}
