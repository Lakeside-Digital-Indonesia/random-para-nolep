/** Old screens share one set of global styles, so a class name must not mean two things. New styles go in CSS Modules. */
import { expect, test } from "bun:test";
import { Glob } from "bun";
import known from "./styles/globals.json";

/** Deliberately the same thing on both sides, or styled only under a parent of their own. */
const SHARED = ["go", "quiet", "moves", "levels", "tabs", "files", "sheet", "sr", "front", "back", "row"];
type Files = Record<string, string>;
const read = async (pattern: string, skip = /$^/) => {
  const files: Files = {};
  for await (const file of new Glob(pattern).scan(import.meta.dir)) if (!skip.test(file)) files[file] = await Bun.file(`${import.meta.dir}/${file}`).text();
  return files;
};
const classesIn = (files: Files) => {
  const names = new Set<string>();
  for (const text of Object.values(files))
    for (const [, plain, code = ""] of text.matchAll(/className=(?:"([^"]*)"|\{([^}]*)\})/g))
      for (const part of plain !== undefined ? [plain] : [...code.matchAll(/["`]([^"`]*)["`]/g)].map((match) => match[1]!)) for (const name of part.match(/[\w-]+/g) ?? []) names.add(name);
  return names;
};
const clashes = (lessons: Files, pages: Files) => { const around = classesIn(pages); return [...classesIn(lessons)].filter((name) => around.has(name) && !SHARED.includes(name)); };

const bare = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\([^)]*\)|"[^"]*"/g, "");
/** Everything in front of a brace, without the values between braces. */
const selectorsIn = (css: string) => [...bare(css).matchAll(/([^{};]+)\{/g)].map((match) => match[1]!).filter((one) => !one.trim().startsWith("@"));
const namesIn = (text: string) => [...text.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((match) => match[1]!);
/** What a module writes outside its own names: `:global(.x)`, `:global .x` and the block form. */
const reachOf = (css: string) => selectorsIn(css).flatMap((one) => /:global(?!\()/.test(one) ? ["a bare :global"] : [...one.matchAll(/:global\(((?:[^()]|\([^()]*\))*)\)/g)].flatMap((match) => namesIn(match[1]!)));
const strangers = (names: string[]) => [...new Set(names)].filter((name) => !known.includes(name));

test("no class name is used by the lessons and by the pages around them", async () => {
  expect(clashes(await read("{learning,lessons,toys}/*.tsx", /Ujian/), await read("*.tsx"))).toEqual([]);
});
test("a clash is still caught, however the class is written", () => {
  const page = { "Page.tsx": `<p className="card">` };
  expect(clashes({ "a.tsx": `<p className="card big">` }, page)).toEqual(["card"]);
  expect(clashes({ "a.tsx": `<p className={on ? "card" : "plain"}>` }, page)).toEqual(["card"]);
  expect(clashes({ "a.tsx": `<p className={css.card}>` }, page)).toEqual([]);
});
test("no new global class appears", async () => {
  const css = await read("**/*.css", /\.module\.css$/), modules = await read("**/*.module.css");
  expect(strangers(Object.values(css).flatMap(selectorsIn).flatMap(namesIn))).toEqual([]);
  expect(strangers(Object.values(modules).flatMap(reachOf))).toEqual([]);
});
test("a new global class would be caught", () => {
  expect(strangers(selectorsIn(`@media (min-width:1.5rem) { .bar .brand-new { color:red; } } /* .old */`).flatMap(namesIn))).toEqual(["brand-new"]);
  expect(strangers(reachOf(`.own :global(.brand-new) { gap:.5em; } .own { gap:0; }`))).toEqual(["brand-new"]);
  expect(strangers(reachOf(`:global { .bar { gap:0; } }`))).toEqual(["a bare :global"]);
});
test("the foundation styles elements and preferences, never classes", async () => {
  const layers = await read("styles/{calm,foundation,preferences}.css");
  expect(Object.keys(layers)).toHaveLength(3);
  // The one exception was there before the layers.
  expect(Object.values(layers).flatMap(selectorsIn).flatMap(namesIn)).toEqual(["quiet"]);
});
test("a module is imported for its names, or the production build drops it", async () => {
  const bareImports = Object.entries(await read("**/*.{ts,tsx}", /\.test\.ts$/)).filter(([, text]) => /import\s*["'][^"']*\.module\.css["']/.test(text)).map(([file]) => file);
  expect(bareImports).toEqual([]);
});
