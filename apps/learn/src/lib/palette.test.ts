import { expect, spyOn, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { type Palette, paletteFrom, TOKENS } from "./palette";

const design = path.resolve(import.meta.dir, "../../../../packages/design");
const colours = (file: string) => Object.fromEntries([...fs.readFileSync(path.join(design, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((match) => [match[1]!, match[2]!.trim()]));
const missingIn = (from: Record<string, string>) => TOKENS.filter((name) => !from[name]);
const styleOf = (from: Record<string, string>) => ({ color: "text", getPropertyValue: (name: string) => from[name] ?? "" });
const original = { ...colours("tokens/base.css"), ...colours("themes/original.css") };

test("Original has every colour, and its own file holds nothing else", () => {
  expect(missingIn(original)).toEqual([]);
  expect(Object.keys(colours("themes/original.css")).filter((name) => !(TOKENS as readonly string[]).includes(name))).toEqual([]);
});
test("any other theme names every colour itself, so nothing of Original shines through", () => {
  for (const file of fs.readdirSync(path.join(design, "themes")).filter((name) => name !== "original.css")) expect([file, missingIn(colours(`themes/${file}`))]).toEqual([file, []]);
});
test("a palette with one colour missing says which, and draws that one in the text colour", () => {
  const told = spyOn(console, "error").mockImplementation(() => {});
  try {
    const whole = paletteFrom(styleOf(original));
    expect(whole["--skill-locked"]).toBe("#e5484d");
    expect(told).not.toHaveBeenCalled();
    for (const name of TOKENS) {
      const { [name]: _, ...rest } = original;
      expect(missingIn(rest)).toEqual([name]);
      expect(paletteFrom(styleOf(rest))).toEqual({ ...whole, [name]: "text" } as Palette);
      expect(told.mock.lastCall).toEqual([`Theme without ${name}`]);
    }
  } finally { told.mockRestore(); }
});
