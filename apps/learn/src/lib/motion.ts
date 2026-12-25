/** Run the animation clock and coalesce static view changes into the same frame. */
export function motionLoop(interval: number, active: () => boolean, draw: (advance: boolean) => void) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame: number | null = null, next = 0, stopped = false, dirty = false, before: (() => void) | null = null, stepping = false;

  function step(now: number) {
    frame = null;
    // What it moves is drawn in this same frame, so it may invalidate without asking for another.
    stepping = true;
    const run = before;
    before = null;
    run?.();
    stepping = false;
    const advance = next > 0 && now >= next;
    // Preserve fractional refresh intervals without replaying missed frames.
    if (advance) next += (1 + Math.floor((now - next) / interval)) * interval;
    if (advance || dirty) {
      dirty = false;
      draw(advance);
    }
    sync();
  }

  function sync() {
    const visible = !stopped && !document.hidden;
    if (!visible || reduced.matches || !active()) next = 0;
    else if (!next) next = performance.now() + interval;
    if (!visible || (!next && !dirty && !before)) {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    } else if (frame === null) frame = requestAnimationFrame(step);
  }

  function refresh() {
    dirty = false;
    if (!document.hidden) draw(false);
    sync();
  }

  document.addEventListener("visibilitychange", refresh);
  reduced.addEventListener("change", refresh);
  return {
    sync,
    refresh,
    invalidate() { dirty = true; if (!stepping) sync(); },
    /** Runs once at the start of the next frame, ahead of the drawing. Asking again before then replaces it. */
    first(run: () => void) { before = run; sync(); },
    stop() {
      stopped = true;
      sync();
      document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", refresh);
    },
  };
}
