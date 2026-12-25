const { DEFAULTS } = require("./config.cjs");

async function waitForScreenReady(page, screen, origin) {
  if (screen.kind === "tree") {
    await page.goto(origin + "/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("h1", { state: "attached", timeout: 6000 });
    await page.evaluate(async (hashRoute) => {
      await document.fonts.ready;
      location.hash = hashRoute.replace(/^\/?#/, "");
    }, screen.route);
    await page.locator(".map .world .node").first().waitFor({ state: "attached", timeout: 6000 });
  } else {
    await page.goto(origin + screen.route, { waitUntil: "domcontentloaded" });
    if (screen.kind === "gallery") {
      await page.locator("select").first().waitFor({ state: "visible", timeout: 6000 });
    } else {
      await page.waitForSelector("h1", { state: "attached", timeout: 6000 });
    }
    if (screen.kind === "lesson") {
      await page.locator(".play [data-comic=penjawab]").first().waitFor({ state: "visible", timeout: 6000 }).catch(() => {});
    }
  }

  await page.evaluate(async () => {
    await Promise.all(
      [...document.images]
        .filter((img) => img.loading !== "lazy")
        .map((img) => img.decode().catch(() => {}))
    );
    await document.fonts.ready;
  });
}

async function checkHorizontalOverflow(page) {
  return page.evaluate(() => {
    const docOverflow = document.documentElement.scrollWidth - window.innerWidth;
    const bodyOverflow = document.body ? document.body.scrollWidth - window.innerWidth : 0;
    const overflowPx = Math.max(0, docOverflow, bodyOverflow);
    const offenders = [];

    if (overflowPx > 0) {
      const describe = (el) => {
        const id = el.id ? `#${el.id}` : "";
        const cls = typeof el.className === "string" && el.className.trim()
          ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
          : "";
        return `${el.tagName.toLowerCase()}${id}${cls}`;
      };

      const seen = new Set();
      for (const el of document.querySelectorAll("body *")) {
        if (el.closest('[aria-hidden="true"], .sr, .map .pane .world')) continue;
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.right > window.innerWidth + 1 || rect.left < -1) {
          // Skip if clipped inside an overflow hidden/clip ancestor.
          let anc = el.parentElement;
          let clippedByContainer = false;
          while (anc && anc !== document.documentElement) {
            const aStyle = getComputedStyle(anc);
            if (["hidden", "clip", "auto", "scroll"].includes(aStyle.overflowX)) {
              const aRect = anc.getBoundingClientRect();
              if (aRect.right <= window.innerWidth + 1 && aRect.left >= -1) {
                clippedByContainer = true;
                break;
              }
            }
            anc = anc.parentElement;
          }
          if (!clippedByContainer) {
            const sig = `${describe(el)}:${Math.round(rect.right)}`;
            if (!seen.has(sig)) {
              seen.add(sig);
              offenders.push({
                selector: describe(el),
                left: Math.round(rect.left),
                right: Math.round(rect.right),
                viewportWidth: window.innerWidth,
                text: (el.textContent || "").trim().slice(0, 40),
              });
            }
          }
        }
      }
    }

    return {
      pass: overflowPx <= 0,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      overflowPx,
      offenders: offenders.slice(0, 8),
    };
  });
}

async function checkClippedElements(page) {
  return page.evaluate(() => {
    const describe = (el) => {
      const id = el.id ? `#${el.id}` : "";
      const cls = typeof el.className === "string" && el.className.trim()
        ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
        : "";
      return `${el.tagName.toLowerCase()}${id}${cls}`;
    };

    const isDecorative = (el) =>
      Boolean(el.closest('[aria-hidden="true"], .sr, .strip, .backdrop, .board, .tears, .art, .steps, svg, canvas, .map .pane .world'));

    const candidates = document.querySelectorAll(
      "h1,h2,h3,h4,p,a,button,label,input,select,textarea,summary,blockquote,li,span,strong,b,code,small,dt,dd"
    );

    const clipped = [];
    const seen = new Set();

    for (const el of candidates) {
      if (isDecorative(el)) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") continue;
      const target = el.tagName === "INPUT" && el.type === "file" && el.closest("label") ? el.closest("label") : el;
      const rect = target.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      // Kept for screen readers only.
      if (rect.width <= 1.5 && rect.height <= 1.5 && style.clipPath !== "none") continue;

      const text = (el.textContent || "").trim();
      const hasLeafText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
      const isInteractive = ["A", "BUTTON", "INPUT", "SELECT", "TEXTAREA", "SUMMARY"].includes(el.tagName);
      if (!hasLeafText && !isInteractive) continue;

      // 1. Self-clipping (overflow: hidden/clip on the element itself)
      if (!["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) {
        const clipsX = style.overflowX === "hidden" || style.overflowX === "clip";
        const clipsY = style.overflowY === "hidden" || style.overflowY === "clip";
        const intentionalEllipsis = style.textOverflow === "ellipsis" && style.whiteSpace === "nowrap";
        if (clipsX && !intentionalEllipsis && el.scrollWidth > el.clientWidth + 2) {
          const key = `self-x:${describe(el)}:${text.slice(0, 24)}`;
          if (!seen.has(key)) {
            seen.add(key);
            clipped.push({
              kind: "self-overflow-x",
              selector: describe(el),
              text: text.slice(0, 48),
              scrollWidth: el.scrollWidth,
              clientWidth: el.clientWidth,
            });
          }
        }
        if (clipsY && el.scrollHeight > el.clientHeight + 3) {
          const key = `self-y:${describe(el)}:${text.slice(0, 24)}`;
          if (!seen.has(key)) {
            seen.add(key);
            clipped.push({
              kind: "self-overflow-y",
              selector: describe(el),
              text: text.slice(0, 48),
              scrollHeight: el.scrollHeight,
              clientHeight: el.clientHeight,
            });
          }
        }
      }

      // 2. Ancestor clipping by overflow: hidden/clip
      let anc = el.parentElement;
      while (anc && anc !== document.documentElement && anc !== document.body) {
        const aStyle = getComputedStyle(anc);
        if (["auto", "scroll"].includes(aStyle.overflowX) || ["auto", "scroll"].includes(aStyle.overflowY)) {
          break;
        }
        const aClipX = aStyle.overflowX === "hidden" || aStyle.overflowX === "clip";
        const aClipY = aStyle.overflowY === "hidden" || aStyle.overflowY === "clip";
        if (aClipX || aClipY) {
          const aRect = anc.getBoundingClientRect();
          const overflowLeft = aClipX && rect.left < aRect.left - 2;
          const overflowRight = aClipX && rect.right > aRect.right + 2;
          const overflowTop = aClipY && rect.top < aRect.top - 2;
          const overflowBottom = aClipY && rect.bottom > aRect.bottom + 2;
          if (overflowLeft || overflowRight || overflowTop || overflowBottom) {
            const key = `anc:${describe(el)}:${describe(anc)}`;
            if (!seen.has(key)) {
              seen.add(key);
              clipped.push({
                kind: "ancestor-clip",
                selector: describe(el),
                ancestor: describe(anc),
                text: text.slice(0, 48),
                edges: [
                  overflowLeft && "left",
                  overflowRight && "right",
                  overflowTop && "top",
                  overflowBottom && "bottom",
                ].filter(Boolean),
              });
            }
          }
          break;
        }
        anc = anc.parentElement;
      }
    }

    return {
      pass: clipped.length === 0,
      count: clipped.length,
      items: clipped.slice(0, 12),
    };
  });
}

async function checkUnreachableControls(page) {
  return page.evaluate(() => {
    const describe = (el) => {
      const id = el.id ? `#${el.id}` : "";
      const cls = typeof el.className === "string" && el.className.trim()
        ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
        : "";
      return `${el.tagName.toLowerCase()}${id}${cls}`;
    };

    const selector = [
      "a[href]",
      "button:not(:disabled)",
      'input:not(:disabled):not([type="hidden"])',
      "select:not(:disabled)",
      "textarea:not(:disabled)",
      "summary",
      '[role="button"]:not([aria-disabled="true"])',
    ].join(",");

    const issues = [];
    const savedScroll = { x: window.scrollX, y: window.scrollY };

    for (const el of document.querySelectorAll(selector)) {
      if (el.closest('[hidden], [inert], dialog:not([open]), .sr, [aria-hidden="true"], .map .pane .world')) continue;
      // Behind an open dialog nothing can be pressed, and that is meant.
      if (document.querySelector("dialog:modal") && !el.closest("dialog:modal")) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.pointerEvents === "none") continue;

      const rect = el.getBoundingClientRect();
      const label = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("placeholder") || "").trim().slice(0, 40);

      if (rect.width < 1 || rect.height < 1) {
        issues.push({ reason: "zero-size", selector: describe(el), label });
        continue;
      }

      // Check if scrollable horizontally within an overflow-x container
      let hasHorizontalScroller = false;
      let anc = el.parentElement;
      while (anc && anc !== document.documentElement) {
        const aStyle = getComputedStyle(anc);
        if (["auto", "scroll"].includes(aStyle.overflowX) && anc.scrollWidth > anc.clientWidth) {
          hasHorizontalScroller = true;
          break;
        }
        anc = anc.parentElement;
      }

      if (!hasHorizontalScroller && (rect.left < -1 || rect.right > window.innerWidth + 1)) {
        issues.push({
          reason: "outside-viewport-x",
          selector: describe(el),
          label,
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          viewportWidth: window.innerWidth,
        });
        continue;
      }

      // Scroll into view to test hit-testability (occlusion by non-pointer-events-none overlays)
      el.scrollIntoView({ block: "center", inline: "nearest" });
      const liveRect = el.getBoundingClientRect();
      const cx = Math.max(1, Math.min(window.innerWidth - 2, liveRect.left + liveRect.width / 2));
      const cy = Math.max(1, Math.min(window.innerHeight - 2, liveRect.top + liveRect.height / 2));

      if (
        liveRect.bottom < 0 ||
        liveRect.top > window.innerHeight ||
        liveRect.right < 0 ||
        liveRect.left > window.innerWidth
      ) {
        issues.push({
          reason: "cannot-scroll-into-view",
          selector: describe(el),
          label,
        });
        continue;
      }

      const hit = document.elementFromPoint(cx, cy);
      if (!hit || (hit !== el && !el.contains(hit))) {
        // Allow <label> wrapping an <input> when input is hit inside label, or label hitting input
        const isLabelForEl = hit && hit.tagName === "LABEL" && el.id && hit.getAttribute("for") === el.id;
        if (!isLabelForEl) {
          issues.push({
            reason: "occluded",
            selector: describe(el),
            label,
            hitBy: hit ? describe(hit) : "null",
          });
        }
      }
    }

    window.scrollTo(savedScroll.x, savedScroll.y);
    return {
      pass: issues.length === 0,
      count: issues.length,
      items: issues.slice(0, 12),
    };
  });
}

