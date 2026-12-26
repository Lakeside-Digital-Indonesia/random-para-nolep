/**
 * Watches a comic while it is played: the first time a technical word is on screen in a part, it has to come with its
 * everyday word and its meaning; after it was introduced, the everyday word is gone. The list is src/lib/istilah.ts.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), { stripTypeScriptTypes } = require("node:module");
const source = stripTypeScriptTypes(fs.readFileSync(path.join(__dirname, "../src/lib/istilah.ts"), "utf8"));
const { terms, parts } = new Function(`${source.replace(/^export /gm, "")}\nreturn { terms, parts };`)();

function watchWords(page, lesson) {
  const orderOf = parts.filter(one => one.id.startsWith(lesson + "/"));
  let part = "", seen = new Set();
  /** Call it on every new screen, before pressing on. */
  return async () => {
    const now = await page.evaluate(() => {
      const comic = document.querySelector("[data-comic]"), marked = [...comic.querySelectorAll("[data-istilah]")];
      const plain = comic.cloneNode(true);
      for (const one of plain.querySelectorAll("[data-istilah], svg, .sr")) one.replaceWith(" ");
      return { at: [...document.querySelectorAll(".bar ol li")].findIndex((one) => one.dataset.state === "now"), text: plain.textContent, marked: marked.map((one) => ({ name: one.dataset.istilah, shown: one.querySelector("button").textContent, means: one.querySelector("[popover]").textContent })) };
    });
    const { id } = orderOf[now.at], order = parts.findIndex((one) => one.id === id);
    if (id !== part) { part = id; seen = new Set(); }
    const has = (word) => new RegExp(`(?<![\\w-])${word}(?!\\w)`, "i").test(now.text);
    for (const { name, shown, means } of now.marked) {
      if (terms[name].plain) assert.ok(shown.toLowerCase() === `${name}/${terms[name].plain}`, `${id}: "${shown}"`);
      assert.ok(means.includes(terms[name].means), `${id}: ${name} has no meaning`);
      seen.add(name);
    }
    for (const [name, term] of Object.entries(terms)) {
      const from = parts.findIndex((one) => one.id === term.from);
      if (term.plain && has(name)) assert.ok(seen.has(name), `${id}: "${name}" is on screen before ${name}/${term.plain}: ${now.text.slice(0, 200)}`);
      // "piksel" is a dot of a picture in the comics and gives way to px as a unit on the web, so a word with a meaning of its own may stay.
      if (order > from) for (const word of term.instead) assert.ok(terms[word] || !has(word), `${id}: "${word}" instead of ${name}: ${now.text.slice(0, 200)}`);
    }
  };
}
module.exports = { watchWords };
