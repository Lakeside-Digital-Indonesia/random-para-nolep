/**
 * The few things a hand can do in a lesson, as moves to put in an answer key (kunci/<lesson>.cjs).
 * A move is a function of the page. With a finger on a phone it taps, with a mouse it clicks.
 */
const hit = (page, target) => (page.touch ? target.tap() : target.click());
/** Buttons by their exact name, one after the other. */
const press = (...names) => async (page) => { for (const name of names) await hit(page, page.getByRole("button", { name, exact: true })); };
/** The first thing that matches, by selector and optionally by its words. */
const pick = (selector, text) => (page) => hit(page, (text ? page.locator(selector, { hasText: text }) : page.locator(selector)).first());
/** One of several that match, counted from 0. -1 is the last. */
const at = (selector, index) => (page) => hit(page, index < 0 ? page.locator(selector).last() : page.locator(selector).nth(index));
/** A tag on a line of the code, by the line and the words on the button. */
const mark = (row, text) => (page) => hit(page, page.locator(".code .line").nth(row).locator("button", { hasText: text }));
/** Tags by number: [line, button] one after the other. */
const tags = (...picks) => async (page) => { for (const [row, tag] of picks) await hit(page, page.locator(".code .choice").nth(row).locator("button").nth(tag)); };
/** What is in the folder that is open, one after the other. */
const find = (...names) => async (page) => { for (const name of names) await hit(page, page.locator('[aria-label="Folder"] ul button', { hasText: name })); };
/** The whole file at once, and then the wait of the page beside it. */
const write = (file, text) => async (page) => { await page.getByLabel(file, { exact: true }).fill(text); await page.waitForTimeout(450); };
/** A field by its selector. */
const fill = (selector, text) => (page) => page.locator(selector).fill(String(text));
/** A number in the code. The line it stands on lights up. */
const number = (label, value) => fill(`.code input[aria-label="${label}"]`, value);
/** A handle by its name, step by step like the arrow keys do. */
const slide = (name, value) => async (page) => {
  const handle = page.getByRole("slider", { name });
  await handle.focus();
  for (let now; (now = Number(await handle.getAttribute("aria-valuenow"))) !== value;) await page.keyboard.press(now > value ? "ArrowLeft" : "ArrowRight");
};
/** Several moves as one. */
const then = (...moves) => async (page) => { for (const move of moves) await move(page); };

module.exports = { press, pick, at, mark, tags, find, write, fill, number, slide, then };
