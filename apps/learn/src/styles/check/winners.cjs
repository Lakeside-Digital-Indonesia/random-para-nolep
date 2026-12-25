/**
 * Which declaration wins for every element, at every screen size a media query can tell apart. Nothing is drawn.
 * The browser only says which rules fit which element (cascade.cjs). The rest is worked out here, so it can be tested without one.
 */
const STATES = ["", "hover", "focus", "active"];
/** Rules outside every layer beat the layered ones. */
const UNLAYERED = 1e6;

/** Only say something when the box lays out its children. */
const FOR_CHILDREN = /^(row-gap|column-gap|align-items|align-content|justify-items|justify-content|flex-wrap|flex-direction|grid-(template|auto).*)$/;
/** Not handed down from the parent, so leaving one out means its initial value. Anything not listed is kept as a difference. */
const OWN = /^(background|border(?!-collapse|-spacing)|padding|margin|inset|top$|right$|bottom$|left$|width$|height$|min-|max-|display$|position$|flex|grid|gap$|row-gap$|column-gap$|align-|justify-|place-|order$|overflow|opacity$|transform|transition|animation|box-shadow$|box-sizing$|outline|z-index$|content$|float$|clear$|vertical-align$|text-decoration|text-overflow$|object-|aspect-ratio$|filter$|backdrop-filter$|mask|-webkit-mask|clip-path$|mix-blend-mode$|isolation$|appearance$|resize$|scroll-|overscroll-|touch-action$|will-change$|contain|translate$|rotate$|scale$|table-layout$)/;

/** The browser gives these a border of their own, so a missing border-style does not mean none. */
const FRAMED = /^(button|input|select|textarea|fieldset|hr|iframe|table|td|th|img)\./;

/** Splits at `by` outside brackets and quotes. */
function splitTop(text, by) {
  const parts = [];
  let depth = 0, quote = "", part = "";
  for (const char of text) {
    if (quote) { if (char === quote) quote = ""; }
    else if (char === '"' || char === "'") quote = char;
    else if ("([".includes(char)) depth++;
    else if (")]".includes(char)) depth--;
    if (char === by && !depth && !quote) { parts.push(part); part = ""; } else part += char;
  }
  parts.push(part);
  return parts.map((one) => one.trim()).filter(Boolean);
}

/** One `(feature)` of a media query. An unknown one throws, so a new kind of query cannot pass unseen. */
function feature(text) {
  const raw = text.trim();
  if (/^(only\s+)?(screen|all)$/.test(raw)) return { test: () => true, edges: [] };
  // An em in a media query is the letter size of the browser, and that is 16 px where this looks.
  const inner = raw.replace(/^\(\s*|\s*\)$/g, "").replace(/([\d.]+)r?em\b/g, (_, size) => `${+(size * 16).toFixed(3)}px`);
  const side = (name) => (name === "width" ? "w" : "h"), over = { "<=": (a, b) => a <= b, ">=": (a, b) => a >= b, "<": (a, b) => a < b, ">": (a, b) => a > b };
  let m;
  if ((m = inner.match(/^(min|max)-(width|height)\s*:\s*([\d.]+)px$/))) { const axis = side(m[2]), at = +m[3]; return { test: m[1] === "min" ? (env) => env[axis] >= at : (env) => env[axis] <= at, edges: [[axis, at]] }; }
  if ((m = inner.match(/^(width|height)\s*(<=|>=|<|>)\s*([\d.]+)px$/))) { const axis = side(m[1]), at = +m[3], fits = over[m[2]]; return { test: (env) => fits(env[axis], at), edges: [[axis, at]] }; }
  if ((m = inner.match(/^([\d.]+)px\s*(<=|<)\s*(width|height)\s*(<=|<)\s*([\d.]+)px$/))) { const axis = side(m[3]), low = +m[1], high = +m[5], a = over[m[2]], b = over[m[4]]; return { test: (env) => a(low, env[axis]) && b(env[axis], high), edges: [[axis, low], [axis, high]] }; }
  if ((m = inner.match(/^(width|height)\s*:\s*([\d.]+)px$/))) { const axis = side(m[1]), at = +m[2]; return { test: (env) => env[axis] === at, edges: [[axis, at]] }; }
  if ((m = inner.match(/^prefers-reduced-motion\s*:\s*(reduce|no-preference)$/))) return { test: m[1] === "reduce" ? (env) => env.calm : (env) => !env.calm, edges: [], calm: true };
  if ((m = inner.match(/^(any-)?hover\s*:\s*(hover|none)$/))) return { test: m[2] === "none" ? (env) => env.touch : (env) => !env.touch, edges: [], touch: true };
  if ((m = inner.match(/^(any-)?pointer\s*:\s*(fine|coarse)$/))) return { test: m[2] === "coarse" ? (env) => env.touch : (env) => !env.touch, edges: [], touch: true };
  if ((m = inner.match(/^orientation\s*:\s*(portrait|landscape)$/))) return { test: m[1] === "portrait" ? (env) => env.h >= env.w : (env) => env.w > env.h, edges: [] };
  // Never on while recording. tests/semua-layar.cjs opens the screens with it on.
  if ((m = inner.match(/^forced-colors\s*:\s*(active|none)$/))) return { test: () => m[1] === "none", edges: [] };
  throw new Error(`Media query yang belum dikenal pemeriksa kaskade: ${raw}. Tambahkan ke feature() di winners.cjs.`);
}

