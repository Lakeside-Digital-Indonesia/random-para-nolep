import { useState } from "react";
import { type SceneProps, useSolved } from "../../lessons/Scene";
import { Recap } from "../Recap";
import { Lamp, Patterns } from "./data-digital-kejadian";

const Order = () => <>{[[0, 1, "kanan"], [1, 0, "kiri"]].map(([left, right, word], i) => <g key={word} transform={`translate(0 ${46 + i*88})`}>
  <Lamp x={44} y={0} on={!!left} scale={.95} /><Lamp x={128} y={0} on={!!right} scale={.95} />
  <text x="184" y="11" fontSize="33" fontWeight="bold" stroke="none">{word}</text>
</g>)}</>;

/** One pattern on two phones, large enough for a quarter of a small screen. */
const Meanings = () => <>{[["Dini", "kiri"], ["Raka", "kanan"]].map(([name, word], i) => <g key={name} transform={`translate(6 ${10 + i*84})`}>
  <rect width="238" height="72" rx="6" strokeWidth="3" fill={i ? "var(--accent)" : "var(--text)"} />
  <text x="12" y="26" fontSize="22" stroke="none">{name}</text>
  <text x="12" y="60" fontSize="36" fontWeight="bold" stroke="none">10 {word}</text>
</g>)}</>;

const beats = [
  { view: "0 0 304 180", text: "01 beda dengan 10.", art: <Order /> },
  { view: "0 0 250 180", text: "Pola sama, arti bisa berbeda.", art: <Meanings /> },
  { view: "0 0 240 180", text: "Dua lampu, empat pola.", art: <Patterns size={2} x={4} /> },
  { view: "0 0 396 180", text: "Tiga lampu, delapan pola.", art: <Patterns size={3} x={4} /> },
];

export function DataDigitalKesimpulan({ lesson, onNext }: SceneProps) {
  const [done, finish] = useState(false);
  useSolved(lesson, "kesimpulan", done);
  return <>
    <h1 className="sr">Pola dan artinya</h1>
    <Recap part="kesimpulan" beats={beats} next="Selesai" onNext={onNext} onDone={() => finish(true)}
      line="Komputer menyimpan data sebagai pola [bit]. Artinya mengikuti aturan bersama. Di game Dini 11 berarti lompat, di tempat lain bisa berbeda." />
  </>;
}
