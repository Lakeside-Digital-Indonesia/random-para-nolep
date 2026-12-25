import { type ReactNode, useState } from "react";
import { Editor, TidyButton } from "../toys/Editor";
import { Fit } from "../toys/Fit";
import { Page } from "../toys/Page";
import { Preview } from "../toys/Preview";
import { unfinished } from "../toys/tidy";
import { ActionButton } from "../ui/controls/Action";
import { Scene, type SceneProps } from "./Scene";

type Source = { html: string; css: string };
type Size = number | ((source: Source) => number);
type Props = SceneProps & {
  id: string;
  title: string;
  controls?: ReactNode;
  ask: ReactNode;
  todo: ReactNode;
  address: string;
  file: "halaman.html" | "gaya.css";
  start: { html: string; css: string };
  /** Judges the page itself, so any code that gets there is right. */
  goals: (doc: Document) => [string, () => boolean][];
  done: ReactNode | ((source: { html: string; css: string }) => ReactNode);
  hints: string[];
  next?: string;
  /** Fixed, or worked out from what has been typed so far. */
  width?: Size;
  wide?: Size;
};

/** The last scene of a lesson: a few words typed by hand, on a page never seen before. */
export function TypeIt({ address, file, start, goals, done, next = "Selesai", width, wide, ...frame }: Props) {
  const key = file === "gaya.css" ? "css" : "html";
  const [source, setSource] = useState(start);
  const [list, setList] = useState<[string, boolean | null][]>(
    // The names of the goals stand there from the start. If they came with the first look at the page, they would push the code away under the finger.
    () => goals(new DOMParser().parseFromString(start.html, "text/html")).map(([goal]) => [goal, null]));
  const size = (one?: Size) => (typeof one === "function" ? one(source) : one);
  const [handed, setHanded] = useState(false);
  // Right on the page is not enough: a line left half written would only look done.
  const loose = unfinished(file, source[key]);
  const all: [string, boolean | null][] = [...list, [loose && list.every(([, ok]) => ok) ? loose : "Kodenya utuh", !loose]];
  const right = all.every(([, ok]) => ok), solved = handed;
  return (
    <Scene {...frame} solved={solved} next={next}
      action={solved ? undefined : <ActionButton disabled={!right} onClick={() => setHanded(true)}>Kumpulkan</ActionButton>}
      say={solved ? (typeof done === "function" ? done(source) : done) : <ul className="goals two">{all.map(([goal, ok], i) => <li key={i} data-done={!!ok}>{goal}</li>)}</ul>}>
      <Page address={address}><Fit tall={340} wide={size(wide)}><Preview source={source} width={size(width)} onSettled={(doc) => { if (!solved) setList(goals(doc).map(([goal, met]) => [goal, met()])); }} /></Fit></Page>
      <section className="files" aria-label="Kode">
        <div className="tabs"><span>{file}</span>{!solved && <TidyButton title={file} />}</div>
        <div className="sheet"><Editor title={file} value={source[key]} readOnly={solved} onChange={(text) => setSource({ ...source, [key]: text })} /></div>
      </section>
    </Scene>
  );
}
