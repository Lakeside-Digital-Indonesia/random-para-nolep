import { motionLoop } from "./motion";
import type { Palette } from "./palette";

/**
 * Every torn hexagon of the skill tree on one canvas. Each shape is drawn once
 * into a sprite; a frame only copies thin slices of it, shifted a little. That
 * is far cheaper than moving elements, so there can be many small tears.
 */
export type Torn = { key: string; x: number; y: number; size: number; look: string; /** 0 whole to 1 shattered. */ harm: number; picked: boolean; /** Seconds to wait before healing shows. */ wait: number; /** Nothing torn about it. The page draws it, and the canvas only once it is a dot. */ whole?: boolean };

/** Narrower than this on screen, a hexagon is one plain picture, and the letters and marks on it are left out. */
export const DOT = 14;

const looksOf = (c: Palette): Record<string, [edge: string, fill: string]> => ({
  none: [c["--skill-none"], c["--skill-none-fill"]], locked: [c["--skill-locked"], c["--skill-locked-fill"]],
  open: [c["--skill-open"], c["--skill-open-fill"]], now: [c["--skill-open"], c["--skill-open-fill"]], chosen: [c["--signal"], c["--bright"]],
  done: [c["--accent"], c["--accent"]], firm: [c["--bright"], c["--accent"]], whole: [c["--bright"], c["--accent"]], again: [c["--signal"], c["--ink-strong"]], proven: [c["--accent"], c["--ink-strong"]],
  raw: [c["--skill-open"], c["--panel"]], part: [c["--accent"], c["--skill-open-fill"]], ready: [c["--bright"], c["--skill-open-fill"]],
});
const specksOf = (c: Palette) => [c["--accent"], c["--signal"], c["--text"], c["--accent-deep"]];
const roll = (a: number, b: number, c: number) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
const TALL = 66 / 62, FRAME = 1000 / 12;

// Round up to reusable resolutions. The largest node is 190px at zoom 1.7 and DPR 2.
const widths = [12, 18, 24, 36, 48, 72, 96, 144, 192, 288, 384, 480, 648];
function hexagon(pen: CanvasRenderingContext2D, w: number, h: number, inset: number) {
  const at = (x: number, y: number): [number, number] => [inset + x * (w - inset * 2), inset + y * (h - inset * 2)];
  pen.beginPath();
  for (const [x, y] of [[0.5, 0], [1, 0.25], [1, 0.75], [0.5, 1], [0, 0.75], [0, 0.25]] as const) pen.lineTo(...at(x, y));
  pen.closePath();
}
function draw(w: number, layers: [colour: string, inset: number][]) {
  const canvas = document.createElement("canvas"), h = Math.round(w * TALL), pen = canvas.getContext("2d")!;
  canvas.width = w; canvas.height = h;
  for (const [colour, inset] of layers) { pen.fillStyle = colour; hexagon(pen, w, h, inset); pen.fill(); }
  return canvas;
}