async function checkTouchTargets(page, viewport, minPx = DEFAULTS.touchMinPx) {
  const result = await page.evaluate((threshold) => {
    const describe = (el) => {
      const id = el.id ? `#${el.id}` : "";
      const cls = typeof el.className === "string" && el.className.trim()
        ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
        : "";
      return `${el.tagName.toLowerCase()}${id}${cls}`;
    };

    const selector = [
      "a[href]",
      "button:not(:disabled)",
      'input:not(:disabled):not([type="hidden"])',
      "select:not(:disabled)",
      "summary",
      '[role="button"]:not([aria-disabled="true"])',
    ].join(",");

    const violations = [];
    const inlineSkipped = [];

    for (const el of document.querySelectorAll(selector)) {
      if (el.closest('[hidden], [inert], dialog:not([open]), .sr, [aria-hidden="true"], .map .pane .world')) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const target = el.tagName === "INPUT" && el.type === "file" && el.closest("label") ? el.closest("label") : el;
      const rect = target.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;

      // Distinguish inline links inside running prose paragraphs (WCAG 2.5.8 inline exception)
      const isInlineProseLink =
        el.tagName === "A" &&
        style.display === "inline" &&
        Boolean(el.closest("p, blockquote, .remark, .tease")) &&
        !el.closest("nav, .bar, .moves, .links, .options, .top, .foot");

      const label = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40);
      if (isInlineProseLink) {
        inlineSkipped.push({ selector: describe(el), label });
        continue;
      }

      if (rect.width < threshold || rect.height < threshold) {
        violations.push({
          selector: describe(el),
          label,
          width: Math.round(rect.width * 10) / 10,
          height: Math.round(rect.height * 10) / 10,
        });
      }
    }

    return {
      violations,
      inlineSkippedCount: inlineSkipped.length,
    };
  }, minPx);

  return {
    enforced: Boolean(viewport.touch),
    pass: viewport.touch ? result.violations.length === 0 : true,
    warningCount: viewport.touch ? 0 : result.violations.length,
    count: result.violations.length,
    inlineSkippedCount: result.inlineSkippedCount,
    items: result.violations.slice(0, 12),
  };
}

