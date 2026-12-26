import { trials } from "../../lessons/dasar";
import type { Told } from "../../lessons/Experiment";
import type { Display, Experiment } from "../../lessons/Experiment";
import { Phone } from "../Props";

/** What can stand between Dini's finger and a sound. No sound is ever played: it is drawn and written. */
export type Io = { glove?: boolean; muted?: boolean };

const waves = (count: number) => Array.from({ length: count }, (_, i) =>
  <path key={i} d={`M${35+i*10} ${-i*8}q${10+i*8} ${10+i*8} 0 ${20+i*16}`} fill="none" />);

/** The phone from outside: the key, the finger and what comes out of the speaker. */
export function piano({ glove, muted }: Io, touched: boolean): Display {
  const lit = touched && !glove, sounds = lit && !muted, tip = touched ? 212 : 150;
  return {
    art: <>
      <g transform="translate(150 0)">
        <Phone>
          {[28, 47, 66].map((x, i) => <rect key={x} x={x} y="48" width="19" height="84" strokeWidth="3" fill={lit && i === 1 ? "var(--accent)" : "var(--text)"} />)}
        </Phone>
      </g>
      <g transform={`translate(${tip} 104)`}>
        <rect x="-124" y="-14" width="124" height="28" rx="14" strokeWidth="4" fill={glove ? "var(--ink-strong)" : "var(--text)"} />
        {glove ? <path d="M-104-14v28m10-28v28" stroke="var(--text)" strokeWidth="3" /> : <path d="M-18-8q10 8 0 16" fill="none" strokeWidth="3" />}
      </g>
      <g transform="translate(286 80)">
        <path d="M0 0h10l15-14v48L10 20H0Z" />
        {sounds && waves(3)}
        {muted && <path d="M-8 38 34-18" stroke="var(--text)" strokeWidth="11" />}
        {muted && <path d="M-8 38 34-18" strokeWidth="5" />}
      </g>
      {sounds && <text x="384" y="104" fontSize="40" fontWeight="bold" stroke="none" textAnchor="middle">do</text>}
    </>,
    label: (muted ? "HP dibisukan. " : "HP tidak dibisukan. ") + (glove ? "Dini memakai sarung tangan. " : "") +
      (!touched ? "Tuts belum disentuh. " : lit ? "Tuts disentuh dan menyala. " : "Tuts disentuh, tapi tidak menyala. ") + (sounds ? "Speaker berbunyi: do." : "Senyap."),
    legend: [!touched ? "Belum disentuh" : lit ? "Tuts menyala" : "Tuts mati", sounds ? "Bunyi do" : "Senyap"],
  };
}

/** One part of a path. Without `found` it has not been looked into. `live` says whether it passed on what it got. */
export type Stop = { name: string; found?: string; live?: boolean };

/** The parts between a touch and a sound, in a row. The drawing is hidden from screen readers, so the label says what each part showed. */
export function path(stops: Stop[], look = -1): Display {
  return {
    art: <>{stops.map(({ name, found, live }, i) => <g key={i} transform={`translate(${8+i*140} 14)`}>
      <rect width="124" height="152" rx="6" strokeWidth={look === i ? 5 : 3} strokeDasharray={found === undefined ? "7 6" : undefined}
        fill={look === i ? "var(--tone-hint)" : live ? "var(--accent)" : "var(--text)"} />
      {look === i && <path d="M54-12h16l-8 9z" stroke="none" />}
      <text x="62" y="27" fontSize={name.length > 12 ? 15 : 17} fontWeight="bold" stroke="none" textAnchor="middle">{name}</text>
      {found === undefined ? <text x="62" y="104" fontSize="60" fontWeight="bold" stroke="none" textAnchor="middle">?</text>
        : found && <path d={live ? "M40 78l15 17 30-38" : "M42 80h40"} fill="none" strokeWidth="9" />}
      {found && <text x="62" y="136" fontSize="17" stroke="none" textAnchor="middle">{found}</text>}
      {i > 0 && <path d="M-13 68l8 8-8 8" fill="none" strokeWidth="4" />}
    </g>)}</>,
    label: stops.map(({ name, found }) => name + (found === undefined ? ": belum diketahui" : found && ": " + found)).join(". ") + ".",
    // A part that is still closed shows its name. The words found are different for every part, so no two are alike.
    legend: stops.map(({ name, found }) => found || name),
  };
}

const scenes: [Io, boolean, string, Told, string, string][] = [
  [{}, false, "Dini membuka aplikasi piano di HP. HP-nya tidak dibisukan.", { task: "Sentuh satu tuts di layar." }, "Main piano, ah.", "Sentuh tuts"],
  [{}, true, "Tuts menyala dan HP berbunyi: do.", { task: "Bisukan HP, lalu lihat apa yang berubah." }, "Do!", "Bisukan HP"],
  [{ muted: true }, false, "HP dibisukan. Belum ada tuts yang disentuh.", { task: "Sentuh tuts yang sama." }, "Masih bunyi, nggak?", "Sentuh tuts"],
  [{ muted: true }, true, "Tuts menyala, tapi senyap.", { more: "Dini mengembalikan HP supaya tidak dibisukan.", task: "Sekarang pakaikan sarung tangan motor ke tangannya." }, "Sepi.", "Pakai sarung tangan"],
  [{ glove: true }, false, "HP tidak dibisukan lagi. Dini memakai sarung tangan motor.", { task: "Sentuh tuts yang sama." }, "Mau berangkat, nih.", "Sentuh tuts"],
  [{ glove: true }, true, "Senyap lagi. Kali ini tutsnya juga tidak menyala.", { more: "Dua kali senyap, tapi yang terlihat di layar berbeda.", task: "Lanjut untuk mencari bedanya." }, "Lho, kok sepi lagi?", ""],
];

/** What the phone did after a touch is a result. Nothing here is a guess, so nothing is judged. */
function scene(i: number): Experiment {
  const [now, touched, ask, told, says, label] = scenes[i]!, last = i === scenes.length - 1;
  return {
    feedback: touched ? "seen" : null, mood: last ? "Kaget" : "Biasa", ask, ...told, says, display: piano(now, touched),
    ...(last ? { complete: true } : { moves: [{ label, next: () => scene(i + 1) }] }),
  };
}

export const IoKejadian = trials("kejadian", null, () => scene(0));
