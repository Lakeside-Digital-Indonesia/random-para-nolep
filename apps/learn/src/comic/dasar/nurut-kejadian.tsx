import { trials } from "../../lessons/dasar";
import type { Told } from "../../lessons/Experiment";
import type { Display, Experiment } from "../../lessons/Experiment";
import { Phone } from "../Props";

export type App = "lagu" | "kamera";
/** Dini's phone. Without an app the screen cannot be seen. */
export type Hp = { app: App | null; volume: number; photos: number; zoom?: boolean };
export type Rule = "foto" | "zoom";
export type Marks = {
  /** The count that just went up by one. */
  gained?: "volume" | "photos";
  /** What + does in the camera. Naming it shows what + does in each app, so leave it out until the learner has been told. */
  camera?: Rule;
  /** One press, numbered in the drawing: the key, the app whose row was used, and what changed. */
  trace?: App;
};

const LOUDEST = 5;
const open = { lagu: "Lagu terbuka", kamera: "Kamera terbuka" };
const does = { lagu: "suara naik", foto: "ambil foto", zoom: "perbesar gambar" };

/** The physical key stays put when Dini switches apps. */
function Handset({ app, volume, zoom }: Hp) {
  return <>
    <Phone dead={!app}>
      {app === "lagu" ? <>
        <circle cx="57" cy="75" r="30" fill="var(--accent)" />
        <path d="M50 60v30l23-15z" />
        <g strokeWidth="2">{Array.from({ length: LOUDEST }, (_, i) =>
          <rect key={i} x={25+i*13.5} y="117" width="10" height="13" fill={i < volume ? "var(--ink-strong)" : "none"} />)}</g>
      </> : app === "kamera" ? <>
        <svg x="22" y="32" width="70" height="84" viewBox={zoom ? "47 5 146 175" : "0 0 240 240"} overflow="hidden">
          <image href="/foto/moci.png" width="240" height="240" />
        </svg>
        <circle cx="57" cy="131" r="10" fill="none" strokeWidth="3" />
      </> : <text x="57" y="110" fontSize="64" fontWeight="bold" stroke="none" textAnchor="middle" fill="var(--text)">?</text>}
    </Phone>
    <rect x="99" y="45" width="13" height="33" rx="4" fill="var(--signal)" strokeWidth="3" />
    <path d="M106 45l18-19" fill="none" strokeWidth="3" />
    <circle cx="135" cy="24" r="17" fill="var(--signal)" strokeWidth="3" />
    <path d="M127 24h16m-8-8v16" fill="none" strokeWidth="4" />
  </>;
}

const Step = ({ n, x, y }: { n: number; x: number; y: number }) => <g>
  <circle cx={x} cy={y} r="12" stroke="var(--text)" strokeWidth="2" />
  <text x={x} y={y+6} fontSize="17" fontWeight="bold" stroke="none" textAnchor="middle" fill="var(--text)">{n}</text>
</g>;

/** The two counts, and above them what + does in each app once that has been told. */
function Board({ hp, gained, camera, trace }: { hp: Hp } & Marks) {
  const tall = camera ? 30 : 50, top = camera ? 97 : 27, apart = camera ? 42 : 76, letters = camera ? 20 : 24;
  const counts = [["Suara", hp.volume, "volume"], ["Foto", hp.photos, "photos"]] as const;
  const rows = camera ? [["lagu", "Lagu", "suara naik"], ["kamera", "Kamera", camera === "zoom" ? "perbesar" : does.foto]] as const : [];
  return <>
    {rows.map(([app, name, what], row) => <g key={app} transform={`translate(180 ${7+row*40})`}>
      <rect width="236" height="34" rx="4" strokeWidth="3" fill={trace === app ? "var(--accent)" : "var(--text)"} />
      <text x="9" y="24" fontSize="19" fontWeight="bold" stroke="none">{name}</text>
      <circle cx="96" cy="17" r="10" fill="var(--signal)" strokeWidth="2" />
      <path d="M91 17h10m-5-5v10M110 17h13m-6-6 6 6-6 6" fill="none" strokeWidth="3" />
      <text x="131" y="24" fontSize="19" stroke="none">{what}</text>
      {trace === app && <Step n={2} x={-14} y={17} />}
    </g>)}
    {counts.map(([name, count, key], row) => <g key={key} transform={`translate(180 ${top + row*apart})`}>
      <text x="0" y={tall/2 + letters*.36} fontSize={letters} fontWeight="bold" stroke="none">{name}</text>
      {Array.from({ length: LOUDEST }, (_, i) => {
        const fresh = gained === key && i === count-1;
        if (row && i >= count) return null;
        return <g key={i} transform={`translate(${76+i*27} 0)`}>
          <rect width="21" height={tall} rx="3" strokeWidth="3" strokeDasharray={fresh ? "6 5" : undefined}
            fill={row || i >= count ? "var(--text)" : "var(--accent)"} />
          {fresh ? <text x="10.5" y={tall/2+7} fontSize="20" fontWeight="bold" stroke="none" textAnchor="middle">+</text>
            : row > 0 && <image href="/foto/moci.png" x="2" y={tall/2-8.5} width="17" height="17" />}
        </g>;
      })}
      <text x="238" y={tall/2 + (camera ? 10 : 14)} fontSize={camera ? 28 : 38} fontWeight="bold" stroke="none" textAnchor="end">{count}</text>
      {trace && gained === key && <Step n={3} x={-14} y={tall/2} />}
    </g>)}
    {trace && <Step n={1} x={118} y={96} />}
    {trace && !gained && <Step n={3} x={34} y={142} />}
  </>;
}

