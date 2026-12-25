/** Who may know whom. Shared pieces that know a lesson or a screen cannot be used by the next one. */
import { expect, test } from "bun:test";
import { Glob } from "bun";
import path from "node:path";

/** A screen is any file in src itself, so `Istilah.tsx` counts as one too. */
const SCREEN = "a screen";
/** What a folder may import besides itself and packages. Those not named here may import everything but the gallery. */
const MAY: Record<string, string[]> = { lib: [], learning: ["lib", "ui"], toys: ["lib", "ui"], ui: ["lib"] };
const ALLOWED: Record<string, string> = {
  "learning/Frame.tsx -> Istilah": "The task and the hints are plain sentences, and [marks] in them become words that can be pressed.",
  "learning/Theory.tsx -> Istilah": "The same for a card of theory.",
  "toys/Page.tsx -> learning/Pane": "The page of an example scrolls like every other pane of the board.",
  "ui/art/Panel.tsx -> toys/Cells": "The stray cells on the dark side are the ones that fly off a broken page.",
  "lib/progress.ts -> lessons": "What is locked and what comes next is worked out from the list of lessons.",
  "lib/progress.ts -> lessons/kasus-ujian": "Which skills an exam covers.",
  "lib/progress.ts -> lessons/proyek": "Which exams a project needs.",
  "lib/tree.ts -> lessons": "The tree hangs the lessons in their place.",
  "lib/tree.ts -> lessons/kasus-ujian": "Which parts have an exam.",
  "main.tsx -> dev/Gallery": "The gallery opens in dev only, behind import.meta.env.DEV.",
};

type Files = Record<string, string>;
const folder = (file: string) => (file.includes("/") ? file.split("/")[0]! : SCREEN);
/** Every import that crosses a border it should not, as `from -> to`. */
export function crossings(files: Files) {
  const out: string[] = [];
  for (const [file, text] of Object.entries(files)) for (const [, spec] of text.replace(/^\s*\/\/.*$/gm, "").matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.[^"']+)["']/g)) {
    if (/\.(css|json|svg|png|webp|avif|jpg)$/.test(spec!)) continue;
    const to = path.posix.join(path.posix.dirname(file), spec!), [from, at] = [folder(file), folder(to)];
    // Outside src, such as an asset of the landing page.
    if (to.startsWith("..") || from === at) continue;
    if (at === "dev" || (MAY[from] && !MAY[from].includes(at))) out.push(`${file} -> ${to}`);
  }
  return out.sort();
}

test("shared pieces and the rules know no lesson and no screen, and nothing but main opens the gallery", async () => {
  const files: Files = {};
  for await (const file of new Glob("**/*.{ts,tsx}").scan(import.meta.dir)) if (!file.includes(".test.")) files[file] = await Bun.file(`${import.meta.dir}/${file}`).text();
  // Both ways: a new crossing, and an exception nobody needs any more.
  expect(crossings(files)).toEqual(Object.keys(ALLOWED).sort());
});
test("a crossing is found, however it is written", () => {
  for (const [file, text, to] of [
    ["toys/Code.tsx", 'import { lessons } from "../lessons";', "lessons"],
    ["learning/Frame.tsx", 'import type { Lesson } from "../lessons/index";', "lessons/index"],
    ["ui/controls/Field.tsx", 'export { Menu } from "../../Menu";', "Menu"],
    ["ui/art/Wall.tsx", 'const late = import("../../comic/draw");', "comic/draw"],
    ["Menu.tsx", 'import { Gallery } from "./dev/Gallery";', "dev/Gallery"],
    ["lib/tree.ts", 'import "../dev/catalog";', "dev/catalog"],
    ["lib/account.ts", 'import { Gate } from "../Gate";', "Gate"],
  ] as const) expect(crossings({ [file]: text })).toEqual([`${file} -> ${to}`]);
});
test("what may be imported is left alone", () => {
  for (const [file, text] of [
    ["lessons/isi.tsx", 'import { Page } from "../toys/Page"; import { Screen } from "../Form";'],
    ["learning/Frame.tsx", 'import { isCalm } from "../lib/settings"; import css from "./Board.module.css"; import { useTyping } from "./useTyping";'],
    ["ui/art/Panel.tsx", 'import keren from "../../assets/kucing-keren.avif"; import { useRef } from "react";'],
    ["dev/Gallery.tsx", 'import { Top } from "../Top";'],
    ["toys/Code.tsx", '  // import { lessons } from "../lessons";'],
    ["Top.tsx", 'import emblem from "../../landing/src/assets/emblem.svg";'],
  ] as const) expect([file, crossings({ [file]: text })]).toEqual([file, []]);
});
