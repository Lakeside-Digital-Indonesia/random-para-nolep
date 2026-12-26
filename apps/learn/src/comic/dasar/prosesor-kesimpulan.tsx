import { useState } from "react";
import { points } from "../../lessons/dasar";
import { type SceneProps, useSolved } from "../../lessons/Scene";
import { Recap } from "../Recap";
import { tiles } from "./prosesor-coba";

/** A panel of the recap is small, so each one shows only the boxes its sentence is about. */
const beats = [
  { view: "0 0 420 180", text: "Poin 6, poin baru 2.", art: points(6, 2).art },
  { view: "0 0 240 180", text: "[CPU] menjalankan tambah.", art: tiles(["CPU", "6 + 2", "= 8"]) },
  { view: "0 0 240 180", text: "Hasil dicatat, lalu tampil.", art: tiles(["Catatan", 8], ["Layar", 8]) },
  { view: "0 0 240 180", text: "Layar keliru? Periksa jejaknya.", art: tiles(["Catatan", 8], ["Layar", 6]) },
];

export function ProsesorKesimpulan({ lesson, onNext }: SceneProps) {
  const [done, finish] = useState(false);
  useSolved(lesson, "kesimpulan", done);
  return <>
    <h1 className="sr">Kesimpulan</h1>
    <Recap part="kesimpulan" next="Selesai" onNext={onNext} onDone={() => finish(true)} beats={beats}
      line="Game memilih [instruksi], CPU menjalankannya: dari 6 dan 2, tambah jadi 8 dan kurang jadi 4. Kalau layar keliru, periksa hasil hitung dan catatan dulu." />
  </>;
}