/** A whole media query list. `env` is { w, h, calm, touch }. */
function media(text) {
  const lists = splitTop(text, ",").map((one) => one.split(/\s+and\s+/).map(feature));
  const parts = lists.flat();
  return { test: (env) => lists.some((all) => all.every((one) => one.test(env))), edges: parts.flatMap((one) => one.edges), calm: parts.some((one) => one.calm), touch: parts.some((one) => one.touch) };
}

/**
 * Every screen a set of media queries can tell apart, one of each kind. Half pixels are in, because a phone with a
 * fractional scale can sit between max-width:699px and min-width:700px.
 */
function sizeClasses(texts) {
  const queries = texts.map(media), points = { w: new Set([200, 4000]), h: new Set([200, 3000]) };
  for (const query of queries) for (const [axis, at] of query.edges) for (const near of [-1, -0.5, 0, 0.5, 1]) if (at + near > 0) points[axis].add(at + near);
  const flags = (on) => (on ? [false, true] : [false]), classes = [], known = new Map();
  for (const calm of flags(queries.some((one) => one.calm))) for (const touch of flags(queries.some((one) => one.touch))) for (const w of [...points.w].sort((a, b) => a - b)) for (const h of [...points.h].sort((a, b) => a - b)) {
    const env = { w, h, calm, touch }, bits = queries.map((one) => (one.test(env) ? "1" : "0")).join("");
    let at = known.get(bits);
    if (at === undefined) { at = classes.push({ bits, calm, touch, w: [w, w], h: [h, h] }) - 1; known.set(bits, at); }
    const one = classes[at];
    one.w = [Math.min(one.w[0], w), Math.max(one.w[1], w)]; one.h = [Math.min(one.h[0], h), Math.max(one.h[1], h)];
  }
  return { classes, truth: new Map(texts.map((text, i) => [text, classes.map((one) => one.bits[i] === "1")])) };
}

/** Where a difference shows, in words. */
function where(classes, picked) {
  const some = picked.map((at) => classes[at]), span = (axis, top) => {
    const low = Math.min(...some.map((one) => one[axis][0])), high = Math.max(...some.map((one) => one[axis][1]));
    // Only between two whole pixels, which a phone with a fractional scale can have.
    if (low === high && low % 1) return `di antara ${Math.floor(low)} dan ${Math.ceil(low)}`;
    return low <= 200 && high >= top ? "berapa pun" : `${low <= 200 ? "" : low}–${high >= top ? "" : high}`;
  };
  return [`lebar ${span("w", 4000)}`, `tinggi ${span("h", 3000)}`, ...(some.every((one) => one.calm) ? ["gerak dikurangi"] : []), ...(some.every((one) => one.touch) ? ["layar sentuh"] : [])].join(", ");
}

/** Size classes for one set of media queries. A property is only held against the queries its own rules stand in, so the classes stay few. */
const grids = new Map();
function gridFor(texts) {
  const key = texts.join("\u0000");
  if (!grids.has(key)) grids.set(key, sizeClasses(texts));
  return grids.get(key);
}

/** Prepares one recording: every rule with its strength, in the order of the page. */
function sideOf(recording) {
  const tables = new Map();
  for (const [key, table] of Object.entries(recording.tables)) tables.set(key, { ...table, rules: table.rules.map((rule, order) => ({ ...rule, order, layer: rule.layer || UNLAYERED })), memo: new Map() });
  return { tables, views: new Map(recording.views.map((view) => [view.id, view])) };
}

