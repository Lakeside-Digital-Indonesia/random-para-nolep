#!/usr/bin/env node
/**
 * Proves the Q03 lesson tests can fail by serving a corrupted in-flight copy
 * of lesson code through a local HTTP proxy (never touching source files).
 *
 * Usage:
 *   node apps/learn/tests/lessons/selftest.cjs --url http://127.0.0.1:4710
 *   --alat papan.cjs   only what is proved about one tool, as `bun run cek` asks when that tool changed
 */
const http = require("node:http");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { parseCli } = require("./common.cjs");

function runNode(script, args) {
  return new Promise((done) => {
    const child = spawn(process.execPath, [path.join(__dirname, script), ...args], {
      env: process.env,
    });
    let text = "";
    child.stdout.on("data", (d) => (text += d));
    child.stderr.on("data", (d) => (text += d));
    child.on("close", (code) => done({ code, text }));
  });
}

function startProxy(upstream, transform) {
  return new Promise((done) => {
    const server = http.createServer(async (req, res) => {
      try {
        const resp = await fetch(upstream + req.url, {
          headers: { accept: req.headers.accept ?? "*/*" },
        });
        const ct = resp.headers.get("content-type") ?? "";
        let buf = Buffer.from(await resp.arrayBuffer());
        if (transform) {
          const replaced = transform(req.url, ct, buf.toString("utf8"));
          if (replaced !== null && replaced !== undefined) buf = Buffer.from(replaced, "utf8");
        }
        const headers = { "content-type": ct };
        if (resp.headers.get("cache-control")) headers["cache-control"] = resp.headers.get("cache-control");
        res.writeHead(resp.status, headers);
        res.end(buf);
      } catch {
        res.writeHead(502).end();
      }
    }).listen(0, "127.0.0.1", () => done(server));
  });
}

