import { type CSSProperties, type KeyboardEvent, type PointerEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import sapa from "./assets/kucing-sapa.avif";
import { journal } from "./lib/journal";
import { knownIn, type Next, passedIn, progressOf, resumeAt } from "./lib/progress";
import { connections, lookOf, type Skill, type Sub, treeOf, type Trunk } from "./lib/tree";
import { useJournal } from "./lib/useJournal";
import { DOT, mountGlitch, type Torn } from "./lib/glitch";
import { isCalm, useSettings } from "./lib/settings";
import { usePalette } from "./lib/palette";
import { About } from "./Panel";
import { Top } from "./Top";
import { Strip } from "./Vectors";
import { examId, exams } from "./lessons/kasus-ujian";
import { tasks } from "./lessons/proyek";
import { type Look, lookAt, noteOf, Sign, WORDS } from "./Sign";
import css from "./SkillTree.module.css";

/** The six-sided cell every skill and badge is drawn in. `broken` runs from 1, torn, to 0, whole. */
export const Hex = ({ mark, broken, className = "" }: { mark: string; broken?: number; className?: string }) => (
  <span className={`hex ${css.hex} ${className}`} aria-hidden="true" style={broken === undefined ? undefined : { "--broken": broken } as CSSProperties}><i /><i /><i /><b>{mark}</b></span>
);

/** What the signs mean, in the order someone meets them. */
const MEANING: [look: Look, note: string][] = [
  ["open", "Sudah bisa dimainkan."],
  ["locked", "Ada syarat yang belum lulus."],
  ["done", "Tamat. Nanti dites lagi."],
  ["again", "Waktunya mencoba lagi."],
  ["firm", "Tes ulang selesai."],
  ["proven", "Dikuasai tanpa main materinya."],
  ["none", "Materinya lagi dibuat."],
];
const Legend = ({ open }: { open: boolean }) => (
  <ul id="legend" className={css.legend} data-open={open || undefined} aria-label="Arti tanda" onPointerDown={(event) => event.stopPropagation()}>
    {MEANING.map(([look, note]) => <li key={look}><span className={css.cell} data-look={look}><Sign look={look} /></span><b>{WORDS[look]}</b><span className={css.note}>{note}</span></li>)}
  </ul>
);

/** On long paths both ends need a direction, even when only one end fits on screen.
 * Place the arrow on the quadratic curve and rotate it along the tangent there. */
function routeBetween(from: Skill, to: Skill) {
  const dx = to.x - from.x, dy = to.y - from.y, distance = Math.hypot(dx, dy);
  // Fan out the two exits from the first lesson, clear of the caption underneath.
  const bend = from.lesson?.id === "penjawab" ? (distance < 340 ? -0.14 : 0.32) : Math.min(0.18, 110 / distance);
  const cx = from.x + dx / 2 - dy * bend, cy = from.y + dy / 2 + dx * bend;
  const stops = distance > 340 ? [118 / distance, 1 - 118 / distance] : [dy > 100 ? 0.63 : 0.5];
  const arrows = stops.map(t => {
    const lift = 2 * t * (1 - t) * bend, slope = 2 * (1 - 2 * t) * bend;
    const x = from.x + t * dx - lift * dy, y = from.y + t * dy + lift * dx;
    const angle = Math.atan2(dy + slope * dx, dx - slope * dy) * 180 / Math.PI;
    return `translate(${x} ${y}) rotate(${angle})`;
  });
  // The control point and both ends bound the entire curve, including its bend.
  const extent = [Math.min(from.x, cx, to.x), Math.min(from.y, cy, to.y), Math.max(from.x, cx, to.x), Math.max(from.y, cy, to.y)];
  return { extent, path: `M${from.x} ${from.y} Q${cx} ${cy} ${to.x} ${to.y}`, arrows };
}

const labelScale = (zoom: number) => String(Math.max(1, Math.min(3.6, 0.85 / zoom)));
const [FARTHEST, CLOSEST] = [0.03, 1.7];
const SIZE = { trunk: 190, sub: 104, skill: 64 };
type View = { x: number; y: number; k: number };
const chevrons = "M-23 -14H-12L-1 0L-12 14H-23L-12 0ZM-5 -14H6L18 0L6 14H-5L7 0Z";

/** Cache coordinates on commit. Camera frames only change the items crossing
 * the padded boundary. Endpoints alone would miss lines through the screen. */
function mapItems(sheet: HTMLElement) {
  return Array.from(sheet.querySelectorAll<SVGElement | HTMLButtonElement>(":scope > svg > *, :scope > .skill, :scope > .sub"), element => {
    const outside = element.hasAttribute("data-outside");
    if (element instanceof HTMLButtonElement) {
      const x = parseFloat(element.style.left), y = parseFloat(element.style.top);
      return { element, outside, left: x - 100, right: x + 100, top: y - 70, bottom: y + 160 };
    }
    const values = element.dataset.extent?.split(" ").map(Number) ??
      ["x1", "y1", "x2", "y2"].map(name => Number(element.getAttribute(name)));
    const [x1, y1, x2, y2] = values as [number, number, number, number];
    return { element, left: Math.min(x1, x2), right: Math.max(x1, x2), top: Math.min(y1, y2), bottom: Math.max(y1, y2),
      outside };
  });
}

function cull(items: ReturnType<typeof mapItems>, { x, y, k }: View, w: number, h: number) {
  const dx = w/k + 64, dy = h/k + 64;
  for (const item of items) {
    const outside = item.right < x-dx || item.left > x+dx || item.bottom < y-dy || item.top > y+dy;
    if (outside === item.outside) continue;
    item.outside = outside;
    item.element.toggleAttribute("data-outside", outside);
  }
}

/**
 * The skill tree: parent skills, their parts, and the skills inside, on a
 * surface to drag around. A torn skill is locked until its basis is there; a
 * torn parent is not mastered yet. The cat stands on the one thing to do next.
 */
export function SkillTree() {
  const [visit, setVisit] = useState(0);
  return <Tree key={visit} onStale={() => setVisit((count) => count + 1)} />;
}

function Tree({ onStale }: { onStale: () => void }) {
  const all = useJournal();
  const { passed, next } = progressOf(all);
  const spotOf = (to: typeof next) => (to?.kind === "exam" ? subs.find((sub) => sub.id === to.part) : to?.kind === "project" ? trunks.find((trunk) => trunk.id === to.trunk) : skills.find((skill) => to && skill.lesson?.id === to.id));
  const trunks = treeOf(all), subs = trunks.flatMap((trunk) => trunk.subs), skills = subs.flatMap((sub) => sub.skills);
  const spots = [...trunks, ...subs, ...skills];
  const [earlier] = useState(() => ({ passed: passedIn(journal.seen()), trunks: treeOf(journal.seen()), next: progressOf(journal.seen()).next, all: journal.seen() }));
  // Drawn once as it was, then as it is, so the change is seen happening.
  const [settled, setSettled] = useState(false);
  const brokenOf = (spot: Trunk | Sub) => {
    const past = earlier.trunks.flatMap((trunk) => [trunk, ...trunk.subs]).find((one) => one.key === spot.key)!;
    return 1 - (settled ? spot : past).mastery;
  };

  const guide = spotOf(next), home: Trunk | Sub | Skill = guide ?? skills[0]!;
  // The cat leaves from where it stood, after the light has arrived.
  const [stood] = useState(() => spotOf(earlier.next));
  const stand = settled ? guide : stood ?? guide;
  // After a pass the tree opens where the light runs, not at the next lesson, or nobody would see it.
  const [healed] = useState(() => trunks.flatMap((trunk) => trunk.subs.map((sub) => ({ trunk, sub }))).find(({ sub }) => sub.skills.some((skill) => skill.lesson && passed.has(skill.lesson.id) && !earlier.passed.has(skill.lesson.id)) || (sub.state === "whole" && earlier.trunks.some((old) => old.subs.some((one) => one.key === sub.key && one.state !== "whole")))));
  const [closed] = useState(() => trunks.find((trunk) => trunk.mastery === 1 && earlier.trunks.some((old) => old.key === trunk.key && old.mastery < 1)));
  const [picked, setPicked] = useState<string | null>(closed ? closed.key : healed ? healed.sub.key : home.key);
  // On a new device the account's progress arrives after the tree is drawn. Until someone touches it, start over from there.
  const touched = useRef(false), touch = () => { touched.current = true; };
  const progress = [guide?.key, ...passed].join(), [opened] = useState(progress);
  useEffect(() => {
    // Before anything is marked as seen, so what is news stays news.
    if (progress !== opened && !touched.current && !healed && !closed) return onStale();
    journal.markSeen();
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, [all, progress]);
  /** Nothing is chosen after a tap on the background; the panel is then away. */
  const spot = spots.find((one) => one.key === picked);
  /** Counts choices, so choosing again sends the light again. Zero until someone does. */
  const [sent, setSent] = useState(0);
  const links = connections(skills);
  const focus = spot?.kind === "skill" ? spot : null;
  const near = new Set(links.flatMap(({ from, to }) => from === focus ? [to] : to === focus ? [from] : []));
  const [list, setList] = useState(false), [legend, setLegend] = useState(false);
  const lights = currents(trunks, earlier.passed, passed, sent ? picked ?? "" : null);
  const pane = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ x: 0, y: 0, k: 0.8 }), flight = useRef(0);
  const pointer = useRef<HTMLButtonElement>(null), target = useRef(guide);
  target.current = guide;

  const colours = usePalette();
  const paper = useRef<HTMLCanvasElement>(null), tears = useRef<ReturnType<typeof mountGlitch> | null>(null);
  // Positions are fixed across progress changes. Include outer skills in the pan limits.
  const [bounds] = useState(() => {
    const xs = spots.map(spot => spot.x), ys = spots.map(spot => spot.y);
    return { left: Math.min(...xs) - 200, right: Math.max(...xs) + 200, top: Math.min(...ys) - 200, bottom: Math.max(...ys) + 200 };
  });
  /** Where the camera stands. Nothing on screen moves yet. */
  const put = useCallback((to: View) => {
    if (!pane.current || !world.current) return;
    view.current = {
      x: Math.max(bounds.left, Math.min(bounds.right, to.x)),
      y: Math.max(bounds.top, Math.min(bounds.bottom, to.y)),
      k: Math.max(FARTHEST, Math.min(CLOSEST, to.k)),
    };
  }, [bounds]);
  const items = useRef<ReturnType<typeof mapItems>>([]);
  useLayoutEffect(() => {
    const sheet = world.current, box = pane.current;
    items.current = sheet ? mapItems(sheet) : [];
    if (box) cull(items.current, view.current, box.clientWidth/2, box.clientHeight/2);
  });
  const draw = useCallback(() => {
    const box = pane.current, sheet = world.current;
    if (!box || !sheet) return;
    const k = view.current.k;
    const w = box.clientWidth / 2, h = box.clientHeight / 2, { offsetLeft: toolsLeft, offsetTop: toolsTop } = box.querySelector<HTMLElement>(".tools")!;
    cull(items.current, view.current, w, h);
    sheet.style.transform = `translate(${w - view.current.x * k}px,${h - view.current.y * k}px) scale(${k})`;
    tears.current?.look(view.current, 2 * w, 2 * h);
    // Names stay readable from far away, where only the parents carry one.
    const up = labelScale(k);
    // Scope the inherited value to its consumers instead of the whole map.
    sheet.querySelectorAll<HTMLElement>(".trunk .name, .guide-cat span, .node:focus").forEach(node => node.style.setProperty("--up", up));
    sheet.toggleAttribute("data-far", k < 0.5);
    sheet.toggleAttribute("data-overview", k < 0.31);
    // First the skills shrink to dots, then the parts as well.
    sheet.toggleAttribute("data-dots", k * SIZE.skill < DOT);
    sheet.toggleAttribute("data-bare", k * SIZE.sub < DOT);
    // Points at the cat when it is out of view.
    const sign = pointer.current, to_ = target.current;
    if (!sign) return;
    const dx = to_ ? (to_.x - view.current.x) * k : 0, dy = to_ ? (to_.y - 50 - view.current.y) * k : 0;
    // Counting the cat itself, which stands well above its skill, and the strip along the top.
    const away = !!to_ && (Math.abs(dx) > w - 30 || dy > h - 30 || dy < 34 + 62 * k - h);
    // No need to point at what is already chosen and in the middle of things.
    sign.hidden = !away || (chosen.current?.key === to_?.key && Math.abs(dx) < w && dy < h && dy > -h);
    if (!sign.hidden) {
      const by = Math.min((w - 34) / Math.abs(dx || 1), (h - 34) / Math.abs(dy || 1));
      const top = Math.max(66, Math.min(h * 2 - 92, h + dy * by));
      // Beside the column of buttons, not under it.
      const left = toolsLeft > w && top + 30 > toolsTop ? Math.min(toolsLeft - 32, w + dx * by) : w + dx * by;
      sign.style.transform = `translate(${left}px,${top}px)`;
      sign.style.setProperty("--way", `${Math.atan2(dy, dx)}rad`);
    }
  }, []);
  const show = useCallback((to: View) => { put(to); draw(); }, [put, draw]);
  /** For fingers and the wheel, which report several times within one frame: the screen follows once, in the frame the glitch is drawn. */
  const follow = useCallback((to: View) => { put(to); if (tears.current) tears.current.first(draw); else draw(); }, [put, draw]);
  /** When the panel comes or goes, what is on screen stays where it is. */
  const size = useRef({ w: 0, h: 0 });
  const settle = useCallback(() => {
    const box = pane.current;
    if (!box) return;
    const { w, h } = size.current, { x, y, k } = view.current;
    size.current = { w: box.clientWidth, h: box.clientHeight };
    show(w ? { x: x + (box.clientWidth - w) / 2 / k, y: y + (box.clientHeight - h) / 2 / k, k } : view.current);
  }, [show]);
  const fly = useCallback((to: View) => {
    cancelAnimationFrame(flight.current);
    if (isCalm()) return show(to);
    const from = view.current, start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 320), e = 1 - (1 - t) ** 3;
      // The last step is the aim itself. Rounding could end just under the zoom where names go away.
      if (t === 1) return show(to);
      show({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, k: from.k * (to.k / from.k) ** e });
      flight.current = requestAnimationFrame(step);
    };
    flight.current = requestAnimationFrame(step);
  }, [show]);
  /** Zooms while whatever is under this point stays under it. */
  const zoom = useCallback((by: number, clientX: number, clientY: number, move = show) => {
    const box = pane.current!.getBoundingClientRect(), { x, y, k } = view.current;
    const to = Math.max(FARTHEST, Math.min(CLOSEST, k * by)), dx = clientX - box.left - box.width / 2, dy = clientY - box.top - box.height / 2;
    move({ x: x + dx / k - dx / to, y: y + dy / k - dy / to, k: to });
  }, [show]);
  /** What the buttons take from the map: a column on the right on a phone, a row along the bottom elsewhere. */
  const taken = () => {
    const box = pane.current!, tools = box.querySelector<HTMLElement>(".tools")!, column = tools.offsetHeight > tools.offsetWidth;
    return { right: column ? box.clientWidth - tools.offsetLeft : 0, bottom: column ? 0 : 60 };
  };
  /** How far a spot reaches from its middle, with its name and with the cat when that stands there. */
  const reachOf = (one: Trunk | Sub | Skill, k: number) => {
    const cat = one.key === guide?.key, side = cat ? sideOf(one, trunks) : undefined, hex = SIZE[one.kind];
    const name = world.current!.querySelector<HTMLElement>(`[data-key="${one.key}"] .name`)!;
    // Only a parent's name changes size with the zoom.
    const grown = one.kind === "trunk" ? Number(labelScale(k)) : 1, half = Math.max(hex, name.offsetWidth * grown) / 2;
    return {
      left: side === "left" ? 122 : half, right: side === "right" ? 146 : half,
      up: side ? 85 : hex * 0.54 + (cat ? 76 : 0), down: hex * 0.54 + 2 + name.offsetHeight * grown,
    };
  };
  /** The closest view to this one that shows all of it, clear of the strip and the buttons. What does not fit ends up in the middle. */
  const framed = (one: Trunk | Sub | Skill, { x, y, k }: View, margin = 6): View => {
    const box = pane.current!, w = box.clientWidth / 2, h = box.clientHeight / 2, { right: beside, bottom: below } = taken(), reach = reachOf(one, k);
    const between = (low: number, at: number, high: number) => (low > high ? (low + high) / 2 : Math.max(low, Math.min(high, at)));
    return {
      x: between(one.x + reach.right - (w - beside - margin) / k, x, one.x - reach.left + (w - margin) / k),
      y: between(one.y + reach.down - (h - below - margin) / k, y, one.y - reach.up + (h - 34 - margin) / k), k,
    };
  };
  /** The largest zoom up to this one at which it fits the height of the map. */
  const zoomFor = (one: Trunk | Sub | Skill, most: number) => { const reach = reachOf(one, 0.62); return Math.min(most, Math.max(0.5, (pane.current!.clientHeight - 46 - taken().bottom) / (reach.up + reach.down))); };
  /** In the middle of what the buttons leave free. */
  const centred = (one: Trunk | Sub | Skill, least: number): View => { const { right, bottom } = taken(), k = zoomFor(one, Math.max(view.current.k, least)); return framed(one, { x: one.x + right / 2 / k, y: one.y + bottom / 2 / k, k }); };
  const homeView = (): View => {
    if (home.kind === "trunk") return framed(home, { x: home.x, y: home.y, k: zoomFor(home, 0.62) });
    // Around the part, so what belongs to it is in view too.
    const sub = subs.find((one) => one.key === home.key || one.skills.some((skill) => skill.key === home.key))!;
    return framed(home, { x: sub.x - (home.kind === "skill" && sideOf(home, trunks) === "left" ? 80 : 0), y: sub.y, k: zoomFor(home, 0.85) });
  };
  /** Where a choice wants to go. Worked out once the panel has taken its room, which changes the size of the map. */
  const aim = useRef<(() => View) | null>(null);
  /** The links followed in the panel, each with where the map stood, and what gets the focus once the next panel is there. */
  const trail = useRef<{ from: string; to: string; view: View }[]>([]), land = useRef<string | null>(null);

  const cells = spots.map((one): Torn => {
    const wide = one.kind !== "skill", look = wide ? lookOf(one) : lookAt(one, trunks);
    return { key: one.key, x: one.x, y: one.y, size: SIZE[one.kind], look, picked: picked === one.key, wait: one.kind === "trunk" ? 1.6 : 1, harm: look === "none" ? 0 : wide ? brokenOf(one) : { locked: 1, open: 0.75, now: 0.75 }[look as string] ?? 0 };
  });
  const whole = (one: Torn) => ["whole", "done", "again", "firm", "proven"].includes(one.look) && !one.harm;
  // Whole ones come last, so passing a skill does not reshuffle the tears of the others.
  const torn = [...cells.filter((one) => !whole(one)), ...cells.filter((one) => whole(one) && one.size !== SIZE.trunk).map((one) => ({ ...one, whole: true }))];
  const news = JSON.stringify(torn.map((one) => [one.key, one.look, one.harm, one.picked]));
  useEffect(() => {
    if (list) return;
    const box = pane.current!;
    tears.current = mountGlitch(paper.current!, isCalm, colours);
    tears.current.set(torn);
    if (closed && !sent) show({ x: closed.x, y: closed.y, k: Math.min(0.62, box.clientWidth / 560) });
    else if (healed && !sent) {
      // The parent, the part and its skills, all in view, clear of the buttons below.
      const all = [healed.trunk, healed.sub, ...healed.sub.skills], xs = all.map((one) => one.x), ys = all.map((one) => one.y);
      const [left, right, top, bottom] = [Math.min(...xs) - 140, Math.max(...xs) + 140, Math.min(...ys) - 60, Math.max(...ys) + 100];
      const k = Math.min(0.75, box.clientWidth / (right - left), (box.clientHeight - 60) / (bottom - top));
      show({ x: (left + right) / 2, y: (top + bottom) / 2 + 30 / k, k });
    } else show(homeView());
    size.current = { w: box.clientWidth, h: box.clientHeight };
    // Font swaps and viewport resizes should keep the current world centre.
    // Only an explicit panel change (layout effect below) anchors screen pixels.
    const resize = new ResizeObserver(() => {
      size.current = { w: box.clientWidth, h: box.clientHeight };
      show(view.current);
    });
    resize.observe(box);
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      cancelAnimationFrame(flight.current);
      // A mouse wheel moves in big upright steps and zooms. Two fingers on a trackpad slide the tree.
      const mouse = event.deltaMode !== 0 || (event.deltaX === 0 && Math.abs(event.deltaY) >= 100);
      if (event.ctrlKey || mouse) zoom(Math.exp(-event.deltaY * (mouse ? 0.0015 : 0.01)), event.clientX, event.clientY, follow);
      else follow({ ...view.current, x: view.current.x + event.deltaX / view.current.k, y: view.current.y + event.deltaY / view.current.k });
    };
    box.addEventListener("wheel", wheel, { passive: false });
    return () => { tears.current?.stop(); tears.current = null; resize.disconnect(); box.removeEventListener("wheel", wheel); cancelAnimationFrame(flight.current); };
    // Only when the tree comes on screen; later progress must not move it.
  }, [list]);

  useEffect(() => show(view.current), [guide?.key, show]);

  useEffect(() => tears.current?.set(torn), [news]);
  // Settings change the look of a still picture too.
  const { motion } = useSettings();
  useEffect(() => tears.current?.paint(), [motion]);
  useEffect(() => tears.current?.recolour(colours), [colours]);

  const chosen = useRef(spot);
  chosen.current = spot;
  useLayoutEffect(() => {
    settle();
    const one = chosen.current, wish = aim.current;
    aim.current = null;
    if (!pane.current || !one || !sent) return;
    // Otherwise the map stays where the hand left it, unless the panel opened over the skill just chosen.
    const to = wish?.() ?? (one.kind === "skill" ? framed(one, view.current, 20) : view.current);
    // Between reading the sizes and moving the map, since the panel may have to scroll for it.
    if (land.current !== null) {
      const about = pane.current?.parentElement?.querySelector(".about"), row = land.current && about?.querySelector<HTMLElement>(`[data-to="${land.current}"]`);
      (row || about?.querySelector<HTMLElement>("h2"))?.focus();
      land.current = null;
    }
    if (to.x !== view.current.x || to.y !== view.current.y || to.k !== view.current.k) fly(to);
  }, [picked, sent]);

  const fingers = useRef(new Map<number, { x: number; y: number }>()), moved = useRef(false), start = useRef({ x: 0, y: 0 });
  const down = (event: PointerEvent) => {
    if (event.button) return;
    cancelAnimationFrame(flight.current);
    if (!fingers.current.size) { moved.current = false; start.current = { x: event.clientX, y: event.clientY }; }
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };
  const move = (event: PointerEvent) => {
    const last = fingers.current.get(event.pointerId);
    if (!last) return;
    // Held back a little, so a tap that trembles is still a tap.
    if (!moved.current && fingers.current.size === 1 && Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) < 7) return;
    if (!moved.current) { moved.current = true; for (const id of fingers.current.keys()) pane.current!.setPointerCapture(id); }
    const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1], now = { x: event.clientX, y: event.clientY };
    const share = other ? 2 : 1, { x, y, k } = view.current;
    follow({ x: x - (now.x - last.x) / k / share, y: y - (now.y - last.y) / k / share, k });
    if (other) zoom(Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(last.x - other.x, last.y - other.y)), (now.x + other.x) / 2, (now.y + other.y) / 2, follow);
    fingers.current.set(event.pointerId, now);
  };
  const up = (event: PointerEvent) => { fingers.current.delete(event.pointerId); };

  /** Every way to choose goes through here, so the legend never stays open over what was chosen. */
  const choose = (one: Trunk | Sub | Skill, to: (() => View) | null, way: typeof trail.current = []) => { aim.current = to; trail.current = way; setLegend(false); setPicked(one.key); setSent((count) => count + 1); };
  const pick = (one: Trunk | Sub | Skill) => {
    if (moved.current) return;
    // From far off, a parent opens up. Up close, the tree stays where the hand left it.
    choose(one, one.kind !== "skill" || view.current.k < 0.5 ? () => centred(one, one.kind === "trunk" ? 0.62 : 0.85) : null);
  };
  /** From the panel: the tree moves along to what was named there. Back to where the link came from, the map and the focus are as they were left. */
  const goTo = (one: Trunk | Sub | Skill) => {
    moved.current = false;
    const way = trail.current, last = way.at(-1), back = last?.from === one.key && last.to === picked;
    land.current = back ? last.to : "";
    if (back) choose(one, () => framed(one, last.view), way.slice(0, -1));
    else choose(one, () => centred(one, one.kind === "trunk" ? 0.62 : 0.85), [...way, { from: picked!, to: one.key, view: view.current }]);
  };
  /** Arrow keys go to the closest skill that way. */
  const steer = (event: KeyboardEvent) => {
    if (event.key === "Escape") return legend ? setLegend(false) : setPicked(null);
    const way = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[event.key];
    if (!way) return;
    event.preventDefault();
    const here = spot ?? home;
    const best = spots.map((one) => { const dx = one.x - here.x, dy = one.y - here.y, along = dx * way[0] + dy * way[1], off = Math.abs(dx * way[1]) + Math.abs(dy * way[0]); return { one, along, cost: along + off * 2 }; })
      .filter(({ along, one }) => along > 20 && one !== here).sort((a, b) => a.cost - b.cost)[0]?.one;
    if (!best) return;
    choose(best, () => centred(best, 0.62));
    world.current!.querySelector<HTMLElement>(`[data-key="${best.key}"]`)?.focus({ preventScroll: true });
  };
  const centre = (by: number) => { const box = pane.current!.getBoundingClientRect(); zoom(by, box.left + box.width / 2, box.top + box.height / 2); };

  const button = (one: Trunk | Sub | Skill) => {
    const wide = one.kind !== "skill", look = wide ? lookOf(one) : lookAt(one, trunks);
    const count = one.kind === "skill" ? "" : one.kind === "sub" && one.state !== "learning" ? { ready: "siap ujian", whole: "lulus" }[one.state] : one.kind === "trunk" && one.mastery === 1 ? "dikuasai" : one.kind === "trunk" && one.ready ? "proyek" : `${one.passed}/${one.total}`;
    const name = one.kind === "skill" ? one.label ?? one.name : one.name, note = wide ? `. ${one.kind === "trunk" ? "Skill induk" : "Sub-induk"}` : `, ${noteOf({ ...one, state: look as Look })}`;
    const fresh = !wide && !!one.lesson && one.state !== "locked" && earlier.trunks.some((trunk) => trunk.subs.some((sub) => sub.skills.some((old) => old.key === one.key && old.state === "locked")));
    return (
      <button type="button" key={one.key} data-key={one.key} className={`node ${one.kind} ${css.node} ${css[one.kind] ?? ""}`} tabIndex={(picked ?? home.key) === one.key ? 0 : -1} aria-pressed={picked === one.key}
        // From far away the name is not drawn, and what is hidden is not read out either.
        aria-label={`${name}${count && ` ${count}`}${note}`} onFocus={event => event.currentTarget.style.setProperty("--up", labelScale(view.current.k))}
        data-distant={!wide && sent > 0 && focus && near.size > 0 && one !== focus && !near.has(one) || undefined} data-state={look} data-fresh={fresh || undefined} style={{ left: one.x, top: one.y, "--lag": `${(spots.indexOf(one) * 0.71) % 4.6}s` } as CSSProperties} onClick={() => pick(one)}>
        <Hex mark={one.mark} broken={wide ? brokenOf(one) : undefined} />
        {!wide && look !== "none" && <span className={css.badge} data-look={look}><Sign look={look} /></span>}
        <span className={`name ${css.name}`}>{name}{wide && <small>{count}</small>}</span>
        <span className="sr">{note}</span>
      </button>
    );
  };

  return (
    <div className={`map ${css.map}`} data-open={(!list && !!spot) || undefined} onPointerDownCapture={touch} onKeyDownCapture={touch} onWheelCapture={touch} onClickCapture={touch}>
      <Top><button type="button" className="help" onClick={() => setList(!list)}>{list ? "Lihat pohon" : "Versi teks"}</button><a href="#/">Menu</a></Top>
      <main>
        <h1 className="sr" aria-describedby={list ? undefined : "versi-teks"}>Skill tree</h1>
        {!list && <p id="versi-teks" className="sr">Ada versi teks. Tombolnya tepat sebelum judul ini.</p>}
        {list ? <List trunks={trunks} next={next} known={knownIn(all)} /> : <>
          <div className={`pane ${css.pane}`} ref={pane} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={steer}
            onClick={(event) => { if (!moved.current && !(event.target as Element).closest(".node,.tools,.pointer,#legend")) { setPicked(null); setLegend(false); } }}>
            <div className={`world ${css.world}`} ref={world}>
              <svg width="1" height="1" aria-hidden="true">
                {trunks.flatMap((to) => to.needs.map((id) => { const from = trunks.find((one) => one.id === id)!; return <line key={id + to.id} className={css.join} x1={from.x} y1={from.y} x2={to.x} y2={to.y} data-on={from.mastery >= 0.5 || undefined} />; }))}
                {trunks.flatMap((trunk) => trunk.subs.map((sub) => <line key={sub.key} className={css.limb} x1={trunk.x} y1={trunk.y} x2={sub.x} y2={sub.y} data-on={sub.passed > 0 || undefined} />))}
                {subs.flatMap((sub) => sub.skills.map((skill) => {
                  const on = !!skill.lesson && passed.has(skill.lesson.id);
                  return <line key={skill.key} className={css.twig} x1={sub.x} y1={sub.y} x2={skill.x} y2={skill.y} data-on={on || undefined} />;
                }))}
                {links.map(({ from, to, required }) => {
                  const direct = focus === from || focus === to;
                  const learned = (from.lesson && passed.has(from.lesson.id)) || (!required && to.lesson && passed.has(to.lesson.id));
                  if (!required && focus && !direct && !learned) return null;
                  const curve = routeBetween(from, to);
                  return <g key={from.key + to.key} className={css.link} data-extent={curve.extent.join(" ")} data-direct={direct || undefined}
                    data-learned={learned || undefined} data-required={required || undefined}>
                    <path d={curve.path} />
                    {required && curve.arrows.map((transform, i) => (
                      <g key={i} transform={transform}>
                        <g key={direct ? sent : 0} className={css.arrow}>
                          {direct && <path d={chevrons} transform="translate(-3 3)" fill="var(--signal)" />}
                          <path d={chevrons} />
                        </g>
                      </g>
                    ))}
                  </g>;
                })}
                {/* Beads on every joined line, and the light that runs along them towards the parent. */}
                {lines(trunks, passed).map(([from, to, kind]) => <line key={`b${from.key}${to.key}`} className={`${css.beads} ${css[kind] ?? ""}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />)}
                {lights.map(({ from, to, kind, turn, fresh }) => <line key={`l${sent}${from.key}${to.key}`} className={`light ${css.light} ${css[kind] ?? ""}`} data-once={fresh || undefined} pathLength={100} x1={from.x} y1={from.y} x2={to.x} y2={to.y} style={{ "--turn": turn } as CSSProperties} />)}
              </svg>
              <canvas ref={paper} className={`tears ${css.tears}`} aria-hidden="true" />
              {spots.map(button)}
              {stand && <div className={`guide-cat ${css.guideCat}`} data-on={stand.kind} data-side={sideOf(stand, trunks)} style={{ left: stand.x, top: stand.y }} aria-hidden="true">
                <span>{stand.kind === "trunk" ? "Kirim proyek" : stand.kind === "sub" ? "Ujian di sini" : passed.size || resumeAt(stand.lesson!) ? "Lanjut di sini" : "Mulai di sini"}</span>
                <img src={sapa} width="520" height="520" alt="" />
              </div>}
            </div>
            <button type="button" className={`pointer ${css.pointer}`} ref={pointer} hidden aria-label="Ke skill yang disarankan" onPointerDown={(event) => event.stopPropagation()} onClick={() => choose(home, homeView)}><i /></button>
            <Strip className={`status ${css.status}`} text={trunks.map((trunk) => `${trunk.name} ${trunk.passed}/${trunk.total}`).join(" /// ")} />
            <div className={`tools ${css.tools}`} onPointerDown={(event) => event.stopPropagation()}>
              <button type="button" aria-label="Perbesar" onClick={() => centre(1.35)}>+</button>
              <button type="button" aria-label="Perkecil" onClick={() => centre(1 / 1.35)}>-</button>
              <button type="button" onClick={() => fit()}>Semua</button>
              <button type="button" className={css.asks} aria-expanded={legend} aria-controls="legend" aria-label="Arti tanda" onClick={() => setLegend(!legend)}>Tanda</button>
            </div>
            <Legend open={legend} />
          </div>
          {spot && <About spot={spot} skills={skills} trunks={trunks} all={all} next={next} onPick={goTo} />}
        </>}
      </main>
    </div>
  );

  function fit() {
    const box = pane.current!, xs = skills.map((one) => one.x), ys = skills.map((one) => one.y);
    const [left, right, top, bottom] = [Math.min(...xs) - 90, Math.max(...xs) + 90, Math.min(...ys) - 60, Math.max(...ys) + 120];
    // The running status takes the top.
    const { right: beside, bottom: below } = taken(), above = 32, k = Math.min((box.clientWidth - beside) / (right - left), (box.clientHeight - below - above) / (bottom - top));
    fly({ x: (left + right) / 2 + beside / 2 / k, y: (top + bottom) / 2 + (below - above) / 2 / k, k });
  }
}

type Line = [from: Trunk | Sub | Skill, to: Trunk | Sub, kind: "twig" | "limb" | "join"];
/** The lines that carry something: from what was learned, inwards to what it feeds. */
const lines = (trunks: Trunk[], passed: Set<string>): Line[] => trunks.flatMap((trunk) => [
  ...trunk.subs.flatMap((sub): Line[] => [
    ...sub.skills.filter((skill) => skill.lesson && passed.has(skill.lesson.id)).map((skill): Line => [skill, sub, "twig"]),
    ...(sub.passed ? [[sub, trunk, "limb"] as Line] : []),
  ]),
  ...trunks.filter((to) => to.needs.includes(trunk.id) && trunk.mastery >= 0.5).map((to): Line => [trunk, to, "join"]),
]);
/**
 * Where light runs right now. A skill passed since the last visit sends it once,
 * all the way in. Choosing something sends it three times along what belongs to it.
 */
function currents(trunks: Trunk[], old: Set<string>, passed: Set<string>, picked: string | null) {
  const all = lines(trunks, passed), turn = { twig: 0, limb: 1, join: 2 };
  const isNew = (one: Trunk | Sub | Skill): boolean => (one.kind === "skill" ? !!one.lesson && passed.has(one.lesson.id) && !old.has(one.lesson.id) : one.kind === "sub" ? one.skills.some(isNew) : one.subs.some(isNew));
  const owns = (one: Trunk | Sub | Skill): boolean => one.key === picked || (one.kind === "trunk" ? one.subs.some(owns) : one.kind === "sub" && one.skills.some(owns));
  return all.filter(([from, to, kind]) => (picked === null ? isNew(from) && kind !== "join" : owns(from) || (kind !== "join" && to.key === picked) || (kind === "twig" && trunks.some((trunk) => trunk.key === picked && trunk.subs.some((sub) => sub === to)))))
    .map(([from, to, kind]) => ({ from, to, kind, turn: turn[kind], fresh: picked === null }));
}

/** Beside instead of on top, where a name or another skill sits right above. */
const sideOf = (one: Trunk | Sub | Skill, trunks: Trunk[]) => {
  if (one.kind === "trunk") return undefined;
  const trunk = trunks.find((trunk) => trunk.subs.some((sub) => sub.key === one.key || sub.skills.some((skill) => skill.key === one.key)))!;
  if (one.kind === "sub") return one.y < trunk.y ? "right" : undefined;
  const sub = trunk.subs.find((sub) => sub.skills.some((skill) => skill.key === one.key))!;
  return one.x < sub.x - 60 && one.y > sub.y ? "left" : one.y - sub.y > 80 ? "right" : undefined;
};

/** The one thing to do next, in words. */
const doorTo = (next: Next, started: boolean) => (next.kind === "lesson" ? `${started || resumeAt(next.lesson) ? "Lanjut" : "Mulai"}: ${next.lesson.name}` : next.kind === "exam" ? `Ikut ujian ${exams[next.part]!.name}` : `Kirim proyek ${tasks[next.trunk]!.name}`);
const listed = new Intl.ListFormat("id-ID");

/** The same tree in words, for those who would rather read or use a keyboard. */
const List = ({ trunks, next, known }: { trunks: Trunk[]; next?: Next; known: Set<string> }) => {
  const all = trunks.flatMap((trunk) => trunk.subs.flatMap((sub) => sub.skills));
  /** What a locked skill still waits for. */
  const missing = (skill: Skill) => listed.format(all.filter((other) => other.lesson && skill.lesson!.needs.includes(other.lesson.id) && !known.has(other.lesson.id)).map((other) => other.name));
  return (
    <div className={`listed ${css.listed}`}>
      {next && <a className={`go ${css.first}`} href={`#/${next.id}`}>{doorTo(next, known.size > 0)}</a>}
      {trunks.map((trunk) => (
        <section key={trunk.key} aria-labelledby={`l-${trunk.id}`}>
          <h2 id={`l-${trunk.id}`}>{trunk.name} <small>{trunk.passed}/{trunk.total}</small></h2>
          <div>{trunk.subs.map((sub) => (
            <div key={sub.key}>
              <h3>{sub.name}{sub.exam && <a href={`#/${examId(sub.id)}`}>{sub.state === "whole" ? "Lulus ujian" : sub.state === "ready" ? "Siap ujian" : "Ujian"}</a>}</h3>
              {sub.skills.some((skill) => skill.lesson)
                ? <ul className={css.rows}>{sub.skills.map((skill) => {
                  const look = lookAt(skill, trunks);
                  return <li key={skill.key} data-look={look}><span className={css.badge} data-look={look}><Sign look={look} /></span>{skill.lesson && look !== "locked" ? <a href={`#/${skill.lesson.id}`}>{skill.name}</a> : <span>{skill.name}</span>}<small>{look === "locked" ? `Terkunci, butuh ${missing(skill)}` : noteOf({ ...skill, state: look })}</small></li>;
                })}</ul>
                // Nothing here can be opened yet, so it takes one line instead of a row for each.
                : <p className={css.soon}>Segera hadir: {listed.format(sub.skills.map((skill) => skill.name))}.</p>}
            </div>
          ))}</div>
        </section>
      ))}
    </div>
  );
};
