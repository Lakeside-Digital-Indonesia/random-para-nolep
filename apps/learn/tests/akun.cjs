#!/usr/bin/env node
/**
 * The account, its photo, the queue for admins, the notes and the choices about looks: what fails says so and can be
 * tried again, the focus never falls off the page, and long or empty lists still fit.
 *   node tests/akun.cjs --url http://127.0.0.1:4740 [--only "part of a name"]
 * The server is made up inside the test browser. Nothing reaches an API.
 */
const assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { safeUrl, settle, openAs, runTests } = require("./browser.cjs");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"), PHOTO = path.join(__dirname, "../public/foto/moci.png");
const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : ""), { origin } = new URL(safeUrl(option("--url")));
const open = (browser, route, options) => openAs(browser, origin, route, options);
/** The app's own waits are over at once: 1.2 s before it asks the server, 600 ms in which a second tap is held back. Both have tests of their own. */
const brisk = (page) => page.evaluate(() => { const real = window.setTimeout; window.setTimeout = (what, ms, ...more) => real(what, ms === 1200 || ms === 600 ? 0 : ms, ...more); });

const me = { id: "u1", username: "contoh", email: "contoh@example.test", photo: null, admin: false }, boss = { ...me, username: "pemeriksa", admin: true };
const PHONE = { width: 360, height: 740 }, SMALL = { width: 320, height: 568 }, WIDE = { width: 1395, height: 700 };
const LONG = "a".repeat(180);
let count = 0;
const entry = (lesson, kind, more = {}) => ({ id: `e${count++}`, v: 1, at: new Date(Date.now() - 86_400_000 + count).toISOString(), lesson, scene: "akhir", kind, ...more });
const passed = (...lessons) => lessons.map((lesson) => entry(lesson, "passed"));
const missed = (lesson, thought, truth) => entry(lesson, "guess", { ok: false, thought, truth });
const project = (id, more = {}) => ({ id, trunk: "frontend", live_url: `https://${id}.contoh.test`, code_url: null, story: `Cerita ${id}`, status: "waiting", remark: null, sent_at: new Date(Date.now() - 3 * 86_400_000).toISOString(), decided_at: null, username: id, ...more });
/** An admin server that remembers what was decided. */
/** The queue stands still for a while after a decision, longer on a slow machine. A tap before that is meant to do nothing. */
const ready = (button) => button.and(button.page().locator(":not([aria-disabled=true])")).waitFor();
const queue = (list, verdict) => ({
  "admin/projects": (to) => to.fulfill({ json: list }),
  ...Object.fromEntries(list.map((one) => [`admin/projects/${one.id}`, async (to) => {
    const said = to.request().postDataJSON(), code = await verdict?.(one, said);
    if (code) return to.fulfill({ status: code, json: {} });
    one.status = said.accept ? "accepted" : "returned";
    return to.fulfill({ status: 204 });
  }])),
});

/** Accepting asks first, so it takes two presses. */
const accept = async (block) => { await block.getByRole("button", { name: "Terima", exact: true }).click(); await block.getByRole("button", { name: "Ya, terima" }).click(); };
const focus = (page) => page.evaluate(() => { const one = document.activeElement; return one === document.body ? "nothing" : one.id || one.getAttribute("role") || one.getAttribute("aria-label") || one.textContent.trim() || one.type; });
/** Nothing runs off the side, and nothing axe can find. */
async function sound(page, where) {
  await settle(page);
  const wide = await page.evaluate(() => {
    const out = [...document.querySelectorAll("main :is(p,h1,h2,h3,b,small,a,button,label,textarea,summary)")].filter((one) => { const box = one.getBoundingClientRect(); return box.width > 1 && !one.closest(".side,.backdrop") && (box.right > document.documentElement.clientWidth + 1 || box.left < -1); });
    return [document.documentElement.scrollWidth - document.documentElement.clientWidth, out.slice(0, 3).map((one) => one.textContent.slice(0, 40))];
  });
  assert.deepEqual(wide, [0, []], where);
  await page.evaluate(AXE);
  const found = await page.evaluate(async () => (await window.axe.run(document.querySelector("dialog[open]") ?? document.querySelector("main"), { resultTypes: ["violations"] })).violations.map((one) => `${one.id}: ${one.nodes[0].target.join(" ")}`));
  assert.deepEqual(found, [], where);
}
/** A server on which a session can end. */
const SESSION = {
  sync: (to, now) => to.fulfill(now.user ? { json: { seq: 1, events: [], places: [], more: false } } : { status: 401, json: {} }),
  login: (to, now) => { now.user = me; return to.fulfill({ json: me }); },
  logout: (to, now) => { now.user = null; return to.fulfill({ status: 204 }); },
};
const end = async (page, server) => { server.user = null; await brisk(page); await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); };
/** What a finger would hit at each of these spots. */
const under = (page, spots) => page.evaluate((all) => all.map((one) => ({ ...one, text: document.elementFromPoint(one.x, one.y)?.closest("button")?.textContent })), spots);
/**
 * Times taps where the app does, inside the page: on a busy laptop a tap can arrive long after it was sent from here. Only one the page
 * handles within 600 ms of the change is a tap that has to be held back. A later one is an ordinary press, so it is stopped and counted as late.
 */
const watchTaps = (page) => page.evaluate(() => {
  const tap = window.tap = { armed: false, from: null, held: 0, late: 0 };
  addEventListener("click", (event) => {
    const now = performance.now();
    if (tap.armed) { tap.armed = false; tap.from = now; return; }
    if (tap.from === null) return;
    if (now - tap.from < 600) tap.held++; else { tap.late++; event.stopImmediatePropagation(); event.preventDefault(); }
  }, true);
});
/** From the next tap, or from when so many projects are left. */
const arm = (page, left = null) => page.evaluate((left) => {
  const tap = Object.assign(window.tap, { armed: left === null, from: null, held: 0, late: 0 });
  if (left === null) return;
  const watch = new MutationObserver(() => { if (document.querySelectorAll("[data-queue] > li").length === left) { tap.from = performance.now(); watch.disconnect(); } });
  watch.observe(document.body, { childList: true, subtree: true });
}, left);
const disarm = (page) => page.evaluate(() => { const { held, late } = window.tap; Object.assign(window.tap, { armed: false, from: null }); return { held, late }; });
/** A tap when most of the 600 ms have gone by. From inside, since from here it would often come too late. */
const tapLate = (page, { x, y }) => page.evaluate(([x, y]) => new Promise((done) => setTimeout(() => { document.elementFromPoint(x, y)?.closest("button")?.click(); done(); }, Math.max(0, window.tap.from + 400 - performance.now()))), [x, y]);
/** Taps every spot at once, and one of them again late. Gives how many taps that were. */
async function tapEarly(page, spots, late) {
  for (const one of spots) await page.mouse.click(one.x, one.y);
  if (late && spots.length) await tapLate(page, spots[0]);
  await settle(page);
  return spots.length + (late && spots.length ? 1 : 0);
}
const BUSY = "the laptop is too busy: five times a tap came after the 600 ms in which it is held back, so this proves nothing";
/** Does it again when a tap came too late. */
async function inTime(where, once) {
  for (let i = 0; i < 5; i++) if (await once()) return;
  assert.fail(`${where}: ${BUSY}`);
}
/** Every width once, the narrowest with the large letters that leave the least room. */
const EVERY = [{ ...SMALL, size: "big" }, { ...PHONE, size: "normal" }, { ...WIDE, size: "normal" }], LOW = { width: 640, height: 320, size: "normal" };

