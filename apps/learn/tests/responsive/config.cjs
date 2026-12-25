const path = require("node:path");
const { safeUrl } = require("../browser.cjs");

const DEFAULT_VIEWPORTS = [
  { id: "desktop-wide", width: 1395, height: 700, touch: false },
  { id: "laptop-short", width: 942, height: 472, touch: false },
  { id: "mobile-normal", width: 360, height: 740, touch: true },
  { id: "mobile-small", width: 320, height: 568, touch: true },
  { id: "landscape-short", width: 568, height: 320, touch: true },
];

const DEFAULT_SCREENS = [
  { id: "gallery", source: "dev", route: "/#/gaya", kind: "gallery" },
  { id: "menu", source: "prod", route: "/", kind: "menu" },
  { id: "notes", source: "prod", route: "/#/catatan", kind: "notes" },
  { id: "lesson", source: "prod", route: "/#/penjawab", kind: "lesson" },
  { id: "tree", source: "prod", route: "/#/skill", kind: "tree" },
];

const DEFAULT_TEXTURES = ["full", "light", "off"];

const DEFAULTS = {
  devUrl: process.env.RPN_DEV_URL || "http://127.0.0.1:4610",
  prodUrl: process.env.RPN_PROD_URL || "http://127.0.0.1:4611",
  outDir: process.env.RPN_OUT_DIR || "/tmp/rpn-f04a-out",
  touchMinPx: 43.5,
  bigFontScaleMin: 1.12,
  bigFontScaleMax: 1.24,
  staticFontRatioMax: 1.05,
  clsThreshold: 0.1,
  fontDelayMs: 220,
  diffChannelThreshold: 4,
  diffRatioThreshold: 0.001,
};

function parseViewportSpec(spec) {
  const trimmed = spec.trim();
  const match = trimmed.match(/^(?:([a-z0-9_-]+)=)?(\d+)x(\d+)(?::(touch|desktop))?$/i);
  if (!match) {
    const preset = DEFAULT_VIEWPORTS.find((v) => v.id === trimmed);
    if (preset) return preset;
    throw new Error(`Invalid viewport "${spec}". Expected <width>x<height> or preset id.`);
  }
  const width = Number(match[2]);
  const height = Number(match[3]);
  const mode = match[4]?.toLowerCase();
  const touch = mode ? mode === "touch" : width <= 640;
  return { id: match[1] || `${width}x${height}`, width, height, touch };
}

function normalizeRoute(raw) {
  if (!raw || raw === "/") return "/";
  return raw.startsWith("/") ? raw : `/${raw}`;
}

function screenFromRoute(route, source = "prod") {
  const norm = normalizeRoute(route);
  const existing = DEFAULT_SCREENS.find((s) => s.route === norm && s.source === source);
  if (existing) return existing;
  const slug = norm.replace(/^\/#?\/?/, "").replace(/[^a-z0-9_-]+/gi, "-") || "root";
  const kind = norm.includes("/gaya")
    ? "gallery"
    : norm.includes("/catatan")
      ? "notes"
      : norm.includes("/skill") || norm.includes("/peta")
        ? "tree"
        : norm === "/"
          ? "menu"
          : "lesson";
  return { id: slug, source, route: norm, kind };
}

function parseArgs(argv) {
  const opts = {
    devUrl: DEFAULTS.devUrl,
    prodUrl: DEFAULTS.prodUrl,
    outDir: DEFAULTS.outDir,
    reportOnly: false,
    screenshots: true,
    compareDir: null,
    skipCls: false,
    skipTextures: false,
    skipFontScale: false,
    viewports: DEFAULT_VIEWPORTS,
    screens: null,
    customRoutes: [],
    routeSource: "prod",
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === "--help" || arg === "-h") opts.help = true;
    else if (arg === "--report-only") opts.reportOnly = true;
    else if (arg === "--strict") opts.reportOnly = false;
    else if (arg === "--no-screenshots") opts.screenshots = false;
    else if (arg === "--skip-cls") opts.skipCls = true;
    else if (arg === "--skip-textures") opts.skipTextures = true;
    else if (arg === "--skip-font-scale") opts.skipFontScale = true;
    else if (arg === "--dev-url") opts.devUrl = next().replace(/\/$/, "");
    else if (arg === "--prod-url") opts.prodUrl = next().replace(/\/$/, "");
    else if (arg === "--url") {
      const u = next().replace(/\/$/, "");
      opts.devUrl = u;
      opts.prodUrl = u;
    } else if (arg === "--dev-port") opts.devUrl = `http://127.0.0.1:${Number(next())}`;
    else if (arg === "--prod-port") opts.prodUrl = `http://127.0.0.1:${Number(next())}`;
    else if (arg === "--out") opts.outDir = path.resolve(next());
    else if (arg === "--compare") opts.compareDir = path.resolve(next());
    else if (arg === "--viewports") {
      opts.viewports = next().split(",").filter(Boolean).map(parseViewportSpec);
    } else if (arg === "--screens") {
      const names = next().split(",").map((s) => s.trim()).filter(Boolean);
      opts.screens = names.map((id) => {
        const found = DEFAULT_SCREENS.find((s) => s.id === id);
        if (!found) throw new Error(`Unknown screen "${id}". Known: ${DEFAULT_SCREENS.map((s) => s.id).join(", ")}`);
        return found;
      });
    } else if (arg === "--routes") {
      opts.customRoutes = next().split(",").map((s) => s.trim()).filter(Boolean);
    } else if (arg === "--route-source") {
      const src = next();
      if (src !== "dev" && src !== "prod") throw new Error(`--route-source must be "dev" or "prod"`);
      opts.routeSource = src;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  safeUrl(opts.devUrl);
  safeUrl(opts.prodUrl);
  const baseScreens = opts.screens ?? DEFAULT_SCREENS;
  const extraScreens = opts.customRoutes.map((r) => screenFromRoute(r, opts.routeSource));
  opts.targets = opts.screens === null && extraScreens.length > 0 ? extraScreens : [...baseScreens, ...extraScreens];
  return opts;
}

module.exports = {
  DEFAULTS,
  DEFAULT_VIEWPORTS,
  DEFAULT_SCREENS,
  DEFAULT_TEXTURES,
  parseArgs,
  screenFromRoute,
};
