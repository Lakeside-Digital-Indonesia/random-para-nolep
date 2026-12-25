/** Run the animation clock and coalesce static view changes into the same frame. */
export function motionLoop(interval: number, active: () => boolean, draw: (advance: boolean) => void) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame: number | null = null, next = 0, stopped = false, dirty = false;

  function step(now: number) {
    frame = null;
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
    if (!visible || (!next && !dirty)) {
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
    invalidate() { dirty = true; sync(); },
    stop() {
      stopped = true;
      sync();
      document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", refresh);
    },
  };
}
