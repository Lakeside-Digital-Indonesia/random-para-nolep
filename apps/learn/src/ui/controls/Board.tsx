import { type FormHTMLAttributes, type ReactNode, type Ref, useEffect } from "react";
import css from "./Board.module.css";

/**
 * What a poster is about, on solid ground, with its one action as a bar along the bottom.
 * The bar stays in sight on a low window and above a phone's keyboard.
 */
export function Board({ form, action, more, children }: { /** Makes the board a form, so Enter sends it. */ form?: FormHTMLAttributes<HTMLFormElement> & { ref?: Ref<HTMLFormElement> }; action: ReactNode; more?: ReactNode; children: ReactNode }) {
  useEffect(() => {
    // A keyboard that opens leaves the field in the window, so the browser is content, but it can be under the bar.
    const keep = () => { const one = document.activeElement; if (one?.matches("[data-board] :is(input,textarea)")) one.scrollIntoView({ block: "nearest" }); };
    addEventListener("resize", keep);
    return () => removeEventListener("resize", keep);
  }, []);
  const rows = <><div className={css.body}>{children}</div><div className={css.action}>{action}</div>{more && <div className={css.more}>{more}</div>}</>;
  return form ? <form {...form} className={css.board} data-board>{rows}</form> : <div className={css.board} data-board>{rows}</div>;
}
