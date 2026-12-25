/** The cascade check has to find the kinds of change that got past the picture comparison in V08, and stay quiet on a clean move. */
import { expect, test } from "bun:test";
const { compare, media, sameElements, sizeClasses, where } = require("./winners.cjs");

type Rule = { sel?: string; pseudo?: string; media?: string[]; container?: string[]; layer?: number; weight?: number; decls: [string, string, number?][] };
/** A recording of one view. `match` lists, per element, the rules that fit it, as `rule` or `rule:state`. */
const recording = (rules: Rule[], match: string[][], inline: string[] = []) => {
  const ids = (list: string[]) => list.map((one) => { const [rule, state] = one.split(":"); return Number(rule) * 5 + (state === undefined ? 0 : ["", "hover", "focus", "active"].indexOf(state) + 1); }).join(",");
  return {
    tables: { t: { rules: rules.map((rule, decl) => ({ pseudo: rule.pseudo ?? "", media: rule.media ?? [], container: rule.container ?? [], layer: rule.layer ?? 0, weight: rule.weight ?? 1000, decl })), decls: rules.map((rule) => rule.decls.map(([prop, text, important]) => [prop, text, important ?? 0])), frames: {} } },
    views: [{ id: "layar", table: "t", who: match.map((_, i) => `div.${i}`), sets: match.map(ids), of: match.map((_, i) => i), inlines: match.map((_, i) => inline[i] ?? ""), inline: match.map((_, i) => i) }],
  };
};
const labels = (before: unknown, after: unknown) => compare(before, after).groups.map((group: { label: string; where: string }) => `${group.label} {${group.where}}`);

test("moving a rule without changing who wins is no difference", () => {
  const before = recording([{ decls: [["gap", "8px"]] }, { decls: [["color", "red"]] }], [["0", "1"], ["1"]]);
  const after = recording([{ decls: [["color", "red"]] }, { decls: [["gap", "8px"]] }], [["1", "0"], ["0"]]);
  expect(labels(before, after)).toEqual([]);
});

test("a shared rule that moves into a layer loses to a module", () => {
  const module = { decls: [["gap", "8px"]] as [string, string][] }, shared = { decls: [["gap", "12px"]] as [string, string][] };
  // Before, both are unlayered and the shared rule comes later.
  expect(labels(recording([module, shared], [["0", "1"]]), recording([{ ...shared, layer: 2 }, module], [["0", "1"]]))).toEqual(["div.0 | gap: 12px -> 8px {lebar berapa pun, tinggi berapa pun}"]);
});

test("a media rule that ends up before the plain rule stops winning, only at the sizes it covers", () => {
  const plain = { decls: [["position", "sticky"]] as [string, string][] }, narrow = { media: ["(max-width: 699px) and (max-height: 479px)"], decls: [["position", "static"]] as [string, string][] };
  expect(labels(recording([plain, narrow], [["0", "1"]]), recording([narrow, plain], [["0", "1"]]))).toEqual(["div.0 | position: static -> sticky {lebar –699, tinggi –479}"]);
});

test("a state is compared by itself, and :not(:hover) counts while nothing is hovered", () => {
  const rules = [{ decls: [["color", "blue"]] as [string, string][] }, { weight: 2000, decls: [["color", "red"]] as [string, string][] }];
  // The second rule is `:not(:hover)` before and `:hover` after.
  expect(labels(recording(rules, [["0", "1:", "1:focus"]]), recording(rules, [["0", "1:hover", "1:active"]])).sort()).toEqual([
    "div.0 | color [active]: blue -> red {lebar berapa pun, tinggi berapa pun}", "div.0 | color [focus]: red -> blue {lebar berapa pun, tinggi berapa pun}",
    "div.0 | color [hover]: blue -> red {lebar berapa pun, tinggi berapa pun}", "div.0 | color: red -> blue {lebar berapa pun, tinggi berapa pun}",
  ]);
});

test("a rule inside @container is held against what it would beat", () => {
  const base = { decls: [["display", "grid"]] as [string, string][] }, inside = { container: ["(min-width: 56rem)"], decls: [["display", "flex"]] as [string, string][] };
  expect(labels(recording([base, inside], [["0", "1"]]), recording([base, inside], [["0", "1"]]))).toEqual([]);
  expect(labels(recording([base, inside], [["0", "1"]]), recording([inside, base], [["0", "1"]]))).toEqual(["div.0 | display: [@container (min-width: 56rem): flex] grid -> grid {lebar berapa pun, tinggi berapa pun}"]);
});

