import { type ReactNode, useEffect, useRef } from "react";

/** One line of code. `hot` ties it to the part of the page it makes. */
export function Line({ children, hot, indent = 0, spot, onPick }: { children: ReactNode; hot?: boolean; indent?: number; spot?: string; onPick?: () => void }) {
  return <div className={hot ? "line hot" : "line"} data-line={spot} onClick={onPick} onFocus={(event) => { if (event.target.matches(":focus-visible")) onPick?.(); }} style={{ paddingLeft: `${indent * 1.4 + 0.75}rem` }}>{children}</div>;
}
export const Tag = ({ children }: { children: ReactNode }) => <span className="tag">{children}</span>;

/** `still` is code with nothing left to press: it must then be reachable by keyboard itself, to scroll. */
export function Code({ title, still, children }: { title: string; still?: boolean; children: ReactNode }) {
  return (
    <section className="code" tabIndex={still ? 0 : undefined} aria-label={`Kode ${title}`}>
      <header>{title}</header>
      <div className="lines">{children}</div>
    </section>
  );
}

/** Runs once on press, then keeps going while held. A keyboard press counts as one. */
function useHold(act: () => void) {
  const latest = useRef(act);
  latest.current = act;
  const timer = useRef<number | undefined>(undefined);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const again = () => {
    latest.current();
    timer.current = window.setTimeout(again, 110);
  };
  return {
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button) return;
      latest.current();
      timer.current = window.setTimeout(again, 380);
    },
    onPointerUp: stop, onPointerLeave: stop, onPointerCancel: stop,
    // detail is 0 when a click comes from the keyboard or assistive tech.
    onClick: (event: React.MouseEvent) => { if (event.detail === 0) latest.current(); },
  };
}

/** A number inside the code: hold the ends, type it, or use the arrow keys. */
export function Amount({ label, value, min = 0, max = 60, step = 4, onChange }: { label: string; value: number; min?: number; max?: number; step?: number; onChange: (value: number) => void }) {
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next) || 0));
  const less = useHold(() => { if (value > min) onChange(clamp(value - step)); });
  const more = useHold(() => { if (value < max) onChange(clamp(value + step)); });
  return (
    <span className="amount">
      <button type="button" aria-label={`Kurangi ${label}`} disabled={value <= min} {...less}>−</button>
      <input
        type="number" inputMode="numeric" aria-label={label} value={value} min={min} max={max}
        onChange={(event) => onChange(clamp(event.target.valueAsNumber))}
      />
      <span aria-hidden="true">px</span>
      <button type="button" aria-label={`Tambah ${label}`} disabled={value >= max} {...more}>+</button>
    </span>
  );
}
