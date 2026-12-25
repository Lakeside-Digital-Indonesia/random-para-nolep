/**
 * Proves that the tools can fail. Each fault is put into a copy of the page on its way to the browser, never into the source.
 * node apps/learn/tests/selftest.cjs --url http://127.0.0.1:<dev port>
 *   --alat poster.cjs   only what is proved about one tool, as `bun run cek` asks when that tool changed
 *   --only "menu too"   only the cases with this in their name, or the tools whose path starts with it
 */
const http = require("node:http"), os = require("node:os"), fs = require("node:fs"), path = require("node:path");
const { spawn } = require("node:child_process");
const { safeUrl } = require("./browser.cjs");
let url, out;

const nameless = `<script>new MutationObserver(()=>document.querySelectorAll('.gear[aria-label]').forEach(e=>e.removeAttribute('aria-label'))).observe(document,{subtree:true,childList:true,attributes:true})</script>`;
/** The browser no longer tells the page that a keyboard took part of the window. */
const unaware = "<script>{const real=window.addEventListener;window.addEventListener=function(name,...rest){if(name!=='resize')real.call(window,name,...rest)}}</script>";
const account = (only) => ["akun.cjs", "--only", only];
/** Every tab works from its own copy of the storage, as before desain/progres-dua-tab. */
const alone = "<script>{const mine={},{getItem,setItem}=Storage.prototype;Storage.prototype.getItem=function(k){return k in mine?mine[k]:(mine[k]=getItem.call(this,k))};Storage.prototype.setItem=function(k,v){mine[k]=String(v);setItem.call(this,k,v)}}</script>";
const tree = (only) => ["pohon.cjs", "--only", only];
const poster = (only) => ["poster.cjs", "--only", only];
const LAYOUT = ["responsive/run.cjs", "--screens", "menu,lesson,tree", "--viewports", "360x740", "--no-screenshots", "--skip-cls", "--skip-textures"];
const ACCESS = ["accessibility/run.cjs", "--viewports", "360x740", "--screen", "#/,#/penjawab,#/skill"];
/** [what is broken, what goes into the page, tool, what its output must mention or "" for a clean pass] */
const CASES = [
  ["nothing, layout", "", LAYOUT, ""],
  ["nothing, access", "", ACCESS, ""],
  ["a layered heading sized by the screen", "", ["responsive/run.cjs", "--screens", "notes", "--viewports", "landscape-short", "--no-screenshots", "--skip-cls", "--skip-textures"], ""],
  ["menu too wide", "<style>nav li a{min-width:120vw!important}</style>", LAYOUT, /\[FAIL\] (unreachable|clipped|overflow)/],
  ["buttons covered", "<style>body::after{content:'';position:fixed;inset:auto 0 0;height:45%;z-index:9999;background:#000}</style>", LAYOUT, /\[FAIL\] unreachable/],
  ["button too small", "<style>.gear{height:30px!important}</style>", LAYOUT, /\[FAIL\] touch/],
  ["button without a name", nameless, ACCESS, "accessible-name-missing"],
  ["no focus mark", "<style>*,*:focus-visible{outline:none!important;box-shadow:none!important}</style>", ACCESS, "focus-visible-indicator"],
  ["faint text on a flat colour", "<style>main p{color:#23214f!important}</style>", ACCESS, "color-contrast"],
  ["faint text on a picture", "<style>.bar a,.bar span{color:#2b2870!important}</style>", ACCESS, "color-contrast-pixels"],
  ["nothing, posters", "", poster("a name is sent"), ""],
  ["the action of a poster scrolls away", "<style>[data-board]>*{position:static!important}</style>", poster("terkunci: the one action"), /568x320 \w+: Kerjakan .* of 320/],
  ["a project state missing on a phone", "<style>.told{display:none!important}</style>", poster("a project offers"), /"Belum bisa dikirim" is not shown/],
  ["a field under the bar while typing", unaware, poster("kenalan: typing"), /username: under button/],
  ["a waiting button that turns white", "<style>.go:hover{background:#fff!important}</style>", poster("signing in"), /the waiting button turns white/],
  ["nothing, account", "", account("pengaturan"), ""],
  ["a way out of the choices that scrolls away", "<style>dialog.settings *{position:static!important}</style>", account("pengaturan"), /Selesai out of sight/],
  ["a message under the title", "<style>[data-page] [role=alert]{margin-top:-30px!important}</style>", account("empty, long, down"), /under the title's shadow/],
  ["nothing, every screen", "", ["semua-layar.cjs", "--only", "proyek siap:"], ""],
  ["a phone page wider than the phone", "<style>body{min-width:300px!important}</style>", ["semua-layar.cjs", "--only", "proyek siap:"], /280 px: 20px too wide/],
  ["nothing, two tabs", "", ["dua-tab.cjs", "--only", "a guest with two tabs"], ""],
  ["tabs that overwrite each other", alone, ["dua-tab.cjs", "--only", "a guest with two tabs"], /-   'alamat'/],
  ["a tab that waits for its turn without an end", "<script>AbortSignal.timeout=()=>new AbortController().signal</script>", ["dua-tab.cjs", "--only", "never gives up its turn"], /goes on without its turn/],
  ["nothing, tree", "", tree("360x740 normal"), ""],
  ["a need that sticks out of its row", "<style>.about .needed button>*{display:block!important;width:130%!important}</style>", tree("panel fits, 360x740 normal"), /".+" of ".+"/],
  ["a legend outside the map", "<style>#legend{top:-90px!important;bottom:auto!important}</style>", tree("legend fits, 360x740 normal"), /outside the map/],
  ["hexagons that come loose from their names", "<style>canvas.tears{margin-left:3px!important}</style>", tree("dragging"), /px loose from their names/],
  ["a comic button too small", "<style>[data-comic] button{height:30px!important;min-height:0!important}</style>", ["ramai.cjs"], /"height":30\}/],
  ["a comic button too small, first lesson", "<style>[data-comic] button{height:30px!important;min-height:0!important}</style>", ["penjawab.cjs"], /"height":30\}/],
  ["faint words in a comic", "<style>[data-comic] [role=status],[data-comic] [role=status] *{color:#23214f!important}</style>", ["ramai.cjs"], /color-contrast/],
  ["a page too wide for three frames", "<script>addEventListener('DOMContentLoaded',()=>{const s=document.documentElement.style;s.minWidth='200vw';requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{s.minWidth=''})))})</script>", ["lessons/run.cjs", "--only", "isi"], /wider than the screen for a moment/],
  ["movement on a page that should be still", "<style>@keyframes zz{to{opacity:.5}} .play h1{animation:zz 2s infinite!important}</style>", ACCESS, "reduced-motion-animation"],
];
const run = (args) => new Promise((done) => {
  const child = spawn(process.execPath, args.map((arg, i) => (i ? arg : path.join(__dirname, arg))));
  let text = "";
  for (const pipe of [child.stdout, child.stderr]) pipe.on("data", (part) => (text += part));
  child.on("close", (code) => done({ code, text }));
});
const proxy = (extra) => new Promise((done) => {
  const server = http.createServer(async (ask, answer) => {
    try {
      const real = await fetch(url + ask.url, { headers: { accept: ask.headers.accept ?? "*/*" } }), type = real.headers.get("content-type") ?? "";
      const body = Buffer.from(await real.arrayBuffer());
      answer.writeHead(real.status, { "content-type": type });
      answer.end(type.includes("text/html") ? body.toString().replace("</head>", `${extra}</head>`) : body);
    } catch { answer.writeHead(502).end(); }
  }).listen(0, "127.0.0.1", () => done(server));
});

