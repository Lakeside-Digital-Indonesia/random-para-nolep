import { useCallback, useState } from "react";
import { journal } from "../lib/journal";
import { Comic } from "../comic/Comic";
import { Elsewhere } from "../comic/Elsewhere";
import { KeepOpen } from "../comic/KeepOpen";
import { Server } from "../comic/Server";
import { Told } from "../comic/Told";
import { useSolved, type SceneProps } from "./Scene";

const LESSON = "penjawab";
const guess = (scene: string, ok: boolean, thought: string, truth: string) => journal.add({ lesson: LESSON, scene, kind: "guess", ok, ...(ok ? {} : { thought, truth }) });

/** It worked a moment ago. The learner makes it stop working, then says why. */
export function NoAnswer({ lesson, onNext }: SceneProps) {
  const [solved, setSolved] = useState(false);
  useSolved(lesson, "kok-kosong", solved);
  return <>
    <h1 className="sr">Tadi bisa, kok sekarang kosong?</h1>
    <Comic next="Lanjut" onNext={onNext} onGuess={answer => {
      guess("kok-kosong", answer.right, answer.label, answer.right ? "" : answer.truth);
      if (answer.right) setSolved(true);
    }} />
  </>;
}

export function KeepItUp({ lesson, onNext }: SceneProps) {
  const [solved, setSolved] = useState(false);
  useSolved(lesson, "tetap-bisa", solved);
  return <>
    <h1 className="sr">Raka juga butuh tidur</h1>
    <KeepOpen onNext={onNext} onSolved={() => setSolved(true)} onHint={() => journal.add({ lesson, scene: "tetap-bisa", kind: "hint" })} />
  </>;
}

export function CallItServer({ lesson, onNext }: SceneProps) {
  const seen = useCallback((at: number) => journal.add({ lesson, scene: `namanya-${at + 1}`, kind: "solved" }), [lesson]);
  return <>
    <h1 className="sr">Ini namanya server</h1>
    <Server onNext={onNext} onSeen={seen} />
  </>;
}

export function OtherTimes({ lesson, onNext }: SceneProps) {
  const [solved, setSolved] = useState(false);
  useSolved(lesson, "kejadian-lain", solved);
  return <>
    <h1 className="sr">Kejadian lain</h1>
    <Elsewhere next="Lanjut" onNext={onNext} onSolved={() => setSolved(true)} onGuess={({ id, right, thought, truth }) => guess(`lain-${id}`, right, thought, truth)} />
  </>;
}

/** Not a test any more: the whole story once, on one page. */
export function WhatHappened({ lesson, onNext }: SceneProps) {
  const [solved, setSolved] = useState(false);
  useSolved(lesson, "kesimpulan", solved);
  return <>
    <h1 className="sr">Kesimpulan</h1>
    <Told next="Selesai" onNext={onNext} onDone={() => setSolved(true)} />
  </>;
}
