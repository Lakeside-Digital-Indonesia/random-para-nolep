import { useEffect, useRef, useState } from "react";
import { Istilah } from "../Istilah";
import { Pane } from "../learning/Pane";
import { journal } from "../lib/journal";
import { isCalm } from "../lib/settings";
import { Icon } from "../toys/Icon";
import { ActionButton } from "../ui/controls/Action";
import { Recall } from "./Ingat";
import { TypeIt } from "./Ketik";
import { type Answer, asked, type Complaint, deck, firstThree, NUMBER, type Repair, REPAIRS, request, type World } from "./kasus-online";
import { Walk } from "./Langkah";
import { Scene, type SceneProps } from "./Scene";
import { onlineQuestions, onlineTurns } from "./teori-online";
import css from "./online.module.css";

const LESSON = "online";
const linkOf = (world: World) => `${world.link.host}${world.link.path && `/${world.link.path}`}`;

/** The way a request travels. `at` is where it is now, `answer` what came of it. */
function Route({ world, at, answer }: { world: World; at: number; answer: Answer | null }) {
  const stops = [
    { name: "HP temanmu", body: <span className={css.address}>{linkOf(world)}</span> },
    { name: "DNS", body: <span className={css.address}>{world.site} <b>{world.number ?? "belum diisi"}</b></span> },
    { name: "Server", body: <span>{world.on ? "Nyala" : "Mati"}</span> },
    { name: "Isi server", body: <span className={css.files}>{world.files.map((file) => <span key={file} data-asked={(answer?.at === 3 && file === asked(world)) || undefined}><Icon kind="page" />{file}</span>)}</span> },
  ];
  return (
    <ol className={css.route} data-fills>
      {stops.map((stop, i) => {
        const state = answer ? (i < answer.at || (answer.ok && i === answer.at) ? "ok" : i === answer.at ? "stop" : "") : i < at ? "ok" : i === at ? "here" : "";
        return <li key={stop.name} data-state={state || undefined} data-here={state === "here" || state === "stop" || undefined}><i aria-hidden="true" /><b>{stop.name}</b>{stop.body}{state === "stop" && <p className={css.halt}>{answer!.text}</p>}</li>;
      })}
    </ol>
  );
}

