import { type ReactNode, useLayoutEffect, useRef, useState } from "react";

/**
 * Shrinks a page of roughly `tall` pixels until it fits its frame. The scale
 * follows the frame only, never the content, so something oversized still looks it.
 */
export function Fit({ tall, wide = 0, children }: { tall: number; /** Also make room for this width, however small that gets. */ wide?: number; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const node = frame.current!;
    const read = () => setScale(Math.min(1, Math.max(0.6, node.clientHeight / tall), wide ? node.clientWidth / wide : 1));
    read();
    const watcher = new ResizeObserver(read);
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [tall, wide]);
  return <div className="fit" ref={frame}><div style={{ width: `${100 / scale}%`, height: `${100 / scale}%`, transform: `scale(${scale})` }}>{children}</div></div>;
}
