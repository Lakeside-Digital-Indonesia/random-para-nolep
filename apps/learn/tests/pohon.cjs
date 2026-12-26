#!/usr/bin/env node
/**
 * The skill tree on a browser that does not know the account's progress yet, the signs of every state, and the panel on narrow screens.
 *   node tests/pohon.cjs --url http://127.0.0.1:4740 [--only "part of a name"]
 * The account is made up inside the test browser. Nothing reaches an API.
 */
const assert = require("node:assert/strict");
const { safeUrl, openAs, runTests } = require("./browser.cjs");
const url = safeUrl(process.argv[process.argv.indexOf("--url") + 1]), { origin } = new URL(url);
const AT = "2026-12-01T03:00:00.000Z", EXAM = "Isi halaman", FIRST = "Penyedia web";
const pass = (lesson) => ({ id: `${lesson}-passed`, v: 1, at: AT, lesson, scene: "akhir", kind: "passed" });
const passed = ["penjawab", "ramai", "isi", "struktur", "alamat", "jarak", "layar", "periksa-ai", "online", "bengkel"].map(pass);
const user = { id: "u1", username: "contoh", email: "contoh@example.test", photo: null, admin: false };

async function open(browser, { width = 1395, height = 700, account = false, ...rest }) {
  // The progress waits until the test lets it through, so there is time to look and to touch.
  let arrive; const held = new Promise((done) => (arrive = done));
  const sync = async (to) => { await held; return to.fulfill({ json: { seq: passed.length, events: passed, places: [], more: false } }); };
  const { page, close } = await openAs(browser, origin, "skill", { width, height, ...rest, ...(account ? { user, api: { sync } } : { down: true }) });
  await page.locator(".about h2").waitFor();
  const arrived = async () => { arrive(); await page.waitForFunction((many) => JSON.parse(localStorage.getItem("rpn.learn.journal.v1") ?? "[]").length === many, passed.length); await page.waitForTimeout(200); };
  return { page, arrived, close };
}
/** One of every state: twice passed, due again, passed, open, covered by an exam, locked and not made. */
const ago = (lesson, days) => ({ ...pass(lesson), id: `${lesson}-${days}`, at: new Date(Date.now() - days * 86_400_000).toISOString() });
const mixed = [ago("penjawab", 20), ago("penjawab", 10), ago("isi", 9), ago("struktur", 0), ago("ujian-tampilan", 1)];
const STATES = { penjawab: "firm", ramai: "now", isi: "again", struktur: "done", alamat: "open", jarak: "proven", layar: "proven", bengkel: "locked", git: "none" };
const title = (page) => page.locator(".about h2").textContent();

