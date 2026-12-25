const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { loadPlaywright, chromiumPath: resolveChromiumPath } = require("../browser.cjs");

const SETTINGS_KEY = "rpn.learn.settings.v1";

function ensureWritableXdg() {
  const xdgBase = path.join(os.tmpdir(), "rpn-chromium-xdg");
  const currentConfig = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config");
  const currentCache = process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache");
  try {
    fs.accessSync(currentConfig, fs.constants.W_OK);
  } catch {
    const fallbackConfig = path.join(xdgBase, "config");
    fs.mkdirSync(fallbackConfig, { recursive: true });
    process.env.XDG_CONFIG_HOME = fallbackConfig;
  }
  try {
    fs.accessSync(currentCache, fs.constants.W_OK);
  } catch {
    const fallbackCache = path.join(xdgBase, "cache");
    fs.mkdirSync(fallbackCache, { recursive: true });
    process.env.XDG_CACHE_HOME = fallbackCache;
  }
}

async function launchBrowser() {
  ensureWritableXdg();
  const { chromium } = loadPlaywright();
  const executablePath = resolveChromiumPath();
  return chromium.launch({
    executablePath,
    args: ["--disable-gpu", "--num-raster-threads=1"],
  });
}

async function createIsolatedContext(browser, options) {
  const {
    viewport,
    allowedOrigins,
    texture = "full",
    size = "normal",
    motion = "off",
    delayFontsMs = 0,
    trackCls = false,
    failOnApiRequest = false,
  } = options;

  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });

  const errors = [];
  const blockedApiCalls = [];
  const allowed = new Set(allowedOrigins.map((o) => new URL(o).origin));

  await context.route("**/*", async (route) => {
    const reqUrl = route.request().url();
    let parsed;
    try {
      parsed = new URL(reqUrl);
    } catch {
      return route.abort();
    }

    if (parsed.protocol === "data:" || parsed.protocol === "blob:") {
      return route.continue();
    }

    if (!allowed.has(parsed.origin)) {
      errors.push(`Blocked external origin request: ${reqUrl}`);
      return route.abort();
    }

    if (parsed.pathname.startsWith("/api")) {
      blockedApiCalls.push(parsed.pathname);
      if (failOnApiRequest) {
        errors.push(`Unexpected API request: ${parsed.pathname}`);
      }
      return route.abort();
    }

    if (failOnApiRequest && /\/lib\/(journal|sync|place)\.ts$/.test(parsed.pathname)) {
      errors.push(`Unexpected state module request in isolated gallery: ${parsed.pathname}`);
    }

    if (delayFontsMs > 0 && (route.request().resourceType() === "font" || parsed.pathname.endsWith(".woff2"))) {
      await new Promise((r) => setTimeout(r, delayFontsMs));
    }

    return route.continue();
  });

  await context.addInitScript(
    ({ settingsKey, initialSettings, trackClsFlag }) => {
      const store = new Map([[settingsKey, JSON.stringify(initialSettings)]]);
      const violations = [];
      Object.defineProperty(window, "__rpnIsolationViolations", {
        value: violations,
        configurable: false,
      });

      const storageMock = {
        get length() {
          return store.size;
        },
        key(index) {
          return Array.from(store.keys())[index] ?? null;
        },
        getItem(key) {
          if (key !== settingsKey) return null;
          return store.get(key) ?? null;
        },
        setItem(key, value) {
          if (key !== settingsKey) {
            violations.push(`Unexpected localStorage.setItem("${key}")`);
            throw new Error(`Blocked localStorage write to "${key}"`);
          }
          store.set(key, String(value));
        },
        removeItem(key) {
          if (key !== settingsKey) {
            violations.push(`Unexpected localStorage.removeItem("${key}")`);
            throw new Error(`Blocked localStorage removal of "${key}"`);
          }
          store.delete(key);
        },
        clear() {
          violations.push("Unexpected localStorage.clear()");
          throw new Error("Blocked localStorage.clear()");
        },
      };

      const proxy = new Proxy(storageMock, {
        ownKeys() {
          return Array.from(store.keys());
        },
        getOwnPropertyDescriptor(target, prop) {
          if (store.has(prop)) {
            return { enumerable: true, configurable: true, value: store.get(prop) };
          }
          return Object.getOwnPropertyDescriptor(target, prop);
        },
      });

      Object.defineProperty(window, "localStorage", {
        value: proxy,
        configurable: true,
      });

      if (trackClsFlag && typeof PerformanceObserver === "function") {
        const clsState = { total: 0, entries: [] };
        window.__rpnClsState = clsState;
        try {
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (entry.hadRecentInput) continue;
              clsState.total += entry.value;
              const sources = (entry.sources || []).map((s) => {
                const node = s.node;
                if (!node || !node.tagName) return "unknown";
                const id = node.id ? `#${node.id}` : "";
                const cls = typeof node.className === "string" && node.className.trim()
                  ? "." + node.className.trim().split(/\s+/).slice(0, 2).join(".")
                  : "";
                return `${node.tagName.toLowerCase()}${id}${cls}`;
              });
              clsState.entries.push({ value: entry.value, sources });
            }
          });
          observer.observe({ type: "layout-shift", buffered: true });
        } catch {
          // PerformanceObserver layout-shift unsupported
        }
      }
    },
    {
      settingsKey: SETTINGS_KEY,
      initialSettings: { texture, size, motion },
      trackClsFlag: trackCls,
    }
  );

  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("response", (res) => {
    if (!res.ok() && allowed.has(new URL(res.url()).origin) && !new URL(res.url()).pathname.startsWith("/api")) {
      errors.push(`HTTP ${res.status()} on ${res.url()}`);
    }
  });

  async function assertCleanIsolation() {
    const violations = await page.evaluate(() => ({
      violations: window.__rpnIsolationViolations || [],
      extraKeys: Object.keys(localStorage).filter((k) => k !== "rpn.learn.settings.v1"),
    }));
    const allErrors = [...errors];
    for (const v of violations.violations) allErrors.push(v);
    if (violations.extraKeys.length > 0) {
      allErrors.push(`Unexpected localStorage keys: ${violations.extraKeys.join(", ")}`);
    }
    return allErrors;
  }

  return { context, page, errors, blockedApiCalls, assertCleanIsolation };
}

module.exports = {
  SETTINGS_KEY,
  loadPlaywright,
  resolveChromiumPath,
  launchBrowser,
  createIsolatedContext,
};