/** The drawing is hidden from screen readers, so its label carries the same counts. */
export function hp(now: Hp, marks: Marks = {}) {
  const { gained, camera } = marks;
  const was = (key: Marks["gained"], count: number) => gained === key ? ", tadi " + (count-1) : "";
  return {
    art: <><Handset {...now} /><Board hp={now} {...marks} /></>,
    label: [now.app ? open[now.app] + (now.zoom ? ", gambar diperbesar" : "") : "Layar tidak terlihat",
      "Suara " + now.volume + " dari " + LOUDEST + was("volume", now.volume), "Foto " + now.photos + was("photos", now.photos),
      ...(camera ? ["Tombol + di lagu: " + does.lagu, "Tombol + di kamera: " + does[camera]] : [])].join(". ") + ".",
    legend: [now.app ? open[now.app] : "Layar tertutup", "Suara " + now.volume, "Foto " + now.photos],
  } satisfies Display;
}

/** The phone with one sign of what + just did, small enough for a panel of the summary. */
export function Glimpse({ now }: { now: Hp }) {
  return <>
    <g transform="translate(24 0)"><Handset {...now} /></g>
    {now.app === "lagu" ? <g transform="translate(147 83)">
      <path d="M0 0h10l15-14v48L10 20H0Z" />
      {Array.from({ length: now.volume-1 }, (_, i) => <path key={i} d={`M${35+i*9} ${-i*8}q${10+i*8} ${10+i*8} 0 ${20+i*16}`} fill="none" />)}
    </g> : now.zoom ? <g fill="none">
      <circle cx="176" cy="91" r="25" />
      <path d="M195 110l19 19" strokeWidth="10" />
      <path d="M164 91h24m-12-12v24" />
    </g> : <g transform="rotate(9 180 102)">
      <rect x="143" y="55" width="78" height="98" fill="var(--text)" />
      <image href="/foto/moci.png" x="147" y="59" width="70" height="70" />
      <path d="M172 138l6 6 13-13" fill="none" />
    </g>}
  </>;
}

const scenes: [Hp, Marks, string, Told, string, string][] = [
  [{ app: "lagu", volume: 2, photos: 0 }, {}, "Dini memutar lagu di HP. Suaranya di tingkat 2.", { task: "Tekan tombol + di samping HP." }, "Kecil banget…", "Tekan +"],
  [{ app: "lagu", volume: 3, photos: 0 }, { gained: "volume" }, "Suara naik dari 2 ke 3.", { task: "Sekarang buka kamera untuk memotret Moci." }, "Eh, ada Moci!", "Buka kamera"],
  [{ app: "kamera", volume: 3, photos: 0 }, {}, "Sekarang Moci terlihat di layar.", { task: "Coba tekan tombol + yang tadi, apa lagunya makin keras?" }, "Tombol yang sama?", "Tekan +"],
  [{ app: "kamera", volume: 3, photos: 1 }, { gained: "photos" }, "Klik! HP menyimpan satu foto. Suara tetap di tingkat 3.", { more: "Tombolnya sama, hasilnya beda.", task: "Lanjut untuk mencari sebabnya." }, "Kok bisa beda?", "Lanjut"],
];

/** What the phone did after a press is a result. Nothing here is a guess, so nothing is judged. */
function scene(i: number): Experiment {
  const [now, marks, ask, told, says, label] = scenes[i]!, last = i === scenes.length - 1;
  return {
    feedback: marks.gained ? "seen" : null, mood: last ? "Kaget" : "Biasa", ask, ...told, says, display: hp(now, marks),
    ...(last ? { complete: true } : { moves: [{ label, next: () => scene(i + 1) }] }),
  };
}

export const NurutKejadian = trials("kejadian", null, () => scene(0));
