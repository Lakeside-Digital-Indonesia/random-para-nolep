import { type ComponentProps, useEffect, useRef, useState } from "react";

/** Something that may hold more than fits. Only while it does, the keyboard stops here to scroll, and then it has a name. */
export function Pane({ label, ...rest }: Omit<ComponentProps<"div">, "ref" | "role" | "tabIndex"> & { label: string }) {
  const pane = useRef<HTMLDivElement>(null), [more, setMore] = useState(false);
  const read = useRef(() => {
    const node = pane.current;
    // On a slow device the watcher can speak once more after the pane left the page.
    if (!node) return;
    const holds = node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY);
    // Someone who stands on it is not put back at the top of the page when it suddenly fits.
    setMore((old) => holds || (old && node === document.activeElement));
  });
  // Its own size and what is in it both decide.
  useEffect(() => read.current());
  useEffect(() => {
    const watcher = new ResizeObserver(() => read.current());
    watcher.observe(pane.current!);
    return () => watcher.disconnect();
  }, []);
  return <div {...rest} ref={pane} onBlur={() => requestAnimationFrame(read.current)} {...(more ? { tabIndex: 0, role: "group", "aria-label": label } : {})} />;
}
