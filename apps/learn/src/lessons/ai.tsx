import { type CSSProperties, type ReactNode, useState } from "react";
import { Pane } from "../learning/Pane";
import { journal } from "../lib/journal";
import { Fit } from "../toys/Fit";
import { Page } from "../toys/Page";
import { Preview } from "../toys/Preview";
import { ActionButton } from "../ui/controls/Action";
import { apply, type Change, changes, type Check, files, original, propose } from "./kasus-ai";
import type { Source } from "./kasus-ketik";
import { Recall } from "./Ingat";
import { Scene, type SceneProps } from "./Scene";
import { aiQuestions } from "./teori-ai";
import css from "./ai.module.css";

const LESSON = "periksa-ai";
const change = (id: string) => changes.find((one) => one.id === id)!;
const Says = ({ children }: { children: ReactNode }) => <p className={css.claim}><b>AI</b><span>{children}</span></p>;

const LIGHT = ["Di kamar", "Di teras", "Siang bolong"];
/** The old and the new colour under the same light, so the eye decides and not the claim. */
export function InTheSun(props: SceneProps) {
  const [sun, setSun] = useState(0);
  const [kept, setKept] = useState<boolean | null>(null);
  const solved = kept === false, one = change("samar"), noon = sun >= 75;
  const place = LIGHT[noon ? 2 : sun >= 35 ? 1 : 0]!;
  const decide = (keep: boolean) => {
    if (solved) return;
    setKept(keep);
    journal.add({ lesson: LESSON, scene: "kena-matahari", kind: "guess", ok: !keep, ...(keep ? { thought: "Harga abu-abu muda tetap terbaca di luar", truth: one.why } : {}) });
  };
  return (
    <Scene {...props} miss={kept === true} id="kena-matahari" title="Bantu Bu Sri" solved={solved}
      ask={solved ? null : "Kamu yang menentukan apakah Bu Sri pakai warna dari AI. Harga harus terbaca di luar."}
      step={String(noon)}
      todo={solved ? "Lanjut ke usulan berikutnya." : noon ? "Terima atau tolak warna dari AI." : "Geser cahaya ke siang bolong."}
      say={kept === null ? undefined : solved
        ? <p>Bu Sri tetap pakai warna lama. AI yakin harganya terbaca, tapi di luar malah samar.</p>
        : <p>Kalau warna ini dipakai, pelanggan sulit baca Rp12.000 di bawah matahari.</p>}>
      <Page address="warung-bu-sri.contoh">
        <div className={`${css.sunny} ${css.versus}`} data-plain style={{ "--glare": sun / 160 } as CSSProperties}>
          {([["Warna lama", "#17182b"], ["Warna dari AI", "#b4b8c9"]] as const).map(([name, color]) => (
            <section key={name}><h2>{name}</h2><div style={{ color }} data-pale={name === "Warna dari AI" || undefined}><p className={css.big}>Warung Bu Sri</p><p>Nasi uduk<br />Rp12.000</p></div></section>
          ))}
        </div>
      </Page>
      <Pane className="desk" label="Usulan AI">
        <Says>{one.claim}</Says>
        <label className={css.sun}>Cahaya<input type="range" min={0} max={100} disabled={solved} value={sun} aria-valuetext={place} onChange={(event) => { setSun(event.target.valueAsNumber); setKept(null); }} /><span>{place}</span></label>
        {noon && !solved && <Verdict value={kept} onPick={decide} />}
        <p className={css.note}>Jawaban AI di sini cuma contoh yang kami tulis sendiri.</p>
      </Pane>
    </Scene>
  );
}
const Verdict = ({ value, onPick }: { value: boolean | null; onPick: (keep: boolean) => void }) => (
  <div className={css.verdict} role="group" aria-label="Keputusanmu">
    <button type="button" aria-pressed={value === true} onClick={() => onPick(true)}>Terima</button>
    <button type="button" aria-pressed={value === false} onClick={() => onPick(false)}>Tolak</button>
  </div>
);

type View = Check | "versi-ai" | null;
const CHECKS: Record<Check, string> = {
  lama: "Lihat versi sebelumnya",
  hp: "Coba di layar HP",
  matahari: "Coba di bawah matahari",
  "tanpa-foto": "Coba tanpa foto",
  link: "Buka link menu",
};

