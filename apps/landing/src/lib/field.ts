/**
 * One interactive canvas: the pointer is a lamp, a click sends a wave, and frames
 * stop when nothing moves. Shared by every scene; each adds its own view data.
 */
import { openRenderer, type Kind } from "./renderer";

const WAVE_MS = 1900;

type Lamp = { x: number; y: number; tx: number; ty: number; power: number; goal: number };
type Moment = { width: number; height: number; lamp: Lamp; ease: number };
type Options = {
  kind: Kind;
  /** Holds the canvas and defines its size. */
  host: HTMLElement;
  /** Gets data-live while the canvas is showing. */
  live: HTMLElement;
  events: HTMLElement;
  /** Clicks on these belong to the page, not to the canvas. */
  ignore: string;
  sources: Record<string, HTMLImageElement>;
  layout?: () => object;
  view: (moment: Moment) => { view: object; moving?: boolean };
};

export async function mountField({ kind, host, live, events, ignore, sources, layout, view }: Options) {
  const canvas = document.createElement("canvas");
  canvas.className = "tube";
  canvas.setAttribute("aria-hidden", "true");
  let running = false, visible = true, dead = false;
  const renderer = await openRenderer(kind, canvas, sources, () => {
    // The browser can drop the context; the plain images underneath take over.
    dead = true;
    stop();
  });
  if (!renderer) return null;

  let width = 0, height = 0, quality = 1, request = 0, last = 0, slow = 0, settle = 0;
  const waves: { x: number; y: number; start: number }[] = [];
  const lamp: Lamp = { x: 0, y: 0, tx: 0, ty: 0, power: 0, goal: 0 };

  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    renderer!.resize({ width, height }, Math.min(devicePixelRatio || 1, 1.75) * quality, layout?.() ?? {});
  }
  function draw(now: number, ease: number) {
    const own = view({ width, height, lamp, ease });
    renderer!.draw({
      ...own.view,
      lamp: { x: lamp.x, y: lamp.y, power: lamp.power },
      waves: waves.map(({ x, y, start }) => ({ x, y, age: Math.min(1, Math.max(0, (now - start) / WAVE_MS)) })),
    });
    return own.moving ?? false;
  }
  function frame(now: number) {
    request = 0;
    if (!running || !visible) return;
    // The renderer is still busy: skip this frame instead of queueing it.
    if (renderer!.waiting() > 1) return wake();
    const gap = Math.min(now - last, 50);
    last = now;
    // Step resolution down when a device cannot hold about 40 fps.
    slow = renderer!.latency() > 45 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24 && quality > 0.5) {
      quality *= 0.75;
      slow = 0;
      resize();
    }
    const ease = 1 - Math.exp(-gap / 90);
    lamp.x += (lamp.tx - lamp.x) * ease;
    lamp.y += (lamp.ty - lamp.y) * ease;
    lamp.power += (lamp.goal - lamp.power) * (1 - Math.exp(-gap / 220));
    while (waves[0] && now - waves[0].start > WAVE_MS) waves.shift();
    const moving = draw(now, ease);
    if (moving || settle-- > 0 || waves.length || Math.abs(lamp.tx - lamp.x) + Math.abs(lamp.ty - lamp.y) > 0.4 ||
      Math.abs(lamp.goal - lamp.power) > 0.004) wake();
  }
  function wake() {
    if (!request && running && visible) request = requestAnimationFrame(frame);
  }
  // A canvas can land one frame late, so anything that stops gets a few more frames.
  const nudge = () => {
    settle = 3;
    wake();
  };
  function wave(x: number, y: number) {
    waves.push({ x, y, start: performance.now() });
    if (waves.length > 4) waves.shift();
    wake();
  }
  const local = (event: MouseEvent) => {
    const base = host.getBoundingClientRect();
    return { x: event.clientX - base.left, y: event.clientY - base.top };
  };
  const move = (event: PointerEvent) => {
    const p = local(event);
    if (lamp.power < 0.02) Object.assign(lamp, p);
    Object.assign(lamp, { tx: p.x, ty: p.y, goal: 1 });
    wake();
  };
  const leave = () => {
    lamp.goal = 0;
    wake();
  };
  events.addEventListener("pointermove", move, { passive: true });
  events.addEventListener("pointerdown", move, { passive: true });
  events.addEventListener("pointerleave", leave);
  events.addEventListener("pointercancel", leave);
  events.addEventListener("click", (event) => {
    if (!running || (event.target as Element).closest(ignore)) return;
    const p = local(event);
    wave(p.x, p.y);
  });
  addEventListener("scroll", nudge, { passive: true });
  new ResizeObserver(() => {
    if (!running || (host.clientWidth === width && host.clientHeight === height)) return;
    resize();
    nudge();
  }).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    nudge();
  }).observe(host);

  /** Resolves true once the first frame is on screen. */
  async function start() {
    if (dead || running) return false;
    running = true;
    host.prepend(canvas);
    resize();
    last = performance.now();
    draw(last, 0);
    await renderer!.drawn();
    if (!running) return false;
    live.dataset.live = "";
    nudge();
    return true;
  }
  function stop() {
    running = false;
    delete live.dataset.live;
    canvas.remove();
  }
  return { start, stop, wave, wake: nudge };
}
