/** What the three browser tools share. Everything comes from this checkout, never from a neighbour's. */
const assert = require("node:assert/strict"), fs = require("node:fs");

/** Ports Bryan uses by hand. A test there could reach real accounts and progress. */
const TAKEN = ["4500", "4600"];
function safeUrl(raw) {
  const url = new URL(raw);
  if (!["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) throw new Error(`Only a server on this machine may be tested, not ${url.origin}`);
  if (TAKEN.includes(url.port)) throw new Error(`Port ${url.port} belongs to Bryan. Start a server for the test on another port.`);
  return raw;
}

const loadPlaywright = () => require("playwright-core");
const chromiumPath = () => [process.env.CHROMIUM_PATH, "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"].find((path) => path && fs.existsSync(path));

/**
 * Waits until the page stands still. With movement off, calm.css turns every change into a transition of .01ms, and until
 * the next frame everything still measures as it was. On a busy laptop that frame can take longer than any fixed wait.
 */
const settle = (page) => page.evaluate(async () => {
  for (let i = 0; i < 2; i++) await new Promise((done) => requestAnimationFrame(done));
  await Promise.all(document.getAnimations().filter((one) => one.effect?.getComputedTiming().endTime !== Infinity).map((one) => one.finished.catch(() => {})));
});

/** Whatever stays behind when a page moves on. A test that uses one of these does not hand its page to the next. */
const STAYS = ["addInitScript", "emulateMedia", "route", "routeWebSocket", "exposeFunction", "exposeBinding", "addLocatorHandler", "setExtraHTTPHeaders", "grantPermissions", "setOffline", "addCookies"];

/** A window with one page in it. `now` is what the test that has it at the moment made up. */
async function newDesk(browser, origin, phone, viewport, media = {}) {
  const context = await browser.newContext({ viewport, isMobile: phone, hasTouch: phone, serviceWorkers: "block", ...media }), desk = { context, phone, used: Object.keys(media).length > 0, turns: 0, now: null };
  await context.route("**/*", async (to) => {
    const at = new URL(to.request().url()), { server } = desk.now;
    if (at.origin !== origin) return to.abort();
    if (at.pathname === "/__empty") return to.fulfill({ contentType: "text/html", body: "<!doctype html><title>empty</title>" });
    if (!at.pathname.startsWith("/api/")) return to.continue();
    if (server.down) return to.abort();
    const path = at.pathname.slice(5), own = server.api[path];
    if (own) return own(to, server);
    if (path === "session") return to.fulfill({ json: { user: server.user, google: true } });
    if (path === "sync") return to.fulfill({ json: { seq: 1, events: [], places: [], more: false } });
    if (path === "projects") return to.fulfill({ json: [] });
    return to.fulfill({ status: 404, json: {} });
  });
  desk.page = await context.newPage();
  desk.page.on("pageerror", (error) => desk.now.errors.push(error.message));
  for (const one of [context, desk.page]) for (const name of STAYS) if (one[name]) { const real = one[name].bind(one); one[name] = (...how) => { desk.used = true; return real(...how); }; }
  return desk;
}

/**
 * A page of the built app with a server made up inside the browser, so nothing reaches an API.
 * `api` answers by path, with a status or a body. Without one for the session, no server answers at all. `media` is for the
 * browser itself, such as forced colours. On a phone `innerWidth` grows with a page that is too wide: compare with `clientWidth`.
 * Opening a window costs almost three times what loading a page does, so under runTests the next test gets the same one, emptied.
 * Each lane keeps one, and not for long: what pages leave behind in its memory adds up.
 */
async function openAs(browser, origin, route, { width = 942, height = 472, size = "normal", texture = "full", motion = "off", media = {}, user = null, saved = [], places = [], api = {}, down = false } = {}) {
  const phone = width < 700, free = browser.desks ?? [], had = Object.keys(media).length ? -1 : free.findIndex((one) => one.phone === phone), viewport = { width, height }, server = { user, down, api }, errors = [];
  if (had < 0) await Promise.all(free.splice(0).map((one) => one.context.close()));
  const desk = had < 0 ? await newDesk(browser.whole ?? browser, origin, phone, viewport, media) : free.splice(had, 1)[0], { page, context } = desk;
  desk.now = { server, errors };
  browser.lent?.add(desk);
  page.setDefaultTimeout(8000);
  if (had >= 0) { await page.setViewportSize(viewport); await page.mouse.move(-9, -9); }
  // On a page without the app, so nothing of the test before can still write.
  await page.goto(`${origin}/__empty`);
  await page.evaluate(([settings, journal, places]) => {
    localStorage.clear(); sessionStorage.clear();
    localStorage.setItem("rpn.learn.settings.v1", settings); localStorage.setItem("rpn.learn.journal.v1", journal); localStorage.setItem("rpn.learn.place.v1", places);
  }, [JSON.stringify({ texture, size, motion }), JSON.stringify(saved), JSON.stringify(places)]);
  await page.goto(`${origin}/#/${route}`);
  await page.locator("h1").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { page, server, close: async () => {
    browser.lent?.delete(desk);
    if (!browser.desks || browser.desks.length || desk.used || ++desk.turns >= 5 || context.pages().length > 1) await context.close();
    else { await page.goto(`${origin}/__empty`); browser.desks.push(desk); }
    assert.deepEqual(errors, []);
  } };
}

/** Runs a set of named tests. A part of a name that fits none is a mistake, not a pass. */
async function runTests(tests, only = "", lanes = 4) {
  const queue = Object.entries(tests).filter(([name]) => name.includes(only)), total = queue.length;
  if (!total) { console.error(`No test has "${only}" in its name`); process.exitCode = 1; return; }
  const browser = await loadPlaywright().chromium.launch({ executablePath: chromiumPath() });
  let failed = 0;
  const took = [];
  // Four at a time, to stay light next to other checks.
  await Promise.all(Array.from({ length: lanes }, async () => {
    const desks = [];
    for (let one; (one = queue.shift());) {
      const from = Date.now();
      // A test that fails stops before it closes its pages, and enough of those fill the memory.
      const opened = [], own = Object.create(browser, { whole: { value: browser }, desks: { value: desks }, lent: { value: new Set() }, newContext: { value: async (...how) => { const context = await browser.newContext(...how); opened.push(context); return context; } } });
      try { await one[1](own); console.log(`ok   ${one[0]}`); }
      catch (error) { failed++; console.log(`fail ${one[0]}\n     ${error.message.split("\n").slice(0, 14).join("\n     ")}`); }
      finally { await Promise.all([...opened, ...[...own.lent].map((one) => one.context)].map((context) => context.close().catch(() => {}))); }
      took.push([Date.now() - from, one[0]]);
    }
  }));
  await browser.close();
  if (total > 5) console.log(`longest: ${took.sort((a, b) => b[0] - a[0]).slice(0, 5).map(([ms, name]) => `${(ms / 1000).toFixed(1)}s ${name}`).join("\n         ")}`);
  console.log(`${total - failed}/${total} passed`);
  process.exitCode = failed ? 1 : 0;
}

module.exports = { safeUrl, loadPlaywright, chromiumPath, settle, openAs, runTests };
