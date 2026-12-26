/**
 * Static design guardrails for RPN Learn: keeps raw colours from creeping into
 * CSS, TSX, SVG, or Canvas code while shrinking legacy debt and keeping
 * allowlisted learner examples narrow and justified.
 */
import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

type ColorCounts = Record<string, number>;
type FileColorMap = Record<string, ColorCounts>;
type AllowEntry = { reason: string; colors: ColorCounts };
type Allowlist = Record<string, AllowEntry>;

const SRC_ROOT = import.meta.dir;
const SCANNABLE_EXTS = new Set([".css", ".ts", ".tsx", ".svg"]);

const REGEX_PREV_KEYWORDS = new Set([
  "return", "throw", "case", "default", "delete", "void", "typeof",
  "instanceof", "in", "of", "new", "else", "do", "yield", "await",
]);
const REGEX_PREV_CHARS = new Set(["(", "[", "{", ",", ";", ":", "?", "=", "!", "&", "|", "^", "~", "+", "-", "*", "%"]);

// Standard CSS Color 4 named colours (excluding transparent/currentColor keywords).
const CSS_NAMED_COLORS = new Set([
  "aliceblue", "antiquewhite", "aqua", "aquamarine", "azure", "beige", "bisque", "black",
  "blanchedalmond", "blue", "blueviolet", "brown", "burlywood", "cadetblue", "chartreuse",
  "chocolate", "coral", "cornflowerblue", "cornsilk", "crimson", "cyan", "darkblue", "darkcyan",
  "darkgoldenrod", "darkgray", "darkgreen", "darkgrey", "darkkhaki", "darkmagenta", "darkolivegreen",
  "darkorange", "darkorchid", "darkred", "darksalmon", "darkseagreen", "darkslateblue",
  "darkslategray", "darkslategrey", "darkturquoise", "darkviolet", "deeppink", "deepskyblue",
  "dimgray", "dimgrey", "dodgerblue", "firebrick", "floralwhite", "forestgreen", "fuchsia",
  "gainsboro", "ghostwhite", "gold", "goldenrod", "gray", "green", "greenyellow", "grey",
  "honeydew", "hotpink", "indianred", "indigo", "ivory", "khaki", "lavender", "lavenderblush",
  "lawngreen", "lemonchiffon", "lightblue", "lightcoral", "lightcyan", "lightgoldenrodyellow",
  "lightgray", "lightgreen", "lightgrey", "lightpink", "lightsalmon", "lightseagreen",
  "lightskyblue", "lightslategray", "lightslategrey", "lightsteelblue", "lightyellow", "lime",
  "limegreen", "linen", "magenta", "maroon", "mediumaquamarine", "mediumblue", "mediumorchid",
  "mediumpurple", "mediumseagreen", "mediumslateblue", "mediumspringgreen", "mediumturquoise",
  "mediumvioletred", "midnightblue", "mintcream", "mistyrose", "moccasin", "navajowhite", "navy",
  "oldlace", "olive", "olivedrab", "orange", "orangered", "orchid", "palegoldenrod", "palegreen",
  "paleturquoise", "palevioletred", "papayawhip", "peachpuff", "peru", "pink", "plum", "powderblue",
  "purple", "rebeccapurple", "red", "rosybrown", "royalblue", "saddlebrown", "salmon", "sandybrown",
  "seagreen", "seashell", "sienna", "silver", "skyblue", "slateblue", "slategray", "slategrey",
  "snow", "springgreen", "steelblue", "tan", "teal", "thistle", "tomato", "turquoise", "violet",
  "wheat", "white", "whitesmoke", "yellow", "yellowgreen",
]);

