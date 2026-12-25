import { type KeyboardEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import css from "./Editor.module.css";
import { tidy } from "./tidy";

type Kind = "tag" | "attr" | "text" | "value" | "quiet";
type Piece = [Kind | null, string];

/** Colours by position, like a real editor: an unclosed quote paints everything it swallows. */
function readHtml(code: string): Piece[] {
  const out: Piece[] = [];
  const parts = /(<!--[\s\S]*?(?:-->|$))|(<\/?[a-z][\w-]*)((?:"[^"]*(?:"|$)|'[^']*(?:'|$)|[^>"'])*)(>?)|([^<]+|<)/gi;
  for (const [, comment, tag, inside = "", end = "", text] of code.matchAll(parts)) {
    if (comment) out.push(["quiet", comment]);
    else if (tag) {
      out.push(["tag", tag]);
      for (const [piece] of inside.matchAll(/"[^"]*"?|'[^']*'?|[\w-]+|[^\w"'-]+/g)) out.push([/^["']/.test(piece) ? "value" : /^\w/.test(piece) ? "attr" : null, piece]);
      out.push(["tag", end]);
    } else out.push([null, text ?? ""]);
  }
  return out;
}

function readCss(code: string): Piece[] {
  const out: Piece[] = [];
  const parts = /(\/\*[\s\S]*?(?:\*\/|$))|([{};])|([^{};:]+)(?=:(?![^{};]*\{))|(:)([^{};]*)(?!\{)|([^{};]+)/g;
  for (const [, comment, mark, name, colon, value, other] of code.matchAll(parts)) {
    if (comment) out.push(["quiet", comment]);
    else if (mark) out.push(["quiet", mark]);
    else if (name) out.push(["attr", name]);
    else if (colon) out.push(["quiet", colon], ["value", value ?? ""]);
    else out.push(["tag", other ?? ""]);
  }
  return out;
}

/** Replaces text the way typing does, so undo keeps working. */
function type(field: HTMLTextAreaElement, from: number, to: number, text: string) {
  field.setSelectionRange(from, to);
  document.execCommand(text ? "insertText" : "delete", false, text);
}
/** Tab moves the chosen lines in or out by two spaces. */
function shift(field: HTMLTextAreaElement, out: boolean) {
  const { value, selectionStart: a, selectionEnd: b } = field;
  if (!out && a === b) return type(field, a, b, "  ");
  const start = value.lastIndexOf("\n", a - 1) + 1, next = value.indexOf("\n", b), stop = next < 0 ? value.length : next;
  const old = value.slice(start, stop), fresh = old.split("\n").map((line) => (out ? line.replace(/^ {1,2}/, "") : line && `  ${line}`)).join("\n");
  if (fresh === old) return;
  const first = old.length === fresh.length ? 0 : out ? -(old.match(/^ {0,2}/)![0].length) : 2;
  type(field, start, stop, fresh);
  field.setSelectionRange(Math.max(start, a + first), Math.max(start, b + fresh.length - old.length));
}
/** Where the cursor stands. The coloured copy has the same letters in the same places, and unlike the field it can be measured. */
function cursorBox(field: HTMLTextAreaElement, copy: Element) {
  const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT), letter = document.createRange();
  let left = field.selectionEnd, text = walk.nextNode() as Text | null;
  while (text && left >= text.length) { left -= text.length; text = walk.nextNode() as Text | null; }
  if (!text) return;
  letter.setStart(text, left);
  letter.setEnd(text, left + 1);
  return letter.getClientRects()[0];
}
const idOf = (title: string) => `kode-${title.replace(/\W/g, "-")}`;

/** Straightens the indentation in one press, for phones that have no Tab key. */
export const TidyButton = ({ title }: { title: string }) => (
  <button type="button" className={css.tidy} onClick={() => {
    const field = document.getElementById(idOf(title)) as HTMLTextAreaElement | null;
    if (!field || field.readOnly) return;
    const fresh = tidy(title, field.value);
    if (fresh === field.value) return;
    field.focus();
    type(field, 0, field.value.length, fresh);
    field.blur();
  }}>Rapikan</button>
);

/** A plain textarea with the coloured text underneath, so typing, undo and screen readers stay native. */
export function Editor({ title, value, readOnly, onChange }: { title: string; value: string; readOnly?: boolean; onChange: (text: string) => void }) {
  const field = useRef<HTMLTextAreaElement>(null);
  // After Escape the next Tab leaves the editor, so nobody gets stuck in it.
  const leaving = useRef(false);
  const [told, setTold] = useState(false);
  // Finished: put the on-screen keyboard away so the result can be seen.
  useEffect(() => { if (readOnly) field.current?.blur(); }, [readOnly]);
  // The browser looks for the cursor before the field has grown by the new line, so after Enter it would stay below the edge.
  useLayoutEffect(() => {
    const node = field.current!, pane = node.closest(".sheet");
    if (!pane || document.activeElement !== node) return;
    const line = cursorBox(node, node.previousElementSibling!), edge = pane.getBoundingClientRect().bottom;
    if (line && line.bottom > edge) pane.scrollTop += line.bottom - edge;
  }, [value]);
  const pieces = (title.endsWith(".css") ? readCss : readHtml)(value);

  function key(event: KeyboardEvent<HTMLTextAreaElement>) {
    const node = event.currentTarget;
    if (event.key === "Escape") { leaving.current = true; return; }
    if (event.key === "Tab" && !leaving.current && !readOnly) {
      event.preventDefault();
      setTold(true);
      shift(node, event.shiftKey);
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing && !readOnly && !event.ctrlKey && !event.metaKey) {
      // The new line starts where this one did, one step deeper after an opening brace.
      event.preventDefault();
      const { selectionStart: a, selectionEnd: b } = node, line = node.value.slice(node.value.lastIndexOf("\n", a - 1) + 1, a);
      type(node, a, b, `\n${line.match(/^ */)![0]}${/\{\s*$/.test(line) ? "  " : ""}`);
    }
    if (event.key !== "Shift") leaving.current = false;
  }
  return (
    <div className={`editor ${css.editor}`}>
      <pre aria-hidden="true">{pieces.map(([kind, text], i): ReactNode => (kind ? <span key={i} data-kind={kind}>{text}</span> : text))}{"\n"}</pre>
      <textarea ref={field} id={idOf(title)} aria-label={title} aria-describedby={`${idOf(title)}-keluar`} value={value} readOnly={readOnly} onKeyDown={key}
        spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" onChange={(event) => onChange(event.target.value)} />
      <p id={`${idOf(title)}-keluar`} className={told ? css.leave : "sr"}>Keluar dari kotak kode: tombol Esc, lalu Tab</p>
    </div>
  );
}
