#!/usr/bin/env node
/**
 * Proves that apps/learn/tests/account/run.cjs can fail on real regressions.
 * Each fault is injected in a local reverse proxy in front of the test app, never in app source code.
 *
 * Run against a FRESH `tests/api.sh q04 4721 4720` database and preview server on 4720:
 *   node apps/learn/tests/account/selftest.cjs --url http://127.0.0.1:4720 --api-port 4721
 */
const http = require("node:http");
const os = require("node:os");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { safeUrl } = require("../browser.cjs");

const argv = process.argv.slice(2);
const urlArgIdx = argv.indexOf("--url");
const targetUrl = safeUrl(urlArgIdx >= 0 ? argv[urlArgIdx + 1] : "http://127.0.0.1:4720").replace(/\/$/, "");
const apiArgIdx = argv.indexOf("--api-port");
const apiPort = apiArgIdx >= 0 ? argv[apiArgIdx + 1] : null;
if (!apiPort) throw new Error("--api-port is required");
const RUN_SCRIPT = path.join(__dirname, "run.cjs");

// 1x1 valid JPEG bytes returned by the fake photo-leak fault proxy.
const FAKE_JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
  0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08,
  0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0a, 0x0c, 0x14, 0x0d, 0x0c, 0x0b, 0x0b, 0x0c, 0x19, 0x12,
  0x13, 0x0f, 0x14, 0x1d, 0x1a, 0x1f, 0x1e, 0x1d, 0x1a, 0x1c, 0x1c, 0x20, 0x24, 0x2e, 0x27, 0x20,
  0x22, 0x2c, 0x23, 0x1c, 0x1c, 0x28, 0x37, 0x29, 0x2c, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1f, 0x27,
  0x39, 0x3d, 0x38, 0x32, 0x3c, 0x2e, 0x33, 0x34, 0x32, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01,
  0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00, 0x14, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x09, 0xff, 0xda, 0x00, 0x08,
  0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0xd2, 0xcf, 0x20, 0xff, 0xd9,
]);

function readBody(req) {
  return new Promise((resolve) => {
    const parts = [];
    req.on("data", (c) => parts.push(c));
    req.on("end", () => resolve(Buffer.concat(parts)));
  });
}

