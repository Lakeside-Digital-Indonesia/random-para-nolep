import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import cat from "../../../landing/src/assets/plates/mascot.avif";
import { journal } from "../lib/journal";
import { useJournal } from "../lib/useJournal";
import { Amount, Code, Line, Tag } from "../toys/Code";
import { Page } from "../toys/Page";
import { MENU } from "./jarak";
import { Scene, type SceneProps } from "./Scene";
import look from "./kucing.module.css";
import shop from "./warung.module.css";

const LESSON = "jarak", SCENE = "antrean-kucing";
/** A thumb lands up to this far from where it aims, and covers this much around that point. */
const AIM = 21, TOUCH = 8;
const NEEDED = 8, CHALLENGE = 20;
/** Without a change, the shop goes quiet after this many customers. */
const PATIENCE = 26;

type Result = "dapat" | "batal" | "meleset" | "harga";
const LOOK: Record<Result, { pose: number; line: string }> = {
  dapat: { pose: 2, line: "Dapet!" },
  batal: { pose: 1, line: "Yah, kepencet Batal!" },
  meleset: { pose: 1, line: "Kok nggak kepencet?" },
  harga: { pose: 1, line: "Harganya mana?" },
};
type Customer = { id: number; slot: number; phase: "in" | "tap" | "out"; result?: Result };
type Mark = { id: number; x: number; y: number; result: Result };
type Css = { gap: number; margin: number; padding: number };