export function mountGlitch(canvas: HTMLCanvasElement, isCalm: () => boolean, colours: Palette) {
  const pen = canvas.getContext("2d")!, sprites = new Map<string, HTMLCanvasElement>();
  let looks = looksOf(colours), specks = specksOf(colours);
  /** How torn each one looks right now, on its way to what it should be. */
  const shown = new Map<string, { harm: number; from: number; to: number; since: number }>();
  let torn: Torn[] = [], view = { x: 0, y: 0, k: 1 }, w = 0, h = 0, dpr = 1, tick = 0;

  function sprite(look: string, wide: number, tint?: "--accent" | "--signal") {
    const key = (tint ?? look) + wide;
    const cached = sprites.get(key);
    if (cached) return cached;
    const [edge, fill] = looks[look] ?? looks.open!;
    const image = draw(wide, tint ? [[colours[tint], 0]] : [[edge, 0], [fill, wide * 0.068]]);
    sprites.set(key, image);
    return image;
  }

  function one(node: Torn, seed: number, now: number) {
    const state = shown.get(node.key)!;
    if (state.to !== state.harm) {
      const t = Math.max(0, Math.min(1, (now - state.since - node.wait * 1000) / 900));
      state.harm = isCalm() ? state.to : state.from + (state.to - state.from) * t;
    }
    const harm = state.harm, size = node.size * view.k * (node.picked && node.look === "now" ? 1.12 : 1), high = size * TALL;
    const cx = w / 2 + (node.x - view.x) * view.k, cy = h / 2 + (node.y - view.y) * view.k;
    if (cx + size < 0 || cx - size > w || cy + size < 0 || cy - size > h) return;
    if (node.whole && size >= DOT) return;
    const look = node.picked && node.look === "now" ? "chosen" : node.look;
    const wide = widths.find(width => width >= size * dpr) ?? 648;
    const from = sprite(look, wide), ratio = from.height / high;
    const left = cx - size / 2, top = cy - high / 2;
    if (size < DOT) return void pen.drawImage(from, left, top, size, high);
    const cyan = sprite(look, wide, "--accent"), pink = sprite(look, wide, "--signal");
    // Each has its own rhythm: mostly a light tremble, now and then a hard burst.
    const beat = (tick + Math.floor(roll(seed, 1, 1) * 40)) % 44, burst = beat < 5 ? 2.1 : beat > 23 && beat < 26 ? 1.5 : 1;
    const reach = size * 0.085 * harm * burst, split = Math.max(1, size * 0.022 * harm * burst);
    for (let y = 0, row = 0; y < high; row++) {
      const tall = Math.min(high - y, 2 + Math.floor(roll(seed, row, 2) * Math.max(3, size * 0.06))), often = 3 + Math.floor(roll(seed, row, 3) * 9), turn = Math.floor(tick / often);
      const chance = roll(seed, row, turn + 5), shift = chance < 0.16 + harm * 0.4 ? Math.round((roll(seed, row, turn + 9) - 0.5) * 2 * reach) : 0;
      const sy = y * ratio, sh = Math.max(1, tall * ratio);
      // Slices drop out above and below the letter only, or dark ink ends up on the dark behind.
      if (chance > 1 - harm * 0.07 && (y + tall < high * 0.28 || y > high * 0.72)) { y += tall; continue; }
      if (harm > 0.02) {
        pen.drawImage(cyan, 0, sy, from.width, sh, left + shift + split, top + y, size, tall);
        pen.drawImage(pink, 0, sy, from.width, sh, left + shift - split, top + y, size, tall);
      }
      pen.drawImage(from, 0, sy, from.width, sh, left + shift, top + y, size, tall);
      y += tall;
    }
    // Specks thrown off the sides, never across the middle where the letters are.
    for (let i = 0, count = Math.round(harm * burst * Math.min(16, 4 + size / 14)); i < count; i++) {
      const turn = Math.floor(tick / 3), side = roll(seed, i, turn + 21) < 0.5 ? -1 : 1, off = size * (0.5 + roll(seed, i, turn + 31) * 0.2);
      pen.fillStyle = specks[i % 3]!;
      pen.fillRect(Math.round(cx + side * off), Math.round(cy + (roll(seed, i, turn + 41) - 0.5) * high * 0.96), 2 + Math.round(roll(seed, i, turn + 51) * size * 0.1), 1 + Math.round(roll(seed, i, turn + 61) * 2));
    }
  }
  /** Lost pixels drifting around a parent, fewer as it is mastered. */
  function dust(node: Torn, seed: number) {
    // A whole cloud is at most 480 units from its centre, plus 13 of drift.
    if (Math.abs(node.x - view.x) * view.k > w/2 + 493*view.k + 20 ||
        Math.abs(node.y - view.y) * view.k > h/2 + 480*view.k + 20) return;
    const harm = shown.get(node.key)!.harm, count = Math.round(harm * 90);
    for (let i = 0; i < count; i++) {
      const often = 6 + Math.floor(roll(seed, i, 71) * 30), turn = Math.floor(tick / often), angle = roll(seed, i, 72) * 6.283, far = 120 + roll(seed, i, 73) * 360;
      const x = w / 2 + (node.x + Math.cos(angle) * far + (roll(i, turn, 74) - 0.5) * 26 - view.x) * view.k, y = h / 2 + (node.y + Math.sin(angle) * far - view.y) * view.k;
      if (x < -20 || x > w || y < -20 || y > h) continue;
      pen.fillStyle = specks[i % 4]!;
      pen.fillRect(Math.round(x), Math.round(y), Math.max(1, (3 + roll(seed, i, 75) * 15) * view.k), Math.max(1, (2 + roll(seed, i, 76) * 5) * view.k));
    }
  }
  const clock = motionLoop(FRAME, () => torn.some(node => !node.whole) && !isCalm(), advance => {
    if (advance) tick++;
    const now = performance.now();
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, w, h);
    pen.imageSmoothingEnabled = false;
    torn.forEach((node, i) => { if (node.size > 150) dust(node, i + 1); });
    torn.forEach((node, i) => one(node, i + 1, now));
  });

  return {
    set(next: Torn[]) {
      const now = performance.now();
      for (const node of next) {
        const state = shown.get(node.key);
        if (!state) shown.set(node.key, { harm: node.harm, from: node.harm, to: node.harm, since: now });
        else if (state.to !== node.harm) Object.assign(state, { from: state.harm, to: node.harm, since: now });
      }
      torn = next;
      clock.refresh();
    },
    /** Follows the tree. The canvas itself never scales, so slices stay sharp. */
    look(next: typeof view, width: number, height: number) {
      view = next;
      const sharp = Math.min(2, devicePixelRatio || 1);
      if (width !== w || height !== h || sharp !== dpr) { w = width; h = height; dpr = sharp; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; }
      canvas.style.transform = `scale(${1 / view.k}) translate(${view.x * view.k - w / 2}px,${view.y * view.k - h / 2}px)`;
      clock.invalidate();
    },
    /** Sprites hold their colours, so a new palette starts them over. Tears and healing go on where they were. */
    recolour(next: Palette) {
      if (next === colours) return;
      colours = next; looks = looksOf(next); specks = specksOf(next);
      sprites.clear();
      clock.refresh();
    },
    paint: clock.refresh,
    first: clock.first,
    stop: clock.stop,
  };
}
