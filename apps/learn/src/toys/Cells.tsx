import type { CSSProperties } from "react";

/** Lost pixels around the frame while the page is broken. They settle when it is whole, and never cover it. */
const CELLS = Array.from({ length: 34 }, (_, i) => {
  const spread = (n: number) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1;
  const side = i % 3;
  return {
    [side === 1 ? "left" : "right"]: side ? `${-13 + spread(2) * 5}px` : `${spread(1) * 96}%`,
    top: side ? `${spread(1) * 94}%` : `${-13 + spread(2) * 5}px`,
    width: side ? "10px" : `${8 + Math.floor(spread(3) * 4) * 8}px`,
    "--ink": ["var(--accent)", "var(--signal)", "var(--text)", "var(--accent-deep)"][i % 4],
    "--wait": `${Math.floor(spread(4) * 420)}ms`,
  } as CSSProperties;
});
/** `spread` scatters them over the whole box instead of around its edge. */
export const Cells = ({ spread = false, count = CELLS.length }: { spread?: boolean; count?: number }) => (
  <div className="cells" aria-hidden="true">
    {CELLS.slice(0, count).map((style, i) => <i key={i} style={spread ? { ...style, right: undefined, left: `${(i * 61.8) % 100}%`, top: `${26 + ((i * i * 17.7 + i * 7) % 72)}%`, width: undefined } : style} />)}
  </div>
);
