import { type KeyboardEvent, type PointerEvent, type ReactNode, useRef } from "react";
import css from "./Drag.module.css";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  axis: "x" | "y";
  /** Which distance it is, for its place and its colour. */
  of: "pad" | "gap" | "width";
  /** Where along the box the handle sits. */
  at?: number;
  /** How far one arrow key goes. */
  step?: number;
  /** Screen pixels per unit, for a page that is shown smaller than it is. */
  ratio?: number;
  onChange: (value: number) => void;
};

/** The word for a handle, in the colour of that handle. */
export const Grip = ({ tone, children }: { tone?: "pink"; children: ReactNode }) => <span className={css.word} data-tone={tone}>{children}</span>;

/** A distance you can grab. It is also a slider, so arrow keys do the same job. */
export function Drag({ label, value, min, max, axis, of, at: place, step: size = 1, ratio = 1, onChange }: Props) {
  const from = useRef<{ at: number; value: number } | null>(null);
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next)));
  const at = (event: PointerEvent) => (axis === "x" ? event.clientX : event.clientY);

  function key(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: 8, PageDown: -8 }[event.key];
    if (!step) return;
    event.preventDefault();
    onChange(clamp(value + step * size));
  }
  return (
    <div
      className={`${css.drag} ${css[of]}`}
      style={place === undefined ? undefined : { left: place }}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation={axis === "x" ? "horizontal" : "vertical"}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} piksel`}
      onKeyDown={key}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        from.current = { at: at(event), value };
      }}
      onPointerMove={(event) => {
        if (from.current) onChange(clamp(from.current.value + (at(event) - from.current.at) / ratio));
      }}
      onPointerUp={() => { from.current = null; }}
      onPointerCancel={() => { from.current = null; }}
    >
      <span>{value}</span>
    </div>
  );
}