function Shop({ source, active, reviewing }: { source: Source; active?: View; reviewing?: boolean }) {
  const target = source.html.match(/href="([^"]*)"/)?.[1] ?? "";
  const shown = active === "tanpa-foto"
    ? { ...source, html: source.html.replace("foto/moci.png", "foto/gagal.png") }
    : source;
  return (
    <Page named={reviewing}
      address={!reviewing ? "warung-bu-sri.contoh" : active === "lama" ? "Versi sebelumnya" : "Versi usulan AI"}>
      {active === "link"
        ? <div className={css.landed} data-fills role="status">{files.includes(target)
          ? <><b>Menu terbuka</b><p>{target}</p></>
          : <><b>Menu gagal dibuka</b><p>File {target} nggak ketemu di sini. Kodenya 404.</p></>}</div>
        : <Fit tall={320} wide={320}><div className={css.sunny} data-check={active}>
          <Preview source={shown} width={active === "hp" ? 320 : undefined} />
        </div></Fit>}
    </Page>
  );
}

const FIRST = ["kartu-lega", "melebar", "harga-berubah", "link-ngarang", "alt-jelas"].map(change);
const GUIDE: Record<string, string> = {
  "kartu-lega": "Bandingkan jarak tulisan ke garis kotak.",
  melebar: "Cek apakah harga masih terlihat di HP.",
  "harga-berubah": "Bandingkan harga nasi uduk.",
  "link-ngarang": "Coba buka menu seperti pelanggan.",
  "alt-jelas": "Cek apa yang muncul kalau foto gagal dimuat.",
};

function Review({ list, onAgain, ...frame }: SceneProps & { list: Change[]; onAgain?: () => void }) {
  const strict = !!onAgain;
  const id = strict ? "putuskan-sendiri" : "buktikan-dulu";
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [active, setActive] = useState<View>(null);
  const [mistake, setMistake] = useState(false);
  const index = answers.length;
  const now = list[index];
  const errors = list.filter((one, i) => i < index && answers[i] !== one.good);
  const solved = !now && !errors.length;
  // Compare against the shop as it stood just before this proposal.
  const accepted = list.filter((_, i) => answers[i]);
  const before = active === "lama";
  const source = apply(now && !before ? [...accepted, now] : accepted);

  const decide = (keep: boolean) => {
    if (!now) return;
    if (keep !== now.good) {
      journal.add({ lesson: LESSON, scene: id, kind: "guess", ok: false, thought: `${keep ? "Kuterima" : "Kutolak"}: "${now.claim}"`, truth: now.why });
      if (!strict) {
        setMistake(true);
        return;
      }
    }
    setAnswers([...answers, keep]);
    setMistake(false);
    setActive(null);
  };

  const finish = strict ? "Selesaikan pemeriksaan." : "Lanjut ke permintaan Bu Sri.";
  const todo = !now ? (solved ? finish : "Coba lagi dengan usulan baru.")
    : before ? "Lihat lagi versi AI untuk membandingkan."
    : active ? "Terima atau tolak usulan AI."
    : strict ? "Cek apakah AI memenuhi permintaan Bu Sri." : GUIDE[now.id];
  const tools = strict ? Object.keys(CHECKS) as Check[] : now ? [now.check] : [];
  return (
    <Scene {...frame} id={id} title={now ? `Pakai usulan AI? ${index + 1}/${list.length}` : "Hasil pemeriksaan"} solved={solved}
      ask={now ? `Bu Sri bilang, “${now.goal}”` : "Ini hasil pilihanmu untuk web Bu Sri."}
      step={index}
      todo={todo}
      next={strict ? "Lanjut" : "Mulai quiz"} card={mistake ? 1 : undefined}
      action={!now && !solved ? <ActionButton onClick={onAgain}>Coba lagi</ActionButton> : undefined}
      say={!now ? solved
        ? <p>{strict ? "Kamu sudah memeriksa tiap usulan sebelum memakainya." : "AI yakin menunya muat di HP. Setelah dicek, ternyata harganya keluar layar."}</p>
        : <p>{list.length - errors.length} dari {list.length} tepat. Ini keputusan yang perlu diubah.</p>
        : mistake ? <p>{now.why}.</p> : undefined}>
      <Shop source={source} active={active} reviewing={!!now} />
      {now ? (
        <div className="desk" key={now.id}>
          {!mistake && <Says>{now.claim}</Says>}
          {!active ? <div className={css.checks} role="group" aria-label="Cara memeriksa">
            {tools.map(tool => <button type="button" key={tool} onClick={() => setActive(tool)}>{CHECKS[tool]}</button>)}
          </div> : before ? <>
            {!strict && index === 0 && <p>Kalau kamu pilih Terima, kode lama (−) diganti kode dari AI (+).</p>}
            <button type="button" className="quiet" onClick={() => setActive("versi-ai")}>Lihat versi AI</button>
          </> : <>
            <div className={css.diff}>
              <p data-side="from"><b>Kode lama</b> {now.from}</p>
              <p data-side="to"><b>Kode usulan AI</b> {now.to || "(dihapus)"}</p>
            </div>
            <Verdict value={mistake ? !now.good : null} onPick={decide} />
            <button type="button" className="quiet" onClick={() => { setActive(null); setMistake(false); }}>Cek lagi</button>
          </>}
        </div>
      ) : (
        <Pane className="desk" label="Hasil pemeriksaan"><ul className={css.reasons}>{(solved ? list : errors).map(one =>
          <li key={one.id} data-good={one.good}><b>{one.good ? "Terima" : "Tolak"}</b><span>{one.why}.</span></li>)}</ul></Pane>
      )}
    </Scene>
  );
}