function createFaultProxy(fault) {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      try {
        const reqBody = ["GET", "HEAD"].includes(req.method) ? undefined : await readBody(req);
        const headers = { ...req.headers, host: new URL(targetUrl).host };
        delete headers["accept-encoding"];

        let forwardBody = reqBody;
        // Fault 1: drop outgoing progress events before they reach /api/sync.
        if (fault === "progress-not-synced" && req.method === "POST" && req.url === "/api/sync" && reqBody) {
          try {
            const payload = JSON.parse(reqBody.toString("utf8"));
            payload.events = [];
            forwardBody = Buffer.from(JSON.stringify(payload));
            headers["content-length"] = String(forwardBody.length);
          } catch {}
        }

        // Fault 5: simulate broken logout where server session & cookie survive logout.
        if (fault === "session-leak-on-switch" && req.method === "POST" && req.url === "/api/logout") {
          res.writeHead(204);
          res.end();
          return;
        }

        const upstream = await fetch(targetUrl + req.url, {
          method: req.method,
          headers,
          body: forwardBody,
          redirect: "manual",
        });

        const rawBuf = Buffer.from(await upstream.arrayBuffer());
        const contentType = upstream.headers.get("content-type") || "";
        const outHeaders = {};
        const skipHeaders = new Set(["content-length", "content-encoding", "transfer-encoding", "set-cookie", "connection", "keep-alive"]);
        upstream.headers.forEach((v, k) => {
          if (skipHeaders.has(k.toLowerCase())) return;
          outHeaders[k] = v;
        });
        const setCookies = typeof upstream.headers.getSetCookie === "function" ? upstream.headers.getSetCookie() : [];
        if (setCookies.length) outHeaders["set-cookie"] = setCookies;

        // Fault 2: allow unauthorized/other-user GET /api/photo/<uuid> to return 200 image/jpeg.
        if (fault === "other-user-photo-readable" && req.method === "GET" && /^\/api\/photo\/[0-9a-f-]+$/i.test(req.url) && upstream.status >= 400) {
          res.writeHead(200, { "content-type": "image/jpeg", "content-length": String(FAKE_JPEG.length) });
          res.end(FAKE_JPEG);
          return;
        }

        // Fault 7: let the browser keep photos, as the API did before.
        if (fault === "photo-kept-by-browser" && req.method === "GET" && req.url.startsWith("/api/photo/") && upstream.status === 200) outHeaders["cache-control"] = "private, max-age=86400, immutable";

        // Fault 3: wipe guest journal when visiting #/daftar so guest progress does not merge.
        if (fault === "guest-progress-lost-on-signup" && contentType.includes("text/html")) {
          const wipeScript = `<script>const _wipe=()=>{if(location.hash.startsWith("#/daftar")){const cur=localStorage.getItem("rpn.learn.journal.v1");if(cur&&cur!=="[]"){localStorage.setItem("rpn.learn.journal.v1","[]");location.reload();}}};addEventListener("hashchange",_wipe);_wipe();</script>`;
          const html = rawBuf.toString("utf8").replace("</head>", `${wipeScript}</head>`);
          const buf = Buffer.from(html);
          outHeaders["content-length"] = String(buf.length);
          res.writeHead(upstream.status, outHeaders);
          res.end(buf);
          return;
        }

        // Fault 4: strip proyek-frontend accepted event from /api/sync response.
        if (fault === "accepted-status-missing-on-device2" && req.url === "/api/sync" && contentType.includes("application/json")) {
          try {
            const payload = JSON.parse(rawBuf.toString("utf8"));
            if (Array.isArray(payload.events)) {
              payload.events = payload.events.filter((e) => !String(e.lesson || "").startsWith("proyek-"));
            }
            const buf = Buffer.from(JSON.stringify(payload));
            outHeaders["content-length"] = String(buf.length);
            res.writeHead(upstream.status, outHeaders);
            res.end(buf);
            return;
          } catch {}
        }

        // Fault 6: hide "returned" project status by rewriting it to "waiting".
        if (fault === "project-status-wrong-after-return" && req.method === "GET" && req.url === "/api/projects" && contentType.includes("application/json")) {
          try {
            const list = JSON.parse(rawBuf.toString("utf8"));
            if (Array.isArray(list)) {
              for (const p of list) {
                if (p.status === "returned") p.status = "waiting";
              }
            }
            const buf = Buffer.from(JSON.stringify(list));
            outHeaders["content-length"] = String(buf.length);
            res.writeHead(upstream.status, outHeaders);
            res.end(buf);
            return;
          } catch {}
        }

        outHeaders["content-length"] = String(rawBuf.length);
        res.writeHead(upstream.status, outHeaders);
        res.end(rawBuf);
      } catch (err) {
        res.writeHead(502, { "content-type": "text/plain" });
        res.end(String(err));
      }
    }).listen(0, "127.0.0.1", () => resolve(server));
  });
}

function runSuite(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [RUN_SCRIPT, ...args]);
    let text = "";
    for (const pipe of [child.stdout, child.stderr]) pipe.on("data", (d) => (text += d));
    child.on("close", (code) => resolve({ code, text }));
  });
}

