#!/usr/bin/env node
/**
 * Two tabs of one browser: nobody's progress may reach another account, and none may get lost.
 *   node tests/dua-tab.cjs --url http://127.0.0.1:4740 [--only "part of a name"]
 * The server is made up inside the test browser and keeps what sync.rs would keep. Nothing reaches an API.
 */
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { safeUrl, runTests } = require("./browser.cjs");
const flag = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const url = safeUrl(flag("--url")), { origin } = new URL(url), only = flag("--only");

const entry = (lesson, more) => ({ id: randomUUID(), v: 1, at: new Date(Date.now() - 6e4).toISOString(), lesson, scene: "akhir", kind: "passed", ...more });
const bookmark = (lesson, at) => ({ lesson, at, changed: new Date(Date.now() - 6e4).toISOString() });

/** One browser with its one login, over accounts that outlive it. */
async function open(browser, { a = {}, guest } = {}) {
  const accounts = Object.fromEntries(["a", "b"].map((id) => [id, { events: [], places: [] }]));
  Object.assign(accounts.a, a);
  const server = { accounts, who: null, hold: null, down: false, old: false, sent: [] };
  const context = await browser.newContext({ viewport: { width: 942, height: 640 }, serviceWorkers: "block" });
  await context.route("**/*", async (route) => {
    const request = route.request(), to = new URL(request.url());
    if (to.origin !== origin) return route.abort();
    if (!to.pathname.startsWith("/api/")) return route.continue();
    const user = (id) => ({ id, email: `${id}@contoh.test`, username: `orang_${id}`, admin: false, photo: null });
    const path = to.pathname.slice(5), body = request.postData() ? request.postDataJSON() : null;
    if (server.down) return route.abort();
    if (path === "session") return route.fulfill({ json: { user: server.who && user(server.who), google: true } });
    if (path === "login" || path === "signup") { server.who = body.email[0]; return route.fulfill({ json: user(server.who) }); }
    if (path === "logout") { server.who = null; return route.fulfill({ status: 204 }); }
    if (path === "projects") return route.fulfill({ json: [] });
    if (path !== "sync") return route.fulfill({ status: 404, json: {} });
    // The cookie travels with the request, so whose it is was settled before any wait.
    const id = server.who;
    if (!id) return route.fulfill({ status: 401, json: {} });
    if (body.account && body.account !== id && !server.old) return route.fulfill({ status: 409, json: { error: "other_account" } });
    const mine = accounts[id];
    server.sent.push({ id, lessons: body.events.map((one) => one.lesson) });
    for (const one of body.events) if (!mine.events.some((had) => had.id === one.id)) mine.events.push(one);
    for (const one of body.places) {
      const had = mine.places.find((each) => each.lesson === one.lesson);
      if (!had) mine.places.push(one); else if (Date.parse(one.changed) > Date.parse(had.changed)) Object.assign(had, one);
    }
    const answer = { seq: mine.events.length, events: mine.events.slice(body.since), places: mine.places, more: false };
    const held = server.hold; server.hold = null;
    if (held) await held;
    return route.fulfill({ json: answer }).catch(() => {});
  });
  await context.addInitScript(([journal, settings]) => {
    localStorage.setItem("rpn.learn.settings.v1", settings);
    if (journal && !localStorage.getItem("rpn.learn.journal.v1")) localStorage.setItem("rpn.learn.journal.v1", journal);
  }, [guest && JSON.stringify(guest), JSON.stringify({ texture: "off", size: "normal", motion: "off" })]);
  const errors = [];
  const tab = async (route = "catatan") => {
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${origin}/#/${route}`);
    await page.locator("h1").first().waitFor();
    return page;
  };
  return { server, tab, close: async () => { await context.close(); assert.deepEqual(errors, []); } };
}
const lessons = (all) => [...new Set(all.map((one) => one.lesson))].sort();
const read = (page, key) => page.evaluate((key) => JSON.parse(localStorage.getItem(`rpn.learn.${key}.v1`) ?? "null"), key);
const inBrowser = async (page) => lessons((await read(page, "journal")) ?? []);
/** Long enough for a planned send (1.2 s) and its answer. */
const calm = (page) => page.waitForTimeout(1700);
const until = async (what, holds) => { for (let i = 0; i < 60; i++) { if (await holds()) return; await new Promise((done) => setTimeout(done, 100)); } assert.fail(`never happened: ${what}`); };
/** Playing, without playing: a file with one entry goes through the same journal. */
const play = async (page, lesson) => {
  if (!page.url().endsWith("#/catatan")) await page.evaluate(() => { location.hash = "#/catatan"; });
  await page.locator("input[type=file]").setInputFiles({ name: "p.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ entries: [entry(lesson)] })) });
  await page.getByText("1 catatan masuk.").waitFor();
};
const comeBack = (page) => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
const login = async (page, id) => {
  await page.evaluate(() => { location.hash = "#/masuk"; });
  await page.locator("[name=email]").fill(`${id}@contoh.test`);
  await page.locator("[name=password]").fill("kucing suka ngoding");
  await page.locator("[name=password]").press("Enter");
  await until(`${id} signed in`, async () => (await read(page, "sync"))?.account === id);
};
const logout = async (page) => {
  await page.evaluate(() => { location.hash = "#/akun"; });
  await page.getByRole("button", { name: "Keluar dari akun" }).click();
  await until("signed out", async () => !(await read(page, "sync"))?.account);
};
const HELD = () => ({ a: { events: [entry("penjawab"), entry("isi")], places: [bookmark("jarak", 2)] } });
const nothingOfA = ({ accounts }) => {
  assert.deepEqual(lessons(accounts.b.events).filter((one) => ["penjawab", "isi", "alamat"].includes(one)), [], "progress of A in account B");
  assert.deepEqual(accounts.b.places.filter((one) => one.lesson === "jarak"), [], "a bookmark of A in account B");
};
/** A signed in, in two tabs. */
async function two(browser, options = HELD()) {
  const all = await open(browser, options);
  const one = await all.tab();
  await login(one, "a");
  const other = await all.tab();
  await calm(other);
  return { ...all, one, other };
}

const tests = {
  async "coming back to the old tab brings nothing of A to B"(browser) {
    const { server, one, other, close } = await two(browser);
    await logout(other); await login(other, "b");
    await comeBack(one); await calm(one);
    nothingOfA(server);
    assert.deepEqual(await inBrowser(one), []);
    await one.evaluate(() => { location.hash = "#/akun"; });
    await one.getByRole("heading", { name: "orang_b" }).waitFor();
    await close();
  },
  async "going back and forth and reloading brings nothing of A to B"(browser) {
    const { server, one, other, close } = await two(browser);
    await logout(other); await login(other, "b");
    for (let i = 0; i < 2; i++) { await comeBack(one); await play(one, `layar`).catch(() => {}); await comeBack(other); await calm(other); }
    await other.reload(); await calm(other);
    await one.reload(); await calm(one);
    nothingOfA(server);
    assert.deepEqual(await inBrowser(one), ["layar"]);
    await close();
  },
  async "an old tab that cannot reach the server sends nothing of A to B later"(browser) {
    const { server, one, other, close } = await two(browser);
    await one.route("**/api/**", (route) => route.abort());
    await logout(other); await login(other, "b");
    await comeBack(one); await calm(one);
    await one.unroute("**/api/**");
    await comeBack(one); await calm(one);
    nothingOfA(server);
    await close();
  },
  async "leaving waits for what another tab is sending"(browser) {
    const { server, one, other, close } = await two(browser);
    let go; server.hold = new Promise((done) => (go = done));
    await play(one, "alamat");
    await until("the old tab is sending", () => server.sent.some((each) => each.lessons.includes("alamat")));
    await other.evaluate(() => { location.hash = "#/akun"; });
    await other.getByRole("button", { name: "Keluar dari akun" }).click();
    await other.waitForTimeout(400);
    assert.equal(server.who, "a", "left while the other tab was still sending");
    go();
    await until("signed out", () => !server.who);
    await login(other, "b"); await calm(one);
    nothingOfA(server);
    assert.deepEqual(lessons(server.accounts.a.events), ["alamat", "isi", "penjawab"]);
    await close();
  },
  async "a tab that never gives up its turn does not stop the others"(browser) {
    const { server, one, other, close } = await two(browser);
    await one.evaluate(() => { void navigator.locks.request("rpn.learn.sync", () => new Promise(() => {})); });
    // The app gives up after 20 s. Here those pass in one, and what it asked for is written down.
    await other.evaluate(() => { const real = AbortSignal.timeout.bind(AbortSignal); window.limits = []; AbortSignal.timeout = (ms) => { window.limits.push(ms); return real(ms === 20_000 ? 1000 : ms); }; });
    await play(other, "alamat");
    await until("the other tab goes on without its turn", () => lessons(server.accounts.a.events).includes("alamat"));
    assert.ok((await other.evaluate(() => window.limits)).includes(20_000), "nothing limits the wait for a turn");
    assert.deepEqual(lessons(server.accounts.a.events), ["alamat", "isi", "penjawab"]);
    await close();
  },
  async "what a guest plays after A left goes to B, and only that"(browser) {
    const { server, one, other, close } = await two(browser);
    await logout(other);
    await play(other, "struktur"); await play(one, "layar");
    await login(other, "b"); await calm(one);
    nothingOfA(server);
    assert.deepEqual(lessons(server.accounts.b.events), ["layar", "struktur"]);
    assert.deepEqual(lessons(server.accounts.a.events), ["isi", "penjawab"]);
    await close();
  },
  async "B comes in by a full page load, as with Google, after the session of A ended"(browser) {
    const { server, one, other, close } = await two(browser);
    server.down = true;
    await play(one, "alamat"); await calm(one);
    server.down = false; server.who = "b";
    await other.reload(); await calm(other); await comeBack(one); await calm(one);
    nothingOfA(server);
    assert.deepEqual(await inBrowser(one), []);
    // Not sent and not thrown away: it is there when A is back.
    await logout(other); await login(other, "a"); await calm(other);
    assert.deepEqual(lessons(server.accounts.a.events), ["alamat", "isi", "penjawab"]);
    assert.deepEqual(await read(other, "left"), {});
    await close();
  },
  async "the old tab is back before the page of B has loaded"(browser) {
    const { server, one, close } = await two(browser);
    server.down = true;
    await play(one, "alamat"); await calm(one);
    // Signed in, while the browser still says its progress is A's.
    server.down = false; server.who = "b";
    await comeBack(one); await calm(one);
    nothingOfA(server);
    assert.deepEqual(await inBrowser(one), []);
    assert.deepEqual(lessons((await read(one, "left")).a), ["alamat"]);
    await close();
  },
  async "B plays at once after a full page load, while an old tab of A holds the turn"(browser) {
    const { server, one, other, close } = await two(browser);
    await one.evaluate(() => { void navigator.locks.request("rpn.learn.sync", () => new Promise((done) => { window.letGo = done; })); });
    server.who = "b";
    await other.reload();
    await play(other, "struktur"); await calm(other);
    await one.evaluate(() => window.letGo());
    await calm(one); await calm(other);
    nothingOfA(server);
    assert.deepEqual(lessons(server.accounts.b.events), ["struktur"]);
    assert.equal((await read(other, "left"))?.a, undefined, "play of B set aside for A");
    await close();
  },
  async "a page of A that slept while loading does not take the browser back from B"(browser) {
    const { server, tab, one, other, close } = await two(browser);
    let wake, asked = false; const asleep = new Promise((done) => (wake = done));
    await one.route("**/api/session", async (route) => {
      if (asked) return route.fallback();
      asked = true;
      await asleep;
      return route.fulfill({ json: { user: { id: "a", email: "a@contoh.test", username: "orang_a", admin: false, photo: null }, google: true } });
    });
    await one.reload();
    await until("the page of A asked", () => asked);
    await logout(other); await login(other, "b"); await calm(other);
    // Someone else has the turn, so the woken page cannot find out right away.
    const third = await tab();
    await third.evaluate(() => { void navigator.locks.request("rpn.learn.sync", () => new Promise((done) => { window.letGo = done; })); });
    wake(); await one.waitForTimeout(500);
    await play(other, "struktur"); await calm(other);
    await third.evaluate(() => window.letGo());
    await calm(one); await comeBack(other); await calm(other);
    nothingOfA(server);
    assert.deepEqual(lessons(server.accounts.b.events), ["struktur"]);
    assert.equal((await read(other, "left"))?.a, undefined, "play of B set aside for A");
    await close();
  },
  async "a guest's play while another tab is still leaving is not thrown away"(browser) {
    const { server, one, other, close } = await two(browser);
    await one.route("**/api/logout", async (route) => {
      server.who = null;
      // This tab learns that nobody is signed in, so what is played there is a guest's.
      await other.reload(); await calm(other);
      await play(other, "struktur");
      return route.fulfill({ status: 204 });
    });
    await logout(one); await calm(other);
    assert.deepEqual(await inBrowser(other), ["struktur"]);
    await login(other, "b"); await calm(other);
    nothingOfA(server);
    assert.deepEqual(lessons(server.accounts.b.events), ["struktur"]);
    await close();
  },
  async "a send of A that leaves after B signed in is refused, and waits for A"(browser) {
    const { server, one, other, close } = await two(browser);
    // Both windows are in sight and nobody told the one of A.
    server.who = "b";
    await play(one, "alamat"); await calm(one);
    nothingOfA(server);
    await one.evaluate(() => { location.hash = "#/akun"; });
    await one.getByRole("heading", { name: "orang_b" }).waitFor();
    await logout(other); await login(other, "a"); await calm(other);
    assert.deepEqual(lessons(server.accounts.a.events), ["alamat", "isi", "penjawab"]);
    assert.deepEqual(server.accounts.b.events, []);
    await close();
  },
  async "an answer from before signing in does not undo it"(browser) {
    const { server, one, close } = await two(browser);
    server.who = null;
    await comeBack(one); await calm(one);
    await one.evaluate(() => { location.hash = "#/masuk"; });
    await one.locator("[name=email]").waitFor();
    let go, held = false; const late = new Promise((done) => (go = done));
    await one.route("**/api/session", async (route) => {
      if (held) return route.fallback();
      held = true; await late;
      return route.fulfill({ json: { user: null, google: true } });
    });
    await comeBack(one);
    await until("the page asked", () => held);
    await login(one, "b");
    go(); await one.waitForTimeout(400);
    await one.evaluate(() => { location.hash = "#/akun"; });
    await one.getByRole("heading", { name: "orang_b" }).waitFor();
    nothingOfA(server);
    await close();
  },
  async "of two answers about the session the newer question wins, whichever comes last"(browser) {
    const { server, one, close } = await two(browser);
    let go, count = 0; const late = new Promise((done) => (go = done));
    await one.route("**/api/session", async (route) => {
      if (count++) return route.fallback();
      await late;
      return route.fulfill({ json: { user: null, google: true } });
    });
    await one.evaluate(() => { location.hash = "#/akun"; });
    await one.getByRole("heading", { name: "orang_a" }).waitFor();
    // Two reasons to ask, one right after the other.
    const ask = () => one.evaluate(() => { const known = JSON.parse(localStorage.getItem("rpn.learn.sync.v1")); localStorage.setItem("rpn.learn.left.v1", JSON.stringify({ [known.account]: [] })); dispatchEvent(new StorageEvent("storage", { key: "rpn.learn.left.v1" })); });
    await ask(); await until("the first question", () => count === 1);
    await ask(); await until("the second question", () => count > 1);
    await calm(one);
    go(); await one.waitForTimeout(400);
    await one.getByRole("heading", { name: "orang_a" }).waitFor({ timeout: 2000 });
    assert.equal(server.who, "a");
    await close();
  },
  async "a server from before Q08 still keeps everything apart"(browser) {
    const { server, one, other, close } = await two(browser);
    server.old = true;
    await play(one, "alamat"); await calm(one);
    await logout(other); await login(other, "b");
    await comeBack(one); await play(other, "struktur"); await calm(other);
    nothingOfA(server);
    assert.deepEqual(lessons(server.accounts.a.events), ["alamat", "isi", "penjawab"]);
    assert.deepEqual(lessons(server.accounts.b.events), ["struktur"]);
    await close();
  },
  async "a long send of A stops when B comes in"(browser) {
    const { server, one, other, close } = await two(browser);
    server.down = true;
    const many = Array.from({ length: 900 }, () => entry("alamat"));
    await one.evaluate(() => { location.hash = "#/catatan"; });
    await one.locator("input[type=file]").setInputFiles({ name: "p.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ entries: many })) });
    await one.getByText("900 catatan masuk.").waitFor(); await calm(one);
    server.down = false;
    let go; server.hold = new Promise((done) => (go = done));
    await comeBack(one);
    await until("the first part is on its way", () => server.sent.some((each) => each.lessons.includes("alamat")));
    server.who = "b";
    await other.reload();
    await until("the browser is B's", async () => (await read(other, "sync"))?.account === "b");
    go(); await calm(one); await calm(other);
    nothingOfA(server);
    await close();
  },
  async "after the session of A ended, a guest's play goes to B and what A had not sent waits for A"(browser) {
    const { server, one, other, close } = await two(browser);
    server.down = true;
    await play(one, "alamat"); await calm(one);
    server.down = false; server.who = null;
    await other.reload(); await calm(other);
    await play(other, "struktur");
    await login(other, "b"); await calm(one);
    nothingOfA(server);
    assert.deepEqual(lessons(server.accounts.b.events), ["struktur"]);
    await logout(other); await login(other, "a"); await calm(other);
    assert.deepEqual(lessons(server.accounts.a.events), ["alamat", "isi", "penjawab"]);
    await close();
  },
  async "a guest who plays a while after the session of A ended takes it along to B"(browser) {
    const { server, one, other, close } = await two(browser);
    server.who = null;
    await other.reload(); await calm(other);
    await play(other, "struktur"); await calm(other);
    await login(other, "b"); await calm(one);
    nothingOfA(server);
    assert.deepEqual(lessons(server.accounts.b.events), ["struktur"]);
    await logout(other); await login(other, "a"); await calm(other);
    assert.deepEqual(lessons(server.accounts.a.events), ["isi", "penjawab"]);
    await close();
  },
  async "a tab that slept between asking and sending wakes up without harm"(browser) {
    const { server, one, other, close } = await two(browser);
    let wake, asked = false; const asleep = new Promise((done) => (wake = done));
    await one.route("**/api/session", async (route) => {
      if (asked) return route.fallback();
      asked = true;
      const json = { user: { id: "a", email: "a@contoh.test", username: "orang_a", admin: false, photo: null }, google: true };
      await asleep;
      return route.fulfill({ json });
    });
    await comeBack(one);
    await until("the old tab asked", () => asked);
    // What twenty seconds of waiting come down to: the turn goes to someone else.
    await other.evaluate(() => navigator.locks.request("rpn.learn.sync", { steal: true }, () => {}));
    // Something of A comes in while A is leaving, so it is set aside in this browser.
    await other.route("**/api/logout", async (route) => { await play(one, "alamat"); return route.fallback(); });
    await logout(other); await login(other, "b"); await calm(other);
    wake(); await calm(one); await comeBack(one); await calm(one);
    nothingOfA(server);
    assert.deepEqual(lessons((await read(other, "left")).a), ["alamat"]);
    await one.evaluate(() => { location.hash = "#/akun"; });
    await one.getByRole("heading", { name: "orang_b" }).waitFor();
    await close();
  },
  async "a tab that slept while A signed in there does not take what a guest plays after A left"(browser) {
    const { server, tab, close } = await open(browser), one = await tab(), other = await tab();
    let wake, asked = false; const asleep = new Promise((done) => (wake = done));
    await other.route("**/api/session", async (route) => {
      if (asked || server.who !== "a") return route.fallback();
      asked = true; await asleep;
      return route.fulfill({ json: { user: { id: "a", email: "a@contoh.test", username: "orang_a", admin: false, photo: null }, google: true } });
    });
    // Signed in, and asleep before the browser is known to be theirs.
    await other.evaluate(() => { location.hash = "#/masuk"; });
    await other.locator("[name=email]").fill("a@contoh.test"); await other.locator("[name=password]").fill("kucing suka ngoding"); await other.locator("[name=password]").press("Enter");
    await until("the other tab asked", () => asked);
    await one.reload(); await until("a is in the first tab", async () => (await read(one, "sync"))?.account === "a"); await calm(one);
    await logout(one); await play(one, "struktur"); await calm(one);
    wake(); await calm(other);
    await login(one, "b"); await calm(one);
    nothingOfA(server);
    assert.deepEqual([lessons(server.accounts.a.events), lessons(server.accounts.b.events)], [[], ["struktur"]], "what the guest played went to the wrong one, or nowhere");
    await close();
  },
  async "a session that ends twice without one send in between still keeps what is A's"(browser) {
    const { server, one, close } = await two(browser);
    server.who = null;
    await comeBack(one); await calm(one);
    // Signed in again, but every send fails.
    await one.route("**/api/sync", (route) => route.fulfill({ status: 500, json: {} }));
    await login(one, "a"); await calm(one);
    await play(one, "alamat"); await calm(one);
    server.who = null;
    await one.reload(); await calm(one);
    await one.unroute("**/api/sync");
    await login(one, "b"); await calm(one);
    nothingOfA(server);
    assert.deepEqual(lessons((await read(one, "left")).a), ["alamat"]);
    await close();
  },
  async "A back after the session ended keeps everything, also what was played meanwhile"(browser) {
    const { server, one, other, close } = await two(browser);
    server.who = null;
    await play(one, "alamat"); await calm(one);
    await play(other, "layar");
    await login(other, "a"); await calm(one);
    assert.deepEqual(lessons(server.accounts.a.events), ["alamat", "isi", "layar", "penjawab"]);
    assert.deepEqual(await inBrowser(one), ["alamat", "isi", "layar", "penjawab"]);
    await close();
  },
  async "a guest with two tabs loses nothing, and takes it all along into a new account"(browser) {
    const { server, tab, close } = await open(browser, { guest: [entry("penjawab")] });
    const one = await tab(), other = await tab();
    await play(one, "isi"); await play(other, "alamat"); await play(one, "layar");
    assert.deepEqual(await inBrowser(one), ["alamat", "isi", "layar", "penjawab"]);
    await other.reload();
    await login(other, "b"); await calm(one);
    assert.deepEqual(lessons(server.accounts.b.events), ["alamat", "isi", "layar", "penjawab"]);
    await one.evaluate(() => { location.hash = "#/akun"; });
    await one.getByRole("heading", { name: "orang_b" }).waitFor();
    await close();
  },
  async "one account in two tabs keeps what both played"(browser) {
    const { server, one, other, close } = await two(browser);
    await play(one, "alamat"); await play(other, "layar"); await play(one, "struktur");
    await calm(one); await calm(other);
    const all = ["alamat", "isi", "layar", "penjawab", "struktur"];
    assert.deepEqual(lessons(server.accounts.a.events), all);
    assert.deepEqual(await inBrowser(one), all);
    const before = server.sent.length;
    await other.waitForTimeout(3000);
    assert.equal(server.sent.length, before, "the tabs keep waking each other");
    await close();
  },
};

// Nearly all of it is waiting for the app's own pauses, so more at once cost little.
runTests(tests, only, 6);