/** The declarations that reach one element, per `pseudo/property`, strongest first. */
function listsOf(table, set, inline) {
  const key = `${set}|${inline}`;
  if (table.memo.has(key)) return table.memo.get(key);
  const lists = new Map(), own = new Set(inline ? inline.split(",") : []);
  for (const id of set ? set.split(",") : []) {
    const rule = table.rules[Math.floor(id / 5)], state = (id % 5) - 1;
    for (const [prop, text, important] of table.decls[rule.decl]) {
      const name = `${rule.pseudo}/${prop}`;
      if (!lists.has(name)) lists.set(name, { list: [], inlined: !rule.pseudo && own.has(prop) });
      lists.get(name).list.push({ rule, state, text, important, rank: [important, important ? -rule.layer : rule.layer, rule.weight, rule.order] });
    }
  }
  const stronger = (a, b) => b.rank[0] - a.rank[0] || b.rank[1] - a.rank[1] || b.rank[2] - a.rank[2] || b.rank[3] - a.rank[3];
  for (const one of lists.values()) {
    one.list.sort(stronger);
    one.media = [...new Set(one.list.flatMap((item) => item.rule.media))];
    one.states = one.list.some((item) => item.state >= 0);
    one.fixed = !one.media.length && !one.states ? chain(one, 0, null, 0) : null;
  }
  table.memo.set(key, lists);
  return lists;
}

/**
 * What wins in one state and size class. An inline style beats every rule that is not !important. A rule inside
 * @container cannot be decided here, so it is kept in front of what it would beat: two builds with the same chain
 * agree whatever size the container has.
 */
function chain(entry, state, grid, at) {
  if (!entry) return "-";
  if (entry.fixed != null) return entry.fixed;
  let text = "";
  for (const one of entry.list) {
    if (entry.inlined && !one.important) return `${text}(inline)`;
    if ((one.state >= 0 && one.state !== state) || !one.rule.media.every((query) => grid.truth.get(query)[at])) continue;
    if (one.rule.container.length) { text += `[@container ${one.rule.container.join(" & ")}: ${one.text}] `; continue; }
    return text + one.text;
  }
  return `${text}${entry.inlined ? "(inline)" : "-"}`;
}

/** Every place where one property of two elements is told something different: { state, from, to, at: [size classes] }. */
function differ(x, y, grid, change = (text) => text) {
  const found = new Map(), states = x?.states || y?.states ? [0, 1, 2, 3] : [0];
  for (const state of states) for (let at = 0; at < grid.classes.length; at++) {
    const from = change(chain(x, state, grid, at), 0, at), to = change(chain(y, state, grid, at), 1, at);
    if (from === to) continue;
    const key = `${state}\u0000${from}\u0000${to}`;
    if (!found.has(key)) found.set(key, { state: states.length === 1 ? -1 : state, from, to, at: [] });
    found.get(key).at.push(at);
  }
  return [...found.values()];
}

/** All differences between two elements, each with the size classes it was held on. */
function differences(a, b) {
  const found = [];
  for (const name of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(name), y = b.get(name);
    if (x?.fixed != null && y?.fixed != null && x.fixed === y.fixed) continue;
    const grid = gridFor([...new Set([...(x?.media ?? []), ...(y?.media ?? [])])].sort());
    for (const one of differ(x, y, grid)) found.push({ ...one, name, grid });
  }
  return found;
}

/** Custom properties that an element below the root sets itself, so the root's value says nothing about them. */
function setBelowRoot(table, view) {
  const names = new Set();
  for (const set of new Set(view.of.slice(1).map((at) => view.sets[at]))) for (const id of set ? set.split(",") : []) for (const [prop] of table.decls[table.rules[Math.floor(id / 5)].decl]) if (prop.startsWith("--")) names.add(prop);
  return names;
}