async function snapshotTextMetrics(page, options = {}) {
  const { probeStaticPx = false } = options;
  return page.evaluate((shouldProbe) => {
    const describe = (el) => {
      const id = el.id ? `#${el.id}` : "";
      const cls = typeof el.className === "string" && el.className.trim()
        ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
        : "";
      return `${el.tagName.toLowerCase()}${id}${cls}`;
    };

    const collectFontRules = () => {
      const rules = [];
      const walk = (list) => {
        for (const r of list) {
          if (r.type === CSSRule.MEDIA_RULE) {
            if (window.matchMedia(r.conditionText).matches) walk(r.cssRules);
          } else if (r instanceof CSSLayerBlockRule) {
            walk(r.cssRules);
          } else if (r.type === CSSRule.STYLE_RULE && r.style) {
            const fs = r.style.fontSize || r.style.getPropertyValue("font");
            if (fs) rules.push([r.selectorText, fs]);
          }
        }
      };
      for (const sheet of document.styleSheets) {
        try {
          if (sheet.cssRules) walk(sheet.cssRules);
        } catch {
          // Ignore cross-origin sheets if any
        }
      }
      return rules;
    };

    const fontRules = shouldProbe ? collectFontRules() : [];
    const classifyFontSource = (el) => {
      let cur = el;
      while (cur && cur.nodeType === 1 && cur !== document.documentElement) {
        const inlineFs = cur.style && cur.style.fontSize;
        let matchedFs = inlineFs || "";
        if (!matchedFs) {
          for (const [sel, fs] of fontRules) {
            try {
              if (cur.matches(sel)) matchedFs = fs;
            } catch {
              // Ignore unsupported selector syntax
            }
          }
        }
        if (matchedFs) {
          const hasViewportUnit = /\d+(?:\.\d+)?(?:vw|vh|vi|vb|vmin|vmax|cqw|cqh|cqi|cqb)\b/i.test(matchedFs);
          const hasRelativeUnit = /\d+(?:\.\d+)?(?:rem|em|%)\b/i.test(matchedFs);
          const hasPx = /\d+(?:\.\d+)?px\b/i.test(matchedFs);
          return {
            authored: matchedFs,
            fluidViewport: hasViewportUnit,
            staticPxLocked: hasPx && !hasRelativeUnit && !hasViewportUnit,
          };
        }
        cur = cur.parentElement;
      }
      return { authored: "", fluidViewport: false, staticPxLocked: false };
    };

    const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const items = [];
    const seen = new Map();

    for (const el of document.querySelectorAll("body *")) {
      if (el.closest('[aria-hidden="true"], .sr, script, style, .map .pane .world')) continue;
      const closedDetails = el.closest("details:not([open])");
      if (closedDetails && !el.closest("summary")) continue;
      if (el.closest("svg") && el.tagName.toLowerCase() !== "text") continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;

      const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
      if (!hasText) continue;

      const target = el.tagName === "INPUT" && el.type === "file" && el.closest("label") ? el.closest("label") : el;
      const rect = target.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;

      const text = el.textContent.trim().slice(0, 40);
      const baseKey = `${describe(el)}|${text}`;
      const occ = (seen.get(baseKey) || 0) + 1;
      seen.set(baseKey, occ);

      const source = shouldProbe ? classifyFontSource(el) : { authored: "", fluidViewport: false, staticPxLocked: false };
      items.push({
        key: `${baseKey}#${occ}`,
        selector: describe(el),
        tag: el.tagName.toLowerCase(),
        inSvg: Boolean(el.closest("svg")),
        text,
        fontSize: parseFloat(style.fontSize),
        authored: source.authored,
        fluidViewport: source.fluidViewport,
        staticPxLocked: source.staticPxLocked,
      });
    }

    return { rootFontSize, items };
  }, probeStaticPx);
}

