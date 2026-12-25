import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { type Pose, Side } from "./Side";
import { Top } from "./Top";
import { Barcode, Wall } from "./Vectors";
import css from "./Menu.module.css";

export type Item = {
  id: "lanjut" | "ulang" | "peta" | "catatan";
  word: string; href: string;
  /** Short enough to sit beside the word, with the full reading for screen readers. */
  count?: [shown: string, read: string];
  /** How much of the row is filled, from 0 to 1. */
  fill?: number;
  /** Runs along the strips around the cat. */
  tape: { front: string; back: string; label: string };
  /** Printed huge behind the cat. */
  mark: string;
  pose: Pose;
  detail: ReactNode;
};

export function MenuView({items, fresh, children}: {items: Item[]; fresh: boolean; children?: ReactNode}) {
  const [picked, setPicked] = useState<Item["id"] | null>(null);
  const on = Math.max(0, items.findIndex((item) => item.id === picked)), item = items[on]!;
  // A finger cannot look first like a mouse can, so its first tap picks a line and the second opens it.
  // Read when the finger lands: focus moves before the click and would make every line look picked.
  const picking = useRef(false);
  const [told, setTold] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const step = useRef((_: number) => {});
  step.current = (by) => list.current?.querySelectorAll("a")[(on + by + items.length) % items.length]?.focus();
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (!by) return;
      if (document.querySelector("dialog[open]") || (event.target instanceof Element && event.target.closest("select, input, textarea"))) return;
      event.preventDefault();
      step.current(by);
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  return (
    <div className={`home ${css.menu}`} data-tone={item.id}>
      <Top home={false}>{children}</Top>
      <main>
        <div className={css.wall} aria-hidden="true"><Wall lights /></div>
        <nav className={css.links} aria-labelledby="ask">
          <h1 id="ask">{fresh ? <>Belajar IT <em>dari nol</em> <small>sambil main</small></> : <>Mau ke <em>mana?</em></>}</h1>
          <ol ref={list}>
            {items.map((one, i) => (
              <li key={one.id} style={{ "--fill": one.fill ?? 0 } as CSSProperties}>
                <a className={css.action} href={one.href} data-on={i === on || undefined} aria-describedby={i === on ? "detail" : undefined}
                  onFocus={() => setPicked(one.id)} /* A resting mouse chooses nothing when the menu appears under it. */
                  onPointerMove={(event) => { if (event.pointerType === "mouse" && (event.movementX || event.movementY)) setPicked(one.id); }}
                  onPointerDown={(event) => { picking.current = event.pointerType === "touch" && i !== on; }} onPointerCancel={() => { picking.current = false; }}
                  onClick={(event) => {
                    if (!picking.current) return;
                    picking.current = false;
                    event.preventDefault();
                    setPicked(one.id);
                    setTold(`${one.word} dipilih. Ketuk lagi untuk membuka.`);
                  }}>
                  <span className={css.number} aria-hidden="true">{`0${i + 1}`}</span><span>{one.word}</span>
                  {one.count && <><span className={css.count} aria-hidden="true">{one.count[0]}</span><span className="sr">, {one.count[1]}</span></>}
                  {one.fill !== undefined && <span className={css.track} aria-hidden="true" />}
                  <i className={css.chevrons} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
          <p className="sr" role="status">{told}</p>
        </nav>
        <Side name={item.id} mark={item.mark} pose={item.pose} tape={item.tape}>
          <Barcode label={item.tape.label} />
          {item.detail}
        </Side>
      </main>
    </div>
  );
}
