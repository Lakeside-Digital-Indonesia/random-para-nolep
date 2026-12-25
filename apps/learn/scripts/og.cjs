/**
 * Draws public/og.jpg, the picture a chat app shows under a shared link, from the menu itself.
 * Run it again when the menu changes: `bun run build && node scripts/og.cjs`. Needs cjpeg and ImageMagick.
 */
const fs = require("node:fs"), path = require("node:path"), { execFileSync } = require("node:child_process");
const { loadPlaywright, chromiumPath } = require("../tests/browser.cjs");

const dist = path.join(__dirname, "../dist"), out = path.join(__dirname, "../public/og.jpg");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".avif": "image/avif", ".woff2": "font/woff2" };

// In a chat this is about 300 pixels wide, so everything small goes and what is left grows.
const css = `
  .top { min-height:84px; padding-inline:56px !important; }
  .top .brand { font-size:2.1rem !important; gap:16px !important; } .top .brand img { width:58px !important; height:auto; }
  .top > :not(.brand):not(.slashes), nav[aria-labelledby=ask] ol, .side .detail, .strip.back { display:none !important; }
  .slashes { height:24px !important; }
  main { grid-template-columns:60% minmax(0,1fr) !important; }
  nav[aria-labelledby=ask] { padding:0 0 0 56px !important; }
  nav[aria-labelledby=ask] h1 { font-size:128px !important; margin:0 0 34px !important; white-space:nowrap; }
  nav[aria-labelledby=ask] h1 small { display:none; }
  .promise { display:inline-block; margin:0; padding:14px 46px 18px 24px; background:var(--accent); color:var(--on-accent); border-bottom:8px solid var(--accent-deep);
    font:italic 700 50px/1 var(--display); letter-spacing:-.035em; white-space:nowrap; clip-path:polygon(0 0,100% 0,96% 100%,0 100%); }
  .stand img { height:460px !important; right:4px !important; bottom:46px !important; }
  .strip.front { bottom:48px !important; }
  .stand .print { opacity:0; }
  .plane b { display:none; }
`;

(async () => {
  const browser = await loadPlaywright().chromium.launch({ executablePath: chromiumPath() });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  // Answered from dist directly, so no port is needed.
  await page.route("http://og.test/**", (route) => {
    const { pathname } = new URL(route.request().url()), file = path.join(dist, pathname === "/" ? "index.html" : pathname);
    return fs.existsSync(file) ? route.fulfill({ path: file, contentType: TYPES[path.extname(file)] }) : route.fulfill({ status: 404 });
  });
  await page.goto("http://og.test/");
  await page.locator(".stand img").waitFor();
  await page.addStyleTag({ content: css });
  await page.evaluate(async () => {
    const promise = Object.assign(document.createElement("p"), { className: "promise", textContent: "Gratis, tanpa akun juga bisa" });
    document.querySelector("nav[aria-labelledby=ask]").append(promise);
    await document.fonts.ready;
  });
  await page.waitForTimeout(1500);
  const shot = await page.screenshot();
  await browser.close();
  fs.writeFileSync(out, execFileSync("cjpeg", ["-quality", "82", "-optimize", "-progressive"], { input: execFileSync("magick", ["png:-", "ppm:-"], { input: shot, maxBuffer: 1e8 }), maxBuffer: 1e8 }));
  console.log(`${path.relative(process.cwd(), out)} ${Math.round(fs.statSync(out).size / 1024)} KB`);
})();