// The project cases share one sample account, so they run in this order. The others make their own account and run side by side.
const CASES = [
  { name: "sound baseline (guest,signup,photo,switch,lulus)", fault: "none", stages: "guest,signup,photo,switch,lulus", expectPass: true, extra: [] },
  { name: "progress-not-synced", fault: "progress-not-synced", stages: "signup", expectPass: false, expectMatch: /guest-progress-merged-on-server/, extra: ["--skip-mailpit"] },
  { name: "guest-progress-lost-on-signup", fault: "guest-progress-lost-on-signup", stages: "signup", expectPass: false, expectMatch: /Expected signup heading "Simpan progresmu"/, extra: ["--skip-mailpit"] },
  { name: "other-user-photo-readable", fault: "other-user-photo-readable", stages: "photo", expectPass: false, expectMatch: /SECURITY: (Guest|Another user) could open/i, extra: ["--skip-mailpit"] },
  { name: "session-leak-on-switch", fault: "session-leak-on-switch", stages: "switch", expectPass: false, expectMatch: /Session leaked after logout/, extra: ["--skip-mailpit"] },
  { name: "photo-kept-by-browser", fault: "photo-kept-by-browser", stages: "switch", expectPass: false, expectMatch: /still in the browser cache after logout/, extra: ["--skip-mailpit"] },
  { name: "project-status-wrong-after-return", fault: "project-status-wrong-after-return", stages: "project", expectPass: false, expectMatch: /MISSING returned status/, extra: ["--skip-mailpit"] },
  { name: "sound baseline (project lifecycle)", fault: "none", stages: "project", expectPass: true, extra: ["--allow-existing-returned"] },
  { name: "accepted-status-missing-on-device2", fault: "accepted-status-missing-on-device2", stages: "device2-accepted", expectPass: false, expectMatch: /MISSING accepted event on device 2/, extra: ["--skip-mailpit"] },
];

(async () => {
  const outRoot = fs.mkdtempSync(path.join(os.tmpdir(), "rpn-q04-selftest-"));
  let failed = 0;
  const say = (ok, msg) => {
    if (!ok) failed++;
    console.log(`${ok ? "PASS" : "FAIL"} ${msg}`);
  };

  const check = async (c, i) => {
    const proxy = await createFaultProxy(c.fault);
    const proxyUrl = `http://127.0.0.1:${proxy.address().port}`;
    const args = ["--url", proxyUrl, "--only", c.stages, "--out", path.join(outRoot, String(i)), ...c.extra];
    args.push("--api-port", apiPort);
    const { code, text } = await runSuite(args);
    proxy.closeAllConnections();
    proxy.close();

    const ok = c.expectPass ? code === 0 : code !== 0 && (!c.expectMatch || c.expectMatch.test(text));
    const failLine = !c.expectPass ? (text.split("\n").find((l) => l.startsWith("FAIL ")) || "").slice(0, 140) : "";
    say(ok, `${c.expectPass ? "passes" : "catches"}: ${c.name}${failLine ? ` -> ${failLine}` : ""}`);
    if (!ok) {
      console.log(`  exit=${code}`);
      console.log(text.split("\n").map((l) => `  | ${l}`).join("\n"));
    }
  };
  const all = CASES.map((c, i) => [c, i]), ordered = all.filter(([c]) => /project|device2/.test(c.stages)), queue = all.filter((one) => !ordered.includes(one));
  await Promise.all([
    (async () => { for (const one of ordered) await check(...one); })(),
    ...Array.from({ length: 3 }, async () => { for (let one; (one = queue.shift());) await check(...one); }),
  ]);

  const blind = await runSuite(["--url", targetUrl, "--skip-mailpit"]);
  say(blind.code !== 0 && blind.text.includes("--api-port is required"), "refuses to run without proof of the database");

  // Port guardrail checks (same rule as tests/selftest.cjs).
  for (const port of [4500, 4600]) {
    const r1 = await runSuite(["--url", `http://127.0.0.1:${port}`, "--api-port", apiPort, "--skip-mailpit"]);
    say(r1.code !== 0 && r1.text.includes("belongs to Bryan"), `refuses app port ${port}`);
    const r2 = await runSuite(["--url", targetUrl, "--api-port", String(port), "--skip-mailpit"]);
    say(r2.code !== 0 && r2.text.includes("belongs to Bryan"), `refuses api port ${port}`);
  }

  fs.rmSync(outRoot, { recursive: true, force: true });
  process.exitCode = failed ? 1 : 0;
})();
