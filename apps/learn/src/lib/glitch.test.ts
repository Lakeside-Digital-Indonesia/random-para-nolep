import { expect, test } from "bun:test";
import { DOT, mountGlitch, type Torn } from "./glitch";
import { type Palette, TOKENS } from "./palette";

/** Every colour is its own name, with a mark for the theme. */
const named = (mark = "") => Object.fromEntries(TOKENS.map((name) => [name, name + mark])) as Palette;

test("glitch shares tints and repaints the latest camera once with motion off", () => {
  let paints = 0, sprites = 0, copies = 0, calm = true, id = 0;
  const frames = new Map<number, FrameRequestCallback>();
  const used = new Set<string>();
  const brush = {
    set fillStyle(colour: string) { used.add(colour); },
    setTransform() {}, clearRect() { paints++; }, drawImage() { copies++; }, fillRect() {},
    beginPath() {}, lineTo() {}, closePath() {}, fill() {},
  };
  const canvas = () => ({ style: {}, getContext: () => brush }) as unknown as HTMLCanvasElement;
  const mocks = {
    devicePixelRatio: 2,
    document: Object.assign(new EventTarget(), { createElement() { sprites++; return canvas(); } }),
    matchMedia: () => Object.assign(new EventTarget(), { matches: false }),
    requestAnimationFrame(fn: FrameRequestCallback) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(key: number) { frames.delete(key); },
  };
  const originals = Object.getOwnPropertyDescriptors(globalThis);
  Object.assign(globalThis, mocks);
  try {
    const main = canvas(), map = mountGlitch(main, () => calm, named());
    const nodes: Torn[] = ["locked", "open"].map(look =>
      ({ key: look, x: 0, y: 0, size: 64, picked: false, look, harm: 1, wait: 0 }));
    map.look({ x: 0, y: 0, k: 1 }, 360, 740);
    map.set(nodes);
    expect(main.width).toBe(720);
    expect(sprites).toBe(4); // Two main shapes, one cyan and one pink.
    expect(frames.size).toBe(0);
    paints = 0;
    for (const k of [0.25, 0.5, 1]) map.look({ x: 0, y: 0, k }, 360, 740);
    expect(frames.size).toBe(1);
    const draw = [...frames.values()][0]!;
    frames.clear();
    draw(performance.now());
    expect(paints).toBe(1);
    expect(sprites).toBe(4);
    expect(frames.size).toBe(0);
    calm = false;
    map.paint();
    expect(frames.size).toBe(1);
    // A new palette leaves nothing of the old one behind, and the same one costs nothing.
    const next = named("-new");
    used.clear();
    map.recolour(next);
    expect(sprites).toBe(8);
    expect([...used].filter((colour) => !colour.endsWith("-new"))).toEqual([]);
    expect(used).toContain("--skill-locked-new");
    expect(frames.size).toBe(1);
    paints = 0;
    map.recolour(next);
    expect(paints + sprites).toBe(8);
    // A whole one is left to the page until it is a dot, and never keeps the clock running.
    map.set([{ ...nodes[0]!, look: "done", harm: 0, whole: true }]);
    expect(frames.size).toBe(0);
    for (const [size, drawn] of [[DOT + 1, 0], [DOT - 1, 1]] as const) {
      copies = 0;
      map.look({ x: 0, y: 0, k: size / 64 }, 360, 740);
      map.paint();
      expect(copies).toBe(drawn);
    }
    map.set([]);
    expect(frames.size).toBe(0);
    map.set(nodes);
    map.look({ x: 0, y: 0, k: 1.7 }, 360, 740);
    expect(frames.size).toBe(1);
    map.stop();
    expect(frames.size).toBe(0);
  } finally {
    for (const key of Object.keys(mocks)) {
      const original = originals[key];
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    }
  }
});
