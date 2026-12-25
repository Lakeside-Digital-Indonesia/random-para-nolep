import type { CSSProperties } from "react";
import hidden from "../../styles/hidden.module.css";

/** Words on a strip that keeps running. Two equal halves, so the loop has no seam. */
export function Strip({ text, className, letters = 110, quiet }: {
  text: string;
  className: string;
  /** How many letters are enough to cross the screen once. */
  letters?: number;
  /** Set when the words are already on the page. Otherwise a screen reader hears them once. */
  quiet?: boolean;
}) {
  const half = `${text} /// `.repeat(Math.ceil(letters / (text.length + 5)));
  return (
    <>
      {/* Beside the strip, since texture off takes the strip away but not what it says. */}
      {!quiet && <div className={hidden.hidden}>{text.replaceAll(" /// ", ", ")}</div>}
      <div className={`strip ${className}`} aria-hidden="true">
        <p style={{ "--time": `${Math.round(half.length * 0.3)}s` } as CSSProperties}><span>{half}</span><span>{half}</span></p>
      </div>
    </>
  );
}
