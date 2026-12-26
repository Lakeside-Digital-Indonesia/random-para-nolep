import { useRef } from "react";
import { trials } from "../../lessons/dasar";
import type { Display, Experiment } from "../../lessons/Experiment";
import { along, useMoves } from "../Frame";
import { Drawing } from "../Props";

/** What each pattern means in Dini's game, by its value. */
export const moves = ["diam", "ke kanan", "ke kiri", "lompat"] as const;
export const codeOf = (value: number, size = 2) => value.toString(2).padStart(size, "0");

export function Lamp({ x, y, on, scale = 1, digit = true }: { x: number; y: number; on: boolean; scale?: number; digit?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {on && <path d="M-42 0h9m66 0h9M-32-26l7 6m50 0 7-6M-32 26l7-6m50 0 7 6" />}
    <circle r="25" fill={on ? "var(--accent)" : "var(--text)"} />
    {digit && <text textAnchor="middle" y="12" fontSize="36" fontWeight="bold" stroke="none">{on ? 1 : 0}</text>}
  </g>;
}

export function Signal({ value, lamps = value, single = false, digits = true }: { value: number; lamps?: number; single?: boolean; digits?: boolean }) {
  const jump = !single && value === 3;
  const x = value === 1 ? 335 : value === 2 ? 85 : 210;
  return <>
    <path d="M32 160H388M148 147v19M272 147v19" fill="none" />
    <ellipse data-shadow="" cx={x} cy="154" rx={jump ? 22 : 36} ry="6" />
    <image data-moci="" href="/foto/moci.png" x={x-40} y={jump ? 54 : 75} width="80" height="80" />
    {jump && <path d="M185 136v8m50-8v8" />}
    {(single ? [1] : [2, 1]).map(mask =>
      <Lamp key={mask} x={single ? 210 : mask === 2 ? 145 : 275} y={34} on={!!(lamps & mask)} digit={digits} />)}
  </>;
}

/** The lamps change at once. Moci moves only when `run`, the number of messages sent, goes up. */
export function MovingSignal({ lamps, sent, run, single = false, digits }: { lamps: number; sent: number | null; run: number; single?: boolean; digits?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  useMoves(stage, sent ? String(run) : null, animate => {
    if (sent === 3) return animate("[data-moci]", along([0, 21], [0, 8], [0, 2], [0, 0]), 240);
    const dx = sent === 1 ? -125 : 125;
    animate("[data-shadow]", along([dx, 0], [0, 0]), 360);
    return animate("[data-moci]", along([dx, 0], [dx/2, -12], [0, 0]), 360);
  }, () => {});
  return <div ref={stage}>
    <Drawing view="0 0 420 180"><Signal lamps={lamps} value={sent ?? 0} single={single} digits={digits} /></Drawing>
  </div>;
}

function Row({ y, width, code, word, lit }: { y: number; width: number; code: string; word: string; lit?: boolean }) {
  return <g transform={`translate(0 ${y})`}>
    <rect width={width} height="35" strokeWidth="3" fill={lit ? "var(--tone-hint)" : "var(--text)"} />
    <text x="10" y="28" fontSize="29" stroke="none"><tspan fontWeight="bold">{code}</tspan><tspan x={code.length > 2 ? 74 : 58}>{word}</tspan></text>
  </g>;
}

/** What the sender and the receiver each think the patterns mean. */
export function Tables({ names, tables, look = [] }: { names: [string, string]; tables: [readonly string[], readonly string[]]; look?: number[] }) {
  return <>{tables.map((rows, i) => <g key={i} transform={`translate(${8 + i*212} 3)`}>
    <text x="96" y="22" fontSize="24" fontWeight="bold" stroke="none" textAnchor="middle">{names[i]}</text>
    {rows.map((word, value) => <Row key={value} y={31 + value*36} width={192} code={codeOf(value)} word={word} lit={look.includes(value)} />)}
  </g>)}</>;
}

/** Lamps to set, beside the list of what each pattern means. */
export function Bench({ lamps, size = 2, list }: { lamps: number; size?: number; list: readonly { code: string; word: string }[] }) {
  const gap = size === 2 ? 98 : 67;
  return <>
    {Array.from({ length: size }, (_, i) => <Lamp key={i} x={102 + (i - (size-1)/2)*gap} y={88} scale={size === 2 ? 1 : .76} on={!!(lamps & 1 << size-1-i)} />)}
    <g transform="translate(212 2)">{list.map(({ code, word }, i) => <Row key={word} y={(5-list.length)*18 + i*35} width={200} code={code} word={word} />)}</g>
  </>;
}

/** Every pattern there is. A row adds one digit at the end of the patterns above it. */
export function Patterns({ size, x = 0 }: { size: 2 | 3; x?: number }) {
  const across = size === 2 ? 2 : 4, width = size === 2 ? 110 : 88;
  return <g transform={`translate(${x} 0)`}>{Array.from({ length: across*2 }, (_, value) =>
    <g key={value} transform={`translate(${(value >> 1)*(width+12)} ${22 + value%2*74})`}>
      <rect width={width} height="60" rx="6" strokeWidth="3" fill={value%2 ? "var(--accent)" : "var(--text)"} />
      <text x={width/2} y="42" fontSize="35" fontWeight="bold" stroke="none" textAnchor="middle">{codeOf(value, size)}</text>
    </g>)}</g>;
}

/** One lamp to set and to send. Setting it moves nothing, only sending does. */
function lamp(on: boolean, sent: boolean | null, run: number): Experiment {
  const display = (label: string): Display => ({ canvas: true, art: <MovingSignal lamps={Number(on)} sent={sent === null ? null : Number(sent)} run={run} single />, label });
  if (sent) return {
    feedback: "seen", mood: "Senang", ask: "1 terkirim. Moci ke kanan.",
    more: "Satu lampu cuma punya dua keadaan.", task: "Bagaimana kalau Moci juga perlu ke kiri dan lompat?",
    display: display("1 terkirim · Ke kanan"), says: "Moci bergerak!", complete: true, go: "Tambah satu lampu",
  };
  return {
    feedback: sent === null ? null : "seen", mood: "Biasa",
    ask: "Moci adalah tokoh di game Dini. 0 (mati) berarti Moci diam, 1 (nyala) berarti Moci ke kanan.",
    ...(sent === false ? { more: "0 terkirim, dan Moci diam.", task: "Sekarang nyalakan lampunya, lalu kirim lagi." }
      : on ? { more: "Lampunya sudah nyala, Moci belum bergerak.", task: "Tekan Kirim 1." } : { task: "Nyalakan lampu, lalu tekan Kirim." }),
    display: display(sent === null ? `Lampu ${on ? "nyala" : "mati"} · Belum dikirim` : "0 terkirim · Diam"),
    says: sent === false ? "Dia tetap di situ." : "Moci siap!",
    moves: [
      { label: on ? "Matikan lampu" : "Nyalakan lampu", next: () => lamp(!on, null, run) },
      { label: "Kirim " + Number(on), next: () => lamp(on, on, run + 1) },
    ],
  };
}

export const DataDigitalKejadian = trials("kejadian", null, () => lamp(false, null, 0));
