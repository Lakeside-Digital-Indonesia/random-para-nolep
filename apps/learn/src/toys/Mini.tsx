import type { ReactNode } from "react";
import css from "./Mini.module.css";

/** A small screen. What does not fit sticks out on purpose. `shrunk` lays the page out wide first, as a phone does without a viewport line. */
export const Mini = ({ wide, shrunk, children }: { wide?: boolean; shrunk?: boolean; children: ReactNode }) => (
  <div className={css.screen} data-wide={wide || undefined}><small>{wide ? "Laptop" : "HP"}</small>{shrunk ? <div className={css.shrunk}>{children}</div> : children}</div>
);
