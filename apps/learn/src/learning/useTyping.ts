import { type RefObject, useEffect } from "react";

/**
 * Marks the board while someone types in it. Leaving a field counts a moment later: what was hidden for typing would
 * otherwise come back in the middle of a press, and the button would move away from under the finger.
 */
export function useTyping(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const board = root.current!;
    let timer = 0;
    const isField = (node: EventTarget | null) => node instanceof Element && node.matches(":is(.paper, .code, .files) :is(input, textarea)");
    // Looked at again after every press and every change of focus: a field that is taken off the page does not always say goodbye.
    const look = () => { clearTimeout(timer); timer = window.setTimeout(() => { if (!isField(document.activeElement)) delete board.dataset.typing; }, 400); };
    const start = (event: FocusEvent) => { if (isField(event.target)) { clearTimeout(timer); board.dataset.typing = ""; } else look(); };
    board.addEventListener("focusin", start);
    board.addEventListener("focusout", look);
    board.addEventListener("pointerup", look);
    return () => { clearTimeout(timer); board.removeEventListener("focusin", start); board.removeEventListener("focusout", look); board.removeEventListener("pointerup", look); };
  }, [root]);
}
