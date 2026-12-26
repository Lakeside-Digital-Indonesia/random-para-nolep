import { expect, test } from "bun:test";
import { catalog } from "./catalog";

test("all shared UI exports have a gallery example", async () => {
  const names = [];
  for (const file of ["Top", "Page", "Form", "ui/controls/Action", "ui/controls/Board", "ui/controls/Field", "ui/art/Machine", "ui/art/Panel", "ui/art/Stamp", "ui/art/Strip", "ui/art/Wall", "MenuView", "learning/Frame", "learning/Theory", "learning/Made", "learning/Pane", "toys/Cells", "comic/Feedback"]) {
    const source = await Bun.file(`${import.meta.dir}/../${file}.tsx`).text();
    for (const match of source.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)) names.push(match[1]);
  }
  expect([...new Set(Object.values(catalog).flatMap(group => group.parts))].sort()).toEqual(names.sort());
});

test("the menu example counts the lessons there are", async () => {
  const read = (file: string) => Bun.file(`${import.meta.dir}/${file}`).text();
  const made = [...(await read("../lessons/index.ts")).matchAll(/^ {2}\{ id: "[\w-]+", code: "/gm)].length;
  expect(await read("MenuExample.tsx")).toContain(`const made = ${made};`);
});