function evaluateFontScaling(normalSnap, bigSnap) {
  const rootRatio = bigSnap.rootFontSize / normalSnap.rootFontSize;
  const rootPass = rootRatio >= DEFAULTS.bigFontScaleMin && rootRatio <= DEFAULTS.bigFontScaleMax;

  const normalMap = new Map(normalSnap.items.map((item) => [item.key, item]));
  const staticPxElements = [];
  const fluidClampedElements = [];
  let compared = 0;

  for (const bigItem of bigSnap.items) {
    const normalItem = normalMap.get(bigItem.key);
    if (!normalItem || normalItem.fontSize < 9) continue;
    compared++;
    const ratio = bigItem.fontSize / normalItem.fontSize;
    if (ratio < DEFAULTS.staticFontRatioMax) {
      const entry = {
        selector: bigItem.selector,
        inSvg: bigItem.inSvg,
        text: bigItem.text,
        normalPx: Math.round(normalItem.fontSize * 100) / 100,
        bigPx: Math.round(bigItem.fontSize * 100) / 100,
        ratio: Math.round(ratio * 1000) / 1000,
        authored: bigItem.authored || undefined,
      };
      if (bigItem.fluidViewport && !bigItem.staticPxLocked) {
        fluidClampedElements.push(entry);
      } else {
        staticPxElements.push(entry);
      }
    }
  }

  return {
    pass: rootPass && staticPxElements.length === 0,
    rootNormalPx: normalSnap.rootFontSize,
    rootBigPx: bigSnap.rootFontSize,
    rootRatio: Math.round(rootRatio * 1000) / 1000,
    comparedCount: compared,
    nonScalingCount: staticPxElements.length,
    fluidClampedCount: fluidClampedElements.length,
    nonScaling: staticPxElements.slice(0, 15),
    fluidClamped: fluidClampedElements.slice(0, 8),
  };
}