/** These have to refuse the ports Bryan uses. */
const REFUSES = ["responsive/run.cjs", "accessibility/run.cjs", "performance/run.cjs"];
/** Every tool something is proved about here. Each can be proved by itself with --alat. */
const TOOLS = [...new Set([...CASES.map(([, , tool]) => tool[0]), ...REFUSES])];

module.exports = { CASES, TOOLS };
if (require.main === module) (async () => {
  url = safeUrl(process.argv[process.argv.indexOf("--url") + 1]).replace(/\/$/, ""); out = fs.mkdtempSync(path.join(os.tmpdir(), "rpn-selftest-"));
  let failed = 0;
  const say = (ok, text) => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${text}`); };
  // A few at a time: more would slow each other down until pages time out, and fill the memory.
  const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : ""), only = option("--only"), alat = option("--alat");
  if (alat && !TOOLS.includes(alat)) throw new Error(`Nothing is proved about ${alat}. The tools are ${TOOLS.join(", ")}`);
  const queue = CASES.map((one, i) => [one, i]).filter(([[name, , tool]]) => (alat ? tool[0] === alat : name.includes(only) || tool[0].startsWith(only)));
  if (!queue.length && !alat) throw new Error(`No case has "${only}" in its name or tool`);
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let next; (next = queue.shift());) {
      const [[name, extra, tool, expect], i] = next, server = await proxy(extra), dir = path.join(out, String(i));
      const { code, text } = await run([...tool, "--url", `http://127.0.0.1:${server.address().port}`, "--out", dir]);
      server.closeAllConnections(); server.close();
      const report = path.join(dir, "accessibility-report.json"), all = text + (fs.existsSync(report) ? JSON.stringify(JSON.parse(fs.readFileSync(report)).findings.map((one) => one.ruleId)) : "");
      const ok = expect === "" ? code === 0 : code === 1 && (expect instanceof RegExp ? expect.test(all) : all.includes(`"${expect}"`));
      say(ok, `${expect === "" ? "passes a sound page" : "catches"}: ${name}`);
      if (!ok) console.log(text.split("\n").slice(0, 24).join("\n"));
    }
  }));
  for (const tool of alat ? REFUSES.filter((one) => one === alat) : only ? [] : REFUSES) for (const port of [4500, 4600]) {
    const { code, text } = await run([tool, "--url", `http://127.0.0.1:${port}`]);
    say(code === 1 && text.includes("belongs to Bryan"), `${tool.split("/")[0]} refuses port ${port}`);
  }
  fs.rmSync(out, { recursive: true, force: true });
  process.exitCode = failed ? 1 : 0;
})();
