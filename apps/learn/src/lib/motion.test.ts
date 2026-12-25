import { expect, test } from "bun:test";
import { motionLoop } from "./motion";

test("one clock pauses, resumes without catch-up, and releases both listeners", () => {
  const document = Object.assign(new EventTarget(), { hidden: false });
  const media = Object.assign(new EventTarget(), { matches: false });
  const pending = new Map<number, FrameRequestCallback>();
  let id = 0, draws = 0, enabled = true;
  const mocks = {
    document, matchMedia: () => media,
    requestAnimationFrame(fn: FrameRequestCallback) { pending.set(id, fn); return id++; },
    cancelAnimationFrame(key: number) { pending.delete(key); },
  };
  const originals = Object.getOwnPropertyDescriptors(globalThis);
  Object.assign(globalThis, mocks);
  try {
    const loop = motionLoop(1000 / 12, () => enabled, () => draws++);
    loop.sync();
    loop.sync();
    expect(pending.size).toBe(1);
    enabled = false;
    loop.sync();
    expect(pending.size).toBe(0);
    enabled = true;
    loop.sync();
    const start = performance.now();
    for (let i = 1; i <= 600; i++) {
      const [key, fn] = [...pending][0]!;
      pending.delete(key);
      fn(start + i * 1000 / 60 + 1);
    }
    expect(draws).toBe(120);
    document.hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
    expect(pending.size).toBe(0);
    document.hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    expect(pending.size).toBe(1);
    media.matches = true;
    media.dispatchEvent(new Event("change"));
    expect(pending.size).toBe(0);
    media.matches = false;
    media.dispatchEvent(new Event("change"));
    expect(pending.size).toBe(1);
    loop.stop();
    const final = draws;
    document.dispatchEvent(new Event("visibilitychange"));
    media.dispatchEvent(new Event("change"));
    loop.sync();
    expect(draws).toBe(final);
    expect(pending.size).toBe(0);
  } finally {
    for (const key of Object.keys(mocks)) {
      const original = originals[key];
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    }
  }
});

test("what is asked first runs ahead of the drawing, in one frame, also while nothing animates", () => {
  const document = Object.assign(new EventTarget(), { hidden: false });
  const media = Object.assign(new EventTarget(), { matches: false });
  const pending = new Map<number, FrameRequestCallback>();
  let id = 0;
  const mocks = {
    document, matchMedia: () => media,
    requestAnimationFrame(fn: FrameRequestCallback) { pending.set(id, fn); return id++; },
    cancelAnimationFrame(key: number) { pending.delete(key); },
  };
  const originals = Object.getOwnPropertyDescriptors(globalThis);
  Object.assign(globalThis, mocks);
  try {
    const order: string[] = [];
    const loop = motionLoop(1000 / 12, () => false, () => order.push("draw"));
    const frame = () => { const [key, fn] = [...pending][0]!; pending.delete(key); fn(performance.now()); };
    loop.first(() => order.push("old"));
    loop.first(() => { order.push("move"); loop.invalidate(); });
    expect(pending.size).toBe(1);
    frame();
    expect(order).toEqual(["move", "draw"]);
    expect(pending.size).toBe(0);
    document.hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
    loop.first(() => order.push("late"));
    expect(pending.size).toBe(0);
    document.hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    frame();
    expect(order.at(-1)).toBe("late");
    loop.stop();
  } finally {
    for (const key of Object.keys(mocks)) {
      const original = originals[key];
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    }
  }
});