/** Which address would you send? One of them only means something on your own laptop. */
export function WhichLink(props: SceneProps) {
  const [at, setAt] = useState<number | null>(null);
  const solved = at === 1;
  const pick = (i: number) => {
    if (solved) return;
    setAt(i);
    journal.add({ lesson: LESSON, scene: "kirim-link", kind: "guess", ok: i === 1, ...(i === 1 ? {} : { thought: "Alamat file di laptop bisa dibuka teman", truth: "Alamat itu cuma berlaku di laptopmu sendiri" }) });
  };
  return (
    <Scene {...props} id="kirim-link" title="Di laptopku jalan kok" solved={solved}
      ask="Halamanmu sudah jadi, dan kamu mau pamer ke teman." todo="Pilih link yang kamu kirim." miss={at === 0}
      say={at !== null && (solved ? <p><b>Kebuka.</b> Alamat ini menunjuk ke komputer yang bisa dihubungi siapa saja lewat internet.</p> : <p>Awalan <b>file:///C:/</b> itu alamat folder di laptopmu sendiri. HP temanmu nggak punya isi laptopmu.</p>)}>
      <div className="case"><div className={css.friend} data-ok={solved || undefined}><small>HP temanmu</small>{at === null ? <p>Mana link-nya?</p> : solved ? <><p className={css.big}>Kopi Raka</p><p>Buka tiap sore.</p></> : <p>Halaman nggak bisa dibuka.</p>}</div></div>
      <div className="desk"><div className="options paths" role="group" aria-label="Pilih link">
        {["file:///C:/Raka/halaman.html", "https://kopi-raka.contoh"].map((link, i) => <button type="button" key={link} aria-pressed={at === i} onClick={() => pick(i)}><code>{link}</code></button>)}
      </div></div>
    </Scene>
  );
}

const SENT: World = { site: "kopi-raka.contoh", link: { host: "kopi-raka.contoh", path: "menu.html" }, number: NUMBER, on: true, files: ["index.html"] };
export const RequestTogether = (props: SceneProps) => (
  <Walk {...props} turns={onlineTurns}
    view={(at) => { const world = at > 2 ? { ...SENT, files: ["index.html", "menu.html"] } : SENT; return <Route world={world} at={Math.min(at, 3)} answer={at > 3 ? request(world) : null} />; }}
    done={<p><b>Urutannya selalu sama.</b> Nama dicari nomornya, nomor menuju server, server mencari filenya.</p>} />
);

const STEP = 420;
/** Send, see where it stops, repair, send again. The page is only fixed once a request proves it. */
function Desk({ start, need, strict, ...props }: SceneProps & { start: () => Complaint[]; need: number; strict?: boolean }) {
  const [queue, setQueue] = useState(start);
  const [world, setWorld] = useState(queue[0]!.world);
  const [at, setAt] = useState(-1);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [tried, setTried] = useState<Repair[]>([]);
  const [slipped, setSlipped] = useState(false);
  const [done, setDone] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const now = queue[0]!, moving = at >= 0 && !answer, fixed = !!answer?.ok;
  const counted = done + (fixed && !(strict && slipped) ? 1 : 0), solved = fixed && counted >= need;
  const id = strict ? "keluhan-sendiri" : "lacak-permintaan";

  function send() {
    const result = request(world);
    setAnswer(null);
    if (isCalm()) { setAt(result.at); setAnswer(result); return; }
    const go = (step: number) => {
      setAt(step);
      timer.current = window.setTimeout(() => (step === result.at ? setAnswer(result) : go(step + 1)), STEP);
    };
    go(0);
  }
  function repair(which: Repair) {
    const next = REPAIRS[which].apply(world);
    setWorld(next);
    setTried([...tried, which]);
    setAnswer(null);
    setAt(-1);
    if (!request(next).ok) {
      setSlipped(true);
      journal.add({ lesson: LESSON, scene: id, kind: "guess", ok: false, thought: `${REPAIRS[which].name}, waktu ${request(world).text.toLowerCase()}`, truth: now.why });
    }
  }
  function another() {
    // In the strict round a complaint that took two tries goes to the back and is asked again.
    const rest = queue.slice(1), next = strict && slipped ? [...rest, now] : rest;
    setQueue(next);
    setWorld(next[0]!.world);
    setDone(counted);
    setTried([]);
    setSlipped(false);
    setAnswer(null);
    setAt(-1);
  }
  const waiting = at < 0;
  return (
    <Scene {...props} id={id} title={strict ? "Meja keluhan" : "Berhenti di mana?"} solved={solved} next="Lanjut" step={`${now.id}${waiting}${fixed}`}
      card={!strict && slipped && !fixed ? (answer?.at === 1 ? 1 : answer?.at === 2 ? 0 : 3) : undefined}
      hit={fixed} hints={strict || fixed ? [] : ["Lihat kotak yang berubah pink. Masalahnya ada di situ, bukan sebelum atau sesudahnya."]}
      ask={`Temanmu bilang, "${now.says}"`}
      todo={fixed ? "Webnya kebuka." : moving ? "Perhatikan jalannya." : answer ? "Pilih perbaikan yang cocok." : tried.length ? "Kirim lagi buat membuktikan." : "Kirim [request]-nya, lihat berhenti di mana."}
      action={solved ? undefined : fixed ? <ActionButton onClick={another}>Keluhan berikutnya</ActionButton> : answer ? <></> : <ActionButton disabled={!waiting} onClick={send}>{tried.length ? "Kirim lagi" : "Kirim request"}</ActionButton>}
      say={<><p>{counted} dari {need} {strict ? "beres sekali coba" : "keluhan beres"}.</p>
        {fixed ? <p><b>{now.why}.</b>{strict && slipped && " Tadi butuh lebih dari sekali, jadi nanti ditanya lagi."}</p> : answer && <p className="sr">{answer.text}.</p>}</>}>
      <div className="case" tabIndex={0} role="group" aria-label="Perjalanan request"><Route world={world} at={at} answer={answer} /></div>
      <Pane className="desk" label="Perbaikan">
        {answer && !fixed ? <div className="options paths" role="group" aria-label="Pilih perbaikan">{now.offers.map((which) => <button type="button" key={which} disabled={tried.includes(which)} onClick={() => repair(which)}>{REPAIRS[which].name}</button>)}</div>
          : <p className={css.note}>{fixed ? "Terbukti dari request terakhir, bukan dari tebakan." : tried.length ? `Yang barusan kamu lakukan: ${REPAIRS[tried.at(-1)!].name.toLowerCase()}.` : "Pilihan perbaikan muncul setelah kamu tahu berhentinya di mana."}</p>}
      </Pane>
    </Scene>
  );
}
export const TraceIt = (props: SceneProps) => <Desk {...props} start={firstThree} need={3} />;
export const TraceAlone = (props: SceneProps) => <Desk {...props} start={deck} need={3} strict />;

const HEAD = `<head>
  <title>Kopi Raka</title>

</head>
<body>
  <h1>Kopi Raka</h1>
  <p>Buka tiap sore di teras.</p>
  <h2>Menu</h2>
  <ul>
    <li>Kopi susu</li>
    <li>Teh tarik</li>
  </ul>
</body>`;
const follows = (html: string) => /<meta[^>]*name\s*=\s*["']?viewport[^>]*width\s*=\s*device-width|<meta[^>]*width\s*=\s*device-width[^>]*name\s*=\s*["']?viewport/i.test(html);
export const TypeTheViewport = (props: SceneProps) => (
  <TypeIt {...props} id="ketik-viewport" title="Kekecilan di HP" next="Lanjut" address="kopi-raka.contoh" file="halaman.html" start={{ html: HEAD, css: "" }}
    width={({ html }) => (follows(html) ? 360 : 980)} wide={({ html }) => (follows(html) ? 360 : 980)}
    ask={<p>Webnya online, tapi tulisannya kecil banget di HP.</p>}
    todo={<>Tambahkan <Istilah word="tag" /> ini di dalam <code>head</code>: <code>{'<meta name="viewport" content="width=device-width">'}</code></>}
    goals={(doc) => {
      const tag = doc.querySelector<HTMLMetaElement>("meta[name=viewport]");
      return [["Ada tag viewport", () => !!tag], ["Lebarnya ikut layar HP", () => !!tag && /width\s*=\s*device-width/.test(tag.content)]];
    }}
    done={<p><b>Pas di layar.</b> Tanpa baris itu, HP pura-pura jadi layar lebar lalu mengecilkan semuanya.</p>}
    hints={["Taruh di baris kosong, di bawah title.", "Tag ini nggak punya penutup, sama seperti img. Isinya setelan, jadi tulis persis."]} />
);
export const OnlineRecall = (props: SceneProps) => <Recall {...props} asked={onlineQuestions} />;