const tests = {
  async "akun: fits, and says how much is passed, also where the picture is gone"(browser) {
    const made = fs.readFileSync(path.join(__dirname, "../src/lessons/index.ts"), "utf8").match(/^ {2}\{ id: "[\w-]+", code: "/gm).length;
    for (const view of [...EVERY, { width: 360, height: 500 }]) {
      const { page, close } = await open(browser, "akun", { ...view, user: { ...boss, username: "a_twenty_letter_name", email: `${"panjang".repeat(8)}@contoh.test` }, saved: [...passed("penjawab", "isi", "alamat"), ...passed("ujian-tampilan")] });
      const where = `${view.width}x${view.height} ${view.size}`;
      assert.equal(await page.getByText(`3 dari ${made} materi lulus`).filter({ visible: true }).count(), 1, where);
      await sound(page, where);
      await page.getByRole("link", { name: "Periksa kiriman proyek" }).waitFor();
      await close();
    }
  },
  async "akun: a covered skill left halfway is mastered everywhere, not playable"(browser) {
    const half = { user: me, saved: passed("penjawab", "ujian-isi-halaman"), places: [{ lesson: "struktur", at: 2, changed: new Date().toISOString() }] };
    const { page, close } = await open(browser, "akun", half);
    const part = page.getByRole("listitem").filter({ hasText: "Isi halaman" });
    assert.equal(await part.locator("[data-look=proven]").count(), 3);
    assert.match(await part.textContent(), /Lulus ujian/);
    await page.goto(`${origin}/#/bengkel`);
    const needs = page.locator("[data-board] li").filter({ hasText: "Pecah yang numpuk" });
    assert.match(await needs.textContent(), /Lewat ujian/);
    await close();
  },
  async "foto: a file that will not do is refused with a reason"(browser) {
    const { page, close } = await open(browser, "akun", { ...PHONE, user: me });
    const input = page.locator("[data-picker] input[type=file]");
    await input.setInputFiles({ name: "catatan.jpg", mimeType: "image/jpeg", buffer: Buffer.from("bukan foto") });
    await page.getByRole("alert").filter({ hasText: "nggak bisa dibuka" }).waitFor();
    // From the disk, and empty there: handing 20 MB to the browser by itself can take longer than a test waits.
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), "rpn-foto-")), large = path.join(folder, "besar.jpg");
    fs.writeFileSync(large, ""); fs.truncateSync(large, 20_000_001);
    try {
      await input.setInputFiles(large);
      await page.getByRole("alert").filter({ hasText: "lebih dari 20 MB" }).waitFor();
    } finally { fs.rmSync(folder, { recursive: true, force: true }); }
    const small = await page.evaluate(() => { const one = document.createElement("canvas"); one.width = one.height = 60; return one.toDataURL().split(",")[1]; });
    await input.setInputFiles({ name: "kecil.png", mimeType: "image/png", buffer: Buffer.from(small, "base64") });
    await page.getByRole("alert").filter({ hasText: "kekecilan" }).waitFor();
    assert.equal(await page.locator("dialog[open]").count(), 0);
    await close();
  },
  async "foto: a failed send stays open to try again, and the focus goes back to the button"(browser) {
    let sent = 0;
    const photo = (to, server) => {
      if (to.request().method() === "DELETE") { server.user = { ...me }; return to.fulfill({ json: server.user }); }
      sent++;
      if (sent === 1) return to.fulfill({ status: 503, json: {} });
      if (sent === 2) return to.fulfill({ status: 415, json: {} });
      assert.equal(to.request().headers()["content-type"], "image/jpeg");
      server.user = { ...me, photo: "/kucing.png" };
      return to.fulfill({ json: server.user });
    };
    for (const view of [PHONE, { width: 640, height: 360 }, WIDE]) {
      sent = 0;
      const { page, close } = await open(browser, "akun", { ...view, user: me, api: { photo } }), input = page.locator("[data-picker] input[type=file]"), dialog = page.locator("dialog[aria-labelledby=crop]");
      await input.focus();
      await input.setInputFiles(PHOTO);
      await dialog.locator("canvas").waitFor();
      await sound(page, `crop ${view.width}`);
      for (const name of ["Batal", "Pakai foto ini"]) { const box = await dialog.getByRole("button", { name }).boundingBox(); assert.ok(box.y >= 0 && box.y + box.height <= view.height, `${name} out of sight at ${view.width}x${view.height}`); }
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "detached" });
      assert.equal(await input.evaluate((one) => one === document.activeElement), true, "after Escape");
      await input.setInputFiles(PHOTO);
      const go = dialog.getByRole("button", { name: "Pakai foto ini" });
      await go.evaluate((one) => { one.click(); one.click(); one.click(); }); await dialog.getByRole("alert").filter({ hasText: "belum terkirim" }).waitFor();
      assert.equal(sent, 1, "three quick taps");
      await go.click(); await dialog.getByRole("alert").filter({ hasText: "Server menolak" }).waitFor();
      await go.click(); await dialog.waitFor({ state: "detached" });
      assert.equal(await input.evaluate((one) => one === document.activeElement), true, "after sending");
      await page.getByRole("button", { name: "Hapus foto" }).click();
      await page.getByText("Nggak wajib").waitFor();
      assert.equal(await input.evaluate((one) => one === document.activeElement), true, "after removing");
      await close();
    }
  },
  async "foto: a photo that will not go says so"(browser) {
    const { page, close } = await open(browser, "akun", { ...PHONE, user: { ...me, photo: "/kucing.png" }, api: { photo: (to) => to.fulfill({ status: 503, json: {} }) } });
    await page.getByRole("button", { name: "Hapus foto" }).click();
    await page.getByRole("alert").filter({ hasText: "Belum kehapus" }).waitFor();
    assert.match(await focus(page), /Hapus/);
    await close();
  },
  async "admin: asking for repairs needs a reason, and nothing is sent without one"(browser) {
    const said = [], list = [project("raka"), project("sinta")];
    const { page, close } = await open(browser, "admin", { ...PHONE, user: boss, api: queue(list, (one, verdict) => void said.push([one.id, verdict])) }); await brisk(page);
    const one = page.locator("[data-queue] > li").filter({ hasText: "Cerita raka" }), box = one.getByRole("textbox"), ask = one.getByRole("button", { name: "Minta perbaikan" });
    for (const text of ["", "   "]) {
      await box.fill(text); await ask.click();
      await one.getByText("Tulis dulu apa yang perlu diperbaiki.").waitFor();
      assert.equal(await focus(page), "r-raka");
      assert.equal(await box.getAttribute("aria-invalid"), "true");
    }
    assert.deepEqual(said, []);
    await box.fill(" Fotonya belum punya alt. ");
    await page.evaluate(() => { const button = [...document.querySelectorAll("[data-queue] button")].find((one) => one.textContent === "Minta perbaikan"); button.click(); button.click(); button.click(); });
    await page.getByRole("status").filter({ hasText: "raka dikembalikan" }).waitFor();
    assert.deepEqual(said, [["raka", { accept: false, remark: "Fotonya belum punya alt." }]]);
    assert.equal(await focus(page), "status");
    await accept(page.locator("[data-queue] > li"));
    await page.getByRole("status").filter({ hasText: "sinta diterima" }).waitFor();
    assert.deepEqual(said[1], ["sinta", { accept: true, remark: null }]);
    await page.getByText("Nggak ada yang menunggu").waitFor();
    assert.equal(await page.locator("[data-decided] li").count(), 2);
    await close();
  },
  ...Object.fromEntries([WIDE, PHONE].map((view) => [`admin: a second tap on the same spot never decides the next one, ${view.width}`, async (browser) => {
    for (const late of [false, true]) await inTime(`${view.width}, ${late ? "late" : "at once"}`, async () => {
      const name = "Minta perbaikan", said = [], list = ["satu", "dua", "tiga", "empat"].map((id) => project(id, { story: "Ceritanya sama panjang." })), where = `${view.width}, ${late ? "late" : "at once"}`;
      const { page, close } = await open(browser, "admin", { ...view, user: boss, api: queue(list, (one) => void said.push(one.id)) }); await watchTaps(page);
      const top = page.locator("[data-queue] > li").first(), button = top.getByRole("button", { name }), rows = (left) => page.waitForFunction((n) => document.querySelectorAll("[data-queue] > li").length === n, left);
      for (const box of await page.getByRole("textbox").all()) await box.fill("Judulnya belum ada.");
      // The first decision puts the line about it on the page, so from here on the next block lands where this one was.
      await accept(top); await rows(3); await ready(button);
      // No further than needed, or the focus would bring the page back up and move the spot.
      await button.evaluate((one) => one.scrollIntoView({ block: "nearest" })); await settle(page);
      const box = await button.boundingBox(), spot = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      await arm(page, 2); await page.mouse.click(spot.x, spot.y); await rows(2);
      const lands = await page.evaluate(({ x, y }) => { const one = document.elementFromPoint(x, y); return [one?.closest("[data-queue] > li")?.querySelector("h2").textContent, one?.closest("button")?.textContent]; }, spot);
      assert.deepEqual(lands, ["tiga", name], `${where}: the late tap has to land on the next answer, or this proves nothing`);
      await (late ? tapLate(page, spot) : page.mouse.click(spot.x, spot.y));
      await page.waitForTimeout(150);
      const taps = await disarm(page);
      assert.deepEqual(said, ["satu", "dua"], where);
      if (taps.late) { await close(); return false; }
      assert.equal(taps.held, 1, `${where}: the tap got lost`);
      await ready(button); await button.click(); await rows(1);
      assert.deepEqual(said, ["satu", "dua", "tiga"], `${where}: a tap meant for it still works`);
      await close(); return true;
    });
  }])),
  async "admin: accepting asks first, and says so to whoever cannot see it"(browser) {
    for (const view of EVERY) {
      const said = [], where = `${view.width} ${view.size}`, list = [project("a_twenty_letter_name"), project("sinta")];
      const { page, close } = await open(browser, "admin", { ...view, user: boss, api: queue(list, (one, verdict) => void said.push([one.id, verdict])) }); await brisk(page);
      const one = page.locator("[data-queue] > li").first(), ask = one.getByRole("button", { name: "Terima", exact: true }), yes = one.getByRole("button", { name: "Ya, terima" }), no = one.getByRole("button", { name: "Nggak jadi" });
      const group = one.getByRole("group", { name: "Terima proyek a_twenty_letter_name? Dia langsung dapat email, dan ini nggak bisa dibatalkan." });
      await one.getByRole("textbox").fill("Rapi.");
      await ask.focus(); await page.keyboard.press("Enter"); await group.waitFor();
      assert.equal(await focus(page), "Nggak jadi", where);
      const box = await no.boundingBox(); assert.ok(box.y >= 0 && box.y + box.height <= view.height, `${where}: the answers are out of sight`);
      await sound(page, `the question at ${where}`);
      await page.keyboard.press("Escape"); await ask.waitFor();
      assert.equal(await focus(page), "Terima", `${where}: after Escape`);
      await ask.click(); await no.click(); await ask.waitFor();
      assert.equal(await focus(page), "Terima", `${where}: after going back`);
      assert.deepEqual(said, [], where);
      await ask.click(); await yes.click(); await page.getByRole("status").filter({ hasText: "a_twenty_letter_name diterima" }).waitFor();
      assert.deepEqual(said, [["a_twenty_letter_name", { accept: true, remark: "Rapi." }]], where);
      assert.equal(await focus(page), "status", where);
      await close();
    }
  },
  ...Object.fromEntries([SMALL, PHONE, { width: 640, height: 320 }, WIDE].map((screen) => [`admin: a double tap on Terima never gets past the question, ${screen.width}`, async (browser) => {
    for (const view of ["normal", "big"].map((size) => ({ ...screen, size }))) {
      const said = [];
      const { page, close } = await open(browser, "admin", { ...view, user: boss, api: queue([project("raka"), project("sinta")], (one) => void said.push(one.id)) }); await watchTaps(page);
      const one = page.locator("[data-queue] > li").nth(1), ask = one.getByRole("button", { name: "Terima", exact: true }), group = one.getByRole("group", { name: "Terima proyek sinta?" });
      // Near the lower edge the page moves to show the answers, which can put "Ya, terima" under a finger that drifted left.
      let near = 0;
      for (const gap of [2, 12, 24, 36, 48, 200]) {
        const where = `${view.width} ${view.size}, ${gap} px above the edge`;
        await inTime(where, async () => {
          await ask.evaluate((button, left) => scrollBy(0, button.getBoundingClientRect().bottom - innerHeight + left), gap); await settle(page);
          const box = await ask.boundingBox();
          // Where on the button the first tap lands changes nothing on the page, so one is enough to know what then lies under every finger.
          const spots = [.1, .5, .9].flatMap((down) => [[0, 0], [1, 0], [0, -12]].map(([across, drift]) => ({ x: box.x + 2 + across * (box.width - 4) + drift, y: box.y + down * box.height, drift })));
          await arm(page); await page.mouse.click(box.x + 2, box.y + box.height / 2); await group.waitFor();
          const risky = (await under(page, spots)).filter((one) => one.text === "Ya, terima");
          assert.deepEqual(risky.filter((one) => !one.drift), [], `${where}: the same spot is the answer that accepts`);
          const taps = await tapEarly(page, risky, !near), { held, late } = await disarm(page);
          assert.deepEqual(said, [], where);
          await page.getByRole("button", { name: "Nggak jadi" }).focus(); await page.keyboard.press("Escape"); await ask.waitFor();
          if (late) return false;
          assert.equal(held, taps, `${where}: a tap got lost`); near += risky.length; return true;
        });
      }
      assert.ok(near, `${view.width} ${view.size}: no tap landed on the answer that accepts, so this proves nothing`);
      // The same finger again on the answer that does accept.
      await ask.click(); const yes = one.getByRole("button", { name: "Ya, terima" }); await yes.click({ trial: true });
      const box = await yes.boundingBox(), spot = [box.x + box.width / 2, box.y + box.height / 2];
      await arm(page); await page.mouse.click(...spot); await page.mouse.click(...spot); await page.waitForTimeout(100); await page.mouse.click(...spot); await page.waitForTimeout(700);
      assert.deepEqual(said, ["sinta"], `${view.width} ${view.size}`);
      await close();
    }
  }])),
  async "admin: a double tap on Nggak jadi never sends the project back"(browser) {
    for (const view of [...EVERY, { ...PHONE, size: "big" }, LOW]) {
      const said = [], where = `${view.width} ${view.size ?? ""}`; let near = 0;
      const { page, close } = await open(browser, "admin", { ...view, user: boss, api: queue([project("raka"), project("sinta")], (one) => void said.push(one.id)) }); await watchTaps(page);
      const one = page.locator("[data-queue] > li").last(), ask = one.getByRole("button", { name: "Terima", exact: true }), no = one.getByRole("button", { name: "Nggak jadi" });
      await one.getByRole("textbox").fill("Judulnya belum ada.");
      for (const gap of [0, 60, null]) {
        await inTime(`${where}, ${gap}`, async () => {
          await ask.click(); await no.waitFor();
          await no.evaluate((button, left) => (left === null ? scrollTo(0, document.documentElement.scrollHeight) : scrollBy(0, button.getBoundingClientRect().bottom - innerHeight + left)), gap); await settle(page);
          const box = await no.boundingBox(), spots = [.05, .5, .95].flatMap((down) => [0, -12].map((drift) => ({ x: box.x + 2 + drift, y: box.y + down * box.height })));
          await arm(page); await page.mouse.click(box.x + 2, box.y + box.height / 2); await ask.waitFor();
          const risky = (await under(page, spots)).filter((one) => one.text === "Minta perbaikan");
          const taps = await tapEarly(page, risky, !near), { held, late } = await disarm(page);
          assert.deepEqual(said, [], `${where}, ${gap}`);
          if (late) return false;
          assert.equal(held, taps, `${where}, ${gap}: a tap got lost`); near += risky.length; return true;
        });
      }
      assert.ok(near, `${where}: no tap landed on "Minta perbaikan", so this proves nothing`);
      const back = one.getByRole("button", { name: "Minta perbaikan" }); await back.click(); await page.getByRole("status").filter({ hasText: "sinta dikembalikan" }).waitFor();
      assert.deepEqual(said, ["sinta"], `${where}: a tap meant for it still works`);
      await close();
    }
  },
  async "admin: only one question is open, and a decision elsewhere closes it"(browser) {
    for (const view of [PHONE, WIDE]) {
      const { page, close } = await open(browser, "admin", { ...view, user: boss, api: queue(["raka", "sinta", "bagas"].map((id) => project(id))) });
      const block = (id) => page.locator("[data-queue] > li").filter({ hasText: `Cerita ${id}` }), ask = (id) => block(id).getByRole("button", { name: "Terima", exact: true }).click(), yes = page.getByRole("button", { name: "Ya, terima" });
      const asked = () => page.evaluate(() => [...document.querySelectorAll("[data-queue] [role=group] > p")].map((one) => one.textContent.split("?")[0]));
      for (const [first, then] of [["sinta", "raka"], ["raka", "sinta"]]) {
        await ask(first); await ask(then);
        assert.deepEqual([await asked(), await focus(page)], [[`Terima proyek ${then}`], "Nggak jadi"], `${view.width}: ${then} after ${first}`);
        await page.keyboard.press("Escape"); await yes.waitFor({ state: "detached" });
        assert.equal(await page.evaluate(() => document.activeElement.closest("li")?.querySelector("h2").textContent), then, "the focus is in the wrong block");
      }
      await ask("sinta"); await block("raka").getByRole("textbox").fill("Judulnya belum ada.");
      await block("raka").getByRole("button", { name: "Minta perbaikan" }).click(); await page.getByRole("status").filter({ hasText: "raka dikembalikan" }).waitFor();
      assert.deepEqual(await asked(), [], `${view.width}: the question moved up with its block`);
      await close();
    }
  },
  async "admin: a decision elsewhere closes a question without moving the page, also where a click gives no focus"(browser) {
    for (const view of [PHONE, WIDE]) {
      let let_go; const wait = new Promise((done) => { let_go = done; });
      const { page, close } = await open(browser, "admin", { ...view, user: boss, api: queue(["raka", "sinta", "bagas"].map((id) => project(id)), () => wait) });
      // The way Safari does it.
      await page.evaluate(() => addEventListener("mousedown", (event) => { if (event.target.closest("button")) { event.preventDefault(); document.activeElement.blur(); } }, true));
      const block = (id) => page.locator("[data-queue] > li").filter({ hasText: `Cerita ${id}` });
      await block("raka").getByRole("textbox").fill("Judulnya belum ada.");
      await block("bagas").getByRole("button", { name: "Terima", exact: true }).click(); assert.equal(await focus(page), "Nggak jadi", `${view.width}: asking takes the focus`);
      const send = block("raka").getByRole("button", { name: "Minta perbaikan" }); await send.scrollIntoViewIfNeeded(); await settle(page);
      const at = await page.evaluate(() => scrollY); await send.click(); await page.getByRole("button", { name: "Ya, terima" }).waitFor({ state: "detached" }); await page.waitForTimeout(100);
      assert.deepEqual([await focus(page), await page.evaluate(() => scrollY)], ["nothing", at], `${view.width}: the page jumped to the closed question`);
      let_go(); await page.getByRole("status").filter({ hasText: "raka dikembalikan" }).waitFor(); await page.waitForTimeout(800);
      await block("bagas").getByRole("button", { name: "Terima", exact: true }).click(); await page.getByRole("button", { name: "Nggak jadi" }).click();
      assert.equal(await focus(page), "Terima", `${view.width}: going back gives the focus to the button that asked`);
      await close();
    }
  },
  async "admin: a decision leaves the focus with whoever is already writing elsewhere"(browser) {
    let let_go; const wait = new Promise((done) => { let_go = done; });
    const { page, close } = await open(browser, "admin", { ...WIDE, user: boss, api: queue([project("raka"), project("sinta")], () => wait) }); await brisk(page);
    await accept(page.locator("[data-queue] > li").first());
    await page.locator("#r-sinta").click(); await page.keyboard.type("Judulnya ");
    let_go(); await page.getByRole("status").filter({ hasText: "raka diterima" }).waitFor();
    await page.keyboard.type("belum ada");
    assert.equal(await page.locator("#r-sinta").inputValue(), "Judulnya belum ada");
    await close();
  },
  async "admin: what is being written survives a new list that does not come"(browser) {
    let let_go, down = false; const wait = new Promise((done) => { let_go = done; }), list = [project("raka"), project("sinta")], api = queue(list, () => wait);
    const { page, close } = await open(browser, "admin", { ...PHONE, user: boss, api: { ...api, "admin/projects": (to) => (down ? to.fulfill({ status: 503, json: {} }) : api["admin/projects"](to)) } }); await brisk(page);
    const other = page.locator("#r-sinta"), written = async (where) => assert.equal(await other.inputValue(), "Judulnya belum ada", where);
    await accept(page.locator("[data-queue] > li").first());
    await other.click(); await page.keyboard.type("Judulnya belum ada");
    down = true; let_go();
    const again = page.getByRole("button", { name: "Coba lagi" });
    await page.getByRole("alert").filter({ hasText: "nggak menjawab" }).waitFor();
    await page.getByRole("status").filter({ hasText: "raka diterima" }).waitFor();
    assert.equal(await other.count(), 1, "the queue is gone while the server is down");
    await written("after the failed load");
    assert.equal(await page.locator("[data-queue] > li").count(), 1, "the decided one still asks for an answer");
    await sound(page, "a failed load above the queue");
    await Promise.all([page.waitForResponse(/admin\/projects$/), again.click()]); await settle(page); await written("after a second failure");
    down = false; await again.click(); await page.getByRole("status").filter({ hasText: "sudah yang terbaru" }).waitFor();
    assert.equal(await page.getByRole("alert").filter({ hasText: "nggak menjawab" }).count(), 0);
    await written("after the list came");
    assert.equal(await focus(page), "status");
    await close();
  },
  async "admin: an answer that got lost is not called unsent, and trying again says what happened"(browser) {
    const NOTE = "Judulnya belum ada.";
    // What was pressed, what the server holds by then, and what has to be said.
    for (const [press, note, held, say] of [
      ["Terima", "", { status: "accepted", remark: null }, "Proyek raka diterima."],
      ["Minta perbaikan", ` ${NOTE}\0 `, { status: "returned", remark: NOTE }, "Proyek raka dikembalikan dengan catatanmu."],
      ["Terima", NOTE, { status: "returned", remark: NOTE }, "Proyek raka sudah dikembalikan lebih dulu. Keputusan barusan nggak dipakai."],
      ["Minta perbaikan", NOTE, { status: "accepted", remark: null }, "Proyek raka sudah diterima lebih dulu. Keputusan barusan nggak dipakai."],
      ["Minta perbaikan", NOTE, { status: "returned", remark: "Fotonya rusak." }, "Proyek raka sudah dikembalikan lebih dulu. Keputusan barusan nggak dipakai."],
      ["Terima", "", null, "Kiriman raka sudah nggak menunggu."],
    ]) {
      const list = [project("raka"), project("sinta")]; let sent = 0;
      const { page, close } = await open(browser, "admin", { ...PHONE, user: boss, api: { "admin/projects": (to) => to.fulfill({ json: list }), "admin/projects/raka": (to) => {
        if (sent++) return to.fulfill({ status: 409, json: {} });
        // Decided on the server, but the browser never hears of it.
        if (held) Object.assign(list[0], held); else list.shift();
        return to.abort();
      } } }); await brisk(page);
      const block = page.locator("[data-queue] > li").filter({ hasText: "Cerita raka" }), go = press === "Terima" ? block.getByRole("button", { name: "Ya, terima" }) : block.getByRole("button", { name: press });
      await block.getByRole("textbox").fill(note);
      if (press === "Terima") await block.getByRole("button", { name: press, exact: true }).click();
      await go.click(); await page.getByRole("alert").filter({ hasText: "belum tentu terkirim" }).waitFor();
      await go.click(); await page.getByRole("status").filter({ hasText: say }).waitFor();
      assert.deepEqual([sent, await page.locator("[data-queue] > li").count(), await focus(page)], [2, 1, "status"], say);
      await close();
    }
  },
  async "admin: signed out meanwhile, says so, keeps what was written, and goes on after signing in elsewhere"(browser) {
    let code = 401; const list = [project("raka"), project("sinta")], api = queue(list, () => code);
    const { page, close } = await open(browser, "admin", { ...PHONE, user: boss, api: { ...api, "admin/projects": (to) => (code && list[0].seen ? to.fulfill({ status: code, json: {} }) : (list[0].seen = true, api["admin/projects"](to))) } }); await brisk(page);
    const block = page.locator("[data-queue] > li").filter({ hasText: "Cerita raka" }), go = block.getByRole("button", { name: "Minta perbaikan" });
    await block.getByRole("textbox").fill("Judulnya belum ada.");
    await go.click(); await block.getByRole("alert").filter({ hasText: "sudah keluar dari akun" }).waitFor();
    // A 409 after that makes the list load, and there the session is gone too.
    code = 409; await go.click(); await block.getByRole("alert").filter({ hasText: "Nggak bisa diputuskan" }).waitFor();
    code = 401; const again = page.getByRole("button", { name: "Coba lagi" });
    await again.click(); await page.getByRole("alert").filter({ hasText: "sudah keluar dari akun" }).first().waitFor();
    code = 0;
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await again.click(); await page.getByRole("status").filter({ hasText: "sudah yang terbaru" }).waitFor();
    assert.equal(await block.getByRole("textbox").inputValue(), "Judulnya belum ada.");
    await go.click(); await page.getByRole("status").filter({ hasText: "raka dikembalikan" }).waitFor();
    code = 404; await accept(page.locator("[data-queue] > li"));
    await page.getByRole("alert").filter({ hasText: "cuma untuk admin" }).waitFor();
    await close();
  },
  async "admin: a session that ends hides the queue, and gives what was written back to the same account only"(browser) {
    const NOTE = "Judulnya belum ada.", other = { ...boss, id: "u2", username: "admin_lain" }, plain = { ...me, id: "u3" };
    for (const [who, view] of [["same", { ...SMALL, size: "big" }], ["same", WIDE], ["other", PHONE], ["plain", PHONE]]) {
      const said = [], list = [project("raka"), project("sinta")], next = { same: boss, other, plain }[who], where = `${who} ${view.width}`;
      let entering = next;
      const api = queue(list, (one, verdict) => void said.push([one.id, verdict]));
      const { page, server, close } = await open(browser, "admin", { ...view, user: boss, api: { ...api,
        "admin/projects": (to, now) => (now.user?.admin ? api["admin/projects"](to) : to.fulfill({ status: now.user ? 404 : 401, json: {} })),
        sync: (to, now) => to.fulfill(now.user ? { json: { seq: 1, events: [], places: [], more: false } } : { status: 401, json: {} }),
        login: (to, now) => { now.user = entering; return to.fulfill({ json: entering }); } } }); await brisk(page);
      const box = page.locator("#r-raka"), enter = async () => {
        await page.getByLabel("Email").fill("contoh@example.test"); await page.getByLabel("Kata sandi", { exact: true }).fill("rahasia-sekali");
        await page.getByRole("button", { name: "Masuk", exact: true }).click();
      };
      await box.fill(NOTE); await page.locator("#r-sinta").fill("   ");
      server.user = null;
      await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      await page.waitForURL(/#\/masuk$/); await page.getByRole("status").filter({ hasText: "masih ada di tab ini" }).waitFor();
      const shown = await page.evaluate(() => document.documentElement.outerHTML);
      for (const word of ["Cerita raka", NOTE, "raka.contoh.test"]) assert.ok(!shown.includes(word), `${where}: "${word}" is still on the page`);
      assert.ok(!(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))).includes(NOTE), `${where}: what was written is stored`);
      await sound(page, `signed out ${where}`);
      await enter();
      if (who === "same") {
        await page.waitForURL(/#\/admin$/); await box.waitFor();
        assert.equal(await box.inputValue(), NOTE, where);
        await page.locator("[data-queue] > li").first().getByRole("button", { name: "Minta perbaikan" }).click();
        await page.getByRole("status").filter({ hasText: "raka dikembalikan" }).waitFor();
        assert.deepEqual(said, [["raka", { accept: false, remark: NOTE }]], where);
      } else {
        await page.waitForURL(/#\/$/); await page.goto(`${origin}/#/admin`);
        if (who === "other") { await box.waitFor(); assert.equal(await box.inputValue(), "", where); }
        else { await page.getByText("Halaman ini cuma untuk admin.").waitFor(); assert.equal(await box.count(), 0, where); }
        // Gone for good, also when the one who wrote it comes back.
        server.user = null; await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await page.waitForURL(/#\/masuk$/);
        assert.equal(await page.getByText("masih ada di tab ini").count(), 0, where);
        entering = boss; await enter(); await page.waitForURL(/#\/$/); await page.goto(`${origin}/#/admin`); await box.waitFor();
        assert.equal(await box.inputValue(), "", `${where}: after coming back`);
      }
      await close();
    }
  },
  async "admin: an answer that comes after the session ended leaves the other words alone"(browser) {
    let let_go; const wait = new Promise((done) => { let_go = done; }), list = [project("raka"), project("sinta")], api = queue(list, () => wait);
    const { page, server, close } = await open(browser, "admin", { ...PHONE, user: boss, api: { ...api,
      sync: (to, now) => to.fulfill(now.user ? { json: { seq: 1, events: [], places: [], more: false } } : { status: 401, json: {} }),
      login: (to, now) => { now.user = boss; return to.fulfill({ json: boss }); } } }); await brisk(page);
    await page.locator("#r-raka").fill("Fotonya rusak."); await page.locator("#r-sinta").fill("Judulnya belum ada.");
    await page.locator("[data-queue] > li").first().getByRole("button", { name: "Minta perbaikan" }).click();
    server.user = null; await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await page.waitForURL(/#\/masuk$/);
    const answered = page.waitForResponse((one) => one.url().endsWith("admin/projects/raka")); let_go(); await answered; await page.waitForTimeout(200);
    await page.getByLabel("Email").fill("contoh@example.test"); await page.getByLabel("Kata sandi", { exact: true }).fill("rahasia-sekali"); await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await page.waitForURL(/#\/admin$/); await page.locator("#r-sinta").waitFor();
    assert.equal(await page.locator("#r-sinta").inputValue(), "Judulnya belum ada.");
    assert.equal(await page.locator("#r-raka").count(), 0);
    await close();
  },
  async "admin: a sign-out that fails after someone else came in does not bring the first one's words back"(browser) {
    let let_go; const wait = new Promise((done) => { let_go = done; }), other = { ...boss, id: "u2", username: "admin_lain" };
    let ended = false;
    const { page, server, close } = await open(browser, "admin", { ...PHONE, user: boss, api: { ...queue([project("raka")]),
      sync: (to) => to.fulfill(ended ? { status: 401, json: {} } : { json: { seq: 1, events: [], places: [], more: false } }),
      logout: async (to) => { await wait; return to.fulfill({ status: 503, json: {} }); } } }); await brisk(page);
    await page.locator("#r-raka").fill("Judulnya belum ada."); await page.evaluate(() => { location.hash = "#/akun"; });
    const leaving = page.waitForRequest((one) => one.url().endsWith("/logout")); await page.getByRole("button", { name: "Keluar dari akun" }).click(); await leaving;
    // Another tab let someone else in, and this one hears of it while it still waits.
    ended = true; server.user = other;
    await page.evaluate(() => { const key = "rpn.learn.sync.v1"; localStorage.setItem(key, JSON.stringify({ account: "u2", seq: 0, sent: [] })); dispatchEvent(new StorageEvent("storage", { key })); document.dispatchEvent(new Event("visibilitychange")); });
    await page.getByRole("heading", { name: "admin_lain" }).waitFor(); let_go(); await page.waitForTimeout(300);
    await page.evaluate(() => { location.hash = "#/admin"; }); await page.locator("#r-raka").waitFor();
    assert.equal(await page.locator("#r-raka").inputValue(), "");
    await close();
  },
  async "admin: signing out on purpose forgets what was written, unless it does not go through"(browser) {
    let down = true; const NOTE = "Judulnya belum ada.";
    const { page, close } = await open(browser, "admin", { ...PHONE, user: boss, api: { ...queue([project("raka")]),
      logout: (to, now) => { if (down) return to.fulfill({ status: 503, json: {} }); now.user = null; return to.fulfill({ status: 204 }); },
      login: (to, now) => { now.user = boss; return to.fulfill({ json: boss }); } } }); await brisk(page);
    const box = page.locator("#r-raka"), out = page.getByRole("button", { name: "Keluar dari akun" }), go = (route) => page.evaluate((to) => { location.hash = to; }, `#/${route}`);
    await box.fill(NOTE);
    await go("akun"); await out.click(); await page.getByRole("alert").filter({ hasText: "Belum keluar" }).waitFor();
    await go("admin"); await box.waitFor(); assert.equal(await box.inputValue(), NOTE, "after a sign-out that did not go through");
    down = false; await go("akun"); await out.click(); await page.waitForURL(/#\/masuk$/);
    assert.equal(await page.getByText("masih ada di tab ini").count(), 0);
    await page.getByLabel("Email").fill("contoh@example.test"); await page.getByLabel("Kata sandi", { exact: true }).fill("rahasia-sekali"); await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await page.waitForURL(/#\/$/); await go("admin"); await box.waitFor();
    assert.equal(await box.inputValue(), "", "after signing out on purpose");
    await close();
  },
  async "admin: when the tab finds another account, the first one's words are gone"(browser) {
    const other = { ...boss, id: "u2", username: "admin_lain" };
    const { page, server, close } = await open(browser, "admin", { ...PHONE, user: boss, api: queue([project("raka")]) }), box = page.locator("#r-raka"); await brisk(page);
    await box.fill("Judulnya belum ada.");
    server.user = other; server.api.sync = (to) => to.fulfill({ status: 401, json: {} });
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await page.waitForFunction(() => document.querySelector("#r-raka")?.value === "");
    assert.match(page.url(), /#\/admin$/);
    await close();
  },
  async "admin: what was written is still there after the account screens were gone"(browser) {
    const { page, server, close } = await open(browser, "admin", { ...PHONE, user: boss, api: queue([project("raka")]) }), box = page.locator("#r-raka"); await brisk(page);
    await box.fill("Judulnya belum ada.");
    // The server still knows this account when asked, refuses what is sent, and is gone when asked again.
    let off = false; server.api.sync = (to) => { off = true; return to.fulfill({ status: 401, json: {} }); }; server.api.session = (to) => (off ? to.abort() : to.fulfill({ json: { user: boss, google: false } }));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await page.getByRole("heading", { name: "Akun belum bisa dibuka" }).waitFor(); assert.equal(await box.count(), 0);
    off = false; delete server.api.sync; await page.getByRole("button", { name: "Coba lagi" }).click();
    await box.waitFor(); assert.equal(await box.inputValue(), "Judulnya belum ada.");
    await close();
  },
  async "admin: a server that dies while someone writes leaves the screen and the words alone"(browser) {
    const said = [], { page, server, close } = await open(browser, "admin", { ...PHONE, user: boss, api: queue([project("raka")], (one, verdict) => void said.push([one.id, verdict])) }), box = page.locator("#r-raka"); await brisk(page);
    await box.click(); await page.keyboard.type("Judulnya ");
    server.down = true; const asked = page.waitForEvent("requestfailed", (one) => /\/api\/(session|sync)$/.test(one.url()));
    await page.evaluate(() => { window.gone = 0; new MutationObserver(() => { if (!document.querySelector("#r-raka")) window.gone++; }).observe(document.body, { childList: true, subtree: true }); document.dispatchEvent(new Event("visibilitychange")); });
    await asked; await page.waitForTimeout(500);
    await page.keyboard.type("belum ada.");
    assert.deepEqual([await page.evaluate(() => window.gone), await box.inputValue(), await focus(page)], [0, "Judulnya belum ada.", "r-raka"]);
    server.down = false; await page.getByRole("button", { name: "Minta perbaikan" }).click();
    await page.getByRole("status").filter({ hasText: "raka dikembalikan" }).waitFor();
    assert.deepEqual(said, [["raka", { accept: false, remark: "Judulnya belum ada." }]]);
    await close();
  },
  async "admin: the list cannot be asked for again while a decision is under way"(browser) {
    let let_go, down = false, asked = 0; const wait = new Promise((done) => { let_go = done; }), list = [project("raka"), project("sinta")], api = queue(list, (one) => (one.id === "sinta" ? wait : 0));
    const { page, close } = await open(browser, "admin", { ...WIDE, user: boss, api: { ...api, "admin/projects": (to) => { asked++; return down ? to.fulfill({ status: 503, json: {} }) : api["admin/projects"](to); } } }); await brisk(page);
    const first = page.locator("[data-queue] > li").first(), again = page.getByRole("button", { name: "Coba lagi" });
    down = true; await accept(first); await again.waitFor();
    await accept(first);
    assert.equal(await again.getAttribute("aria-disabled"), "true");
    const before = asked; await again.evaluate((one) => one.click()); await page.waitForTimeout(150);
    assert.equal(asked, before);
    let_go(); await page.getByRole("status").filter({ hasText: "sinta diterima" }).waitFor();
    await close();
  },
  async "admin: a refused or lost decision keeps what was written"(browser) {
    let code = 409;
    const { page, close } = await open(browser, "admin", { ...PHONE, user: boss, api: queue([project("raka")], () => code) }); await brisk(page);
    await page.getByRole("textbox").fill("Judulnya belum ada.");
    await page.getByRole("button", { name: "Minta perbaikan" }).click();
    await page.getByRole("alert").filter({ hasText: "Nggak bisa diputuskan" }).waitFor();
    code = 503;
    await accept(page);
    await page.getByRole("alert").filter({ hasText: "belum tentu terkirim" }).waitFor();
    assert.equal(await page.getByRole("textbox").inputValue(), "Judulnya belum ada.");
    await close();
  },
  async "admin: empty, long, down and not allowed"(browser) {
    for (const view of EVERY) {
      const many = Array.from({ length: 30 }, (_, i) => project(`orang_${i}`, { story: i ? `Cerita ${i}` : LONG, code_url: i ? null : `https://contoh.test/${LONG}` }));
      const { page, close } = await open(browser, "admin", { ...view, user: boss, api: queue([...many, project("dewi_dengan_nama_ini", { status: "returned" })]) });
      await page.locator("[data-queue] > li").nth(29).waitFor();
      await sound(page, `long ${view.width} ${view.size}`);
      await close();
    }
    let answer = { status: 503, json: {} };
    const { page, close } = await open(browser, "admin", { ...PHONE, user: boss, api: { "admin/projects": (to) => to.fulfill(answer) } });
    await page.getByRole("alert").filter({ hasText: "Daftarnya belum bisa dimuat. Servernya nggak menjawab." }).waitFor();
    await sound(page, "down");
    const [title, alert] = await page.evaluate(() => ["h1", "[role=alert]"].map((one) => document.querySelector(one).getBoundingClientRect().toJSON()));
    assert.ok(alert.top >= title.bottom + 7, "the message is under the title's shadow");
    answer = { json: [] };
    await page.getByRole("button", { name: "Coba lagi" }).click();
    await page.getByText("Nggak ada yang menunggu").waitFor();
    await sound(page, "empty");
    answer = { status: 404, json: {} };
    await page.reload();
    await page.getByText("Halaman ini cuma untuk admin.").waitFor();
    await close();
  },
  ...Object.fromEntries(["", "skill", "catatan", "isi", "penjawab", "ujian-isi-halaman"].map((route) => [`sesi habis: says so without moving anyone or taking the focus, and fits, ${route || "menu"}`, async (browser) => {
    for (const view of ["", "isi"].includes(route) ? [...EVERY, LOW] : EVERY) {
      // Halfway, since a lesson from the start opens its guide first.
      const { page, server, close } = await open(browser, route, { ...view, user: me, saved: passed("penjawab", "isi", "struktur", "alamat"), places: [{ lesson: route, at: 2, changed: new Date().toISOString() }], api: SESSION }), where = `${route || "menu"} ${view.width} ${view.size ?? ""}`;
      await page.waitForFunction(() => JSON.parse(localStorage.getItem("rpn.learn.sync.v1"))?.account === "u1");
      assert.equal(await page.locator("[data-ended]").count(), 0, where);
      const before = await page.evaluate(() => { document.querySelector(".gear").focus(); return [location.hash, document.querySelector("main").getBoundingClientRect().top + scrollY]; });
      await end(page, server); const note = page.locator("[data-ended]"); await note.waitFor(); await settle(page);
      assert.deepEqual(await page.evaluate(() => [location.hash, document.querySelector("main").getBoundingClientRect().top + scrollY]), before, `${where}: the page moved`);
      assert.equal(await focus(page), "Pengaturan tampilan", `${where}: the focus moved`);
      const { box, bar, out } = await note.evaluate((one) => ({ box: one.getBoundingClientRect().toJSON(), bar: document.querySelector(".bar").getBoundingClientRect().bottom, out: [...one.querySelectorAll("p,a,button")].filter((each) => each.scrollWidth > each.clientWidth + 1).map((each) => each.textContent) }));
      assert.ok(box.left >= 0 && box.right <= view.width && box.top >= bar && box.bottom <= view.height, `${where}: ${JSON.stringify([box.top, box.bottom, bar])}`);
      assert.deepEqual(out, [], where);
      await page.evaluate(AXE);
      assert.deepEqual(await page.evaluate(async () => (await window.axe.run("[data-ended]", { resultTypes: ["violations"] })).violations.map((one) => one.id)), [], where);
      assert.equal(await note.getByRole("link").getAttribute("target"), ["isi", "penjawab", "ujian-isi-halaman"].includes(route) ? "_blank" : null, where);
      await note.getByRole("button", { name: "Nanti saja" }).click();
      assert.deepEqual([await note.count(), await focus(page)], [0, "Pengaturan tampilan"], where);
      await page.evaluate(() => { location.hash = "#/catatan"; }); await page.getByRole("heading", { name: "Pindah perangkat" }).waitFor();
      assert.equal(await note.count(), 0, `${where}: it came back after "Nanti saja"`);
      await close();
    }
  }])),
  async "sesi habis: signing in from a lesson keeps the answer, and what was played reaches the account"(browser) {
    const got = [], { page, server, close } = await open(browser, "isi", { ...WIDE, user: me, saved: passed("penjawab"), places: [{ lesson: "isi", at: 2, changed: new Date().toISOString() }], api: { ...SESSION,
      sync: (to, now) => { if (now.user) got.push(...to.request().postDataJSON().events); return SESSION.sync(to, now); } } });
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("rpn.learn.sync.v1"))?.account === "u1");
    await page.evaluate(() => { document.querySelector("main").dataset.same = "yes"; });
    await end(page, server); const link = page.locator("[data-ended]").getByRole("link", { name: "Masuk di tab baru" }); await link.waitFor();
    const [other] = await Promise.all([page.context().waitForEvent("page"), link.click()]);
    await other.getByLabel("Email").fill("contoh@example.test"); await other.getByLabel("Kata sandi", { exact: true }).fill("rahasia-sekali"); await other.getByRole("button", { name: "Masuk", exact: true }).click();
    await other.waitForURL(/#\/$/);
    // Gone by itself, also when both windows are in sight.
    await page.locator("[data-ended]").waitFor({ state: "detached" });
    assert.deepEqual(await page.evaluate(() => [location.hash, document.querySelector("main").dataset.same]), ["#/isi", "yes"]);
    assert.ok(got.some((one) => one.lesson === "penjawab"));
    await close();
  },
  async "sesi habis: silent for a dead server, for signing out, for guests, while loading, and for another account"(browser) {
    const watch = (page) => page.addInitScript(() => { window.shown = 0; new MutationObserver(() => { if (document.querySelector("[data-ended]")) window.shown++; }).observe(document, { childList: true, subtree: true }); });
    const quiet = async (page, where) => { await page.waitForTimeout(1800); assert.equal(await page.evaluate(() => window.shown), 0, where); };
    const settled = (page) => page.waitForFunction(() => JSON.parse(localStorage.getItem("rpn.learn.sync.v1"))?.account === "u1");
    const start = async (options) => { const all = await open(browser, "catatan", { ...PHONE, ...options, api: { ...SESSION, ...options.api } }); await watch(all.page); await all.page.reload(); await all.page.locator("h1").first().waitFor(); return all; };
    const back = (page) => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await Promise.all([
      (async () => { const { page, server, close } = await start({ user: me }); await settled(page); server.down = true; await back(page); await quiet(page, "a dead server"); await page.reload(); await quiet(page, "a dead server from the start"); await close(); })(),
      (async () => { const { page, close } = await start({ user: me }); await settled(page); const other = await page.context().newPage(); await watch(other); await other.goto(`${origin}/#/akun`); await other.getByRole("button", { name: "Keluar dari akun" }).click(); await other.waitForURL(/#\/masuk$/); await other.evaluate(() => { location.hash = "#/"; }); await quiet(other, "signing out"); await quiet(page, "signing out in another tab"); await close(); })(),
      (async () => { const { page, close } = await start({ user: null, saved: passed("penjawab") }); await back(page); await quiet(page, "a guest"); await close(); })(),
      (async () => { const { page, close } = await start({ user: null }); const other = await page.context().newPage(); await other.goto(`${origin}/#/masuk`); await other.getByLabel("Email").fill("a@b.test"); await other.getByLabel("Kata sandi", { exact: true }).fill("rahasia-sekali"); await other.getByRole("button", { name: "Masuk", exact: true }).click(); await quiet(page, "someone signing in in another tab"); await close(); })(),
      (async () => { const { page, server, close } = await start({ user: me }); await settled(page); server.user = { ...me, id: "u2", username: "lain" }; await back(page); await quiet(page, "another account"); await close(); })(),
      (async () => { const { page, server, close } = await start({ user: me }); await settled(page); await end(page, server); await page.locator("[data-ended]").waitFor(); server.user = me; server.api.session = async (to) => { await new Promise((done) => setTimeout(done, 900)); return to.fulfill({ json: { user: server.user, google: true } }); }; await page.reload(); await quiet(page, "while loading, back in after the session had ended"); await close(); })(),
    ]);
  },
  async "sesi habis: signing out on purpose stays quiet when another tab asks while the answer is on its way"(browser) {
    let let_go; const wait = new Promise((done) => { let_go = done; });
    const { page, server, close } = await open(browser, "akun", { ...WIDE, user: me, api: { ...SESSION, logout: async (to, now) => { now.user = null; await wait; return to.fulfill({ status: 204 }); } } });
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("rpn.learn.sync.v1"))?.account === "u1");
    const other = await page.context().newPage(); await other.goto(`${origin}/#/catatan`); await other.locator("h1").first().waitFor(); await other.waitForTimeout(1500);
    const leaving = page.waitForRequest((one) => one.url().endsWith("/logout")); await page.getByRole("button", { name: "Keluar dari akun" }).click(); await leaving;
    await page.evaluate(() => { location.hash = "#/"; }); assert.equal(server.user, null);
    // A page that loads asks at once, without waiting for its turn.
    await other.reload(); await other.waitForFunction(() => !!JSON.parse(localStorage.getItem("rpn.learn.left.v1"))?.u1);
    let_go(); await page.waitForFunction(() => !JSON.parse(localStorage.getItem("rpn.learn.sync.v1"))?.account); await page.waitForTimeout(500);
    for (const [one, which] of [[page, "the tab that left"], [other, "the other tab"]]) assert.equal(await one.locator("[data-ended]").count(), 0, which);
    await close();
  },
  async "sesi habis: does not say it is saved where the browser refuses to"(browser) {
    for (const view of [{ ...SMALL, size: "big" }, WIDE]) {
      const { page, server, close } = await open(browser, "catatan", { ...view, user: me, api: SESSION }), note = page.locator("[data-ended]");
      await page.waitForFunction(() => JSON.parse(localStorage.getItem("rpn.learn.sync.v1"))?.account === "u1");
      await end(page, server); await note.filter({ hasText: "tersimpan di browser ini" }).waitFor();
      await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); }; });
      await page.locator("main input[type=file]").setInputFiles({ name: "p.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ entries: passed("penjawab") })) });
      await note.filter({ hasText: "menolak menyimpan" }).waitFor();
      assert.doesNotMatch(await note.textContent(), /tersimpan/);
      const box = await note.boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= view.width && box.y + box.height <= view.height);
      await close();
    }
  },
  async "catatan: by lesson, a repeated mistake once, and a long list fits"(browser) {
    const saved = [...passed("penjawab"), missed("isi", "Judul besar", "Judul kecil"), missed("isi", "Judul besar", "Judul kecil"), missed("isi", LONG, LONG), missed("ujian-isi-halaman", "Sudah betul", "Belum"), missed("materi-lama", "Dulu", "Sekarang"),
      ...Array.from({ length: 150 }, (_, i) => missed("jarak", `Kukira ${i}`, `Ternyata ${i}`))];
    for (const view of EVERY) {
      const { page, close } = await open(browser, "catatan", { ...view, saved });
      assert.deepEqual(await page.locator("main section h2").allTextContents(), ["Tarik sampai lega", "Materi lama", "Ujian Isi halaman", "Rebut halamannya", "Pindah perangkat"]);
      assert.equal(await page.getByText("2 kali", { exact: true }).count(), 1);
      assert.equal(await page.getByRole("link", { name: "Main lagi Ujian Isi halaman" }).getAttribute("href"), "#/ujian-isi-halaman");
      assert.equal(await page.getByRole("link", { name: /Main lagi/ }).count(), 3);
      await sound(page, `${view.width} ${view.size}`);
      await close();
    }
  },
  async "catatan: empty leads on, and progress goes out to a file and back"(browser) {
    const { page, close } = await open(browser, "catatan", PHONE);
    await sound(page, "empty");
    assert.equal(await page.getByRole("link", { name: "Mulai main" }).getAttribute("href"), "#/penjawab");
    const input = page.locator("main input[type=file]"), file = (text) => ({ name: "progres.json", mimeType: "application/json", buffer: Buffer.from(text) });
    const said = (text) => page.getByRole("status").filter({ hasText: text }).waitFor();
    await input.setInputFiles(file("bukan json")); await said("bukan progres dari sini");
    const own = file(JSON.stringify({ app: "rpn-learn", v: 1, entries: [missed("isi", "Lama", "Baru")] }));
    await input.setInputFiles(own); await said("1 catatan masuk");
    await input.setInputFiles(own); await said("sudah ada semua");
    await page.getByRole("heading", { name: "Rebut halamannya" }).waitFor();
    const [saved] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Simpan ke file" }).click()]);
    assert.equal(JSON.parse(fs.readFileSync(await saved.path(), "utf8")).entries[0].thought, "Lama");
    await close();
  },
  async "pengaturan: a choice works at once with the box open, lasts, and is stored as before"(browser) {
    for (const route of ["catatan", "akun"]) for (const view of [SMALL, { width: 640, height: 320 }, WIDE]) {
      const { page, close } = await open(browser, route, { ...view, user: me }), gear = page.getByRole("button", { name: "Pengaturan tampilan" }), box = page.locator("dialog.settings"), done = box.getByRole("button", { name: "Selesai" });
      const pick = async (group, name) => { await box.getByRole("group", { name: group }).getByRole("button", { name }).click(); };
      const looks = () => page.evaluate(() => { const { texture, motion, size } = document.documentElement.dataset; return { texture, motion, size }; });
      await gear.click();
      for (const [size, name] of [["normal", "Biasa"], ["big", "Besar"]]) {
        await pick("Ukuran huruf", name); await settle(page);
        const at = await done.boundingBox();
        assert.ok(at.y >= 0 && at.y + at.height <= view.height, `Selesai out of sight, ${size} at ${view.width}x${view.height}`);
      }
      await pick("Tekstur", "Mati"); await pick("Gerak", "Nyala");
      const want = { texture: "off", motion: "on", size: "big" };
      assert.deepEqual(await looks(), want);
      assert.equal(await box.getByRole("button", { pressed: true }).count(), 3);
      await sound(page, `settings ${view.width}`);
      await done.click();
      assert.equal(await focus(page), "Pengaturan tampilan");
      await gear.click(); await page.mouse.click(4, view.height - 4);
      assert.equal(await box.evaluate((one) => one.open), false, "a press outside closes it");
      assert.equal(await focus(page), "Pengaturan tampilan");
      await page.reload(); await page.locator("h1").first().waitFor();
      assert.deepEqual(await looks(), want);
      assert.equal(await page.evaluate(() => localStorage.getItem("rpn.learn.settings.v1")), JSON.stringify(want));
      await close();
    }
  },
};

runTests(tests, option("--only"));
