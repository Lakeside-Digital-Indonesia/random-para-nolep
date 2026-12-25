/**
 * Proves that a change to the CSS leaves every element with the same winning declarations, at every screen size a
 * media query can tell apart, with and without hover, focus and press. Nothing is drawn, so one build is recorded
 * once and what is not measured here is layout itself: wrapping, overflow and the size a container ends up with.
 *   node src/styles/check/cascade.cjs record --url http://127.0.0.1:4701 --out <file> [--only menu,isi-1] [--pages 3]
 *   node src/styles/check/cascade.cjs compare <file> <file> [--show 60] [--out <list.txt>]
 *   node src/styles/check/cascade.cjs check --url <new build> --base <file> [--base-url <old build>] [--groups menu,lesson:isi] [--save <file>]
 * `check` records the old build only when its file is missing, and ends with 2 when something differs.
 */
const fs = require("node:fs"), path = require("node:path"), zlib = require("node:zlib");
const { safeUrl, loadPlaywright, chromiumPath } = require("../../../tests/browser.cjs");
const { compare } = require("./winners.cjs");
const { SHOWN, open, rest, settle, pick } = require("./states.cjs");

/** The DOM can differ between a wide and a narrow window, and with each preference. Sizes in between are worked out. */
const WINDOWS = [
  [[1395, 700], [["full", "on", "normal"], ["light", "off", "normal"], ["off", "off", "big"]]],
  [[360, 740], [["full", "on", "normal"]]],
];

