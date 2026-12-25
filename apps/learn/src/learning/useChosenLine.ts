import { type RefObject, useEffect, useRef } from "react";

/** Keeps the field someone types in where they can see it. One taller than its pane is left alone, except for the last line while they add to it. */
function follow(pane: Element, field: HTMLInputElement | HTMLTextAreaElement) {
  const at = pane.getBoundingClientRect(), box = field.getBoundingClientRect();
  if (box.height > at.height && field.selectionEnd !== field.value.length) return;
  if (box.bottom > at.bottom) pane.scrollTop += box.bottom - at.bottom;
  else if (box.top < at.top && box.height <= at.height) pane.scrollTop += box.top - at.top;
}

/** Scrolls a pane, and never the screen, until a piece of it can be seen. */
function show(pane: Element | null | undefined, piece: Element | null | undefined) {
  if (!pane || !piece || pane.scrollHeight <= pane.clientHeight + 1) return;
  // Where someone types, the place of the cursor decides, not the beginning of the piece.
  const typing = document.activeElement;
  if ((typing instanceof HTMLInputElement || typing instanceof HTMLTextAreaElement) && pane.contains(typing)) {
    // A number in the code comes with its whole line.
    const line = typing instanceof HTMLInputElement && typing.closest(".line");
    if (!line) return follow(pane, typing);
    piece = line;
  }
  const at = pane.getBoundingClientRect(), box = piece.getBoundingClientRect();
  // The frame around a piece of the page stands a little outside it, so it gets some room where there is any.
  const room = Math.max(0, Math.min(8, (at.height - box.height) / 2));
  const above = box.top - room - at.top, below = box.bottom + room - at.bottom;
  // What is taller than its pane shows how it begins.
  if (above < 0 || box.height > at.height) pane.scrollTop += above;
  else if (below > 0) pane.scrollTop += below;
}

/** The line that was just chosen and the piece it makes stay in sight, also when the reply takes room away. */
export function useChosenLine(root: RefObject<HTMLElement | null>) {
  const look = useRef(() => {});
  look.current = () => {
    const line = root.current?.querySelector(".line.hot"), piece = root.current?.querySelector(".paper :is([data-on], .lit)");
    show(line?.closest(".code"), line);
    show(piece?.closest(".paper"), piece);
    const stop = root.current?.querySelector(".case [data-here]");
    show(stop?.closest(".case"), stop);
    // After a try all ways stay in reach, under a reply that took room away. Where they do not fit, the one that was pressed does.
    const ways = root.current?.querySelector(".options:has([aria-pressed=true])"), pane = ways?.closest(".stack, .desk") ?? ways;
    show(pane, pane && ways!.scrollHeight > pane.clientHeight ? ways!.querySelector("[aria-pressed=true]") : ways);
  };
  useEffect(() => look.current());
  // The reply gets its full height a moment later: calm.css leaves a tiny transition on everything.
  useEffect(() => {
    const watcher = new ResizeObserver(() => look.current());
    root.current!.querySelectorAll(".code, .paper, .case, .stack, .desk, .options").forEach((pane) => watcher.observe(pane));
    return () => watcher.disconnect();
  }, [root]);
  // On a low phone the whole screen scrolls, and a reply that grows at the bottom may cover the ways to answer. Then they move up from under it.
  useEffect(() => {
    const dock = root.current!.querySelector(".dock")!;
    const watcher = new ResizeObserver(() => {
      const ways = root.current?.querySelector(".options:has([aria-pressed=true])");
      if (!ways || getComputedStyle(dock).position !== "sticky" || document.documentElement.scrollHeight <= innerHeight + 1) return;
      const covered = ways.getBoundingClientRect().bottom - dock.getBoundingClientRect().top;
      if (covered > 0) scrollBy({ top: covered });
    });
    watcher.observe(dock);
    return () => watcher.disconnect();
  }, [root]);
  // An example in the theory: what it does may lie below the fold of its pane.
  useEffect(() => {
    const board = root.current!;
    // Watched from the press on: with motion off the example gets its new size a frame after its new content.
    const watcher = new ResizeObserver(([entry]) => show(entry!.target.closest(".toy"), entry!.target));
    const tried = (event: Event) => {
      const example = (event.target as Element).closest(".try");
      if (!example) return;
      watcher.disconnect();
      watcher.observe(example);
    };
    board.addEventListener("click", tried);
    return () => { watcher.disconnect(); board.removeEventListener("click", tried); };
  }, [root]);
}
