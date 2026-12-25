import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";

/** Runs a typed page apart from the app: no scripts, nothing from outside. */
const SHELL = `<!doctype html><html lang="id"><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src ${location.origin}; form-action 'none'">
<style>*{box-sizing:border-box}html{overflow-x:auto}body{margin:16px;font:17px/1.5 system-ui,sans-serif}h1{margin:0 0 6px;font-size:30px;line-height:1.15}h2{margin:14px 0 4px;font-size:21px;line-height:1.2}p,ul{margin:0 0 12px}img{display:block;margin:0 0 12px}button{font:inherit;border:0;border-radius:0}.menu,.barisan{margin:0 0 14px}a{pointer-events:none}</style><style></style></head><body></body></html>`;

/** Waits for the photos on the page to arrive, or to fail. */
export const arrived = (doc: Document) =>
  Promise.race([Promise.allSettled([...doc.images].map((image) => image.decode())), new Promise((done) => setTimeout(done, 1500))]);

type Props = {
  source: { html: string; css: string };
  frame?: RefObject<HTMLIFrameElement | null>;
  /** The width the page believes it has. Left out, it fills its frame. */
  width?: number;
  /** Called a moment after the typing stops, with the finished page. */
  onSettled?: (doc: Document) => void;
};
export function Preview({ source, frame, width, onSettled }: Props) {
  const own = useRef<HTMLIFrameElement>(null), view = frame ?? own;
  const [ready, setReady] = useState(0);
  const last = useRef<Partial<Props["source"]>>({});
  const settled = useRef(onSettled);
  settled.current = onSettled;
  useLayoutEffect(() => {
    const doc = view.current?.contentDocument;
    if (!ready || !doc) return;
    if (last.current.html !== source.html) doc.body.innerHTML = source.html;
    if (last.current.css !== source.css) doc.querySelectorAll("style")[1]!.textContent = source.css;
    last.current = source;
  }, [ready, source.html, source.css, view]);
  useEffect(() => {
    if (!ready) return;
    let stale = false;
    const timer = setTimeout(async () => {
      const doc = view.current?.contentDocument;
      if (!doc) return;
      await arrived(doc);
      if (!stale) settled.current?.(doc);
    }, 350);
    return () => { stale = true; clearTimeout(timer); };
  }, [ready, source.html, source.css, view]);
  return <iframe ref={view} title="Hasil kodenya" sandbox="allow-same-origin" srcDoc={SHELL} style={width ? { width, margin: "0 auto" } : undefined} onLoad={() => { last.current = {}; setReady((n) => n + 1); }} />;
}
