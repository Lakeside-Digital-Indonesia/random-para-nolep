import type { CSSProperties, ReactNode } from "react";
import fokus from "../../assets/kucing-fokus.avif";
import keren from "../../assets/kucing-keren.avif";
import sapa from "../../assets/kucing-sapa.avif";
import tanya from "../../assets/kucing-tanya.avif";
import { Cells } from "../../toys/Cells";
import { Machine } from "./Machine";
import { Strip } from "./Strip";

const cats = { fokus, keren, sapa, tanya };
export type Pose = keyof typeof cats;

/** Printed dots that grow toward the lower right corner. */
const DOTS = Array.from({ length: 30 * 24 }, (_, i) => {
  const row = Math.floor(i / 30);
  const x = (i % 30) * 16 + (row % 2) * 8;
  const y = row * 8 + 200;
  const r = Math.min(5.4, (x / 480 + (y - 200) / 190 - 0.75) * 5);
  return r > 0.5 ? `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0` : "";
}).join("");
function Halftone() {
  return <svg viewBox="0 0 480 390" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><path d={DOTS} /></svg>;
}

/** The lit half of a screen: a huge mark, the cat, and a box with what matters there. A new `name` plays the change. */
export function Side({
  name,
  mark,
  pose,
  tape,
  children,
}: {
  name: string;
  mark: string;
  pose: Pose;
  /** What runs along the two strips. Decoration, so it repeats what the title or the box says. */
  tape?: { front: string; back?: string };
  children: ReactNode;
}) {
  return (
    <div className="side">
      <div className="art" key={name} aria-hidden="true">
        <div className="torn far" /><div className="torn" /><div className="plane"><i className="ink" /><Halftone />{tape && <Machine />}<b>{mark}</b></div>
      </div>
      <div className="stand">
        {tape && <i key={`p${name}`} className="print" style={{ "--cat": `url(${cats[pose]})` } as CSSProperties} aria-hidden="true" />}
        {tape?.back && <Strip className="back" text={tape.back} quiet />}
        <img key={name} src={cats[pose]} width="520" height="520" alt="" fetchPriority="high" />
        {tape && <Strip className="front" text={tape.front} quiet />}
      </div>
      <div className="detail" id="detail">{children}</div>
    </div>
  );
}

/** The dark half: printed dots, stray cells, and one huge word running off the edge. */
export function Backdrop({ word }: { word: string }) {
  return (
    <div className="backdrop" aria-hidden="true">
      <Halftone /><i className="ink" /><Strip className="ghost" text={word} letters={20} quiet /><Cells spread count={26} />
    </div>
  );
}

export function Steps({ at, of }: { at: number; of: number }) {
  return (
    <div className="steps" aria-hidden="true">{Array.from({ length: of }, (_, i) => <i key={i} data-on={i < at || undefined} />)}</div>
  );
}