test("!important turns the layers around, and an inline style beats all but !important", () => {
  const low = { layer: 1, decls: [["transition", "none", 1]] as [string, string, number][] }, high = { decls: [["transition", "all 1s", 1]] as [string, string, number][] };
  expect(labels(recording([low, high], [["0", "1"]]), recording([{ ...low, layer: 0 }, { ...high, layer: 1 }], [["0", "1"]]))).toEqual(["div.0 | transition: none -> all 1s {lebar berapa pun, tinggi berapa pun}"]);
  const rule = [{ decls: [["width", "10px"]] as [string, string][] }];
  expect(labels(recording(rule, [["0"]], ["width"]), recording(rule, [["0"]]))).toEqual(["div.0 | style=\"\" menyetel width -> - {}", "div.0 | width: (inline) -> 10px {lebar berapa pun, tinggi berapa pun}"]);
});

test("a colour that became a token is the same, unless something below the root sets that token too", () => {
  const raw = [{ decls: [["--bright", "rgb(185, 255, 255)"]] as [string, string][] }, { decls: [["color", "rgb(185, 255, 255)"]] as [string, string][] }];
  const token = [raw[0]!, { decls: [["color", "var(--bright)"]] as [string, string][] }];
  expect(labels(recording(raw, [["0"], ["1"]]), recording(token, [["0"], ["1"]]))).toEqual([]);
  const local = [...token, { decls: [["--bright", "black"]] as [string, string][] }];
  expect(labels(recording([...raw, local[2]!], [["0"], ["1", "2"]]), recording(local, [["0"], ["1", "2"]]))).toEqual(["div.1 | color: rgb(185, 255, 255) -> var(--bright) {lebar berapa pun, tinggi berapa pun}"]);
});

test("a token only one build has is named and not counted, but one that is gone and still asked for is a difference", () => {
  const use = { decls: [["color", "var(--old)"]] as [string, string][] }, old = { decls: [["--old", "red"]] as [string, string][] }, fresh = { decls: [["--fresh", "blue"]] as [string, string][] };
  const added = compare(recording([old, use], [["0"], ["1"]]), recording([old, use, fresh], [["0", "2"], ["1"]]));
  expect([added.groups, added.tokens]).toEqual([[], ["+--fresh"]]);
  const unused = compare(recording([old, fresh], [["0", "1"]]), recording([fresh], [["0"]]));
  expect([unused.groups, unused.tokens]).toEqual([[], ["---old"]]);
  expect(labels(recording([old, use], [["0"], ["1"]]), recording([use], [[], ["0"]]))).toEqual(["div.0 | --old: red -> - {lebar berapa pun, tinggi berapa pun}"]);
});

test("a value written another way is left for the browser to judge", () => {
  const root = { decls: [["--glow", "#b9ffff"]] as [string, string][] };
  const found = compare(recording([root, { decls: [["box-shadow", "rgb(185, 255, 255) 0px 0px 0px 4px"]] }], [["0"], ["1"]]), recording([root, { decls: [["box-shadow", "0 0 0 4px var(--glow)"]] }], [["0"], ["1"]]));
  expect(found.unsure.map((one: { prop: string; from: string; to: string }) => [one.prop, one.from, one.to])).toEqual([["box-shadow", "rgb(185, 255, 255) 0px 0px 0px 4px", "0 0 0 4px #b9ffff"]]);
  found.drop(found.unsure.map((one: { key: string }) => one.key));
  expect(found.groups).toEqual([]);
});