/** Runs in the page. Reads the rules once per set of stylesheets, then says which of them fit which element. */
function inPage() {
  const DYNAMIC = /:(hover|active|focus-visible|focus-within|focus)(?![\w-])/g;
  /** What holds in each state of winners.cjs: none, hover, focus, active. A press also hovers. */
  const HOLDS = [[], ["hover"], ["focus", "focus-visible", "focus-within"], ["active", "hover"]];
  /** Left to right, so a move from margin-left to margin-inline-start is no difference. */
  const PHYSICAL = { "block-start": "top", "block-end": "bottom", "inline-start": "left", "inline-end": "right" };
  const physical = (prop) => prop.replace(/^(padding|margin|inset|border)-(block-start|block-end|inline-start|inline-end)(-width|-color|-style)?$/, (_, box, side, rest) => (box === "inset" ? PHYSICAL[side] : `${box}-${PHYSICAL[side]}${rest ?? ""}`));
  /** Names that differ per build: hashed module classes and hashed files. */
  const tidy = (text) => text.replace(/\s+/g, " ").trim().replaceAll(location.origin, "").replace(/url\("?(?!data:)[^")]*\/([^"/)]+)"?\)/g, (_, file) => `url(${file.replace(/-[\w-]{8}(\.\w+)$/, "$1")})`).replace(/_([a-zA-Z][\w-]*?)_[\w-]{5}_\d+/g, "$1");
  const split = (text, by) => {
    const parts = []; let depth = 0, quote = "", part = "";
    for (const char of text) {
      if (quote) { if (char === quote) quote = ""; } else if (char === '"' || char === "'") quote = char; else if ("([".includes(char)) depth++; else if (")]".includes(char)) depth--;
      if (char === by && !depth && !quote) { parts.push(part); part = ""; } else part += char;
    }
    return [...parts, part].map((one) => one.trim()).filter(Boolean);
  };
  /** Specificity as one number. :is, :not and :has count as their strongest argument, :where as nothing. */
  const weight = (selector) => {
    let ids = 0, classes = 0, types = 0;
    for (let i = 0; i < selector.length;) {
      const char = selector[i], word = () => { let name = ""; while (/[\w-]/.test(selector[i] ?? "")) name += selector[i++]; return name; };
      if (char === "#") { ids++; i++; word(); }
      else if (char === ".") { classes++; i++; word(); }
      else if (char === "[") { classes++; let quote = false; while (selector[i] !== "]" || quote) { if (selector[i] === '"') quote = !quote; i++; } i++; }
      else if (char === ":") {
        const element = selector[i + 1] === ":"; i += element ? 2 : 1;
        const name = word();
        let inner = null;
        if (selector[i] === "(") { let depth = 0, from = i; do { if (selector[i] === "(") depth++; if (selector[i] === ")") depth--; i++; } while (depth); inner = selector.slice(from + 1, i - 1); }
        if (element || name === "before" || name === "after") types++;
        else if (name === "where") continue;
        else if (["is", "not", "has"].includes(name)) { const best = Math.max(0, ...split(inner, ",").map(weight)); ids += Math.floor(best / 1e6); classes += Math.floor(best / 1e3) % 1e3; types += best % 1e3; }
        else classes++;
      }
      else if (/[a-zA-Z]/.test(char)) { types++; word(); }
      else i++;
    }
    return ids * 1e6 + classes * 1e3 + types;
  };
  const scratch = document.createElement("i"), parts = new Map();
  const longhands = (name) => { if (!parts.has(name)) { scratch.style.cssText = `${name}:initial`; parts.set(name, [...scratch.style]); } return parts.get(name); };
  /**
   * The declarations of every style rule as the file itself has them, in order. Once another declaration in the same
   * block touches one of its longhands, the browser can no longer say what a shorthand with var() was set to.
   */
  const sourceOf = (css) => {
    const text = css.replace(/\/\*[\s\S]*?\*\//g, ""), found = [];
    const walk = (from, to) => {
      for (let i = from; i < to;) {
        const open = text.indexOf("{", i), stop = text.indexOf(";", i);
        if (open < 0 || open >= to) return;
        if (stop >= 0 && stop < open) { i = stop + 1; continue; }
        let close = open + 1;
        for (let depth = 1; depth; close++) { if (text[close] === "{") depth++; else if (text[close] === "}") depth--; }
        const head = text.slice(i, open).trim();
        if (/^@(media|container|layer|supports)/.test(head)) walk(open + 1, close - 1);
        else if (!head.startsWith("@")) found.push(split(text.slice(open + 1, close - 1), ";").map((one) => { const at = one.indexOf(":"); return [one.slice(0, at).trim(), one.slice(at + 1).replace(/\s*!important\s*$/, "").trim()]; }));
        i = close;
      }
    };
    walk(0, text.length);
    return found;
  };
  let table = null, mark = "", key = "";
  const read = async () => {
    const rules = [], decls = [], seen = new Map(), layers = [], frames = [];
    const layerOf = (name) => (layers.includes(name) ? layers.indexOf(name) : layers.push(name) - 1) + 1;
    const declOf = (style, written) => {
      // A shorthand that holds var() leaves its longhands empty, so they take the shorthand's own text. The last one written counts.
      const list = [...style].map((prop) => {
        let text = style.getPropertyValue(prop);
        if (!text) { const from = written.findLast(([name]) => name !== prop && !name.startsWith("--") && longhands(name).includes(prop)); if (!from) throw new Error(`Nilai ${prop} nggak terbaca di ${style.parentRule?.selectorText}`); text = `${from[0]}=${from[1]}`; }
        return [physical(prop), tidy(text), style.getPropertyPriority(prop) === "important" ? 1 : 0];
      // padding-left and padding-inline-start are one property here, and within a block the later one counts.
      }).filter(([prop], at, all) => all.findLastIndex((one) => one[0] === prop) === at);
      const text = JSON.stringify(list);
      if (!seen.has(text)) { seen.set(text, decls.length); decls.push(list); }
      return seen.get(text);
    };
    let source = [], next = 0;
    const walk = (list, media, container, layer) => {
      for (const rule of list) {
        if (rule instanceof CSSLayerStatementRule) rule.nameList.forEach(layerOf);
        else if (rule instanceof CSSLayerBlockRule) { if (layer || !rule.name) throw new Error(`Layer bersarang atau tanpa nama belum dikenal pemeriksa kaskade: ${rule.name}`); walk(rule.cssRules, media, container, layerOf(rule.name)); }
        else if (rule instanceof CSSMediaRule) walk(rule.cssRules, [...media, rule.media.mediaText], container, layer);
        else if (rule instanceof CSSContainerRule) walk(rule.cssRules, media, [...container, rule.conditionText], layer);
        else if (rule instanceof CSSSupportsRule) throw new Error("@supports belum dikenal pemeriksa kaskade");
        else if (rule instanceof CSSImportRule) throw new Error("@import di build belum dikenal pemeriksa kaskade");
        else if (rule instanceof CSSKeyframesRule) frames.push([tidy(rule.name), tidy(rule.cssText)]);
        else if (rule instanceof CSSStyleRule) {
          if (rule.cssRules?.length) throw new Error(`Aturan bersarang belum dikenal pemeriksa kaskade: ${rule.selectorText}`);
          const decl = declOf(rule.style, source[next++] ?? []);
          for (const selector of split(rule.selectorText, ",")) {
            const end = selector.match(/(::[\w-]+(\([^()]*\))?|:(before|after))$/);
            let base = end ? selector.slice(0, end.index) || "*" : selector;
            if (/[\s>+~]$/.test(base)) base += "*";
            rules.push({ base, text: tidy(selector), pseudo: end ? end[0].replace(/^:+/, "") : "", media, container, layer, weight: weight(selector), decl });
          }
        }
        else if (!(rule instanceof CSSFontFaceRule)) throw new Error(`Jenis aturan yang belum dikenal pemeriksa kaskade: ${rule.cssText.slice(0, 60)}`);
      }
    };
    for (const sheet of document.styleSheets) {
      source = sourceOf(sheet.href ? await (await fetch(sheet.href)).text() : sheet.ownerNode?.textContent ?? ""); next = 0;
      walk(sheet.cssRules, [], [], 0);
      if (next !== source.length) throw new Error(`Berkas CSS terbaca ${source.length} aturan, browser punya ${next}: ${sheet.href ?? "style di halaman"}`);
    }
    table = { rules, decls, frames, layers };
    let hash = 5381;
    for (const char of JSON.stringify(table)) hash = (hash * 33 ^ char.charCodeAt(0)) | 0;
    key = `${rules.length}-${hash >>> 0}`;
  };
  window.__rpnCascadeTable = () => ({ ...table, rules: table.rules.map(({ base, ...rule }) => rule) });
  window.__rpnCascade = async (shown) => {
    const now = [...document.styleSheets].map((sheet) => `${sheet.href ?? "inline"}:${sheet.cssRules.length}`).join("|");
    if (now !== mark) { await read(); mark = now; }
    for (const node of document.querySelectorAll(shown)) node.hidden = false;
    // What sits inside an svg is drawn by attributes, and there are thousands of them on the skill tree.
    const nodes = [document.documentElement, document.body, ...[...document.body.querySelectorAll("*")].filter((node) => node.localName !== "script" && !node.parentElement.closest("svg"))];
    const place = new Map(nodes.map((node, i) => [node, i])), hits = nodes.map(() => []);
    table.rules.forEach((rule, at) => {
      DYNAMIC.lastIndex = 0;
      // A state is tried by reading its pseudo-class as "always" and the others as "never", so :not(:hover) comes out right.
      const tries = DYNAMIC.test(rule.base) ? HOLDS.map((holds, state) => [state + 1, rule.base.replace(DYNAMIC, (_, name) => (holds.includes(name) ? ":is(*)" : ":not(*)"))]) : [[0, rule.base]];
      for (const [state, selector] of tries) {
        let found;
        try { found = document.querySelectorAll(selector); } catch { throw new Error(`Pemilih yang nggak bisa dicocokkan pemeriksa kaskade: ${rule.base}`); }
        for (const node of found) { const i = place.get(node); if (i !== undefined) hits[i].push(at * 5 + state); }
      }
    });
    const packed = (texts) => { const known = new Map(), list = [], of = texts.map((text) => { if (!known.has(text)) { known.set(text, list.length); list.push(text); } return known.get(text); }); return [list, of]; };
    const [sets, of] = packed(hits.map((one) => one.join(","))), [inlines, inline] = packed(nodes.map((node) => [...(node.style ?? [])].map(physical).sort().join(",")));
    // The browser's own stylesheet hides these, and that sheet cannot be read.
    return { table: key, who: nodes.map((node) => tidy(`${node.localName}.${node.getAttribute("class") ?? ""}`)), up: nodes.map((node) => place.get(node.parentElement) ?? -1), off: nodes.map((node) => (node.matches("[hidden],dialog:not([open])") ? 1 : 0)), sets, of, inlines, inline };
  };
}

const look = (page, [texture, motion, size]) => page.evaluate((values) => Object.assign(document.documentElement.dataset, values), { texture, motion, size });

/** Plays every state on one build and writes down which rules fit which element. A state that fails is tried once more. */
async function record({ url, out, only, groups, pages = 3, quiet = false }) {
  const states = pick({ only, groups }), tables = {}, views = [], started = Date.now();
  const browser = await loadPlaywright().chromium.launch({ executablePath: chromiumPath(), args: ["--disable-gpu", "--num-raster-threads=1"] });
  const play = async (state) => {
    const seen = [], still = [];
    let opened;
    try {
      opened = await open(browser, url, state);
      const { page } = opened;
      await page.evaluate(`(${inPage})()`);
      const see = async (step) => {
        for (const [[width, height], looks] of WINDOWS) {
          await page.setViewportSize({ width, height }); await rest(page, state);
          for (const one of looks) {
            await look(page, one);
            const view = await page.evaluate((shown) => window.__rpnCascade(shown), SHOWN);
            tables[view.table] ??= await page.evaluate(() => window.__rpnCascadeTable());
            seen.push({ id: `${state.id} / ${step} / ${width}x${height} / ${one.join(",")}`, ...view });
          }
        }
        // Steps are played on the wide window without movement, as a person at a laptop would.
        await page.setViewportSize({ width: 1395, height: 700 }); await look(page, ["full", "off", "normal"]); await rest(page, state);
      };
      // A step after which every element is told the same as before reaches no new state.
      const each = WINDOWS.reduce((sum, [, looks]) => sum + looks.length, 0), mark = () => { const view = seen.at(-each); return JSON.stringify([view.who, view.sets, view.of, view.inline, view.off]); };
      await settle(page, state);
      await see("awal");
      for (const [name, act] of state.steps) {
        const was = mark();
        await act(page); await page.mouse.move(1, 1);
        if (!state.queue) await page.waitForTimeout(150);
        await settle(page, state);
        await see(name);
        if (mark() === was) still.push(`${state.id} / ${name}`);
      }
      if (opened.errors.length) return `${state.id}: ${opened.errors[0]}`;
      views.push(...seen); idle.push(...still);
      return null;
    } catch (error) { return `${state.id}: ${error.message.split("\n").slice(0, 2).join(" ")}`; } finally { await opened?.close(); }
  };
  let failed = [], problems = [], done = 0;
  const idle = [];
  try {
    const queue = [...states];
    await Promise.all(Array.from({ length: Math.min(pages, queue.length) }, async () => {
      for (let state; (state = queue.shift());) {
        if (await play(state)) failed.push(state);
        if (++done % 20 === 0 && !quiet) console.log(`  ${done}/${states.length} layar, ${Math.round((Date.now() - started) / 1000)} dtk`);
      }
    }));
    const again = failed;
    failed = [];
    for (const state of again) { const problem = await play(state); if (problem) { failed.push(state); problems.push(problem); } }
  } finally { await browser.close(); }
  // In the order of the list, so two recordings read the same.
  const order = new Map(states.map((state, i) => [state.id, i]));
  views.sort((a, b) => order.get(a.id.split(" / ")[0]) - order.get(b.id.split(" / ")[0]));
  const recording = { url, states: states.length, tables, views, problems, failed: failed.map((state) => state.id), idle: idle.sort() };
  if (out) { fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, zlib.gzipSync(JSON.stringify(recording))); }
  return recording;
}