/** Puts the root's value in place of var(--name), so a colour that became a token still counts as the same. */
function withTokens(text, root, grid, at, blocked) {
  for (let turn = 0; turn < 6 && text.includes("var("); turn++) {
    const next = text.replace(/var\(\s*(--[\w-]+)\s*\)/g, (all, name) => {
      const now = blocked.has(name) ? "-" : chain(root.get(`/${name}`), 0, grid, at);
      return /^\[@container|\(inline\)$|^-$/.test(now) ? all : now;
    });
    if (next === text) break;
    text = next;
  }
  return text;
}

/**
 * Holds two recordings against each other. `groups` are the differences, the most frequent first. `unsure` are those
 * that only differ in how a value is written once tokens are filled in; a browser has to say whether they parse the same.
 */
function compare(before, after) {
  const A = sideOf(before), B = sideOf(after);
  const problems = [...(before.problems ?? []).map((one) => `sebelum: ${one}`), ...(after.problems ?? []).map((one) => `sesudah: ${one}`)], groups = new Map(), memo = new Map();
  let views = 0, elements = 0, moot = 0;
  // A token only one build knows changes nothing by itself, unless the new build still asks for one that is gone.
  const texts = (recording) => Object.values(recording.tables).flatMap((table) => table.decls.flat()), named = (recording) => new Set(texts(recording).map(([prop]) => prop).filter((prop) => prop.startsWith("--")));
  const [was, now] = [named(before), named(after)], asked = new Set(texts(after).flatMap(([, text]) => [...text.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]))), added = new Set(), gone = new Set();
  const oneSided = (prop) => { if (!prop.startsWith("--")) return false; if (!was.has(prop)) { added.add(prop); return true; } if (!now.has(prop) && !asked.has(prop)) { gone.add(prop); return true; } return false; };
  const note = (label, resolved, view, place) => {
    const key = `${label}\u0000${resolved ?? ""}`;
    if (!groups.has(key)) groups.set(key, { label, resolved, count: 0, where: new Set(), views: new Set() });
    const group = groups.get(key);
    group.count++; group.views.add(view);
    if (place) group.where.add(place);
  };
  const reshaped = [], lone = [];
  for (const id of new Set([...A.views.keys(), ...B.views.keys()])) {
    const a = A.views.get(id), b = B.views.get(id);
    if (!a || !b) { lone.push(`${id}: hanya ada ${a ? "sebelum" : "sesudah"}`); continue; }
    const { pairs, alone } = sameElements(a.who, b.who);
    if (a.of.length !== b.of.length) reshaped.push(`${id}: ${a.of.length} elemen jadi ${b.of.length}, ${pairs.length} dicocokkan${alone.length ? `; tidak dibandingkan: ${alone.slice(0, 6).join(", ")}${alone.length > 6 ? `, +${alone.length - 6}` : ""}` : ""}`);
    views++; elements += pairs.length;
    const ta = A.tables.get(a.table), tb = B.tables.get(b.table);
    let roots = null, blocked = null;
    const unseen = [];
    for (const [i, j] of pairs) {
      const sa = a.sets[a.of[i]], sb = b.sets[b.of[j]], ia = a.inlines[a.inline[i]], ib = b.inlines[b.inline[j]], key = `${a.table}|${sa}|${ia}\u0000${b.table}|${sb}|${ib}`, la = listsOf(ta, sa, ia), lb = listsOf(tb, sb, ib);
      let found = memo.get(key);
      if (!found) memo.set(key, (found = differences(la, lb)));
      // Never drawn in either build, whatever the screen: display:none, the hidden attribute, a closed dialog, or inside one of those.
      const shows = (lists, off) => { const display = lists.get("/display"); return display ? display.fixed !== "none" : !off; }, always = (name, test) => [la, lb].every((lists) => { const one = lists.get(name); return one ? one.fixed != null && test(one.fixed) : test("-"); });
      unseen[i] = unseen[a.up?.[i] ?? -1] || (!shows(la, a.off?.[i]) && !shows(lb, b.off?.[j]));
      if (unseen[i]) { moot += found.length; continue; }
      if (ia !== ib) note(`${a.who[i]} | style="" menyetel ${ia || "-"} -> ${ib || "-"}`, null, id, "");
      for (const one of found) {
        const [pseudo, prop] = one.name.split(/\/(.*)/), state = one.state > 0 ? ` [${STATES[one.state]}]` : "", label = (from, to) => `${a.who[i]}${pseudo ? `::${pseudo}` : ""} | ${prop}${state}: ${from} -> ${to}`;
        if (oneSided(prop)) continue;
        // A ::before without content makes no box, and neither does a gap on a box that is not flex or grid.
        const edge = prop.match(/^border-(top|right|bottom|left)-(width|color)$/);
        if ((/^(before|after)$/.test(pseudo) && always(`${pseudo}/content`, (text) => /^(-|none|normal)$/.test(text))) || (FOR_CHILDREN.test(prop) && always(`${pseudo}/display`, (text) => !/flex|grid/.test(text)))
          || (edge && always(`${pseudo}/border-${edge[1]}-style`, (text) => (text === "-" ? !!pseudo || !FRAMED.test(a.who[i]) : /^(none|hidden)$/.test(text))))) { moot++; continue; }
        // Leaving a property out gives what the browser itself gives that tag: nothing for a div, a border and padding for a button.
        // Whether the other side wrote just that, a browser knows. Form fields differ by type, so they are never excused.
        const tag = pseudo ? "i" : a.who[i].split(".")[0], lost = (from, to) => (OWN.test(prop) && !/^(input|select|textarea)$/.test(tag) ? `${prop}\u0000${from}\u0000${to}\u0000${tag}` : null);
        const perhaps = (from, to, changed) => (/var\(|\[@container|\(inline\)/.test(from + to) ? null : from === "-" || to === "-" ? lost(from, to) : changed ? `${prop}\u0000${from}\u0000${to}\u0000` : null);
        if (!one.from.includes("var(") && !one.to.includes("var(")) { note(label(one.from, one.to), perhaps(one.from, one.to, false), id, where(one.grid.classes, one.at)); continue; }
        // The tokens can change with the screen too, so this property is held again on their queries as well.
        roots ??= [listsOf(ta, a.sets[a.of[0]], a.inlines[a.inline[0]]), listsOf(tb, b.sets[b.of[0]], b.inlines[b.inline[0]])];
        blocked ??= [setBelowRoot(ta, a), setBelowRoot(tb, b)];
        const x = la.get(one.name), y = lb.get(one.name), tokens = roots.flatMap((root) => [...root].filter(([name]) => name.startsWith("/--")).flatMap(([, entry]) => entry.media));
        const grid = gridFor([...new Set([...(x?.media ?? []), ...(y?.media ?? []), ...tokens])].sort()), raw = new Map();
        const filled = differ(x, y, grid, (text, side, at) => { const now = withTokens(text, roots[side], grid, at, blocked[side]); raw.set(now, text); return now; });
        for (const still of filled) note(label(raw.get(still.from), raw.get(still.to)), perhaps(still.from, still.to, true), id, where(grid.classes, still.at));
      }
    }
  }
  // Two modules can each have a `turn`, so a name holds every animation that goes by it.
  const frames = (recording) => { const by = new Map(); for (const table of Object.values(recording.tables)) for (const [name, text] of Array.isArray(table.frames) ? table.frames : Object.entries(table.frames ?? {})) by.set(name, (by.get(name) ?? new Set()).add(text)); return by; }, [fa, fb] = [frames(before), frames(after)];
  for (const name of new Set([...fa.keys(), ...fb.keys()])) { const [x, y] = [fa, fb].map((by) => [...(by.get(name) ?? [])].sort().join("\u0000")); if (x !== y) note(`@keyframes ${name}: ${!x ? "baru" : !y ? "hilang" : "berubah"}`, null, "semua", ""); }
  const queries = new Set();
  for (const recording of [before, after]) for (const table of Object.values(recording.tables)) for (const rule of table.rules) rule.media.forEach((text) => queries.add(text));
  return {
    views, elements, problems, reshaped, lone, unproven: unprovenRules(before, after), queries: queries.size, get moot() { return moot; }, tokens: [...[...added].sort().map((name) => `+${name}`), ...[...gone].sort().map((name) => `-${name}`)],
    get groups() { return [...groups.values()].sort((x, y) => y.count - x.count).map((group) => ({ ...group, where: [...group.where].join(" | "), views: [...group.views] })); },
    unsure: [...groups.entries()].filter(([, group]) => group.resolved).map(([key, group]) => { const [prop, from, to, tag] = group.resolved.split("\u0000"); return { key, prop, from, to, tag }; }),
    drop: (keys) => keys.forEach((key) => { moot += groups.get(key)?.count ?? 0; groups.delete(key); }),
  };
}

/**
 * Which elements of two versions of a screen are the same ones, by name and order. With equal numbers they are taken
 * one for one. When some were added or taken away, the longest run of names both have is matched first. What is left
 * between two matches is paired by tag when both builds have as many of that tag there, since a class may have
 * changed next to an insertion. `alone` names what still has no partner. Among twins with one inserted, the last
 * one always counts as the new one.
 */
function sameElements(a, b) {
  const n = a.length, m = b.length, pairs = [], alone = [];
  if (n === m) { for (let i = 0; i < n; i++) pairs.push([i, i]); return { pairs, alone }; }
  let head = 0, tail = 0;
  while (head < n && head < m && a[head] === b[head]) head++;
  while (tail < n - head && tail < m - head && a[n - 1 - tail] === b[m - 1 - tail]) tail++;
  for (let i = 0; i < head; i++) pairs.push([i, i]);
  const x = n - head - tail, y = m - head - tail;
  if (x && y && x * y <= 4e6) {
    const wide = y + 1, long = new Uint16Array((x + 1) * wide);
    for (let i = x - 1; i >= 0; i--) for (let j = y - 1; j >= 0; j--) long[i * wide + j] = a[head + i] === b[head + j] ? long[(i + 1) * wide + j + 1] + 1 : Math.max(long[(i + 1) * wide + j], long[i * wide + j + 1]);
    for (let i = 0, j = 0; i < x && j < y;) { if (a[head + i] === b[head + j]) pairs.push([head + i++, head + j++]); else if (long[(i + 1) * wide + j] >= long[i * wide + j + 1]) i++; else j++; }
  }
  for (let k = tail; k > 0; k--) pairs.push([n - k, m - k]);
  const tag = (name) => name.split(".")[0], byTag = (names, from, to) => { const found = new Map(); for (let i = from; i < to; i++) found.set(tag(names[i]), [...(found.get(tag(names[i])) ?? []), i]); return found; };
  const more = [];
  [...pairs, [n, m]].reduce(([i, j], [toI, toJ]) => {
    const left = byTag(a, i, toI), right = byTag(b, j, toJ);
    for (const name of new Set([...left.keys(), ...right.keys()])) {
      const [was, now] = [left.get(name) ?? [], right.get(name) ?? []];
      if (was.length === now.length) was.forEach((at, k) => more.push([at, now[k]])); else alone.push(...was.map((at) => a[at]), ...now.map((at) => b[at]));
    }
    return [toI + 1, toJ + 1];
  }, [0, 0]);
  // In the order of the page, because a parent has to be judged before what is inside it.
  return { pairs: [...pairs, ...more].sort((one, two) => one[0] - two[0]), alone };
}

/**
 * Rules nothing proves, because they fit no element on any screen that was opened. `changed` are new or changed in
 * the second build, `removed` were in the first and are gone. A rule that only moved is in neither.
 */
function unprovenRules(before, after) {
  const read = (recording) => {
    const used = new Map(), marks = new Map(), seen = new Set(), every = new Set();
    for (const view of recording.views) { if (!used.has(view.table)) used.set(view.table, new Set()); const hit = used.get(view.table); for (const set of view.sets) for (const id of set ? set.split(",") : []) hit.add(Math.floor(id / 5)); }
    for (const [key, table] of Object.entries(recording.tables)) table.rules.forEach((rule, at) => {
      if (rule.text === undefined) return;
      const place = [...rule.media.map((text) => `@media ${text}`), ...rule.container.map((text) => `@container ${text}`), rule.text].join(" "), mark = `${table.layers?.[rule.layer - 1] ?? ""}|${place}|${JSON.stringify(table.decls[rule.decl])}`, fits = !!used.get(key)?.has(at);
      marks.set(mark, { place, fits: fits || !!marks.get(mark)?.fits });
      every.add(place);
      if (fits) seen.add(place);
    });
    return { marks, seen, every };
  };
  const old = read(before), fresh = read(after), places = (list) => [...new Set(list.map(([, rule]) => rule.place))].sort();
  return {
    changed: places([...fresh.marks].filter(([mark, rule]) => !old.marks.has(mark) && !rule.fits && !old.seen.has(rule.place))),
    // Still there with other declarations is a change, and is listed above.
    removed: places([...old.marks].filter(([mark, rule]) => !fresh.marks.has(mark) && !rule.fits && !fresh.every.has(rule.place))),
  };
}

module.exports = { STATES, splitTop, media, sizeClasses, where, compare, sameElements };