test("what can never be seen is counted and not listed", () => {
  const dot = { decls: [["width", "10px"]] as [string, string][] }, none = { decls: [["display", "none"]] as [string, string][] }, gap = { decls: [["row-gap", "8px"]] as [string, string][] }, flex = { decls: [["display", "flex"]] as [string, string][] };
  // An element that is display:none in both builds, and one inside it.
  const inside = (rules: Rule[], match: string[][]) => { const made = recording(rules, match); Object.assign(made.views[0]!, { up: [-1, 0], off: [0, 0] }); return made; };
  const hidden = compare(inside([none, dot], [["0"], ["1"]]), inside([none], [["0"], []]));
  expect([hidden.groups.length, hidden.moot]).toEqual([0, 1]);
  // The hidden attribute and a closed dialog count the same, unless a rule shows the element after all.
  const off = (rules: Rule[], match: string[][]) => { const made = recording(rules, match); Object.assign(made.views[0]!, { up: [-1], off: [1] }); return made; };
  expect(compare(off([dot], [["0"]]), off([dot], [[]])).groups.length).toBe(0);
  expect(labels(off([dot, flex], [["0", "1"]]), off([flex], [["0"]]))).toEqual(["div.0 | width: 10px -> - {lebar berapa pun, tinggi berapa pun}"]);
  // A gap where nothing is laid out, and the same gap on a flex box.
  expect(compare(recording([gap], [["0"]]), recording([gap], [[]])).groups.length).toBe(0);
  expect(labels(recording([gap, flex], [["0", "1"]]), recording([flex], [["0"]]))).toEqual(["div.0 | row-gap: 8px -> - {lebar berapa pun, tinggi berapa pun}"]);
  // The colour of a border that has no style, on a box the browser gives no border of its own.
  const tint = { decls: [["border-top-color", "red"]] as [string, string][] }, solid = { decls: [["border-top-style", "solid"]] as [string, string][] };
  expect(compare(recording([tint], [["0"]]), recording([tint], [[]])).groups.length).toBe(0);
  expect(labels(recording([tint, solid], [["0", "1"]]), recording([solid], [["0"]]))).toEqual(["div.0 | border-top-color: red -> - {lebar berapa pun, tinggi berapa pun}"]);
  // A ::before that has no content in either build.
  const before = { pseudo: "before", decls: [["color", "red"]] as [string, string][] }, content = { pseudo: "before", decls: [["content", "\"x\""]] as [string, string][] };
  expect(compare(recording([before], [["0"]]), recording([before], [[]])).groups.length).toBe(0);
  expect(labels(recording([before, content], [["0", "1"]]), recording([content], [["0"]]))).toEqual(["div.0::before | color: red -> - {lebar berapa pun, tinggi berapa pun}"]);
});

test("a value that may be the initial one is left for the browser, but not for a property that is inherited", () => {
  const found = compare(recording([{ decls: [["padding-top", "0px"], ["color", "black"]] }], [["0"]]), recording([{ decls: [["z-index", "1"]] }], [[]]));
  expect(found.unsure.map((one: { prop: string; from: string; to: string }) => [one.prop, one.from, one.to])).toEqual([["padding-top", "0px", "-"]]);
  expect(found.groups.map((group: { label: string }) => group.label).sort()).toEqual(["div.0 | color: black -> -", "div.0 | padding-top: 0px -> -"]);
});

test("when elements are added, the ones both builds have are still compared, and the screen is named", () => {
  const rules = [{ decls: [["color", "red"]] }, { decls: [["color", "blue"]] }];
  const named = (made: ReturnType<typeof recording>, who: string[]) => { made.views[0]!.who = who; return made; };
  const before = named(recording(rules, [["0"], ["0"], ["0"]]), ["div.a", "p.b", "p.c"]), after = named(recording(rules, [["0"], ["0"], ["0"], ["1"]]), ["div.a", "span.new", "p.b", "p.c"]);
  const found = compare(before, after);
  expect([found.problems, found.reshaped, found.elements]).toEqual([[], ["layar: 3 elemen jadi 4, 3 dicocokkan; tidak dibandingkan: span.new"], 3]);
  // p.c is told something else in the second build: found although it moved one place down.
  expect(labels(before, named(recording(rules, [["0"], ["0"], ["0"], ["1"]]), ["div.a", "span.new", "p.b", "p.c"]))).toEqual(["p.c | color: red -> blue {lebar berapa pun, tinggi berapa pun}"]);
  expect(sameElements(["a", "b", "c", "d"], ["a", "x", "c", "y", "d"])).toEqual({ pairs: [[0, 0], [2, 2], [3, 4]], alone: ["b", "x", "y"] });
  // One element is put in and its neighbour gets another class: the neighbour is still the same element.
  expect(sameElements(["div.a", "b.name", "p.c"], ["div.a", "p.baru", "b.name name", "p.c"])).toEqual({ pairs: [[0, 0], [1, 2], [2, 3]], alone: ["p.baru"] });
  const renamed = compare(named(recording(rules, [["0"], ["0"], ["0"]]), ["div.a", "b.name", "p.c"]), named(recording(rules, [["0"], ["0"], ["1"], ["0"]]), ["div.a", "p.baru", "b.name name", "p.c"]));
  expect(renamed.groups.map((group: { label: string }) => group.label)).toEqual(["b.name | color: red -> blue"]);
  expect(renamed.reshaped).toEqual(["layar: 3 elemen jadi 4, 3 dicocokkan; tidak dibandingkan: p.baru"]);
  const one = recording(rules, [["0"]]);
  expect(compare(one, { ...one, views: [] }).lone).toEqual(["layar: hanya ada sebelum"]);
});

