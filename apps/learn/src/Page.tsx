import { type ReactNode, useEffect, useRef } from "react";
import { Top } from "./Top";
import keren from "./assets/kucing-keren.avif";
import tanya from "./assets/kucing-tanya.avif";
import css from "./Page.module.css";

/** A page to read and work through, without the lit side: notes, and the queue for admins. */
export function Page({ bar, title, children }: { bar: ReactNode; title: ReactNode; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); scrollTo({ top: 0 }); }, []);
  return (
    <div className={css.page} data-page>
      <Top>{bar}</Top>
      <main className={css.main}>
        <h1 ref={heading} tabIndex={-1} className={css.title}>{title}</h1>
        {children}
      </main>
    </div>
  );
}

/** A solid block with a white tab on it, split by thick lines. */
export const Block = ({ as: Tag = "section", id, title, aside, children }: { as?: "section" | "li"; id: string; title: ReactNode; aside?: ReactNode; children: ReactNode }) => (
  <Tag className={css.block} aria-labelledby={id}>
    <header className={css.head}><h2 id={id}>{title}</h2>{aside}</header>
    {children}
  </Tag>
);

/** Nothing here yet: why, and what to do about it if there is something. */
export const Empty = ({ pose, children }: { pose: "keren" | "tanya"; children: ReactNode }) => (
  <div className={css.empty}><img src={{ keren, tanya }[pose]} width="520" height="520" alt="" /><div>{children}</div></div>
);
