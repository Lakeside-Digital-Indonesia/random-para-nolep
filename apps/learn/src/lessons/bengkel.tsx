import { type MouseEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import cat from "../../../landing/src/assets/plates/mascot.avif";
import { journal } from "../lib/journal";
import { useJournal } from "../lib/useJournal";
import { Amount, Code, Line, Tag } from "../toys/Code";
import { Cells } from "../toys/Cells";
import { Editor, TidyButton } from "../toys/Editor";
import { Fit } from "../toys/Fit";
import { Page } from "../toys/Page";
import { arrived, Preview } from "../toys/Preview";
import { unfinished } from "../toys/tidy";
import { ActionButton } from "../ui/controls/Action";
import { anyShop, type Area, breakSite, fine, type Mark, pickThree, type Site, type Spot } from "./kasus";
import { damage as damageSource, isRestored, judge, type Source, typedDamages } from "./kasus-ketik";
import { Scene, type SceneProps } from "./Scene";
import css from "./bengkel.module.css";
import shopCss from "./warung.module.css";

const LESSON = "bengkel";
const AREAS: [Area, string][] = [["tulisan", "tulisannya"], ["menu", "menunya"], ["tombol", "tombolnya"]];
type Level = "gampang" | "sedang";
const LEVELS: Record<Level, { label: string; scene: string }> = {
  gampang: { label: "Gampang", scene: "tiga-kerusakan" },
  sedang: { label: "Sedang", scene: "ketik-sendiri" },
};
type RoundProps = Pick<SceneProps, "lesson" | "onNext"> & { seen: { current: string[] }; onAgain: () => void; onLevel: (level: Level) => void };

/** Every round is a new set of damage. Only a round without help counts. */
export function Workshop(props: SceneProps) {
  const [level, setLevel] = useState<Level>("gampang");
  const [round, setRound] = useState(0);
  const seen = useRef<Record<Level, string[]>>({ gampang: [], sedang: [] });
  const shared = {
    ...props,
    onAgain: () => setRound(round + 1),
    onLevel: (next: Level) => { setLevel(next); setRound(round + 1); },
  };
  const memory = { get current() { return seen.current[level]; }, set current(ids: string[]) { seen.current[level] = ids; } };
  return level === "gampang" ? <PickRound key={round} {...shared} seen={memory} /> : <TypeRound key={round} {...shared} seen={memory} />;
}

const Levels = ({ now, onLevel }: { now: Level; onLevel: (level: Level) => void }) => (
  <span className="levels" role="group" aria-label="Tingkat kesulitan">
    {(Object.keys(LEVELS) as Level[]).map((level) => <button type="button" key={level} aria-pressed={level === now} onClick={() => level !== now && onLevel(level)}>{LEVELS[level].label}</button>)}
  </span>
);

/** About how tall a healthy shop is. */
const TALL = 540;
const CAUSES = "Yang tadi rusak", HTML = "halaman.html", CSS = "gaya.css";
type Case = { id: string; symptom: string; truth: string };
type Bad = Partial<Record<Area, string>>;

/** Opening the shop: three cats walk in one by one, each looking after one part of the page. */
function useOpening(level: Level, cases: Case[], inspect: () => Bad | Promise<Bad>, isFixed: (id: string) => boolean) {
  const { scene } = LEVELS[level];
  const [visit, setVisit] = useState<{ step: number; bad: Bad; done: boolean } | null>(null);
  const [looking, setLooking] = useState(false);
  const [opened, setOpened] = useState(0);
  const [helped, setHelped] = useState(false);
  const [seconds, setSeconds] = useState<number | null>(null);
  const started = useRef(Date.now());
  const missed = useRef(new Set<string>());
  const best = Math.min(...useJournal().filter((entry) => entry.scene === scene && entry.kind === "record").map((entry) => entry.value ?? Infinity));

  useEffect(() => {
    if (!visit || visit.done) return;
    const timer = setTimeout(() => {
      if (visit.step < AREAS.length - 1) return setVisit({ ...visit, step: visit.step + 1 });
      setVisit({ ...visit, done: true });
      if (Object.keys(visit.bad).length) return;
      const took = Math.max(1, Math.round((Date.now() - started.current) / 1000));
      setSeconds(took);
      for (const one of cases) {
        if (missed.current.has(one.id)) journal.add({ lesson: LESSON, scene, kind: "guess", ok: false, thought: "Halamannya udah beres semua", truth: one.truth });
      }
      if (!helped && took < best) journal.add({ lesson: LESSON, scene, kind: "record", value: took });
    }, 650);
    return () => clearTimeout(timer);
  }, [visit, helped, best, cases, scene]);

  return {
    visit, opened, helped, seconds, best,
    solved: seconds !== null,
    busy: looking || (!!visit && !visit.done),
    help: () => setHelped(true),
    leave: () => setVisit(null),
    async open() {
      setLooking(true);
      const bad = await inspect();
      setLooking(false);
      if (Object.keys(bad).length) for (const one of cases) if (!isFixed(one.id)) missed.current.add(one.id);
      setOpened(opened + 1);
      setVisit({ step: 0, bad, done: false });
    },
  };
}

function Round({ level, cases, opening, isFixed, ask, todo, note, address, page, files, tab, onTab, lesson, onNext, onAgain, onLevel }: RoundProps & {
  level: Level; cases: Case[]; opening: ReturnType<typeof useOpening>; isFixed: (id: string) => boolean;
  ask: ReactNode; todo: ReactNode; note?: ReactNode; address: string; page: ReactNode;
  files: Record<string, ReactNode>; tab: string; onTab: (file: string) => void;
}) {
  const { visit, opened, helped, seconds, best, solved, busy } = opening;
  const clean = solved && !helped;
  const up = clean && level === "gampang";
  const all: Record<string, ReactNode> = solved ? { [CAUSES]: <ul className={css.causes}>{cases.map((one) => <li key={one.id}>{one.truth}</li>)}</ul>, ...files } : files;
  useEffect(() => { if (solved) onTab(CAUSES); }, [solved]);
  return (
    <Scene lesson={lesson} id={LEVELS[level].scene} title="Bengkel" miss={!!visit?.done && !solved} solved={solved}
      controls={<Levels now={level} onLevel={onLevel} />} ask={ask} todo={todo} step={level}
      hints={cases.map((one) => `"${one.symptom}"${isFixed(one.id) ? " (yang ini udah beres)" : ""}`)}
      hintLabel="Tanya pelanggan" onHint={opening.help}
      next={up ? "Naik ke Sedang" : clean ? "Selesai" : "Kerusakan baru"} onNext={up ? () => onLevel("sedang") : clean ? onNext : onAgain}
      action={solved
        ? clean && <button type="button" className="quiet" onClick={onAgain}>Rusakin lagi</button>
        : <ActionButton disabled={busy} onClick={opening.open}>{busy ? "Lagi dicek" : "Buka tokonya"}</ActionButton>}
      say={solved ? (
        <><p><b>Tokonya hidup lagi.</b> Beres dalam {seconds} detik, {opened === 1 ? "sekali buka langsung mulus" : `${opened} kali buka`}.{clean && Number.isFinite(best) && <> Rekormu <b>{best} detik</b>.</>}</p>
          {helped && <p>Tadi kamu sempat nanya pelanggan, jadi belum dihitung lulus. Coba satu lagi, sendirian.</p>}</>
      ) : visit?.done ? <><p>Masih ada yang bikin pelanggan kabur: <b>{Object.values(visit.bad).join(", ")}</b>.</p>{note}</>
        : note ?? (!visit && !opened ? <p>Belum ada yang berani masuk.</p> : undefined)}>
      <div className="shop" data-healed={solved || undefined}>
        <Page address={address}><Fit tall={TALL}>{page}</Fit></Page>
        <Cells />
        {/* After a failed visit they leave, or on a phone they would stand in front of what has to be fixed. */}
        {visit && (!visit.done || solved) && <div className={css.visit} aria-hidden="true">
          {AREAS.slice(0, visit.step + 1).map(([area], i) => {
            const bad = !!visit.bad[area];
            return <div className={shopCss.cat} key={area} data-phase="in" data-result={bad ? "kabur" : "dapat"} style={{ left: `${i * 33 + 1}%` }}><span>{bad ? "Lho, kok gini?" : "Aman."}</span><i style={{ backgroundImage: `url(${cat})`, backgroundPosition: bad ? "100% 0" : solved ? "100% 100%" : "0 100%" }} /></div>;
          })}
        </div>}
      </div>
      <section className="files" aria-label="Kode">
        <div className="tabs" role="group" aria-label="Pilih file">
          {Object.keys(all).map((file) => <button type="button" key={file} aria-pressed={file === tab} onClick={() => onTab(file)}>{file}</button>)}
          {level === "sedang" && !solved && <TidyButton title={tab} />}
        </div>
        <div className="sheet" tabIndex={tab === CAUSES ? 0 : undefined}>{all[tab]}</div>
      </section>
    </Scene>
  );
}

/** Numbers a visitor can feel but not see, so the player never has to guess a size. */
const RULER: Partial<Record<Spot, { name: string; good: string }>> = {
  menuGap: { name: "Jarak antar kartu", good: "6 sampai 28px" },
  cardPadding: { name: "Jarak tulisan ke tepi kartu", good: "8 sampai 26px" },
  buttonsGap: { name: "Jarak antar tombol", good: "8 sampai 32px" },
  buttonPadding: { name: "Tinggi tombol", good: "44 sampai 68px" },
};

/** Easy: choose the tag, change the number. */
function PickRound(props: RoundProps) {
  const { seen } = props;
  const [job] = useState(() => breakSite(seen.current));
  const [site, setSite] = useState<Site>(job.site);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [found, setFound] = useState<{ spot: Spot } | null>(null);
  const [tall, setTall] = useState(0);
  const [tab, setTab] = useState(HTML);
  const code = useRef<HTMLDivElement>(null), page = useRef<HTMLDivElement>(null);
  const isFixed = (id: string) => fine[job.damages.find((one) => one.id === id)!.spot].ok(site);
  const opening = useOpening("gampang", job.damages, () => Object.fromEntries(AREAS.filter(([area]) => Object.values(fine).some((check) => check.area === area && !check.ok(site)))), isFixed);
  const { shop } = job;

  useEffect(() => { seen.current = job.damages.map((one) => one.id); }, [job]);
  // Watched instead of read once: with motion off the new size arrives a moment after the new number.
  useLayoutEffect(() => {
    const button = page.current!.querySelector<HTMLElement>('[data-spot="buttonPadding"]')!, read = () => setTall(button.offsetHeight);
    read();
    const watcher = new ResizeObserver(read);
    watcher.observe(button, { box: "border-box" });
    return () => watcher.disconnect();
  }, [site.closed]);

  const change = (next: Partial<Site>) => {
    if (opening.solved || opening.busy) return;
    setSite({ ...site, ...next });
    opening.leave();
  };
  /** Like inspecting an element: press a part of the page to see its code. */
  function inspect(event: MouseEvent) {
    const pressed = (event.target as Element).closest<HTMLElement>("[data-spot]")?.dataset.spot as Spot | undefined;
    if (!pressed) return;
    setSpot(pressed);
    setTab(pressed in RULER ? CSS : HTML);
    setFound({ spot: pressed });
  }
  // Only after pressing the page. Moving the code while it is being pressed would lose the press.
  useEffect(() => {
    if (found) code.current?.querySelector(`[data-line="${found.spot}"]`)?.scrollIntoView({ block: "nearest" });
  }, [found]);
  const part = (id: Spot) => ({ "data-spot": id, "data-lit": spot === id || undefined });
  const line = (id: Spot) => ({ hot: spot === id, spot: id, onPick: () => setSpot(id) });
  const mark = (id: "title" | "intro" | "note", label: string) => (
    <span className="choice" role="group" aria-label={`Tanda untuk ${label}`}>
      {(["h1", "p"] as const).map((tag: Mark) => <button type="button" key={tag} aria-pressed={site[id] === tag} onClick={() => change({ [id]: tag, ...(id === "title" ? { closed: true } : {}) })}>&lt;{tag}&gt;</button>)}
    </span>
  );
  const Title = site.title === "h1" ? "h2" : "p";
  const words = (id: "intro" | "note", text: string) => (site[id] === "h1" ? <h2 className="big" {...part(id)}>{text}</h2> : <p {...part(id)}>{text}</p>);
  const rest = (
    <>
      {words("intro", shop.intro)}
      <div className={shopCss.menu} style={{ gap: site.menuGap }} {...part("menuGap")}>
        {shop.items.map(([name, price]) => <div className={shopCss.card} key={name} style={{ padding: site.cardPadding }} {...part("cardPadding")}><strong>{name}</strong><span>{price}</span></div>)}
      </div>
      <div className={shopCss.orders} style={{ gap: site.buttonsGap }} {...part("buttonsGap")}>
        {[shop.yes, shop.no].map((name) => <span key={name} style={{ padding: `${site.buttonPadding}px ${site.buttonPadding * 2}px` }} {...part("buttonPadding")}>{name}</span>)}
      </div>
      {words("note", shop.note)}
    </>
  );
  const ruler = spot && RULER[spot];
  const swollen = spot === "buttonPadding" && !site.closed;

  return (
    <Round {...props} level="gampang" cases={job.damages} opening={opening} isFixed={isFixed} address={shop.address} tab={tab} onTab={setTab}
      ask="Ada tiga yang rusak." todo="Pencet bagian yang aneh, lalu benerin kodenya."
      note={ruler && (swollen
        ? <p>Tombolnya ikut membesar gara-gara tulisannya. Benerin tulisannya dulu.</p>
        : <p className={css.ruler} data-ok={fine[spot].ok(site)}>{ruler.name} <b>{spot === "buttonPadding" ? tall : site[spot as "menuGap"]}px</b><span>Enaknya {ruler.good}</span></p>)}
      page={
        /* A shortcut only: every line can also be reached straight in the code. */
        <div className={css.site} ref={page} tabIndex={0} role="group" aria-label="Isi halaman" onClick={inspect}>
          <Title className={site.title === "h1" ? "big" : undefined} {...part("title")}>{shop.name}</Title>
          {site.closed ? rest : <div className={css.shout}>{rest}</div>}
        </div>
      }
      files={{
        [HTML]: <div ref={code} inert={opening.solved}><Code title={HTML}>
          <Line {...line("title")}>{mark("title", "judul")}{shop.name}
            {site.title === "h1"
              ? <button type="button" className={site.closed ? "slot here" : "slot"} aria-pressed={site.closed} onClick={() => change({ closed: !site.closed })}>{site.closed ? "</h1>" : "pasang </h1>"}</button>
              : <Tag>&lt;/p&gt;</Tag>}
          </Line>
          <Line {...line("intro")}>{mark("intro", "kalimat pembuka")}{shop.intro}<Tag>&lt;/{site.intro}&gt;</Tag></Line>
          <Line><Tag>&lt;div class="menu"&gt;</Tag> {shop.items.length} kartu <Tag>&lt;/div&gt;</Tag></Line>
          <Line><Tag>&lt;div class="tombol-tombol"&gt;</Tag> 2 tombol <Tag>&lt;/div&gt;</Tag></Line>
          <Line {...line("note")}>{mark("note", "catatan bawah")}{shop.note}<Tag>&lt;/{site.note}&gt;</Tag></Line>
        </Code></div>,
        [CSS]: <div ref={code} inert={opening.solved}><Code title={CSS}>
          <Line {...line("menuGap")}><Tag>.menu</Tag> {"{"} gap: <Amount label="gap menu" value={site.menuGap} step={2} onChange={(menuGap) => change({ menuGap })} />; {"}"}</Line>
          <Line {...line("cardPadding")}><Tag>.kartu</Tag> {"{"} padding: <Amount label="padding kartu" value={site.cardPadding} step={2} onChange={(cardPadding) => change({ cardPadding })} />; {"}"}</Line>
          <Line {...line("buttonsGap")}><Tag>.tombol-tombol</Tag> {"{"} gap: <Amount label="gap tombol-tombol" value={site.buttonsGap} step={2} onChange={(buttonsGap) => change({ buttonsGap })} />; {"}"}</Line>
          <Line {...line("buttonPadding")}><Tag>.tombol</Tag> {"{"} padding: <Amount label="padding tombol" value={site.buttonPadding} step={2} onChange={(buttonPadding) => change({ buttonPadding })} />; {"}"}</Line>
        </Code></div>,
      }}
    />
  );
}

/** Medium: the real text of both files, typed by hand. */
function TypeRound(props: RoundProps) {
  const { seen } = props;
  const [job] = useState(() => {
    const shop = anyShop(), damages = pickThree(typedDamages, seen.current);
    return { shop, damages, source: damageSource(shop, damages) };
  });
  const [source, setSource] = useState<Source>(job.source);
  const [tab, setTab] = useState(HTML);
  const frame = useRef<HTMLIFrameElement>(null);
  const isFixed = (id: string) => isRestored(source, job.damages.find((one) => one.id === id)!, job.shop);
  const opening = useOpening("sedang", job.damages, async () => {
    const doc = frame.current!.contentDocument!;
    await arrived(doc);
    const bad = judge(doc, job.shop);
    if (Object.keys(bad).length) return bad;
    const loose = unfinished(HTML, source.html) ?? unfinished(CSS, source.css);
    return loose ? { tombol: `kodenya belum utuh. ${loose}` } : bad;
  }, isFixed);

  // Two rounds back, so the same damage does not return right away.
  useEffect(() => { seen.current = [...job.damages.map((one) => one.id), ...seen.current.filter((id) => !job.damages.some((one) => one.id === id))].slice(0, 6); }, [job]);

  const edit = (file: keyof Source) => (text: string) => {
    if (opening.solved || opening.busy) return;
    setSource({ ...source, [file]: text });
    opening.leave();
  };
  return (
    <Round {...props} level="sedang" cases={job.damages} opening={opening} isFixed={isFixed} address={job.shop.address} tab={tab} onTab={setTab}
      ask="Ada tiga yang rusak, di [HTML] atau di [CSS]-nya." todo="Cari salahnya di kode, lalu benerin dengan ngetik."
      page={<Preview frame={frame} source={source} />}
      files={{
        [HTML]: <Editor title={HTML} value={source.html} readOnly={opening.solved} onChange={edit("html")} />,
        [CSS]: <Editor title={CSS} value={source.css} readOnly={opening.solved} onChange={edit("css")} />,
      }}
    />
  );
}