test("a rule that changed and fits no element on any screen is named, since nothing proves it", () => {
  const table = (rules: { text: string; media?: string[]; decls: [string, string][] }[], match: string[][]) => { const made = recording(rules, match); made.tables.t.rules.forEach((rule: { text?: string }, i: number) => { rule.text = rules[i]!.text; }); return made; };
  const seen = { text: ".form", decls: [["gap", "8px"]] as [string, string][] }, dead = { text: ".tease", media: ["(max-width: 699px)"], decls: [["gap", "8px"]] as [string, string][] };
  // The unused rule moved: nothing to say. Its value changed: named. A changed rule that does fit an element shows up as a difference instead.
  expect(compare(table([seen, dead], [["0"]]), table([dead, seen], [["1"]])).unproven).toEqual({ changed: [], removed: [] });
  expect(compare(table([seen, dead], [["0"]]), table([seen, { ...dead, decls: [["gap", "9px"]] }], [["0"]])).unproven).toEqual({ changed: ["@media (max-width: 699px) .tease"], removed: [] });
  expect(compare(table([seen], [["0"]]), table([{ ...seen, decls: [["gap", "9px"]] }], [["0"]])).unproven).toEqual({ changed: [], removed: [] });
  // Taken out altogether, and no screen ever showed it: said, because nothing else would.
  expect(compare(table([seen, dead], [["0"]]), table([seen], [["0"]])).unproven).toEqual({ changed: [], removed: ["@media (max-width: 699px) .tease"] });
  expect(compare(table([seen, dead], [["0", "1"]]), table([seen], [["0"]])).unproven.removed).toEqual([]);
});

test("two animations with one name are both kept", () => {
  const frames = (list: [string, string][]) => { const made = recording([{ decls: [["color", "red"]] }], [["0"]]); (made.tables.t as { frames: unknown }).frames = list; return made; };
  expect(labels(frames([["turn", "a"], ["turn", "b"]]), frames([["turn", "b"], ["turn", "a"]]))).toEqual([]);
  expect(labels(frames([["turn", "a"], ["turn", "b"]]), frames([["turn", "a"], ["turn", "c"]]))).toEqual(["@keyframes turn: berubah {}"]);
});

test("a missing declaration is judged on the element's own tag, and never excused on a form field", () => {
  const reset = [{ decls: [["padding-top", "0px"]] }], none = [{ decls: [["z-index", "1"]] }];
  const tags = (who: string) => { const [a, b] = [recording(reset, [["0"]]), recording(none, [[]])]; a.views[0]!.who = [who]; b.views[0]!.who = [who]; return compare(a, b).unsure.map((one: { tag: string }) => one.tag); };
  expect([tags("button.textlink"), tags("div.x"), tags("input.field")]).toEqual([["button"], ["div"], []]);
});

test("media queries: lists, ranges, and one screen of every kind they can tell apart", () => {
  const env = (w: number, h: number) => ({ w, h, calm: false, touch: false });
  expect(media("(min-width: 700px), (max-height: 480px) and (min-width: 480px)").test(env(500, 400))).toBe(true);
  expect(media("(min-width: 700px), (max-height: 480px) and (min-width: 480px)").test(env(500, 500))).toBe(false);
  expect(media("(width >= 700px)").test(env(700, 1))).toBe(true);
  expect(media("(hover: none)").test({ ...env(1, 1), touch: true })).toBe(true);
  expect([media("(max-width: 19em)").test(env(304, 1)), media("(max-width: 19em)").test(env(305, 1))]).toEqual([true, false]);
  expect(media("(forced-colors: active)").test(env(1, 1))).toBe(false);
  expect(() => media("(prefers-color-scheme: dark)")).toThrow("belum dikenal");
  const grid = sizeClasses(["(max-width: 699px)", "(min-width: 700px)"]);
  // Narrow, wide, and the half pixel between them where neither holds.
  expect(grid.classes.length).toBe(3);
  expect(where(grid.classes, [0])).toBe("lebar –699, tinggi berapa pun");
  expect(where(grid.classes, [1])).toBe("lebar di antara 699 dan 700, tinggi berapa pun");
});