export function CatQueue(props: SceneProps) {
  const [css, setCss] = useState<Css>({ gap: 0, margin: 0, padding: 2 });
  const [cats, setCats] = useState<Customer[]>([]);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [streak, setStreak] = useState(0);
  const [served, setServed] = useState(0);
  const [solved, setSolved] = useState(false);
  const [paused, setPaused] = useState(false);
  const [height, setHeight] = useState(0);
  const [wrong, setWrong] = useState<Partial<Record<Result, number>>>({});
  const paper = useRef<HTMLDivElement>(null), group = useRef<HTMLDivElement>(null);
  const order = useRef<HTMLSpanElement>(null), cancel = useRef<HTMLSpanElement>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const run = useRef({ id: 0, streak: 0, round: 0, changed: false });
  const entries = useJournal();
  const best = Math.min(...entries.filter((entry) => entry.scene === SCENE && entry.kind === "record").map((entry) => entry.value ?? Infinity));
  const quiet = served >= PATIENCE;

  useLayoutEffect(() => {
    const node = group.current!;
    const read = () => setHeight(Math.round(node.getBoundingClientRect().height));
    read();
    const watcher = new ResizeObserver(read);
    watcher.observe(node, { box: "border-box" });
    return () => watcher.disconnect();
  }, []);

  /** One thumb, judged against where things really are on the page. */
  const press = useCallback((): Mark => {
    const base = paper.current!.getBoundingClientRect(), target = order.current!.getBoundingClientRect(), other = cancel.current!.getBoundingClientRect();
    const wanted = rows.current[Math.floor(Math.random() * MENU.length)]!.getBoundingClientRect();
    const turn = Math.random() * 2 * Math.PI, off = AIM * Math.sqrt(Math.random());
    const x = target.left + target.width / 2 + off * Math.cos(turn), y = target.top + target.height / 2 + off * Math.sin(turn);
    const reaches = (box: DOMRect, extra: number) => x > box.left - extra && x < box.right + extra && y > box.top - extra && y < box.bottom + extra;
    const result: Result = wanted.top < base.top - 2 ? "harga" : reaches(other, TOUCH) ? "batal" : reaches(target, 0) ? "dapat" : "meleset";
    return { id: run.current.id, x: x - base.left, y: y - base.top, result };
  }, []);

  useEffect(() => {
    if (paused || quiet) return;
    const timers = new Set<number>();
    const later = (ms: number, act: () => void) => {
      const timer = window.setTimeout(() => { timers.delete(timer); act(); }, ms);
      timers.add(timer);
    };
    const come = () => {
      later(820, come);
      if (document.hidden) return;
      const id = ++run.current.id, round = run.current.round;
      setCats((all) => [...all.slice(-3), { id, slot: id % 3, phase: "in" }]);
      later(520, () => {
        // A customer who arrived before the last change judges nothing.
        if (round !== run.current.round) return setCats((all) => all.filter((one) => one.id !== id));
        const mark = { ...press(), id };
        const good = mark.result === "dapat";
        // Half of the thumbs land well by luck. They only count once the learner has changed something.
        run.current.streak = good && run.current.changed ? run.current.streak + 1 : 0;
        setStreak(run.current.streak);
        setServed((count) => count + 1);
        if (mark.result !== "harga") setMarks((all) => [...all.slice(-23), mark]);
        if (!good) setWrong((all) => ({ ...all, [mark.result]: (all[mark.result] ?? 0) + 1 }));
        setCats((all) => all.map((one) => (one.id === id ? { ...one, phase: "tap", result: mark.result } : one)));
        later(1250, () => setCats((all) => all.map((one) => (one.id === id ? { ...one, phase: "out" } : one))));
        later(1700, () => setCats((all) => all.filter((one) => one.id !== id)));
      });
    };
    later(300, come);
    return () => {
      timers.forEach(clearTimeout);
      setCats([]);
    };
  }, [paused, quiet, press]);

  useEffect(() => { if (streak >= NEEDED) setSolved(true); }, [streak]);
  useEffect(() => {
    if (streak !== CHALLENGE || height >= best) return;
    journal.add({ lesson: LESSON, scene: SCENE, kind: "record", value: height });
  }, [streak, height, best]);

  const set = (key: keyof Css) => (value: number) => {
    if (value === css[key]) return;
    if (key === "margin" && css.margin === 0) journal.add({ lesson: LESSON, scene: SCENE, kind: "guess", ok: false, thought: "margin bikin tombolnya lebih gampang dipencet", truth: "margin cuma menggeser barisannya" });
    // New numbers, new test: the old presses say nothing about them.
    run.current.round++;
    run.current.changed = true;
    run.current.streak = 0;
    setStreak(0);
    setServed(0);
    setWrong({});
    setMarks([]);
    setCss({ ...css, [key]: value });
  };
  const goal = solved ? CHALLENGE : NEEDED;
  const worst = (Object.entries(wrong) as [Result, number][]).sort((a, b) => b[1] - a[1])[0]?.[0];
  const why = worst && { batal: "Jempol mereka ikut menyentuh Batal, padahal maunya Pesan.", meleset: "Jempol mereka mendarat di luar tombolnya.", harga: "Tombolnya mendorong menu sampai keluar layar.", dapat: "" }[worst];

  return (
    <Scene {...props} id={SCENE} title="Jempol kucing" solved={solved} next="Lanjut" card={css.margin > 0 && css.padding < 6 && !solved ? 2 : undefined}
      ask={solved ? "Sudah lolos. Ini cuma buat iseng." : "Kucingnya mau pesan, tapi sering salah pencet."} more step={String(solved)}
      todo={solved ? <>Layani <b>{CHALLENGE} kucing beruntun</b> dengan barisan tombol sependek mungkin.</> : <>Ubah angka di kodenya sampai <b>{NEEDED} kucing beruntun</b> berhasil pesan.</>}
      say={<>
        <p className={look.score}><b>{Math.min(streak, goal)}/{goal}</b> beruntun<span>Barisan tombol {height}px{Number.isFinite(best) && <>, rekormu <b>{best}px</b></>}</span></p>
        {streak >= CHALLENGE
          ? <p className={look.tell}><b>Dua puluh tanpa salah.</b> {height <= best ? "Itu rekor barumu. Bisa lebih pendek lagi nggak?" : "Aman, tapi rekormu lebih pendek dari ini."}</p>
          : quiet ? <p className={look.tell}>Tokonya sepi. Ubah angkanya biar mereka datang lagi.</p>
          : why ? <p className={look.tell}>{why}</p>
          : css.margin > 0 && !solved ? <p className={look.tell}><b>margin</b> cuma menggeser barisannya. Tombolnya tetap segitu.</p>
          : <p className={look.tell}>Titik di tombol itu bekas jempol mereka.</p>}
      </>}>
      <div className="shop">
        <Page address="warung-bu-sri.contoh">
          <div className={`phone ${look.phone}`} ref={paper}>
            <ul>{MENU.map(([name, price], i) => <li key={name} ref={(node) => { rows.current[i] = node; }}><strong>{name}</strong><span>{price}</span></li>)}</ul>
            <div className={shop.orders} ref={group} style={{ gap: css.gap, margin: css.margin }}>
              <span ref={order} style={{ padding: `${css.padding}px ${css.padding * 2}px` }}>Pesan</span>
              <span ref={cancel} style={{ padding: `${css.padding}px ${css.padding * 2}px` }}>Batal</span>
            </div>
            {marks.map((mark) => <i key={mark.id} className={look.mark} data-result={mark.result} style={{ left: mark.x, top: mark.y }} aria-hidden="true" />)}
          </div>
        </Page>
        <div className={look.lane}>
          <div className={look.floor} aria-hidden="true">
            {cats.map((one) => {
              const face = one.result ? LOOK[one.result] : { pose: 0, line: "" };
              return (
                <div className={shop.cat} key={one.id} data-phase={one.phase} data-result={one.result} style={{ left: `${one.slot * 32 + 1}%` }}>
                  {face.line && <span>{face.line}</span>}
                  <i style={{ backgroundImage: `url(${cat})`, backgroundPosition: `${(face.pose % 2) * 100}% ${Math.floor(face.pose / 2) * 100}%` }} />
                </div>
              );
            })}
          </div>
          <button type="button" className={look.pause} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Buka lagi" : "Jeda"}</button>
        </div>
      </div>
      <Code title="gaya.css">
        <Line><Tag>.tombol</Tag> {"{"}</Line>
        <Line indent={1}>padding: <Amount label="padding tombol" value={css.padding} step={1} onChange={set("padding")} /> <span className="dim">{css.padding * 2}px</span>;</Line>
        <Line>{"}"}</Line>
        <Line><Tag>.tombol-tombol</Tag> {"{"}</Line>
        <Line indent={1}>margin: <Amount label="margin barisan" value={css.margin} onChange={set("margin")} />;</Line>
        <Line indent={1}>gap: <Amount label="gap barisan" value={css.gap} step={2} onChange={set("gap")} />;</Line>
        <Line>{"}"}</Line>
      </Code>
    </Scene>
  );
}
