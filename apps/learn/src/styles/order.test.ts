/** A rule under a condition that a plain rule after it always beats does nothing, and it looks alive in the source. */
import { expect, test } from "bun:test";
import { Glob } from "bun";

type Rule = { where: string[]; selectors: string[]; props: string[]; at: number };
/** Splits at a sign that stands outside brackets and quotes. */
function split(text: string, sign: string) {
  const out: string[] = [];
  let depth = 0, quote = "", from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quote) { if (c === quote) quote = ""; }
    else if (c === '"' || c === "'") quote = c;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === sign && !depth) { out.push(text.slice(from, i)); from = i + 1; }
  }
  return [...out, text.slice(from)].map((part) => part.trim()).filter(Boolean);
}
/** One way to write a selector, so `:global(.a > .b)` and `.a>.b` are the same. Weight stays: `:where()` is kept. */
function plain(selector: string) {
  let text = selector;
  for (let before = ""; before !== text;) { before = text; text = text.replace(/:global\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g, "$1"); }
  return text.replace(/\s*([>+~,])\s*/g, "$1").replace(/::(before|after)/g, ":$1").replace(/\s+/g, " ").trim();
}
function rulesOf(css: string): Rule[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, (comment) => " ".repeat(comment.length)), rules: Rule[] = [];
  const walk = (from: number, to: number, where: string[]) => {
    for (let i = from; i < to;) {
      const open = text.indexOf("{", i), stop = text.indexOf(";", i);
      if (open < 0 || open >= to) return;
      // A statement without a block, such as @import.
      if (stop >= 0 && stop < open) { i = stop + 1; continue; }
      let close = open + 1;
      for (let depth = 1; depth; close++) { if (text[close] === "{") depth++; else if (text[close] === "}") depth--; }
      const head = text.slice(i, open).trim();
      if (/^@(media|container)/.test(head)) walk(open + 1, close - 1, [...where, ...split(head.replace(/\s+and\s+/g, ";").replace(/^@(media|container)\s*/, "$1 "), ";").map((part, n, all) => (n ? `${all[0]!.split(" ")[0]} ${part}` : part).replace(/\s+/g, " "))]);
      else if (/^@layer/.test(head)) walk(open + 1, close - 1, where);
      else if (!head.startsWith("@")) rules.push({ where, selectors: split(head, ",").map(plain), at: i + text.slice(i, open).search(/\S/), props: split(text.slice(open + 1, close - 1), ";").filter((one) => !/!important\s*$/.test(one)).map((one) => one.slice(0, one.indexOf(":")).trim()) });
      i = close;
    }
  };
  walk(0, text.length, []);
  return rules;
}
/** What a shorthand sets besides the names that begin with its own. */
const ALSO: Record<string, RegExp> = { inset: /^(top|right|bottom|left)$/, font: /^line-height$/, gap: /^(row|column)-gap$/, flex: /^flex-(grow|shrink|basis)$/, "grid-area": /^grid-(row|column)/, "grid-template": /^grid-template-/, overflow: /^overflow-/, "place-items": /^(align|justify)-items$/ };
const sets = (later: string, prop: string) => later === prop || (!later.startsWith("--") && !/^flex$/.test(later) && prop.startsWith(`${later}-`)) || !!ALSO[later]?.test(prop);

/** Conditional declarations that a later rule with the same selector and fewer conditions sets again. */
export function dead(css: string) {
  const rules = rulesOf(css), out: string[] = [];
  rules.forEach((rule, i) => {
    if (!rule.where.length) return;
    for (const selector of rule.selectors) for (const prop of rule.props) {
      const by = rules.slice(i + 1).find((later) => later.where.length < rule.where.length && later.where.every((one) => rule.where.includes(one)) && later.selectors.includes(selector) && later.props.some((one) => sets(one, prop)));
      if (by) out.push(`${selector} { ${prop} } under ${rule.where.join(" and ")}: line ${css.slice(0, rule.at).split("\n").length} loses to line ${css.slice(0, by.at).split("\n").length}`);
    }
  });
  return out;
}

test("no rule under @media or @container loses to a plain rule after it", async () => {
  const found: string[] = [];
  for await (const file of new Glob("**/*.css").scan(`${import.meta.dir}/..`)) found.push(...dead(await Bun.file(`${import.meta.dir}/../${file}`).text()).map((one) => `${file}: ${one}`));
  expect(found.sort()).toEqual([]);
});
test("such a rule is found, however it is written", () => {
  const media = "@media (max-width:699px) and (max-height:679px)";
  for (const css of [
    `${media} { .board :global(.dock) { position:static; } } .board :global(.dock) { position:sticky; }`,
    `${media} { .page > header { display:none; } }\n/* } */ .page>header { display:flex; }`,
    `${media} { .a, .b { padding-block:8px; row-gap:1px; } } .b { padding:0; gap:2px; }`,
    `${media} { .a { gap:8px; } } @media (max-width:699px) { .a { gap:9px; } }`,
    "@container (min-width:400px) { .foot { gap:10px; } } .foot { gap:4px; }",
    "@media (hover:hover) { .go:hover { color:red; } } .go:hover { color:blue; }",
  ]) expect([css, dead(css).length]).toEqual([css, css.includes(".b {") ? 2 : 1]);
});
test("a rule that can still decide something is left alone", () => {
  for (const css of [
    ".a { gap:4px; } @media (max-width:699px) { .a { gap:8px; } }",
    "@media (max-width:699px) { .a { gap:8px; } } .b .a { gap:4px; } .a { color:red; }",
    "@media (max-width:699px) { .a { gap:8px; } } @media (min-width:700px) { .a { gap:4px; } }",
    "@media (max-width:699px) { .a { gap:8px !important; } } .a { gap:4px; }",
    "@media (max-width:699px) { .board .a { gap:8px; } } :where(.board) .a { gap:4px; }",
    "@media (max-width:699px) { .a { flex-wrap:wrap; } } .a { flex:1; }",
  ]) expect([css, dead(css)]).toEqual([css, []]);
});