/** Narrow per-file, per-colour allowlist for learner code examples and mandatory brand marks. */
const ALLOWLIST: Allowlist = {
  "Gate.tsx": {
    reason: "Official Google brand SVG logo colours required by Google Sign-In branding rules.",
    colors: { "#ea4335": 1, "#4285f4": 1, "#fbbc05": 1, "#34a853": 1 },
  },
  "lessons/ai.tsx": {
    reason: "Learner-facing contrast swatches comparing original text (#17182b) and AI output (#b4b8c9) in InTheSun.",
    colors: { "#17182b": 1, "#b4b8c9": 1 },
  },
  "lessons/kasus-ai.ts": {
    reason: "Learner-facing Warung Bu Sri HTML/CSS source and AI diff rendered inside the isolated Preview iframe.",
    colors: { "#17182b": 3, "#ffffff": 1, "#3a30e8": 1, "#b4b8c9": 1 },
  },
  "lessons/kasus-ketik.ts": {
    reason: "Learner-facing shop HTML/CSS source and typed bug cases rendered inside the isolated Preview iframe.",
    colors: { "#17182b": 5, "#ffffff": 2, "#3a30e8": 4, "#f1f1f6": 1 },
  },
  "lessons/kasus-ujian.ts": {
    reason: "Learner-facing CSS exam cases (SPACED and WIDE) rendered inside the isolated Preview iframe.",
    colors: { "#cfd5ff": 2, "#ffd3f6": 2, "#e6e9fb": 1 },
  },
  "lessons/layar.tsx": {
    reason: "Learner-facing TRIP starter CSS snippet in TypeTheWidth rendered inside the isolated Preview iframe.",
    colors: { "#ffd3f6": 1, "#cfd5ff": 1 },
  },
  "comic/dasar/simpan-foto-kejadian.tsx": {
    reason: "The colour of a pixel in KOM-06 and KOM-07, made from the three numbers the learner reads and changes.",
    colors: { "rgb(${r} ${g} ${b})": 1 },
  },
  "assets/dinding.svg": {
    reason: "The wall in the bar is a picture for CSS, and a picture cannot read tokens. The test below holds it to the --wall tokens.",
    colors: { "#07062a": 1, "#0c0a3a": 1, "#14115a": 1, "#1b1780": 1, "#221ca0": 1, "#2b24c4": 1 },
  },
  "styles/check/twins/one.module.css": {
    reason: "Test page only: a colour nothing else has, so layers.cjs can tell the two modules apart.",
    colors: { "rgb(1,2,3)": 1 },
  },
  "styles/check/twins/two.module.css": {
    reason: "Test page only: a colour nothing else has, so layers.cjs can tell the two modules apart.",
    colors: { "rgb(4,5,6)": 1 },
  },
};

/** Raw colours of the old styles. Paid off in V08, and it stays empty: a new colour is a token. */
const LEGACY_BASELINE: FileColorMap = {};

function stripQuotedString(source: string, start: number): { text: string; next: number } {
  const quote = source[start]!;
  let i = start + 1;
  while (i < source.length) {
    const c = source[i]!;
    i++;
    if (c === "\\" && i < source.length) i++;
    else if (c === quote) break;
  }
  return { text: source.slice(start, i), next: i };
}