export const CheckTheClaims = (props: SceneProps) => <Review {...props} list={FIRST} />;

const ASKS = [
  { text: "Bikin lebih bagus dong", source: apply([change("fakta-ngarang"), change("harga-berubah"), change("jarak-kartu")]), truth: "AI juga mengubah jam buka dan harga nasi uduk" },
  { text: "Tulisannya susah dibaca", source: { ...original, css: `${original.css}\nbody { font-size: 21px; }` }, truth: "AI juga memperbesar tulisan menu. Bu Sri cuma minta warna lebih gelap" },
  { text: "Gelapkan warna tulisannya. Yang lain jangan diubah", source: original, truth: "" },
];
/** Three ways to ask, each with what comes back. */
export function AskAgain(props: SceneProps) {
  const [at, setAt] = useState<number | null>(null);
  const solved = at === 2;
  const pick = (i: number) => {
    if (solved) return;
    setAt(i);
    journal.add({ lesson: LESSON, scene: "minta-ulang", kind: "guess", ok: i === 2, ...(i === 2 ? {} : { thought: `Cukup bilang "${ASKS[i]!.text}"`, truth: ASKS[i]!.truth }) });
  };
  return (
    <Scene {...props} id="minta-ulang" title="Minta yang jelas" solved={solved} card={at !== null && !solved ? 3 : undefined}
      ask={solved ? null : "Bu Sri mau tulisan abu-abu tadi lebih gelap. Yang lain harus tetap sama."}
      todo={solved ? "Lanjut ke pemeriksaan terakhir." : "Pilih pesan untuk AI."}
      say={at !== null && (solved ? <p><b>Cuma warnanya yang berubah.</b> Pesanmu jelas. Hasil AI tetap perlu dicek.</p> : <p>{ASKS[at]!.truth}.</p>)}>
      <Shop source={at === null ? apply([change("samar")]) : ASKS[at]!.source} />
      <div className="desk"><div className="options paths" role="group" aria-label="Pilih permintaan">
        {ASKS.map((one, i) => <button type="button" disabled={solved} key={one.text} aria-pressed={at === i} onClick={() => pick(i)}>{one.text}</button>)}
      </div></div>
    </Scene>
  );
}

/** A new set every time, all four right in one go. */
export function OnYourOwn(props: SceneProps) {
  const [round, setRound] = useState(() => ({ n: 0, list: propose() }));
  return <Review key={round.n} {...props} list={round.list}
    onAgain={() => setRound({ n: round.n + 1, list: propose(round.list.map(one => one.id)) })} />;
}

export const AiRecall = (props: SceneProps) => <Recall {...props} asked={aiQuestions} />;