async function checkTextures(page, screen) {
  const results = {};
  const failures = [];

  for (const texture of ["full", "light", "off"]) {
    const data = await page.evaluate(
      ({ value, kind }) => {
        document.documentElement.dataset.texture = value;
        const rootTexture = document.documentElement.dataset.texture;
        const bodyBgImage = getComputedStyle(document.body).backgroundImage;
        const hasGrainUrl = bodyBgImage.includes("url(");
        const pseudoActive = (el, pseudo) => {
          const s = getComputedStyle(el, pseudo);
          return s.content !== "none" && s.display !== "none";
        };

        const checks = {
          datasetMatches: rootTexture === value,
          grainMatches: value === "full" ? hasGrainUrl : !hasGrainUrl,
        };

        const playEl = document.querySelector(".play");
        if (playEl) {
          checks.playInkMatches = pseudoActive(playEl, "::before") === (value === "full");
        }

        const noteHeadings = Array.from(document.querySelectorAll(":is([data-page],.listed) h1"));
        if (noteHeadings.length > 0) {
          checks.stickerHeadings = noteHeadings.every((node) => {
            const s = getComputedStyle(node);
            return s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.boxShadow !== "none";
          });
        }

        if (kind === "menu" || document.querySelector(".home")) {
          const backdrop = document.querySelector(".backdrop");
          const stripFront = document.querySelector(".strip.front");
          const stripGhost = document.querySelector(".strip.ghost");
          const ink = document.querySelector(".plane .ink, .backdrop .ink");
          if (backdrop) {
            checks.menuBackdropMatches = (getComputedStyle(backdrop).display !== "none") === (value !== "off");
          }
          if (stripFront) {
            checks.menuStripFrontMatches = (getComputedStyle(stripFront).display !== "none") === (value !== "off");
          }
          if (stripGhost) {
            // Forms never show it: .gate leaves only the faintest print under the words.
            checks.menuStripGhostMatches = (getComputedStyle(stripGhost).display !== "none") === (value === "full" && !stripGhost.closest(".gate"));
          }
          if (ink) {
            checks.menuInkMatches = (getComputedStyle(ink).display !== "none") === (value === "full");
          }
        }

        if (kind === "tree" || document.querySelector(".map")) {
          const pane = document.querySelector(".pane");
          const wall = document.querySelector(".about .wall");
          const statusStrip = document.querySelector(".strip.status");
          if (pane) {
            checks.treePaneScanlineMatches = pseudoActive(pane, "::after") === (value === "full");
          }
          if (wall && value === "off") {
            checks.treeWallOff = getComputedStyle(wall).display === "none";
          }
          if (statusStrip && value === "off") {
            checks.treeStatusStripOff = getComputedStyle(statusStrip).display === "none";
          }
        }

        return checks;
      },
      { value: texture, kind: screen.kind }
    );

    results[texture] = data;
    for (const [k, ok] of Object.entries(data)) {
      if (!ok) failures.push(`${texture}:${k}`);
    }
  }

  return {
    pass: failures.length === 0,
    failures,
    modes: results,
  };
}

