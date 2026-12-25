/** What the cascade check keeps for later has to be whole, or a gap would be handed on to every branch. */
import { expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const { keepWhole, load } = require("./cascade.cjs");

test("only a whole recording of the new build is kept, and one that is there is left alone", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpn-rekam-")), file = path.join(dir, "a.json.gz"), made = { views: [{ id: "menu" }], failed: [] as string[] };
  expect(keepWhole(file, made, { groups: ["lesson:isi"] })).toBe(false);
  expect(keepWhole(file, made, { only: ["menu"] })).toBe(false);
  expect(keepWhole(file, { ...made, failed: ["pohon"] }, {})).toBe(false);
  expect(fs.existsSync(file)).toBe(false);
  expect(keepWhole(file, made, {})).toBe(true);
  expect(load(file)).toEqual(made);
  expect(keepWhole(file, { ...made, views: [] }, {})).toBe(false);
  expect(load(file).views.length).toBe(1);
  fs.rmSync(dir, { recursive: true });
});