/** Without a script of its own a case plays the first web lesson. */
const scriptOf = (one) => one.script ?? ["run.cjs", "--only", "isi"];
const CASES = [
  {
    name: "clean isi lesson passes",
    expectPass: true,
    transform: null,
  },
  {
    name: "catches broken right answer in isi FindTitle",
    expectPass: false,
    transform: (reqUrl, _ct, body) => {
      if (!reqUrl.includes("/src/lessons/isi.tsx")) return null;
      if (!body.includes('picked === "judul"')) return null;
      return body.replaceAll('picked === "judul"', "false");
    },
  },
  {
    name: "catches broken recall answer in teori-isi",
    expectPass: false,
    transform: (reqUrl, _ct, body) => {
      if (!reqUrl.includes("/src/lessons/teori-isi.tsx")) return null;
      if (!body.includes('answer: "h1"')) return null;
      return body.replace('answer: "h1"', 'answer: "h9"');
    },
  },
  {
    name: "catches a locked lesson that opens",
    expectPass: false,
    script: ["run.cjs", "--only", "kunci"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/lib/progress.ts") ? body.replace("=> known.has(lesson.id)", "=> true || known.has(lesson.id)") : null),
  },
  {
    name: "catches a right answer refused with motion off in layar",
    expectPass: false,
    expectText: /Gerak Mati, Laptop, right answer/,
    script: ["run.cjs", "--only", "layar"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/toys/at.ts") ? body.replace('frame.style.transitionProperty = "none";', "") : null),
  },
  {
    name: "catches a hint that stays open for the next problem",
    expectPass: false,
    expectText: /keluhan kedua: hints/,
    script: ["keadaan.cjs"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/useHints.ts") ? body.replace("!hints.length", "false") : null),
  },
  {
    name: "catches an instruction that loses its box once solved",
    expectPass: false,
    expectText: /benar: the instruction lost its box/,
    script: ["keadaan.cjs"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/Board.module.css") ? body.replace("position:relative; background:var(--panel); color:var(--text); animation:none;", "position:relative; background:none; color:var(--text); animation:none;") : null),
  },
  {
    name: "catches a finished task without its tick on the board",
    expectPass: false,
    expectText: /benar: no tick on the instruction/,
    script: ["keadaan.cjs"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/Board.module.css") ? body.replace("clip-path:polygon(14% 44%,0 62%,42% 100%,100% 20%,84% 6%,40% 68%); left:var(--at);", "left:var(--at);") : null),
  },
  {
    name: "catches a reply that is not under the answer on the board",
    expectPass: false,
    expectText: /"Ini halaman Raka".*the reply is not under the answer/,
    script: ["susunan.cjs", "--only", "isi"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/Board.module.css") ? body.replaceAll("grid-area:3/2; display:grid", "grid-area:3/1; display:grid") : null),
  },
  {
    name: "catches a task that is not over the answer on the board",
    expectPass: false,
    expectText: /"Ini halaman Raka".*the task is not over the answer/,
    script: ["susunan.cjs", "--only", "isi"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/Board.module.css") ? body.replace("grid-area:1/2; display:grid", "grid-area:4/1; display:grid") : null),
  },
  {
    name: "catches a stamp that moves although the device asked for less movement",
    expectPass: false,
    expectText: /asked for less movement/,
    script: ["papan.cjs", "--board", "isi"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/Board.module.css") ? body.replace(/prefers-reduced-motion:reduce(?=\) \{ \S+ \.say)/, "prefers-reduced-motion:no-preference") : null),
  },
  {
    name: "catches a lesson on the board without answers to try",
    expectPass: false,
    expectText: /without answers to try/,
    script: ["papan.cjs", "--board", "isi,penjawab"],
    transform: null,
  },
  {
    name: "catches a tag label that covers words",
    expectPass: false,
    expectText: /covers words/,
    script: ["papan.cjs", "--board", "isi"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/Made.module.css") ? body.replaceAll("3.6rem", "0") : null),
  },
  {
    name: "catches typing that scrolls away from the cursor",
    expectPass: false,
    expectText: /the cursor is hidden after/,
    script: ["papan.cjs", "--board", "isi"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/useChosenLine.ts") ? body.replace("return follow(pane, typing);", "return void follow;") : null),
  },
  {
    name: "catches a new choice that stays out of sight",
    expectPass: false,
    expectText: /isi 1 salah lagi .*chosen line is out of sight/,
    script: ["papan.cjs", "--board", "isi"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/useChosenLine.ts") ? body.replace("useEffect(() => look.current());", "") : null),
  },
  {
    name: "catches a chosen line that the reply hides",
    expectPass: false,
    expectText: /chosen line is out of sight/,
    script: ["papan.cjs", "--board", "isi"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/useChosenLine.ts") ? body.replace("forEach((pane) => watcher.observe(pane))", "forEach(() => {})") : null),
  },
  {
    name: "catches a pressed choice that jumps out of sight",
    expectPass: false,
    expectText: /alamat 5 benar .*pressed choice is out of sight/,
    script: ["papan.cjs", "--board", "alamat"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/useChosenLine.ts") ? body.replace("ways.scrollHeight > pane.clientHeight", "false") : null),
  },
  {
    name: "catches a new line of code below the edge",
    expectPass: false,
    expectText: /struktur 6 "halaman.html".*the cursor is hidden/,
    script: ["papan.cjs", "--board", "struktur"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/toys/Editor.tsx") ? body.replace("pane.scrollTop += line.bottom - edge", "void pane") : null),
  },
  {
    name: "catches a reply that covers the choices on a low phone",
    expectPass: false,
    expectText: /layar 4 salah 375x553 .*the reply covers the choices/,
    script: ["papan.cjs", "--board", "layar"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/learning/useChosenLine.ts") ? body.replace("if (covered > 0)", "if (false)") : null),
  },
  {
    name: "catches faint words on the board",
    expectPass: false,
    expectText: /isi 1 .*360x740 big: axe color-contrast/,
    script: ["papan.cjs", "--board", "isi"],
    transform: (reqUrl, type, body) => (type.includes("text/html") ? body.replace("</head>", "<style>.ask .task{color:#4a43e0!important}</style></head>") : null),
  },
  {
    name: "catches a list that has room before margin is chosen",
    expectPass: false,
    expectText: /The list has room around it before margin was chosen/,
    script: ["run.cjs", "--only", "jarak", "--viewport", "1395x700"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/lessons/teori-jarak.module.css") ? body.replaceAll("padding:0 0 16px", "padding:22px 28px") : null),
  },
  {
    name: "catches a phone too low for the answers that used to pass",
    expectPass: false,
    expectText: /Jempol kucing 1280x600 normal: only \d+ pairs/,
    script: ["run.cjs", "--only", "jarak"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/lessons/kucing.module.css") ? body.replaceAll("clamp(212px,100dvh - 252px,300px)", "212px") : null),
  },
  {
    name: "catches a reply that pushes the buttons while the cats come",
    expectPass: false,
    expectText: /jarak 5 \d+x\d+ \w+: controls move/,
    script: ["keadaan.cjs"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/lessons/kucing.module.css") ? body.replaceAll("min-height:2lh", "min-height:0") : null),
  },
  {
    name: "catches goals that arrive late and push the code",
    expectPass: false,
    expectText: /struktur 6 \d+x\d+ \w+: controls move/,
    script: ["keadaan.cjs"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/lessons/Ketik.tsx") ? body.replace(".map(([goal]) => [goal, null])", ".slice(9)") : null),
  },
  {
    name: "catches a hint written twice",
    expectPass: false,
    expectText: /One press is one hint/,
    script: ["keadaan.cjs"],
    transform: (reqUrl, _ct, body) => (reqUrl.includes("/src/lessons/Scene.tsx") ? body.replace("onHint?.();", 'onHint?.(); journal.add({ lesson, scene: id, kind: "hint" });') : null),
  },
];
/** Every tool something is proved about here. Each can be proved by itself with --alat. */
const TOOLS = [...new Set(CASES.map((one) => scriptOf(one)[0]))];

module.exports = { CASES, TOOLS };
if (require.main === module) (async () => {
  const opts = parseCli(), cases = CASES;

  let failed = 0;
  const say = (ok, msg) => {
    if (!ok) failed++;
    console.log(`${ok ? "PASS" : "FAIL"} ${msg}`);
  };

  // Three at a time, like `cek` does.
  const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : ""), only = option("--only"), alat = option("--alat");
  if (alat && !TOOLS.includes(alat)) throw new Error(`Nothing is proved about ${alat}. The tools are ${TOOLS.join(", ")}`);
  const queue = cases.filter((one) => (alat ? scriptOf(one)[0] === alat : one.name.includes(only) || scriptOf(one)[0].startsWith(only))), work = async () => { for (let c; (c = queue.shift());) {
    // A fault that no longer fits the source breaks nothing, and then a pass proves nothing.
    let broke = !c.transform;
    const server = await startProxy(opts.url, c.transform && ((reqUrl, type, body) => { const out = c.transform(reqUrl, type, body); if (out !== null && out !== undefined && out !== body) broke = true; return out; }));
    const proxyUrl = `http://127.0.0.1:${server.address().port}`;
    const [script, ...args] = scriptOf(c), started = Date.now();
    const res = await runNode(script, [...args, "--url", proxyUrl]);
    server.closeAllConnections();
    server.close();

    const ok = c.expectPass ? res.code === 0 : res.code !== 0 && (!c.expectText || c.expectText.test(res.text));
    say(ok, `${c.name} (${Math.round((Date.now() - started) / 1000)}s)`);
    if (!ok) console.log(res.text.split("\n").slice(0, 20).join("\n"));
    if (!broke) say(false, `${c.name}: the fault no longer fits the source`);
  } };
  if (!queue.length) throw new Error(`No case has "${only}" in its name or script`);
  await Promise.all([work(), work(), work()]);

  if (alat ? alat === "run.cjs" : !only) for (const port of [4500, 4600, 4690, 4700]) {
    const res = await runNode("run.cjs", ["--url", `http://127.0.0.1:${port}`]);
    say(res.code !== 0 && (res.text.includes("belongs to Bryan") || res.text.includes("reserved")), `refuses port ${port}`);
  }

  process.exitCode = failed ? 1 : 0;
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