async function checkFontLoadShift(browser, opts) {
  const { screen, origin, viewport, allowedOrigins, fontDelayMs = DEFAULTS.fontDelayMs } = opts;
  const { createIsolatedContext } = require("./playwright.cjs");

  const { context, page, assertCleanIsolation } = await createIsolatedContext(browser, {
    viewport,
    allowedOrigins,
    texture: "full",
    size: "normal",
    motion: "off",
    delayFontsMs: fontDelayMs,
    trackCls: true,
  });

  try {
    const landmarkSelector = "h1, h2, .bar, nav ol a, .instruction, .dock, .about, main > section";
    const snapshotRects = () =>
      page.evaluate((sel) => {
        const list = [];
        const seen = new Map();
        for (const el of document.querySelectorAll(sel)) {
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const id = el.id ? `#${el.id}` : "";
          const cls = typeof el.className === "string" && el.className.trim()
            ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
            : "";
          const base = `${el.tagName.toLowerCase()}${id}${cls}`;
          const n = (seen.get(base) || 0) + 1;
          seen.set(base, n);
          list.push({
            key: `${base}#${n}`,
            x: r.left,
            y: r.top,
            w: r.width,
            h: r.height,
          });
        }
        return list;
      }, landmarkSelector);

    if (screen.kind === "tree") {
      await page.goto(origin + "/", { waitUntil: "domcontentloaded" });
      await page.waitForSelector("h1", { state: "attached", timeout: 6000 });
      await page.evaluate((hashRoute) => {
        location.hash = hashRoute.replace(/^\/?#/, "");
      }, screen.route);
      await page.locator(".map .world .node").first().waitFor({ state: "attached", timeout: 6000 });
    } else {
      await page.goto(origin + screen.route, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("h1", { state: "attached", timeout: 6000 });
    }

    const beforeFonts = await snapshotRects();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await page.waitForTimeout(80);
    const afterFonts = await snapshotRects();

    const cls = await page.evaluate(() => window.__rpnClsState || { total: 0, entries: [] });
    const isolationErrors = await assertCleanIsolation();

    const beforeMap = new Map(beforeFonts.map((item) => [item.key, item]));
    let maxRectDeltaPx = 0;
    const shiftedLandmarks = [];
    for (const after of afterFonts) {
      const before = beforeMap.get(after.key);
      if (!before) continue;
      const dx = Math.abs(after.x - before.x);
      const dy = Math.abs(after.y - before.y);
      const dw = Math.abs(after.w - before.w);
      const dh = Math.abs(after.h - before.h);
      const maxD = Math.max(dx, dy, dw, dh);
      if (maxD > maxRectDeltaPx) maxRectDeltaPx = maxD;
      if (maxD >= 2) {
        shiftedLandmarks.push({
          key: after.key,
          dx: Math.round(dx * 10) / 10,
          dy: Math.round(dy * 10) / 10,
          dw: Math.round(dw * 10) / 10,
          dh: Math.round(dh * 10) / 10,
        });
      }
    }

    const clsTotal = Math.round((cls.total || 0) * 10000) / 10000;
    const pass = clsTotal <= DEFAULTS.clsThreshold && isolationErrors.length === 0;

    return {
      pass,
      clsScore: clsTotal,
      clsEntries: cls.entries.slice(0, 6),
      maxRectDeltaPx: Math.round(maxRectDeltaPx * 10) / 10,
      shiftedLandmarks: shiftedLandmarks.slice(0, 8),
      isolationErrors,
    };
  } finally {
    await context.close();
  }
}

module.exports = {
  waitForScreenReady,
  checkHorizontalOverflow,
  checkClippedElements,
  checkUnreachableControls,
  checkTouchTargets,
  snapshotTextMetrics,
  evaluateFontScaling,
  checkTextures,
  checkFontLoadShift,
};
