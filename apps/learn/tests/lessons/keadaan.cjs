/**
 * The frame every exercise shares, in each of its states: not answered, a hint open, wrong, back from the
 * theory, right, and right with a challenge left. The instruction keeps its box in all of them.
 *   node tests/lessons/keadaan.cjs --url http://127.0.0.1:4791 [--out <folder for pictures>]
 */
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { launchChromium, parseCli, readRegistry } = require("./common.cjs");
const { settle } = require("../browser.cjs");
const SIZES = [[1395, 700], [360, 740]];

(async () => {
  const { url } = parseCli(), args = process.argv, out = args.includes("--out") ? args[args.indexOf("--out") + 1] : null;
  if (out) fs.mkdirSync(out, { recursive: true });
  const ids = readRegistry().all.map((one) => one.id), browser = await launchChromium();
  let states = 0;
  const check = async ([width, height]) => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 700 });
    await context.route("**/api/**", (route) => route.abort());
    const page = await context.newPage(), errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.setDefaultTimeout(8000);
    await page.goto(url);
    const open = async (lesson, at) => {
      await page.evaluate(({ lesson, at, ids }) => {
        const now = Date.now();
        localStorage.setItem("rpn.learn.settings.v1", JSON.stringify({ texture: "full", motion: "on", size: "normal" }));
        localStorage.setItem("rpn.learn.journal.v1", JSON.stringify(ids.map((id, i) => ({ id, v: 1, at: new Date(now - 9e5 + i).toISOString(), lesson: id, scene: "akhir", kind: "passed" }))));
        localStorage.setItem("rpn.learn.place.v1", JSON.stringify([{ lesson, at, changed: new Date(now).toISOString() }]));
        location.hash = `#/${lesson}`;
      }, { lesson, at, ids });
      await page.reload();
      await page.locator(".ask>h1").waitFor();
      const guide = page.locator('dialog[aria-label="Cara main"]');
      if (await guide.count()) await guide.getByRole("button", { name: "Paham" }).click();
      await guide.waitFor({ state: "detached" });
    };
    const written = (kind) => page.evaluate((kind) => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter((one) => one.kind === kind).length, kind);
    const press = (name) => page.getByRole("button", { name, exact: true }).click();
    /** What the frame shows, once everything that moves has come to rest. */
    const see = async (name, want) => {
      const label = `${width}x${height} ${name}`;
      await settle(page);
      await settle(page);
      const seen = await page.evaluate(() => {
        const box = document.querySelector(".todo .instruction"), look = getComputedStyle(box), size = box.getBoundingClientRect(), say = document.querySelector(".say");
        const probe = document.createElement("i");
        const colour = (token) => { probe.style.color = `var(${token})`; document.body.append(probe); const value = getComputedStyle(probe).color; probe.remove(); return value; };
        return {
          box: size.width > 40 && size.height > 20 && look.visibility === "visible" && look.backgroundColor,
          loud: colour("--accent-deep"), quiet: colour("--panel"), tick: ((mark) => mark.content !== "none" && mark.backgroundColor === colour("--accent") && mark.clipPath !== "none")(getComputedStyle(box, "::before")),
          tone: say.dataset.tone ?? null, hints: say.querySelectorAll(".hint").length,
          buttons: [...document.querySelectorAll(".dock .moves button")].map((one) => `${one.textContent.trim()}${one.disabled ? " (mati)" : ""}`),
          moving: document.getAnimations().filter((one) => one.playState === "running" && one.effect?.target?.closest?.(".scene")).length,
        };
      });
      const { done = false, ...rest } = want;
      assert.equal(seen.box, done ? seen.quiet : seen.loud, `${label}: the instruction lost its box`);
      assert.equal(seen.tick, done, `${label}: ${done ? "no tick" : "a tick"} on the instruction`);
      for (const key of Object.keys(rest)) assert.deepEqual(seen[key], rest[key], `${label}: ${key}`);
      assert.equal(seen.moving, 0, `${label}: something in the exercise keeps moving`);
      if (out) await page.screenshot({ path: path.join(out, `${width}-${name.replace(/\W+/g, "-")}.png`) });
      states++;
    };

    await open("isi", 0);
    await see("belum dijawab", { tone: null, hints: 0, buttons: ["Colek dikit", "Lanjut (mati)"] });
    await press("Colek dikit");
    assert.equal(await written("hint"), 1, "One press is one hint in the journal");
    await see("petunjuk terbuka", { tone: null, hints: 1, buttons: ["Lanjut (mati)"] });
    const lines = page.locator(".toy .code button");
    await lines.filter({ hasText: "mancing" }).click();
    // The same problem drawn again: the hint that was open stays open.
    await see("salah", { tone: "wrong", hints: 1, buttons: ["Lanjut (mati)"] });
    await lines.filter({ hasText: "h1" }).click();
    await see("benar", { done: true, tone: "right", hints: 0, buttons: ["Lanjut"] });
    assert.equal(await written("solved"), 1, "Solving is written once");
    assert.equal(await written("hint"), 1, "Answering writes no hint");
    await press("Lanjut");

    // Theory is solved from the start, and there is still something to do: loud, without a tick.
    await page.waitForFunction(() => document.activeElement?.matches(".ask>h1"));
    await see("selesai dengan sisa", { tone: "right", hints: 0, buttons: ["Lewati teori", "Kartu berikutnya"] });
    await press("Kartu berikutnya");
    await page.waitForFunction(() => document.activeElement?.matches(".ask>h1"));

    await open("isi", 2);
    const tags = page.locator(".toy .choice button");
    await tags.filter({ hasNotText: "h1" }).first().click();
    await see("salah dengan teori", { tone: "wrong", hints: 0, buttons: ["Lihat teorinya"] });
    const before = { guess: await written("guess"), hint: await written("hint"), solved: await written("solved") };
    await press("Lihat teorinya");
    const book = page.locator('dialog[aria-label="Teori"]');
    await book.getByRole("button", { name: "Balik main" }).click();
    await book.waitFor({ state: "detached" });
    assert.equal(await page.evaluate(() => document.activeElement?.textContent.trim()), "Lihat teorinya", `${width}: focus is lost after the theory`);
    await see("kembali dari teori", { tone: "wrong", hints: 0, buttons: ["Lihat teorinya"] });
    assert.deepEqual({ guess: await written("guess"), hint: await written("hint"), solved: await written("solved") }, before, "Reading the theory writes nothing");

    // One frame for three complaints. The next one starts without the hint of the last one.
    await open("online", 3);
    const send = async (name) => { await press(name); await page.locator('[aria-label="Pilih perbaikan"] button').first().waitFor(); };
    await press("Colek dikit");
    await send("Kirim request");
    await press("Nyalakan servernya");
    await send("Kirim lagi");
    await see("keluhan pertama, coba lagi", { hints: 1 });
    await press("Betulkan nama web di link");
    await press("Kirim lagi");
    await press("Keluhan berikutnya");
    await see("keluhan kedua", { tone: null, hints: 0, buttons: ["Colek dikit", "Kirim request"] });
    assert.equal(await written("hint"), 1, "Moving on writes no hint");
    await press("Colek dikit");
    await see("keluhan kedua, dicolek", { tone: null, hints: 1, buttons: ["Kirim request"] });
    assert.equal(await written("hint"), 2, "A second hint is a second press");

    assert.deepEqual(errors, []);
    await context.close();
  };
  /** What changes by itself never moves what someone is about to press: goals that arrive with the page, and the cats who keep coming. */
  const untouched = async ([width, height, size]) => {
    for (const [lesson, at, long] of [["struktur", 5, 1200], ["alamat", 5, 1200], ["online", 4, 1200], ["layar", 5, 1200], ["jarak", 4, 7500]]) {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: true });
      await context.route("**/api/**", (route) => route.abort());
      await context.addInitScript(({ lesson, at, ids, size }) => {
        // Dice that go round, so the cats say different things and never come eight in a row.
        let turn = 0;
        Math.random = () => (turn++ % 7) / 7;
        const now = Date.now();
        localStorage.setItem("rpn.learn.settings.v1", JSON.stringify({ texture: "full", motion: "on", size }));
        localStorage.setItem("rpn.learn.journal.v1", JSON.stringify(ids.map((id, i) => ({ id, v: 1, at: new Date(now - 9e5 + i).toISOString(), lesson: id, scene: "akhir", kind: "passed" }))));
        localStorage.setItem("rpn.learn.place.v1", JSON.stringify([{ lesson, at, changed: new Date(now).toISOString() }]));
      }, { lesson, at, ids, size });
      const page = await context.newPage();
      await page.goto(`${url}/#/${lesson}`);
      await page.locator(".ask>h1").waitFor();
      const seen = await page.evaluate((long) => new Promise((done) => {
        document.querySelectorAll("dialog[open]").forEach((one) => one.close());
        const first = new Map(), moved = new Map(), said = new Set(), from = performance.now();
        const look = () => {
          said.add(document.querySelector(".say").textContent.replace(/^.*px/, ""));
          for (const one of document.querySelectorAll(".scene :is(button, input, textarea)")) {
            const top = one.getBoundingClientRect().top;
            if (!first.has(one)) first.set(one, top);
            const far = Math.round(Math.abs(top - first.get(one)));
            if (far > 2) moved.set(one.ariaLabel || one.textContent.trim(), far);
          }
          if (performance.now() - from < long) requestAnimationFrame(look); else done({ moved: [...moved].map(([name, far]) => `${name} ${far}px`), said: said.size });
        };
        document.fonts.ready.then(() => requestAnimationFrame(look));
      }), long);
      assert.deepEqual(seen.moved, [], `${lesson} ${at + 1} ${width}x${height} ${size}: controls move while nobody touches anything`);
      if (lesson === "jarak") assert.ok(seen.said > 1, "The cats never changed what the reply says");
      await context.close();
      states++;
    }
  };
  try {
    for (const size of SIZES) await check(size);
    await Promise.all([[360, 740, "normal"], [375, 553, "normal"], [320, 568, "normal"], [360, 740, "big"], [320, 568, "big"], [942, 472, "big"]].map(untouched));
  } finally { await browser.close(); }
  console.log(`PASS ${states} states of the exercise frame`);
})().catch((error) => { console.error("FAIL", error.message); process.exitCode = 1; });