const load = (file) => JSON.parse(zlib.gunzipSync(fs.readFileSync(file)));
/**
 * Keeps a recording of the new build, which is the old build of whatever branches off next. Only a whole one will do:
 * part of the screens, or screens that would not open, would be handed on as if nothing were missing.
 */
function keepWhole(file, recording, { only, groups } = {}) {
  if (only || groups || recording.failed.length || fs.existsSync(file)) return false;
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(`${file}.${process.pid}`, zlib.gzipSync(JSON.stringify(recording))); fs.renameSync(`${file}.${process.pid}`, file);
  return true;
}

/** Lets a browser say whether two ways of writing a value come to the same thing. "-" stands for not written at all. */
async function sameWhenParsed(pairs) {
  if (!pairs.length) return [];
  const browser = await loadPlaywright().chromium.launch({ executablePath: chromiumPath() });
  try {
    const page = await browser.newPage();
    return await page.evaluate((pairs) => {
      const scratch = document.body.appendChild(document.createElement("i")), own = new Map();
      const set = (node, prop, text, base) => { const short = text.match(/^([\w-]+)=(.*)$/); node.style.cssText = base; if (text !== "-") node.style.setProperty(short ? short[1] : prop, short ? short[2] : text); };
      // Computed on the same kind of element with nothing else set, because the browser styles a button and a div differently.
      // Computed, not used: an `auto` margin must not come out as the 0px it happens to measure.
      const computed = (tag, prop, text) => { if (!own.has(tag)) own.set(tag, document.body.appendChild(document.createElement(tag))); set(own.get(tag), prop, text, ""); return own.get(tag).computedStyleMap().get(prop)?.toString() ?? ""; };
      // A longhand list the browser wrote itself, such as "initial, 0px", cannot be set again. Then its own text is what to compare with.
      const written = (prop, text) => { set(scratch, prop, text, ""); return (scratch.style.getPropertyValue(prop) || text).replace(/\btransparent\b/g, "rgba(0, 0, 0, 0)"); };
      return pairs.map(({ prop, from, to, tag }) => (from === "-" || to === "-" ? computed(tag, prop, from) !== "" && computed(tag, prop, from) === computed(tag, prop, to) : written(prop, from) === written(prop, to)));
    }, pairs);
  } finally { await browser.close(); }
}

