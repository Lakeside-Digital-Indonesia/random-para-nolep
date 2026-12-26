import { useState } from "react";
import { type SceneProps, useSolved } from "../../lessons/Scene";
import { Recap } from "../Recap";
import { first, given, run, squares, steps, type World } from "./kode-kejadian";

const moved: World = { ...first, start: 2 }, lined: World = { ...first, things: [2, 3, 4] };
/** A panel of the recap is small, so it shows the squares alone, without the words beside them. */
const walked = (world: World, program: Parameters<typeof steps>[0]) => squares(world, run(world, steps(program)));

const beats = [
  { text: "Dijalankan berurutan.", art: walked(first, given) },
  { text: "Awal lain, akhir lain.", art: walked(moved, given) },
  { text: "Yang sama cukup diulang.", art: walked(lined, [{ times: 3, step: "R" }]) },
  { text: "Jalan lain, hasil sama.", art: walked(first, ["D", "R", "R"]) },
].map(beat => ({ ...beat, view: "0 0 232 120" }));

export function KodeKesimpulan({ lesson, onNext }: SceneProps) {
  const [done, finish] = useState(false);
  useSolved(lesson, "kesimpulan", done);
  return <>
    <h1 className="sr">Dari instruksi ke program</h1>
    <Recap part="kesimpulan" next="Selesai" onNext={onNext} onDone={() => finish(true)} beats={beats}
      line="Instruksi yang disusun berurutan disebut [program]. Yang diulang disebut [loop]. Yang dinilai hasilnya." />
  </>;
}
