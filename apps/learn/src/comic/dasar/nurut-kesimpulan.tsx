import { useState } from "react";
import { type SceneProps, useSolved } from "../../lessons/Scene";
import { Recap } from "../Recap";
import { Glimpse, type Hp } from "./nurut-kejadian";

const panels: [Hp, string][] = [
  [{ app: "lagu", volume: 3, photos: 0 }, "Di lagu, + menaikkan suara."],
  [{ app: "kamera", volume: 3, photos: 1 }, "Di kamera, + memotret."],
  [{ app: "kamera", volume: 4, photos: 3, zoom: true }, "Instruksi kamera diganti. Kini + memperbesar."],
  [{ app: "lagu", volume: 5, photos: 3 }, "Lagu tidak ikut berubah."],
];

export function NurutKesimpulan({ lesson, onNext }: SceneProps) {
  const [done, finish] = useState(false);
  useSolved(lesson, "kesimpulan", done);
  return <>
    <h1 className="sr">Kenapa HP termasuk komputer?</h1>
    <Recap part="kesimpulan" next="Selesai" onNext={onNext} onDone={() => finish(true)}
      beats={panels.map(([now, text]) => ({ view: "0 0 240 180", text, art: <Glimpse now={now} /> }))}
      line="HP juga komputer. HP tidak tahu maumu: ia mendeteksi tombol yang ditekan, lalu menjalankan [instruksi] milik aplikasi yang terbuka. Aplikasi dan HP lain bisa memberi tombol yang sama instruksi berbeda." />
  </>;
}
