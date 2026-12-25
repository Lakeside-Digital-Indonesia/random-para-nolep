/**
 * Proves in a real browser that modules stay apart and that preferences win, in dev and in production.
 * node src/styles/check/layers.cjs [--break layers|shared|modules] [--ports 4702,4703]
 */
const assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { pathToFileURL } = require("node:url");
const { loadPlaywright, chromiumPath } = require("../../../tests/browser.cjs");
const learn = path.resolve(__dirname, "../../.."), root = path.join(__dirname, "twins");
const [devPort, prodPort] = (process.argv.includes("--ports") ? process.argv[process.argv.indexOf("--ports") + 1] : "4702,4703").split(",").map(Number);
const broken = process.argv.includes("--break") ? process.argv[process.argv.indexOf("--break") + 1] : "";

/** Undoes one protection on its way through Vite, to see the check fail. Files on disk stay as they are. */
const breaker = { name: "break", enforce: "pre", transform(code, id) {
  if (broken === "layers" && id.endsWith("styles/index.css")) return code.replace("calm, foundation, shared, preferences", "preferences, shared, foundation, calm");
  if (broken === "shared" && id.endsWith("styles/index.css")) return code.replaceAll(" layer(shared)", "");
  if (broken === "modules" && /(one|two)\.module\.css/.test(id)) return code.replace(".disk", ":global(.disk)");
} };

async function look(browser, url) {
  const page = await browser.newPage(), errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url);
  await page.waitForSelector("#plane", { state: "attached" });
  const read = (id, ...names) => page.evaluate(([id, names]) => { const style = getComputedStyle(id === "html" ? document.documentElement : document.getElementById(id)); return names.map((name) => style.getPropertyValue(name)); }, [id, names]);
  const prefer = (values) => page.evaluate((values) => Object.assign(document.documentElement.dataset, values), values);
  const classes = await page.evaluate(() => ["one", "two"].map((id) => document.getElementById(id).className));

  assert.notEqual(classes[0], classes[1], "two modules share a class");
  assert.deepEqual(await read("one", "padding-top", "color", "border-top-width"), ["11px", "rgb(1, 2, 3)", "0px"]);
  assert.deepEqual(await read("two", "padding-top", "color", "border-top-width"), ["22px", "rgb(4, 5, 6)", "0px"]);
  assert.deepEqual(await read("old", "padding-top", "background-color", "border-top-width"), ["10px", "rgb(13, 12, 42)", "3px"], "the shared disk changed");

  assert.deepEqual(await read("cursor", "cursor"), ["help"], "a module must beat the foundation");
  assert.deepEqual(await read("go", "min-height"), ["51px"], "a module must beat a shared rule of equal weight");
  assert.deepEqual(await read("photo", "width", "height"), ["33px", "110px"], "a module must beat a heavier shared rule");
  for (const id of ["hidden", "sr"]) assert.deepEqual(await read(id, "position", "width", "clip-path"), ["absolute", "1px", "inset(50%)"], `#${id} is visible`);

  assert.ok(await page.evaluate(() => document.getElementById("hidden").matches(".sr")), "the layout tools skip hidden text by the class sr");

  assert.deepEqual(await read("moving", "animation-duration", "transition-duration"), ["5s", "5s"]);
  await prefer({ motion: "off" });
  for (const id of ["moving", "loud"]) assert.deepEqual((await read(id, "animation-duration", "transition-duration", "animation-iteration-count")).map((value) => parseFloat(value)), [0.00001, 0.00001, 1], `#${id} still moves`);
  // Only the first layer beats an !important that lies outside every layer.
  await page.addStyleTag({ content: "html body #loud#loud { animation-duration:7s !important; }" });
  assert.deepEqual((await read("loud", "animation-duration")).map(parseFloat), [0.00001], "a later !important brings movement back");

  assert.deepEqual(await read("html", "font-size"), ["16px"]);
  await prefer({ size: "big" });
  assert.deepEqual(await read("html", "font-size"), ["18.88px"]);

  assert.match((await read("html", "--grain"))[0], /url\(/);
  assert.match((await read("html", "--grain"))[0], /grain/);
  await prefer({ texture: "off" });
  assert.match((await read("html", "--grain"))[0], /^linear-gradient/);
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("plane"), "::after").display), "none");
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const { build, createServer, preview } = await import(pathToFileURL(path.join(learn, "node_modules/vite/dist/node/index.js")));
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "rpn-layers-")), plugins = [breaker], shared = { root, configFile: false, logLevel: "error", plugins };
  const browser = await loadPlaywright().chromium.launch({ executablePath: chromiumPath() });
  const dev = await createServer({ ...shared, cacheDir: path.join(out, "cache"), server: { host: "127.0.0.1", port: devPort, strictPort: true, fs: { allow: [path.resolve(learn, "../..")] } } });
  await dev.listen();
  await build({ ...shared, build: { outDir: path.join(out, "dist"), emptyOutDir: true } });
  const prod = await preview({ ...shared, build: { outDir: path.join(out, "dist") }, preview: { host: "127.0.0.1", port: prodPort, strictPort: true } });
  for (const [name, url] of [["dev", `http://127.0.0.1:${devPort}`], ["production", `http://127.0.0.1:${prodPort}`]]) {
    try { await look(browser, url); console.log(`PASS ${name}`); } catch (error) { process.exitCode = 1; console.log(`FAIL ${name}: ${error.message.split("\n").slice(0, 6).join(" ")}`); }
  }
  await browser.close(); await dev.close(); await prod.close();
  fs.rmSync(out, { recursive: true, force: true });
})().catch((error) => { console.error(error); process.exit(1); });
