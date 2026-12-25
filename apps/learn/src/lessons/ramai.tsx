import { useCallback, useState } from "react";
import { journal } from "../lib/journal";
import { Busy } from "../comic/ramai/Busy";
import { Named } from "../comic/ramai/Named";
import { Serve } from "../comic/ramai/Serve";
import { Sum } from "../comic/ramai/Sum";
import { Viral } from "../comic/ramai/Viral";
import { useSolved, type SceneProps } from "./Scene";

const guess = (lesson: string, scene: string, ok: boolean, thought: string, truth: string) => journal.add({ lesson, scene, kind: "guess", ok, ...(ok ? {} : { thought, truth }) });

/** Fast a moment ago, slow once everybody comes. */
export function WhySlow({ lesson, onNext }: SceneProps) {
  const [solved, setSolved] = useState(false);
  useSolved(lesson, "kok-lama", solved);
  return <>
    <h1 className="sr">Kok sekarang lama?</h1>
    <Viral onNext={onNext} onGuess={({ right, label, truth }) => {
      guess(lesson, "kok-lama", right, `Kenapa halamannya lama kebuka? ${label}`, truth);
      if (right) setSolved(true);
    }} />
  </>;
}

export function ServeThemAll({ lesson, onNext }: SceneProps) {
  const [solved, setSolved] = useState(false);
  useSolved(lesson, "semua-kebagian", solved);
  return <>
    <h1 className="sr">Bikin semua kebagian</h1>
    <Serve onNext={onNext} onSolved={() => setSolved(true)} onHint={() => journal.add({ lesson, scene: "semua-kebagian", kind: "hint" })} />
  </>;
}

export function CallItQueue({ lesson, onNext }: SceneProps) {
  const seen = useCallback((at: number) => journal.add({ lesson, scene: `namanya-${at + 1}`, kind: "solved" }), [lesson]);
  return <>
    <h1 className="sr">Queue, latency, dan load</h1>
    <Named onNext={onNext} onSeen={seen} />
  </>;
}

export function BusyTimes({ lesson, onNext }: SceneProps) {
  const [solved, setSolved] = useState(false);
  useSolved(lesson, "kejadian-lain", solved);
  return <>
    <h1 className="sr">Kejadian lain</h1>
    <Busy next="Lanjut" onNext={onNext} onSolved={() => setSolved(true)} onGuess={({ id, right, thought, truth }) => guess(lesson, `lain-${id}`, right, thought, truth)} />
  </>;
}

/** Not a test any more: the whole story once, on one page. */
export function WhatHelped({ lesson, onNext }: SceneProps) {
  const [solved, setSolved] = useState(false);
  useSolved(lesson, "kesimpulan", solved);
  return <>
    <h1 className="sr">Kesimpulan</h1>
    <Sum next="Selesai" onNext={onNext} onDone={() => setSolved(true)} />
  </>;
}