/** Prints what differs and returns how the comparison ended: 0 the same, 1 could not compare, 2 differences. */
async function report(before, after, { show = 40, out = null, part = false } = {}) {
  // A recording may hold only part of the screens. What the other side never played is left out, and said.
  const idOf = (view) => view.id.split(" / ")[0], [old, fresh] = [before, after].map((one) => new Set(one.views.map(idOf))), shared = (one) => ({ ...one, views: one.views.filter((view) => old.has(idOf(view)) && fresh.has(idOf(view))) });
  const alone = [...old, ...fresh].filter((id) => !old.has(id) || !fresh.has(id)).length;
  const found = compare(shared(before), shared(after)), same = await sameWhenParsed(found.unsure);
  found.drop(found.unsure.filter((_, i) => same[i]).map((one) => one.key));
  const groups = found.groups, lines = groups.map((group) => `${group.count}x ${group.label}${group.where ? `  {${group.where}}` : ""}  [${group.views.slice(0, 3).join("; ")}${group.views.length > 3 ? `; +${group.views.length - 3}` : ""}]`);
  const apart = [...found.reshaped, ...found.lone], tell = (title, list, most = 8) => { if (list.length) console.log([`  ${title}`, ...list.slice(0, most).map((one) => `    ${one.slice(0, 300)}`), ...(list.length > most ? [`    ... ${list.length - most} lagi`] : [])].join("\n")); };
  console.log(`  ${found.views} tampilan, ${found.elements} elemen, ${found.queries} media query: ${groups.length ? `${groups.length} jenis beda` : "aturan yang menang sama semua"}${found.problems.length ? `, ${found.problems.length} layar nggak bisa dibuka` : ""}${alone && !part ? `, ${alone} layar hanya ada di satu rekaman` : ""}`);
  if (found.moot) console.log(`  ${found.moot} perubahan tanpa akibat nggak ditampilkan: elemen yang nggak pernah digambar, nilai yang sama dengan bawaan elemennya, atau ditulis dengan cara lain`);
  if (found.tokens.length) console.log(`  Token yang hanya ada di satu build, nggak dihitung beda: ${found.tokens.join(" ")}`.slice(0, 600));
  for (const one of found.problems.slice(0, 12)) console.log(`  GAGAL ${one.slice(0, 260)}`);
  if (!found.views && !found.problems.length) console.log("  GAGAL nggak ada satu tampilan pun yang bisa dibandingkan");
  for (const line of lines.slice(0, show)) console.log(`  ${line.slice(0, 420)}`);
  if (lines.length > show) console.log(`  ... ${lines.length - show} jenis lagi`);
  tell(`${apart.length} tampilan berubah isinya. Elemen yang ada di kedua build tetap dibandingkan, yang baru atau hilang tidak:`, apart);
  tell(`${found.unproven.changed.length} aturan baru atau berubah nggak kena elemen mana pun di layar yang dibuka, jadi nggak terbukti:`, found.unproven.changed, 12);
  tell(`${found.unproven.removed.length} aturan dihapus, nggak terbukti: di build lama pun nggak kena elemen mana pun di layar yang dibuka:`, found.unproven.removed, 12);
  tell(`${(after.idle ?? []).length} langkah di states.cjs nggak mengubah apa pun di build baru:`, after.idle ?? [], 4);
  if (out && (lines.length || found.problems.length || apart.length || found.unproven.changed.length || found.unproven.removed.length)) {
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    fs.writeFileSync(out, [...found.problems.map((one) => `GAGAL ${one}`), ...lines, ...apart.map((one) => `ISI BERUBAH ${one}`), ...found.unproven.changed.map((one) => `NGGAK TERBUKTI ${one}`), ...found.unproven.removed.map((one) => `DIHAPUS, NGGAK TERBUKTI ${one}`)].join("\n") + "\n");
    console.log(`  Lengkapnya: ${out}`);
  }
  return found.problems.length || !found.views ? 1 : groups.length || apart.length ? 2 : 0;
}