const tests = {
  async "progress that arrives later moves an untouched tree to the next step"(browser) {
    const { page, arrived, close } = await open(browser, { account: true });
    assert.equal(await title(page), FIRST);
    await arrived();
    assert.equal(await title(page), EXAM);
    assert.equal(await page.locator(".light[data-once]").count(), 0, "old progress is celebrated as if it was new");
    await page.reload(); await page.locator(".about h2").waitFor();
    assert.equal(await title(page), EXAM);
    await close();
  },
  async "progress that arrives later leaves a choice alone"(browser) {
    const { page, arrived, close } = await open(browser, { account: true });
    await page.locator(".about .needed button", { hasText: "Rebut halamannya" }).click();
    assert.equal(await title(page), "Isi web");
    await arrived();
    assert.equal(await title(page), "HTML");
    await close();
  },
  async "progress that arrives later leaves a closed panel closed"(browser) {
    const { page, arrived, close } = await open(browser, { account: true });
    await page.locator(".pane").focus().catch(() => {});
    await page.locator('.node[tabindex="0"]').press("Escape");
    await arrived();
    assert.equal(await page.locator(".about").count(), 0);
    await close();
  },
  async "every state has a sign of its own, the same one everywhere"(browser) {
    const { page, close } = await open(browser, { saved: mixed });
    const seen = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const node = document.querySelector(`.node[data-key="skill/${id}"]`); return [id, { state: node.dataset.state, sign: node.querySelector("svg path")?.getAttribute("d") ?? null, words: node.querySelector(".sr").textContent }]; })), Object.keys(STATES));
    assert.deepEqual(Object.fromEntries(Object.entries(seen).map(([id, { state }]) => [id, state])), STATES);
    const signs = new Map(Object.values(seen).map(({ state, sign }) => [state === "now" ? "open" : state, sign]));
    assert.equal(signs.get("none"), null);
    assert.equal(new Set(signs.values()).size, 7, "two states share a sign");
    assert.equal(new Set(Object.values(seen).filter(({ state }) => state !== "now").map(({ words }) => words.replace(/ \d.*/, ""))).size, 7, "two states share their words");
    // Being there is not enough: they also have to be seen, on the map, in the legend and in the list.
    const unseen = () => page.evaluate(() => [...document.querySelectorAll(".node, #legend li, .listed li")].filter((one) => one.offsetParent).flatMap((one) => {
      const svg = one.querySelector("svg");
      if (!svg) return [];
      const size = svg.getBoundingClientRect(), box = svg.parentElement.getBoundingClientRect(), ink = getComputedStyle(svg.querySelector("path")).fill, back = getComputedStyle(svg.parentElement);
      const inside = size.left >= box.left - 1 && size.right <= box.right + 1 && size.top >= box.top - 1 && size.bottom <= box.bottom + 1;
      const apart = back.backgroundImage !== "none" || (back.backgroundColor !== "rgba(0, 0, 0, 0)" && ink !== back.backgroundColor);
      return size.width >= 8 && size.height >= 8 && inside && apart && ink !== "none" ? [] : [`${one.textContent}: ${Math.round(size.width)}x${Math.round(size.height)} ${ink} on ${back.backgroundColor}`];
    }));
    assert.deepEqual(await unseen(), []);
    const legend = await page.evaluate(() => [...document.querySelectorAll("#legend li")].map((one) => one.querySelector("path")?.getAttribute("d") ?? null));
    assert.deepEqual(new Set(legend), new Set(signs.values()));
    await page.evaluate(() => document.querySelector('.node[data-key="skill/bengkel"]').click());
    assert.deepEqual(await page.evaluate(() => [document.querySelector(".about .chip path").getAttribute("d"), ...[...document.querySelectorAll(".about .needed path")].map((one) => one.getAttribute("d"))]), ["locked", "proven", "done", "open"].map((state) => signs.get(state)));
    // The cells at the top of a part say the same as the skills in it.
    await page.evaluate(() => document.querySelector('.node[data-key="frontend/tampilan"]').click());
    const cells = await page.evaluate(() => [...document.querySelectorAll(".about .meter i")].map((one) => [one.dataset.look, getComputedStyle(one).backgroundColor]));
    assert.deepEqual(cells.map(([look]) => look), ["proven", "proven"]);
    await page.evaluate(() => document.querySelector('.node[data-key="frontend/interaksi"]').click());
    assert.notEqual(cells[0][1], await page.evaluate(() => getComputedStyle(document.querySelector(".about .meter i")).backgroundColor), "covered by an exam looks like nothing was done");
    await page.getByRole("button", { name: "Versi teks" }).click();
    assert.deepEqual(await unseen(), []);
    await close();
  },
  async "the list works from the keyboard, and says what a locked skill waits for"(browser) {
    const { page, close } = await open(browser, { saved: mixed });
    await page.getByRole("button", { name: "Versi teks" }).press("Enter");
    const links = await page.locator(".listed a").evaluateAll((all) => all.map((one) => one.textContent)), reached = [];
    await page.locator(".gear").focus();
    for (let i = 0; i < links.length; i++) {
      await page.keyboard.press("Tab");
      const [text, ring] = await page.evaluate(() => [document.activeElement.textContent, getComputedStyle(document.activeElement).outlineStyle]);
      assert.notEqual(ring, "none", `no focus ring on ${text}`);
      reached.push(text);
    }
    assert.deepEqual(reached, links);
    assert.equal(links[0], "Lanjut: Seribu orang bareng");
    const locked = page.locator(".listed li", { hasText: "Hari ujian" });
    assert.equal(await locked.locator("a").count(), 0);
    assert.match(await locked.textContent(), /Terkunci, butuh Foto yang hilang$/);
    await page.locator(".listed a").first().press("Enter");
    assert.equal(new URL(page.url()).hash, "#/ramai");
    await close();
  },
  async "choosing closes the legend, whichever way it is done"(browser) {
    const { page, close } = await open(browser, { width: 360, height: 740, saved: mixed });
    const button = page.getByRole("button", { name: "Arti tanda" }), isOpen = async () => (await button.getAttribute("aria-expanded")) === "true";
    const ways = {
      "arrow key": () => page.keyboard.press("ArrowDown"),
      "row in the panel": () => page.locator(".about .needed button").first().click(),
      "a skill on the map": () => page.evaluate(() => document.querySelector('.node[data-key="skill/isi"]').click()),
      "the arrow to the next step": () => page.evaluate(() => document.querySelector(".pointer").click()),
    };
    // A part, so the panel has rows to press.
    await page.evaluate(() => document.querySelector('.node[data-key="frontend/isi-halaman"]').click());
    for (const [way, act] of Object.entries(ways)) {
      await button.focus(); await page.keyboard.press("Enter");
      assert.ok(await isOpen(), `did not open before: ${way}`);
      await act(); await page.waitForTimeout(100);
      assert.ok(!(await isOpen()), `still open after: ${way}`);
      if (way === "arrow key") await page.evaluate(() => document.querySelector('.node[data-key="frontend/isi-halaman"]').click());
    }
    await close();
  },
  async "the suggestion skips what an exam covered, and the skill itself can still be played"(browser) {
    const { page, close } = await open(browser, { saved: [ago("ujian-tampilan", 1)] });
    const go = () => page.locator(".about .go").evaluate((one) => [one.textContent, one.getAttribute("href")]);
    await page.evaluate(() => document.querySelector('.node[data-key="frontend"]').click());
    assert.deepEqual(await go(), ["Kerjakan Siapa yang menjawab?", "#/penjawab"]);
    await page.evaluate(() => document.querySelector('.node[data-key="skill/jarak"]').click());
    assert.equal(await title(page), "Tata letak");
    assert.deepEqual(await go(), ["Mulai", "#/jarak"]);
    await close();
    // Halfway through is another matter: that is what someone is doing now.
    const half = await open(browser, { saved: [ago("ujian-tampilan", 1)], places: [{ lesson: "jarak", at: 2, changed: AT }] });
    await half.page.evaluate(() => document.querySelector('.node[data-key="frontend"]').click());
    assert.equal(await half.page.locator(".about .go").textContent(), "Lanjut: Tarik sampai lega");
    await half.close();
  },
  async "a parent with nothing left to do says that it is all mastered"(browser) {
    const said = (page) => page.locator(".about .soon").textContent();
    const { page, close } = await open(browser, { saved: [...passed, ago("ujian-isi-halaman", 1), ago("ujian-tampilan", 1)].map((one) => ({ ...one, at: ago("x", 0).at })) });
    await page.evaluate(() => document.querySelector('.node[data-key="frontend"]').click());
    assert.equal(await said(page), "Semua yang sudah jadi di sini sudah kamu kuasai. Sisanya lagi disiapkan.");
    await page.evaluate(() => document.querySelector('.node[data-key="fullstack"]').click());
    assert.equal(await said(page), "Belum ada yang bisa dikerjakan di sini.");
    await close();
  },
  async "a parent chosen from far off ends at a zoom that shows the names"(browser) {
    const { page, close } = await open(browser, { width: 320, height: 568, size: "big", motion: "on", saved: mixed });
    await page.getByRole("button", { name: "Semua" }).click(); await page.waitForTimeout(500);
    assert.ok(await page.evaluate(() => document.querySelector(".world").hasAttribute("data-far")));
    // Dots have no letters left, and are still there to tap and to read out by name.
    assert.ok(await page.evaluate(() => document.querySelector(".world").hasAttribute("data-dots")));
    const drawn = await page.locator(".node.skill").count();
    assert.equal(await page.getByRole("button", { name: /^[^,]+, ./ }).and(page.locator(".node.skill")).count(), drawn, "a skill is read out without its name");
    for (const key of ["frontend", "wawasan", "backend", "fullstack"]) {
      await page.evaluate((one) => document.querySelector(`.node[data-key="${one}"]`).click(), key); await page.waitForTimeout(500);
      assert.ok(!(await page.evaluate(() => document.querySelector(".world").hasAttribute("data-far"))), `${key} leaves the names hidden`);
      await page.getByRole("button", { name: "Semua" }).click(); await page.waitForTimeout(500);
    }
    await close();
  },
  async "a link in the panel can be followed and taken back from the keyboard, with the map and the focus as they were"(browser) {
    const route = ["nurut", "data-digital", "prosesor", "simpan", "memori"].map((lesson) => ago(lesson, 0));
    for (const [width, height, motion] of [[1395, 700, "on"], [360, 740, "off"]]) {
      const { page, close } = await open(browser, { width, height, motion, saved: route });
      const stand = () => page.evaluate(() => { const { a, e, f } = new DOMMatrix(document.querySelector(".world").style.transform); return [a, e, f].map((one) => Math.round(one * 100) / 100); });
      const held = () => page.evaluate(() => [document.activeElement.tagName, document.activeElement.textContent, document.activeElement.dataset.to ?? null]);
      const kept = () => page.evaluate(() => [localStorage.getItem("rpn.learn.journal.v1"), ...[...document.querySelectorAll(".node")].map((one) => one.dataset.state)]);
      await page.evaluate(() => document.querySelector('.node[data-key="skill/memori"]').click()); await page.waitForTimeout(450);
      // Somewhere of the learner's own, not where a choice would put it.
      await page.getByRole("button", { name: "Perkecil" }).click(); await page.waitForTimeout(100);
      const [from, before] = [await stand(), await kept()];
      const link = (to) => page.locator(`.about [data-to="skill/${to}"]`);
      for (const [to, name] of [["cache", "Akses cepat"], ["database", "Database"], ["prosesor", "CPU"]]) {
        assert.ok((await link(to).evaluate((one) => document.getElementById(one.getAttribute("aria-describedby")).textContent)).length > 40, `no reason beside ${name}`);
        await link(to).focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(450);
        assert.deepEqual(await held(), ["H2", name, null]);
        assert.notDeepEqual(await stand(), from, "the map did not go along");
        for (let i = 0; i < 12 && (await held())[2] !== "skill/memori"; i++) await page.keyboard.press("Tab");
        assert.equal((await held())[2], "skill/memori", `no way back from ${name}`);
        await page.keyboard.press("Enter"); await page.waitForTimeout(450);
        assert.equal(await title(page), "RAM");
        assert.equal((await held())[2], `skill/${to}`);
        assert.deepEqual(await stand(), from, `the map stands elsewhere after ${name}`);
      }
      assert.deepEqual(await kept(), before);
      await close();
    }
  },
  async "the old address still opens the tree"(browser) {
    const { page, close } = await open(browser, {});
    await page.goto(`${origin}/#/`); await page.locator("nav").waitFor();
    await page.goto(`${origin}/#/peta`); await page.locator(".about h2").waitFor();
    assert.equal(await title(page), FIRST);
    await close();
  },
};
for (const motion of ["off", "on"]) tests[`dragging keeps the map in one piece, motion ${motion}`] = async (browser) => {
  const { page, close } = await open(browser, { motion });
  await page.waitForTimeout(400);
  // Measured in every frame of the drag. Once it is still, everything has caught up.
  await page.evaluate(() => {
    const world = document.querySelector(".world"), tears = document.querySelector("canvas.tears"), pane = document.querySelector(".pane"), seen = { frames: 0, loose: 0, late: 0 };
    const look = () => {
      const [a, b] = [tears, pane].map((one) => one.getBoundingClientRect()), now = new DOMMatrix(getComputedStyle(world).transform), aim = new DOMMatrix(world.style.transform);
      seen.frames++; seen.loose = Math.max(seen.loose, Math.hypot(a.left - b.left, a.top - b.top)); seen.late = Math.max(seen.late, Math.hypot(now.e - aim.e, now.f - aim.f));
      window.dragged = seen; window.looking = requestAnimationFrame(look);
    };
    look();
  });
  await page.mouse.move(300, 400); await page.mouse.down();
  for (let i = 1; i <= 40; i++) { await page.mouse.move(300 + i * 8, 400 - i * 3); await page.waitForTimeout(8); }
  await page.mouse.up();
  const { frames, loose, late } = await page.evaluate(() => { cancelAnimationFrame(window.looking); return window.dragged; });
  assert.ok(frames > 20, `only ${frames} frames`);
  assert.ok(loose < 1, `the hexagons come ${loose.toFixed(1)}px loose from their names`);
  assert.ok(late < 1, `the map is ${late.toFixed(1)}px behind the hand`);
  await close();
};
for (const [width, height] of [[320, 568], [360, 740], [942, 472], [1395, 700]]) for (const size of ["normal", "big"]) tests[`legend fits, ${width}x${height} ${size}`] = async (browser) => {
  // Ready for an exam, since that panel leaves the least room for the map.
  for (const saved of [[], ["penjawab", "ramai", "isi", "struktur", "alamat"].map(pass)]) {
    const { page, close } = await open(browser, { width, height, size, saved });
    const button = page.getByRole("button", { name: "Arti tanda" }), hidden = !(await button.isVisible());
    if (!hidden) { await button.focus(); await page.keyboard.press("Enter"); assert.equal(await button.getAttribute("aria-expanded"), "true"); }
    const wrong = await page.evaluate((alone) => {
      const box = (one) => one.getBoundingClientRect(), meet = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
      const legend = document.querySelector("#legend"), own = box(legend), pane = box(document.querySelector(".pane")), tools = [...document.querySelectorAll(".tools button")].filter((one) => alone || one.matches("[aria-controls]"));
      return [
        own.height ? "" : "not shown", own.top < pane.top || own.left < pane.left || own.right > pane.right || own.bottom > pane.bottom ? `outside the map: ${Math.round(own.top - pane.top)} from its top` : "",
        legend.scrollHeight > legend.clientHeight + 1 || legend.scrollWidth > legend.clientWidth + 1 ? "cut off" : "", ...tools.filter((one) => meet(own, box(one))).map((one) => `over ${one.textContent}`),
      ].filter(Boolean);
    }, hidden);
    assert.deepEqual(wrong, []);
    if (!hidden) { await page.keyboard.press("Escape"); assert.equal(await button.getAttribute("aria-expanded"), "false"); assert.equal(await page.locator(".about").count(), 1, "Escape closed the panel too"); }
    await close();
  }
};
for (const [width, height] of [[320, 568], [360, 740], [942, 472], [1395, 700]]) for (const size of ["normal", "big"]) tests[`panel fits, ${width}x${height} ${size}`] = async (browser) => {
  // Every skill, part and parent in turn: new, with one of every state, and with all lessons passed.
  for (const saved of [[], mixed, passed]) {
    const { page, close } = await open(browser, { width, height, size, saved });
    // With movement off a change still takes until the next frame. Without that every skill is in its place at once, and nothing has to be drawn in between.
    await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" });
    const out = await page.evaluate(async () => {
      const found = [];
      for (const key of [...document.querySelectorAll(".node")].map((node) => node.dataset.key)) {
        document.querySelector(`.node[data-key="${key}"]`).click();
        await new Promise((done) => setTimeout(done));
        const about = document.querySelector(".about");
        if (about.querySelector("h2").textContent !== document.querySelector(`.node[data-key="${key}"] .name`).firstChild.textContent) found.push(`${key}: panel shows something else`);
        const name = document.querySelector(`.node[data-key="${key}"] .name`).getBoundingClientRect(), pane = document.querySelector(".pane").getBoundingClientRect();
        if (name.top < pane.top || name.left < pane.left - 1 || name.right > pane.right + 1 || name.bottom > pane.bottom) found.push(`${key}: its name is cut off`);
        for (const cover of document.querySelectorAll(".tools button, #legend")) { const over = cover.getBoundingClientRect(); if (Math.min(name.right, over.right) - Math.max(name.left, over.left) > 2 && Math.min(name.bottom, over.bottom) - Math.max(name.top, over.top) > 2) found.push(`${key}: ${cover.id || cover.textContent} covers its name`); }
        const sign = document.querySelector(".pointer"), at = sign.getBoundingClientRect();
        if (!sign.hidden) for (const tool of document.querySelectorAll(".tools button")) { const over = tool.getBoundingClientRect(); if (Math.min(at.right, over.right) - Math.max(at.left, over.left) > 1 && Math.min(at.bottom, over.bottom) - Math.max(at.top, over.top) > 1) found.push(`${key}: the arrow is under ${tool.textContent}`); }
        for (const button of about.querySelectorAll(".needed button")) for (const part of button.children) {
          const [own, box] = [part.getBoundingClientRect(), button.getBoundingClientRect()];
          if (own.right > box.right + 0.5 || own.left < box.left - 0.5 || own.bottom > box.bottom + 0.5 || part.scrollWidth > part.clientWidth + 1 && getComputedStyle(part).display !== "inline") found.push(`${key}: "${part.textContent}" of "${button.textContent}" sticks out ${Math.round(own.right - box.right)}`);
        }
      }
      return found;
    });
    assert.deepEqual(out, []);
    await close();
  }
};

runTests(tests, process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : "");
