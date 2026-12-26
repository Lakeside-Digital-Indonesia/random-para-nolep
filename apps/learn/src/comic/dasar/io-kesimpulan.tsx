import { useState } from "react";
import { type SceneProps, useSolved } from "../../lessons/Scene";
import { Recap } from "../Recap";
import { piano } from "./io-kejadian";

/** A panel of the recap is small, so the three parts are numbers and marks only: two that pass on what they get, and the one that does not. */
const checked = <>{[true, true, false].map((live, i) => <g key={i} transform={`translate(${8+i*140} 14)`}>
  <rect width="124" height="152" rx="8" strokeWidth="5" fill={live ? "var(--accent)" : "var(--text)"} />
  <text x="62" y="52" fontSize="44" fontWeight="bold" stroke="none" textAnchor="middle">{i + 1}</text>
  <path d={live ? "M30 104l22 24 44-56" : "M32 106h60"} fill="none" strokeWidth="14" />
</g>)}</>;

const beats = [
  { text: "Tuts disentuh, HP berbunyi.", art: piano({}, true).art },
  { text: "Dibisukan: tuts menyala, senyap.", art: piano({ muted: true }, true).art },
  { text: "Sarung tangan: tuts pun mati.", art: piano({ glove: true }, true).art },
  { text: "Senyap? Periksa dari depan.", art: checked },
].map(beat => ({ ...beat, view: "0 0 420 180" }));

export function IoKesimpulan({ lesson, onNext }: SceneProps) {
  const [done, finish] = useState(false);
  useSolved(lesson, "kesimpulan", done);
  return <>
    <h1 className="sr">Dari sentuhan ke bunyi</h1>
    <Recap part="kesimpulan" next="Selesai" onNext={onNext} onDone={() => finish(true)} beats={beats}
      line="Sentuhan masuk sebagai [input]. Aplikasi memilih [instruksi], lalu speaker mengeluarkan [output]. Kalau senyap, cari bagian pertama yang putus." />
  </>;
}