function stripCssComments(source: string): string {
  let out = "";
  let i = 0;
  while (i < source.length) {
    const ch = source[i]!;
    if (ch === "\"" || ch === "'") {
      const str = stripQuotedString(source, i);
      out += str.text;
      i = str.next;
    } else if (ch === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      i = end === -1 ? source.length : end + 2;
      out += " ";
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

/** Strips comments and regex literals from TS/TSX while preserving string and template contents. */
function stripScriptCommentsAndRegex(source: string): string {
  let out = "";
  let i = 0;
  let lastSigChar = "";
  let lastWord = "";
  const templateStack: number[] = [];

  const canStartRegex = () =>
    (!lastSigChar && !lastWord) || REGEX_PREV_KEYWORDS.has(lastWord) || REGEX_PREV_CHARS.has(lastSigChar);

  const scanTemplateChunk = () => {
    while (i < source.length) {
      const c = source[i]!;
      if (c === "\\") {
        out += source.slice(i, i + 2);
        i += 2;
      } else if (c === "$" && source[i + 1] === "{") {
        out += "${";
        i += 2;
        templateStack.push(1);
        lastSigChar = "{";
        lastWord = "";
        return;
      } else if (c === "`") {
        out += c;
        i++;
        lastSigChar = "`";
        lastWord = "";
        return;
      } else {
        out += c;
        i++;
      }
    }
  };

  while (i < source.length) {
    const ch = source[i]!;
    if (ch === "\"" || ch === "'") {
      const str = stripQuotedString(source, i);
      out += str.text;
      i = str.next;
      lastSigChar = ch;
      lastWord = "";
      continue;
    }
    if (ch === "`") {
      out += ch;
      i++;
      scanTemplateChunk();
      continue;
    }
    if (ch === "/" && source[i + 1] === "/") {
      const nl = source.indexOf("\n", i + 2);
      i = nl === -1 ? source.length : nl;
      out += " ";
      continue;
    }
    if (ch === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      i = end === -1 ? source.length : end + 2;
      out += " ";
      continue;
    }
    if (ch === "/" && source[i + 1] !== ">" && lastSigChar !== "<" && canStartRegex()) {
      let j = i + 1;
      let inClass = false;
      let closed = false;
      while (j < source.length && source[j] !== "\n") {
        const rc = source[j]!;
        if (rc === "\\") { j += 2; continue; }
        if (rc === "[") inClass = true;
        else if (rc === "]" && inClass) inClass = false;
        else if (rc === "/" && !inClass) { closed = true; j++; break; }
        j++;
      }
      if (closed) {
        while (j < source.length && /[a-z]/i.test(source[j]!)) j++;
        out += " /REGEX/ ";
        i = j;
        lastSigChar = "/";
        lastWord = "";
        continue;
      }
    }
    if (templateStack.length > 0) {
      if (ch === "{") templateStack[templateStack.length - 1]!++;
      else if (ch === "}") {
        templateStack[templateStack.length - 1]!--;
        if (templateStack[templateStack.length - 1] === 0) {
          templateStack.pop();
          out += "}";
          i++;
          scanTemplateChunk();
          continue;
        }
      }
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let k = i + 1;
      while (k < source.length && /[A-Za-z0-9_$]/.test(source[k]!)) k++;
      const word = source.slice(i, k);
      out += word;
      i = k;
      lastWord = word;
      lastSigChar = "";
      continue;
    }
    out += ch;
    if (!/\s/.test(ch)) {
      lastSigChar = ch;
      lastWord = "";
    }
    i++;
  }
  return out;
}

const CSS_COLOR_FN_RE = /\b(rgba?|hsla?|hwb|oklch|oklab|lab|lch|color|color-mix)\s*\(/gi;
const HEX_COLOR_RE = /(?<![&\w/=?-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g;
const DATA_URL_RE = /url\(\s*(?:"(data:[^"]*)"|'(data:[^']*)'|(data:[^)\s]*))\s*\)/gi;
/** Where a colour can stand in a script: a style, an attribute, or a pen of the canvas. */
const SCRIPT_COLOUR_RE = /(?:\b(?:color|[A-Za-z]+Color|(?:background|border|outline|fill|stroke|textDecoration|columnRule)[A-Za-z]*|(?:box|text)Shadow|(?:backdropF|f)ilter|WebkitTextStroke)|["']--[\w-]+["'])(=(?=["'{])|\s*(?::|=(?!=))\s*)/g;

/** The value that starts here: one quoted or braced attribute, or everything up to the end of a property or statement. */
function valueFrom(source: string, start: number, attribute: boolean): string {
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const c = source[i]!;
    if (c === '"' || c === "'" || c === "`") {
      i = stripQuotedString(source, i).next - 1;
      if (attribute && depth === 0) return source.slice(start, i + 1);
    } else if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) {
      depth--;
      if (depth < 0) return source.slice(start, i);
      if (attribute && depth === 0) return source.slice(start, i + 1);
    } else if (depth === 0 && (c === "," || c === ";" || source.startsWith("</", i))) return source.slice(start, i);
  }
  return source.slice(start);
}
/** What is written between quotes in an expression, also inside the gaps of a template. */
function quotedIn(value: string): string[] {
  return [...value.matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)].flatMap((match) => match[3] === undefined ? [match[1] ?? match[2] ?? ""]
    : [match[3].replace(/\$\{[^}]*\}/g, " "), ...[...match[3].matchAll(/\$\{([^}]*)\}/g)].flatMap((gap) => quotedIn(gap[1]!))]);
}

function isCssColorFunction(fn: string, inner: string): boolean {
  // A mix of tokens alone follows the theme, so it is no raw colour. A colour written inside it is found by itself.
  if (fn === "color-mix") return /^in\s+/i.test(inner) && /[a-z#]/i.test(inner.replace(/^in\s+[\w-]+/i, "").replace(/var\(--[\w-]+\)|\btransparent\b/g, ""));
  if (fn === "color") {
    return /^(?:from\s+|srgb(?:-linear)?|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz(?:-d50|-d65)?|--[\w-]+)\b/i.test(inner);
  }
  // Distinguish CSS rgb()/hsl()/oklch() from JS helpers like rgb(view.getComputedStyle(...)).
  return /^(?:[-+.\d]|none\b|from\s+|var\s*\(|calc\s*\(|\$\{)/i.test(inner);
}

/** Scans a single source string for raw hex, CSS colour function, and Canvas named colour literals. */
export function scanSourceForColors(source: string, opts: { ext: string; filePath?: string }): ColorCounts {
  const normalizedPath = opts.filePath?.replaceAll("\\", "/");
  if (normalizedPath?.includes("packages/design/tokens/")) return {};

  const counts: ColorCounts = {};
  const record = (color: string, times = 1) => {
    counts[color] = (counts[color] ?? 0) + times;
  };

  const plain = opts.ext === ".svg"
    ? source.replace(/<!--[\s\S]*?-->/g, " ")
    : opts.ext === ".css"
      ? stripCssComments(source)
      : stripScriptCommentsAndRegex(source);

  // A picture written into the stylesheet is a picture like any other.
  const cleaned = plain.replace(DATA_URL_RE, (_, ...parts: string[]) => {
    const data = parts.slice(0, 3).find(Boolean)!;
    if (!/^data:image\/svg/i.test(data)) return "url()";
    let picture = data.slice(data.indexOf(",") + 1);
    try { picture = /;base64/i.test(data.slice(0, data.indexOf(","))) ? atob(picture) : decodeURIComponent(picture); } catch { picture = picture.replaceAll("%23", "#"); }
    for (const [color, times] of Object.entries(scanSourceForColors(picture, { ext: ".svg" }))) record(color, times);
    return "url()";
  });

  // Strip SVG/HTML fragment links like url(#abc) or href="#abc" before matching hexes.
  const withoutFragments = cleaned
    .replace(/\burl\(\s*(["']?)\s*#[^)\s"']+\s*\1\s*\)/gi, "url()")
    .replace(/\b(?:xlink:)?href\s*=\s*(["'])\s*#[^"']*\1/gi, 'href=""');

  for (const match of withoutFragments.matchAll(HEX_COLOR_RE)) {
    record(match[0].toLowerCase());
  }

  CSS_COLOR_FN_RE.lastIndex = 0;
  let fnMatch: RegExpExecArray | null;
  while ((fnMatch = CSS_COLOR_FN_RE.exec(cleaned)) !== null) {
    const fn = fnMatch[1]!.toLowerCase();
    const start = fnMatch.index;
    const openParen = start + fnMatch[0].length - 1;
    let depth = 1;
    let j = openParen + 1;
    while (j < cleaned.length && depth > 0) {
      if (cleaned[j] === "(") depth++;
      else if (cleaned[j] === ")") depth--;
      j++;
    }
    if (depth !== 0) continue;
    const inner = cleaned.slice(openParen + 1, j - 1).trim();
    if (!isCssColorFunction(fn, inner)) continue;
    record(cleaned.slice(start, j).replace(/\s+/g, " ").toLowerCase());
  }

  // Names such as red are colours only where a colour can stand, so words in texts and class names are left alone.
  const named = (value: string) => {
    for (const word of value.replace(/url\([^)]*\)|--[\w-]+/g, " ").match(/(?<![\w#.-])[a-z]+(?![\w(-])/gi) ?? []) {
      if (CSS_NAMED_COLORS.has(word.toLowerCase())) record(word.toLowerCase());
    }
  };
  if (opts.ext === ".css") for (const match of cleaned.matchAll(/(?<=[{;]\s*)(--[\w-]+|[\w-]*(?:color|background|border|outline|fill|stroke|shadow|image|mask|filter|decoration|rule)[\w-]*)\s*:([^;{}]+)/g)) named(match[2]!);
  if (opts.ext === ".svg") {
    for (const match of cleaned.matchAll(/\b(?:fill|stroke|color|stop-?color|flood-?color)=(["'])([a-zA-Z]+)\1/gi)) named(match[2]!);
    for (const match of cleaned.matchAll(/(?<=[{;"']\s*)(?:fill|stroke|(?:[a-z]+-)?color)\s*:([^;{}"']+)/gi)) named(match[1]!);
  }
  if (opts.ext === ".ts" || opts.ext === ".tsx") {
    for (const match of cleaned.matchAll(SCRIPT_COLOUR_RE)) quotedIn(valueFrom(cleaned, match.index + match[0].length, match[1] === "=")).forEach(named);
    for (const match of cleaned.matchAll(/\baddColorStop\(/g)) quotedIn(valueFrom(cleaned, match.index + match[0].length - 1, true)).forEach(named);
  }

  return counts;
}

function collectFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full));
    else if (SCANNABLE_EXTS.has(path.extname(entry.name)) && !/\.test\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out.sort();
}

function scanWorkspaceSrc(rootDir: string): FileColorMap {
  const result: FileColorMap = {};
  for (const fullPath of collectFiles(rootDir)) {
    const rel = path.relative(rootDir, fullPath).replaceAll("\\", "/");
    const counts = scanSourceForColors(fs.readFileSync(fullPath, "utf8"), {
      ext: path.extname(fullPath),
      filePath: rel,
    });
    if (Object.keys(counts).length > 0) result[rel] = counts;
  }
  return result;
}

type GuardrailConfig = {
  allowlist: Allowlist;
  baseline: FileColorMap;
};

/** Evaluates scanned per-file colour counts against the allowlist and the legacy baseline, which may only shrink. */
export function evaluateGuardrails(scanned: FileColorMap, config: GuardrailConfig) {
  const violations: string[] = [];
  const staleBaseline: string[] = [];
  const staleAllowlist: string[] = [];
  const invalidAllowlist: string[] = [];

  for (const [file, colors] of Object.entries(scanned).sort(([a], [b]) => a.localeCompare(b))) {
    const allowed = config.allowlist[file]?.colors ?? {};
    const legacy = config.baseline[file] ?? {};
    for (const [color, actual] of Object.entries(colors).sort(([a], [b]) => a.localeCompare(b))) {
      const budget = (allowed[color] ?? 0) + (legacy[color] ?? 0);
      if (actual > budget) {
        violations.push(`${file}: unexpected raw colour ${color} (found ${actual}, allowed ${budget})`);
      }
    }
  }

  for (const [file, entry] of Object.entries(config.allowlist)) {
    if (file.endsWith("/") || !file.includes(".")) {
      invalidAllowlist.push(`${file}: allowlist entries must target a specific file, not a directory`);
    }
    if (!entry.reason.trim()) {
      invalidAllowlist.push(`${file}: allowlist entry requires a specific reason`);
    }
    const actualColors = scanned[file] ?? {};
    for (const color of Object.keys(entry.colors)) {
      const actual = actualColors[color] ?? 0, budget = entry.colors[color]! + (config.baseline[file]?.[color] ?? 0);
      if (!actual) staleAllowlist.push(`${file}: allowlisted colour ${color} is no longer present`);
      else if (actual < budget) staleAllowlist.push(`${file}: lower the allowance of ${color} to ${actual}, it still says ${budget}`);
    }
  }

  for (const [file, colors] of Object.entries(config.baseline)) {
    for (const [color, legacy] of Object.entries(colors)) {
      const actual = scanned[file]?.[color] ?? 0, budget = legacy + (config.allowlist[file]?.colors[color] ?? 0);
      if (!actual) staleBaseline.push(`${file}: baseline colour ${color} is no longer used`);
      // Room left over is room for the same colour to come back unnoticed.
      else if (actual < budget) staleBaseline.push(`${file}: lower the baseline of ${color} to ${actual}, it still says ${budget}`);
    }
  }

  const ok = violations.length === 0 && staleBaseline.length === 0 && staleAllowlist.length === 0 && invalidAllowlist.length === 0;
  return { ok, violations, staleBaseline, staleAllowlist, invalidAllowlist };
}

test("apps/learn/src matches D09 colour baseline and allowlist with no new raw colours", () => {
  const scanned = scanWorkspaceSrc(SRC_ROOT);
  const report = evaluateGuardrails(scanned, {
    allowlist: ALLOWLIST,
    baseline: LEGACY_BASELINE,
  });

  expect(report.invalidAllowlist).toEqual([]);
  expect(report.staleAllowlist).toEqual([]);
  expect(report.staleBaseline).toEqual([]);
  expect(report.violations).toEqual([]);
  expect(report.ok).toBe(true);
});

test("the wall in the bar is painted in the colours of the theme", () => {
  const theme = fs.readFileSync(path.join(SRC_ROOT, "../../../packages/design/themes/original.css"), "utf8");
  const wall = ["--wall", "--wall-0", "--wall-1", "--wall-2", "--wall-3", "--wall-4"].map((name) => theme.match(new RegExp(`${name}:\\s*([^;]+);`))![1]!.toLowerCase());
  expect(Object.keys(scanSourceForColors(fs.readFileSync(path.join(SRC_ROOT, "assets/dinding.svg"), "utf8"), { ext: ".svg" })).sort()).toEqual(wall.sort());
});

describe("D09 colour scanner and guardrail controls", () => {
  test("detects new hex, rgb, hsl, and canvas raw colours", () => {
    const scanned: FileColorMap = {
      "Card.module.css": scanSourceForColors(".card { color: #123456; border-color: hsl(210 50% 40%); }", { ext: ".css" }),
      "Badge.tsx": scanSourceForColors('<div style={{ background: "rgb(1, 2, 3)" }} />', { ext: ".tsx" }),
      "CanvasHex.ts": scanSourceForColors('ctx.fillStyle = "#123456"; ctx.strokeStyle = "rgb(1, 2, 3)";', { ext: ".ts" }),
      "CanvasNamed.ts": scanSourceForColors('ctx.fillStyle = "crimson";', { ext: ".ts" }),
    };
    const report = evaluateGuardrails(scanned, { allowlist: {}, baseline: {} });
    expect(report.ok).toBe(false);
    expect(report.violations).toEqual([
      "Badge.tsx: unexpected raw colour rgb(1, 2, 3) (found 1, allowed 0)",
      "CanvasHex.ts: unexpected raw colour #123456 (found 1, allowed 0)",
      "CanvasHex.ts: unexpected raw colour rgb(1, 2, 3) (found 1, allowed 0)",
      "CanvasNamed.ts: unexpected raw colour crimson (found 1, allowed 0)",
      "Card.module.css: unexpected raw colour #123456 (found 1, allowed 0)",
      "Card.module.css: unexpected raw colour hsl(210 50% 40%) (found 1, allowed 0)",
    ]);
  });

  test("allows valid CSS custom property tokens, comments, regexes, URL fragments, and token definitions", () => {
    const scanned: FileColorMap = {
      "Button.module.css": scanSourceForColors(
        "/* #ff0000 rgb(1,2,3) */\n.btn { color: var(--on-accent); background: var(--accent); border: 2px solid var(--line); }",
        { ext: ".css" },
      ),
      "Helper.tsx": scanSourceForColors(
        '// #abcdef hsl(0, 100%, 50%)\nconst re = /#[0-9a-f]{6}/i;\nconst url = "https://example.test/#deadbeef";\nconst link = <a href="#cafe">go</a>;\nconst cssFn = rgb(view.getComputedStyle(node).color);',
        { ext: ".tsx" },
      ),
      "Icon.svg": scanSourceForColors(
        '<!-- #112233 --><svg><path fill="url(#bed)" stroke="var(--accent)" /></svg>',
        { ext: ".svg" },
      ),
      "packages/design/tokens/base.css": scanSourceForColors(":root { --bg: #07081b; --accent: #47ffff; }", {
        ext: ".css",
        filePath: "packages/design/tokens/base.css",
      }),
    };
    const report = evaluateGuardrails(scanned, { allowlist: {}, baseline: {} });
    expect(report.ok).toBe(true);
    expect(report.violations).toEqual([]);
  });

  test("allows allowlisted learner examples without exempting the whole lessons folder", () => {
    const allowlist: Allowlist = {
      "lessons/kasus-ketik.ts": {
        reason: "Learner CSS example.",
        colors: { "#17182b": 1 },
      },
    };
    const okScanned: FileColorMap = {
      "lessons/kasus-ketik.ts": scanSourceForColors("const css = 'body { color: #17182b; }';", { ext: ".ts" }),
    };
    expect(evaluateGuardrails(okScanned, { allowlist, baseline: {} }).ok).toBe(true);

    const siblingLesson: FileColorMap = {
      ...okScanned,
      "lessons/isi.tsx": scanSourceForColors('<div style={{ color: "#17182b" }} />', { ext: ".tsx" }),
    };
    const badReport = evaluateGuardrails(siblingLesson, { allowlist, baseline: {} });
    expect(badReport.ok).toBe(false);
    expect(badReport.violations).toContain("lessons/isi.tsx: unexpected raw colour #17182b (found 1, allowed 0)");
  });

  test("rejects stale baseline and stale allowlist entries", () => {
    const report = evaluateGuardrails(
      { "style.css": {}, "lessons/ai.tsx": {} },
      {
        allowlist: { "lessons/ai.tsx": { reason: "Learner example.", colors: { "#b4b8c9": 1 } } },
        baseline: { "style.css": { "#123456": 1 } },
      },
    );
    expect(report.ok).toBe(false);
    expect(report.staleAllowlist).toEqual(["lessons/ai.tsx: allowlisted colour #b4b8c9 is no longer present"]);
    expect(report.staleBaseline).toEqual(["style.css: baseline colour #123456 is no longer used"]);
  });

  test("ignores line number shifts when comments or blank lines are added", () => {
    const original = scanSourceForColors(".box { color: #abcdef; }", { ext: ".css" });
    const shifted = scanSourceForColors("\n\n\n/* shifted down */\n\n.box { color: #ABCDEF; }", { ext: ".css" });
    const baseline: FileColorMap = { "legacy.css": original };
    expect(evaluateGuardrails({ "legacy.css": shifted }, { allowlist: {}, baseline }).ok).toBe(true);
  });

  test("a cleaned-up colour lowers the baseline, so it cannot come back", () => {
    const baseline: FileColorMap = { "style.css": { "#123456": 3 } };
    const scanned: FileColorMap = { "style.css": scanSourceForColors(".a { color: #123456; } .b { color: #123456; }", { ext: ".css" }) };
    const report = evaluateGuardrails(scanned, { allowlist: {}, baseline });
    expect(report.ok).toBe(false);
    expect(report.staleBaseline).toEqual(["style.css: lower the baseline of #123456 to 2, it still says 3"]);
  });

  test("an allowance for a learner example shrinks with the example", () => {
    const allowlist: Allowlist = { "lessons/kasus-ketik.ts": { reason: "Learner CSS example.", colors: { "#17182b": 5 } } };
    const report = evaluateGuardrails({ "lessons/kasus-ketik.ts": { "#17182b": 1 } }, { allowlist, baseline: {} });
    expect(report.ok).toBe(false);
    expect(report.staleAllowlist).toEqual(["lessons/kasus-ketik.ts: lower the allowance of #17182b to 1, it still says 5"]);
  });

  test("a colour by name is found wherever a colour can stand", () => {
    const found = (ext: string, source: string) => Object.entries(scanSourceForColors(source, { ext })).flatMap(([color, times]) => Array<string>(times).fill(color)).sort();
    for (const [source, colors] of [
      ['<i style={{ color: on ? "red" : "white" }} />', ["red", "white"]],
      ['<i style={{ boxShadow: "0 0 4px red", outline: "1px solid red", borderTop: "1px solid red" }} />', ["red", "red", "red"]],
      ['<path fill={"red"} />', ["red"]],
      ['<path fill={on ? "red" : "blue"} stroke="teal" />', ["blue", "red", "teal"]],
      ["<i style={{ background: `linear-gradient(red, ${on ? 'blue' : 'teal'})` }} />", ["blue", "red", "teal"]],
      ['<i style={{ filter: "drop-shadow(0 0 2px black)", textDecoration: "underline red", textDecorationColor: "teal", WebkitTextStroke: "1px blue" }} />', ["black", "blue", "red", "teal"]],
      ['<i style={{ "--ink": "red" } as CSSProperties} />', ["red"]],
    ] as const) expect(found(".tsx", source)).toEqual([...colors]);
    for (const [source, colors] of [
      ['g.addColorStop(0, "red");', ["red"]],
      ['ctx.fillStyle = on ? "red" : "blue"; say("green");', ["blue", "red"]],
      ['const look = { color: "red", name: "green" };', ["red"]],
    ] as const) expect(found(".ts", source)).toEqual([...colors]);
    expect(found(".svg", '<path style="fill:red"/><style>.a{fill:blue}</style>')).toEqual(["blue", "red"]);
    expect(found(".css", ".a { background:hwb(194 0% 0%); }")).toEqual(["hwb(194 0% 0%)"]);
    expect(found(".css", ".a { color:color-mix(in srgb,var(--third) 85%,transparent); }")).toEqual([]);
    expect(found(".css", ".a { color:color-mix(in srgb,red 85%,transparent); }")).toEqual(["color-mix(in srgb,red 85%,transparent)", "red"]);
    expect(found(".css", ".a { color:color-mix(in srgb,var(--third),#123456); }")).toEqual(["#123456", "color-mix(in srgb,var(--third),#123456)"]);
    expect(found(".css", ".a { filter:drop-shadow(0 0 2px black); text-decoration:underline red; column-rule:1px solid blue; }")).toEqual(["black", "blue", "red"]);
    expect(found(".css", `.a { background:url("data:image/svg+xml,<svg width='100%'><path fill='%23ff0000'/></svg>"); }`)).toEqual(["#ff0000"]);
    expect(found(".css", `.a { background:url("data:image/svg+xml,%3Csvg%3E%3Cpath fill='%23ff0000' stroke='red'/%3E%3C/svg%3E"); }`)).toEqual(["#ff0000", "red"]);
  });
  test("a word is not a colour just because one has that name", () => {
    for (const source of ['<p className="red">Tombolnya orange, latarnya snow.</p>', 'const name = "tan"; if (color === "red") go();', '<Toy border={2} label="gold" />', 'const fill = (row: Row) => row.name;', '<p>Tulis background: lalu warnanya</p><Istilah word="gold" />']) expect(scanSourceForColors(source, { ext: ".tsx" })).toEqual({});
  });

  test("no folder is exempt, also not the comics, the gallery or the shared styles", () => {
    for (const file of ["comic/draw.ts", "dev/Preview.module.css", "styles/tokens.css"]) {
      const scanned: FileColorMap = { [file]: scanSourceForColors(file.endsWith(".css") ? ".box { color: #123456; }" : 'const ink = "#123456";', { ext: path.extname(file) }) };
      expect(evaluateGuardrails(scanned, { allowlist: {}, baseline: {} }).violations).toEqual([`${file}: unexpected raw colour #123456 (found 1, allowed 0)`]);
    }
  });
});
