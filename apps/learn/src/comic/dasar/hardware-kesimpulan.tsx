import { useState } from "react";
import { type SceneProps, useSolved } from "../../lessons/Scene";
import { Recap } from "../Recap";
import { inside, wire } from "./hardware-kejadian";

/** What cannot be held has no block in the phone, so it is drawn beside it as an outline. */
const app = <>
  <rect x="70" y="20" width="140" height="140" rx="24" strokeWidth="6" strokeDasharray="14 10" fill="var(--text)" />
  <text x="140" y="116" fontSize="76" fontWeight="bold" stroke="none" textAnchor="middle">A</text>
</>;

const beats = [
  { view: "0 0 420 180", text: "Bagian yang bisa dipegang.", art: inside().art },
  { view: "0 0 420 180", text: "Ada listrik 1, tidak ada 0.", art: wire("1").art },
  { view: "0 0 420 180", text: "Semua aplikasi senyap: speaker.", art: inside(["S"]).art },
  { view: "0 0 280 180", text: "Satu aplikasi saja: aplikasinya.", art: app },
];

export function HardwareKesimpulan({ lesson, onNext }: SceneProps) {
  const [done, finish] = useState(false);
  useSolved(lesson, "kesimpulan", done);
  return <>
    <h1 className="sr">Yang bisa dipegang di dalam HP</h1>
    <Recap part="kesimpulan" next="Selesai" onNext={onNext} onDone={() => finish(true)} beats={beats}
      line="Yang bisa dipegang disebut [hardware]. Listriknya ditulis 1 dan 0. Kalau semua aplikasi bermasalah, periksa hardware." />
  </>;
}