async function main() {
  const [task, ...args] = process.argv.slice(2), has = (name) => args.includes(name), option = (name, otherwise) => (has(name) ? args[args.indexOf(name) + 1] : otherwise), list = (name) => (has(name) ? option(name).split(",") : undefined);
  const common = { only: list("--only"), groups: list("--groups"), pages: Number(option("--pages", 3)) }, shown = { show: Number(option("--show", 40)), out: option("--list", task === "compare" ? option("--out") : undefined) };
  if (task === "record") {
    const made = await record({ ...common, url: safeUrl(option("--url")), out: option("--out") });
    console.log(`${made.views.length} tampilan dari ${made.states} layar direkam ke ${option("--out")}`);
    made.problems.forEach((one) => console.log(`GAGAL ${one}`));
    if (made.idle.length) console.log(`${made.idle.length} langkah nggak mengubah apa pun: ${made.idle.join("; ")}`);
    return made.problems.length ? 1 : 0;
  }
  if (task === "compare") return report(load(args[0]), load(args[1]), shown);
  if (task === "check") {
    const base = option("--base");
    // The old build is recorded whole, so the next check of any part of it finds the file ready.
    if (!fs.existsSync(base)) {
      if (!has("--base-url")) throw new Error(`${base} belum ada, dan tanpa --base-url build lama nggak bisa direkam`);
      const made = await record({ pages: common.pages, url: safeUrl(option("--base-url")), out: `${base}.${process.pid}`, quiet: true });
      fs.renameSync(`${base}.${process.pid}`, base);
      console.log(`  Build lama direkam: ${made.views.length} tampilan dari ${made.states} layar`);
    }
    let before = load(base);
    // Screens that would not open last time are tried again, so a hiccup is not handed on to every worktree.
    if (before.failed.length && has("--base-url")) {
      const again = await record({ pages: common.pages, url: safeUrl(option("--base-url")), only: before.failed.map((id) => `${id}=`), quiet: true }), tried = new Set(before.failed);
      before = { ...before, tables: { ...before.tables, ...again.tables }, views: [...before.views.filter((view) => !tried.has(view.id.split(" / ")[0])), ...again.views], problems: again.problems, failed: again.failed };
      fs.writeFileSync(`${base}.${process.pid}`, zlib.gzipSync(JSON.stringify(before))); fs.renameSync(`${base}.${process.pid}`, base);
    }
    const after = await record({ ...common, url: safeUrl(option("--url")), quiet: true });
    if (has("--save")) keepWhole(option("--save"), after, common);
    // A screen the old build cannot open has nothing to be held against. That is said, and is no fault of the new build.
    const gone = new Set(before.failed);
    if (gone.size) console.log(`  Nggak bisa dibuka di build lama, jadi nggak dibandingkan: ${[...gone].join(", ")}`);
    return report({ ...before, problems: [] }, { ...after, problems: after.problems.filter((one) => !gone.has(one.split(": ")[0])), views: after.views.filter((view) => !gone.has(view.id.split(" / ")[0])) }, { ...shown, part: true });
  }
  console.error("record, compare atau check");
  return 1;
}

module.exports = { record, report, inPage, keepWhole, load };
if (require.main === module) main().then((code) => { process.exitCode = code; }, (error) => { console.error(`GAGAL ${error.message}`); process.exitCode = 1; });
