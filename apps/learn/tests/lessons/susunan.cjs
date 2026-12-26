/**
 * Where the task sits. On a wide screen it stands right over the answer, with the reply under it.
 * Scenes whose work starts on the left, or that have one column, are listed here with the reason.
 *   node tests/lessons/susunan.cjs --url http://127.0.0.1:4791 [--out <folder for pictures>]
 *   --break puts every task back over both columns, and must fail
 *   --only isi,layar,ujian looks at these lessons only, and at the exams when `ujian` is among them
 */
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { launchChromium, parseCli, readRegistry } = require("./common.cjs");
const { settle } = require("../browser.cjs");
const TOP = {
  "Ingat lagi": "one column",
};
const SIZES = [[1440, 900, "normal"], [1395, 700, "big"], [942, 472, "normal"], [942, 472, "big"], [360, 740, "normal"], [360, 740, "big"], [320, 568, "normal"], [320, 568, "big"]];
const EXAMS = ["ujian-isi-halaman", "ujian-tampilan"];

(async () => {
  const { url } = parseCli(), args = process.argv, out = args.includes("--out") ? args[args.indexOf("--out") + 1] : null, broken = args.includes("--break");
  const { all, web } = readRegistry(), wrong = [], only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
  let scenes = 0, split = 0;
  if (out) fs.mkdirSync(out, { recursive: true });
  const browser = await launchChromium();
  const check = async ([width, height, size]) => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 700 });
    await context.route("**/api/**", (route) => route.abort());
    const page = await context.newPage();
    await page.goto(url);
    const look = async (route, at) => {
      await page.evaluate(({ route, at, size, ids }) => {
        const now = Date.now();
        localStorage.setItem("rpn.learn.settings.v1", JSON.stringify({ texture: "full", motion: "off", size }));
        localStorage.setItem("rpn.learn.journal.v1", JSON.stringify(ids.map((lesson, i) => ({ id: lesson, v: 1, at: new Date(now - 9e5 + i).toISOString(), lesson, scene: "akhir", kind: "passed" }))));
        localStorage.setItem("rpn.learn.place.v1", JSON.stringify([{ lesson: route, at, changed: new Date(now).toISOString() }]));
        location.hash = `#/${route}`;
      }, { route, at, size, ids: all.map((one) => one.id) });
      await page.reload();
      const begin = page.getByRole("button", { name: /^Mulai/ });
      await page.locator(".ask>h1").or(begin).first().waitFor();
      if (await begin.count() && !(await page.locator(".ask>h1").count())) await begin.first().click();
      await page.locator(".ask>h1").waitFor();
      await page.evaluate((broken) => { document.querySelectorAll("dialog[open]").forEach((one) => one.close()); if (broken) document.querySelector(".scene").dataset.layout = "top"; return document.fonts.ready; }, broken);
      // The page that can be pulled measures its room in the first frames.
      await settle(page);
      await settle(page);
      const seen = await page.evaluate(() => {
        const box = (one) => { const { left, right, top, bottom, height } = one.getBoundingClientRect(); return { left, right, top, bottom, height }; };
        const bar = [...document.querySelectorAll(".bar>:is(a,button,.stage,.steps),.bar>ol>li:first-child")].map((one) => [one.matches(".steps,li") ? "the marks of the parts" : one.textContent.trim() || (one.matches("li") ? "the marks of the parts" : "the settings"), box(one)]).filter(([, one]) => one.height).sort(([, a], [, b]) => a.left - b.left);
        const crowded = bar.slice(1).flatMap(([name, one], i) => (one.left < bar[i][1].right - 1 ? [`${name} over ${bar[i][0]}`] : []));
        const toy = document.querySelector(".toy"), dock = document.querySelector(".dock"), way = [...dock.querySelectorAll("button")].at(-1);
        // On the board the dock has no box of its own, so its first visible part stands for it.
        const reply = [dock, ...dock.children].find((one) => one.getBoundingClientRect().height);
        return { crowded, title: document.querySelector(".ask>h1").textContent, choices: !!toy.lastElementChild.querySelector("button, input, textarea, select"), theory: !!toy.querySelector(":scope>.lesson-text"), task: box(document.querySelector(".instruction")), answer: box(toy.lastElementChild), dock: reply ? box(reply) : { height: 0 }, board: getComputedStyle(dock).display === "contents", way: way && box(way), covered: [...document.querySelectorAll(".ask>.levels button")].some((one) => { const at = one.getBoundingClientRect(); return !one.contains(document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2)); }), wide: document.documentElement.scrollWidth };
      });
      const { title, theory, task, answer, dock, way } = seen, say = (what) => wrong.push(`${route} ${at + 1} "${title}" ${width}x${height} ${size}: ${what}`);
      scenes++;
      if (seen.wide > width + 1) say("wider than the screen");
      if (seen.covered) say("the size buttons are covered");
      if (seen.crowded.length) say(`in the bar, ${seen.crowded.join(", ")}`);
      if (width >= 700 && (seen.board || !theory) && !(title in TOP)) {
        split++;
        if (Math.abs(task.left - answer.left) > 2 || task.bottom > answer.top + 1) say("the task is not over the answer");
        if (seen.board && !dock.height) say("nothing under the answer was measured");
        if (dock.height && (Math.abs(dock.left - answer.left) > 2 || answer.bottom > dock.top + 1)) say("the reply is not under the answer");
        if (seen.choices && answer.height < 60) say(`the answer is ${Math.round(answer.height)}px high`);
        // The scene may scroll a little with big text; at the normal size everything is in view.
        if (way?.height && size === "normal" && way.bottom > height + 1) say("the way on is below the screen");
      }
      if (out) await page.screenshot({ path: path.join(out, `${width}x${height}-${size}-${route}-${at + 1}.png`) });
    };
    for (const lesson of web) if (!only || only.includes(lesson.id)) for (let at = 0; at < lesson.sceneCount; at++) await look(lesson.id, at);
    if (!only || only.includes("ujian")) for (const exam of EXAMS) await look(exam, 0);
    await context.close();
  };
  try {
    const queue = [...SIZES];
    await Promise.all([0, 1, 2, 3].map(async () => { for (let one; (one = queue.shift());) await check(one); }));
  } finally { await browser.close(); }
  // A name that fits no lesson would look at nothing and pass.
  if (only) for (const id of only) assert.ok(id === "ujian" || web.some((one) => one.id === id), `No lesson is called ${id}`);
  assert.ok(scenes > 0 && (split > 0 || (only && !only.some((id) => id !== "ujian"))), "No scene was measured");
  assert.deepEqual(wrong, []);
  console.log(`PASS ${scenes} views, ${split} with the task over the answer`);
})().catch((error) => { console.error("FAIL", error.message); process.exitCode = 1; });
