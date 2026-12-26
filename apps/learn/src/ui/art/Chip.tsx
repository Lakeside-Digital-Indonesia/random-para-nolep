import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { isCalm } from "../../lib/settings";

const WIDE = 320, HIGH = 190;
/** The place in each picture that the next one shows from close by: its middle, and how wide it is. */
const spots = [{ x: 160, y: 52, wide: 86 }, { x: 160, y: 95, wide: 104 }, { x: 172, y: 95, wide: 25 }];

/** Outlined twice, so it stands out on every ground. */
const Marked = ({ x, y, wide }: (typeof spots)[number]) => {
  const high = wide * (wide < 30 ? 1 : HIGH / WIDE);
  return <>{[["var(--ink-strong)", 9], ["var(--tone-hint)", 4]].map(([stroke, width]) =>
    <rect key={width} x={x - wide/2} y={y - high/2} width={wide} height={high} fill="none" stroke={stroke as string} strokeWidth={width} />)}</>;
};

const Phone = () => <>
  <rect x="104" y="4" width="112" height="182" rx="14" fill="var(--text)" />
  <rect x="121" y="30" width="78" height="44" rx="3" fill="var(--accent)" strokeWidth="3" />
  {[[128, 36, 18], [151, 41, 20], [178, 36, 14], [130, 58, 12], [177, 57, 14]].map(([x, y, size]) => <rect key={x} x={x} y={y} width={size} height={size! * .7} strokeWidth="2" fill="var(--ink-strong)" />)}
  <rect x="124" y="88" width="72" height="80" rx="5" fill="var(--muted)" strokeWidth="3" />
  <text x="160" y="134" fontSize="15" fontWeight="bold" textAnchor="middle" stroke="none" fill="var(--ink-strong)">baterai</text>
</>;

const Board = () => <>
  <rect x="4" y="4" width="312" height="182" rx="6" fill="var(--accent)" />
  <path d="M60 60h48M60 74h48M212 80h44M212 94h44M160 128v26M146 128v26M212 110h30v36" fill="none" strokeWidth="3" />
  {[[18, 34, 46, 58], [252, 58, 50, 50], [122, 150, 60, 26], [226, 142, 44, 32], [30, 122, 54, 40]].map(([x, y, w, h]) => <rect key={x} x={x} y={y} width={w} height={h} rx="3" strokeWidth="3" fill="var(--muted)" />)}
  <rect x="112" y="68" width="96" height="54" rx="4" fill="var(--text)" />
  <text x="160" y="105" fontSize="28" fontWeight="bold" textAnchor="middle" stroke="none" fill="var(--ink-strong)">RAM</text>
</>;

/** Which app is in which cell. No app sits in one piece, and that is the point of the picture. */
const cells = ["G M  G MG  M", " GM G  M GG ", "M  GG M  M G", "G GM  G GM  ", " M G GM   GM", "GG  M  GM G ", "M GM G  G  M"];
const Grid = () => <>{cells.flatMap((row, y) => [...row].map((app, x) => <g key={x + "-" + y} transform={`translate(${10 + x*25} ${8 + y*25})`}>
  <rect width="23" height="23" strokeWidth="2" fill={app === "G" ? "var(--accent)" : app === "M" ? "var(--muted)" : "var(--text)"} />
  <text x="11.5" y="18" fontSize="17" fontWeight="bold" textAnchor="middle" stroke="none" fill="var(--ink-strong)">{app}</text>
</g>))}</>;

/** What is left of nine dots of charge is read as 1 while it is more than half. */
const Cell = ({ charge }: { charge: number }) => <>
  <path d="M6 40h304M66 6v178" fill="none" strokeWidth="6" />
  <path d="M66 95h34" fill="none" strokeWidth="6" />
  <rect x="100" y="66" width="96" height="112" rx="6" fill="var(--text)" />
  {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={122 + i%3*26} cy={156 - Math.floor(i/3)*34} r="9" strokeWidth="2" fill={i < charge ? "var(--ink-strong)" : "none"} strokeDasharray={i < charge ? undefined : "3 4"} />)}
  <text x="256" y="94" fontSize="19" fontWeight="bold" textAnchor="middle" stroke="none" fill="var(--ink-strong)">terbaca</text>
  <text x="256" y="164" fontSize="72" fontWeight="bold" textAnchor="middle" stroke="none" fill="var(--ink-strong)">{charge > 4 ? 1 : 0}</text>
</>;

/** From the phone to one cell of its memory, each step closer to the place that is marked. Without motion the next picture is there at once. */
export function Inside({ at, charge }: { at: number; charge: number }) {
  const [step, go] = useState<{ at: number; from: number | null }>({ at, from: null });
  if (step.at !== at) go({ at, from: step.at });
  const near = useRef<SVGGElement>(null), far = useRef<SVGGElement>(null);
  const { from } = step;
  useLayoutEffect(() => {
    if (from === null) return;
    const done = () => go({ at, from: null });
    if (isCalm() || Math.abs(at - from) !== 1) return done();
    const spot = spots[Math.min(at, from)]!, zoom = WIDE / spot.wide;
    const whole = "translate(0px, 0px) scale(1)";
    const inSpot = `translate(${spot.x - WIDE/2/zoom}px, ${spot.y - HIGH/2/zoom}px) scale(${1/zoom})`;
    const past = `translate(${WIDE/2 - spot.x*zoom}px, ${HIGH/2 - spot.y*zoom}px) scale(${zoom})`;
    const run = (group: SVGGElement, frames: Keyframe[]) => group.animate(at > from ? frames : [...frames].reverse(), { duration: 420, easing: "ease-in-out", fill: "both" });
    const outer = run(far.current!, [{ transform: whole, opacity: 1 }, { transform: past, opacity: 0 }]);
    const inner = run(near.current!, [{ transform: inSpot, opacity: 0 }, { transform: whole, opacity: 1 }]);
    inner.onfinish = done;
    return () => { inner.onfinish = null; inner.cancel(); outer.cancel(); };
  }, [at, from]);
  const levels: ReactNode[] = [<Phone />, <Board />, <Grid />, <Cell charge={charge} />];
  const level = (index: number) => <>{levels[index]}{spots[index] && <Marked {...spots[index]} />}</>;
  const low = from === null ? at : Math.min(at, from);
  return <svg viewBox={`0 0 ${WIDE} ${HIGH}`} aria-hidden="true" stroke="var(--ink-strong)" strokeWidth="4" strokeLinejoin="round" fill="none">
    <g key={low} ref={far}>{level(low)}</g>
    {from !== null && <g key={low + 1} ref={near}>{level(low + 1)}</g>}
  </svg>;
}
