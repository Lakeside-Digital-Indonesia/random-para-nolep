/**
 * WCAG 2.1 AA color contrast checker with alpha compositing over ancestors.
 * Marks elements with gradients, background images, canvas, or mix-blend-mode as `needs-manual-review`.
 */
async function checkColorContrast(page) {
  return page.evaluate(() => {
    document.querySelectorAll("[data-contrast-check]").forEach((el) => el.removeAttribute("data-contrast-check"));
    const findings = [];
    const manualReview = [];
    const checked = [];

    function describeEl(el) {
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : "";
      const cls =
        typeof el.className === "string" && el.className.trim()
          ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
          : "";
      const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 35);
      return `${tag}${id}${cls}${text ? ` ("${text}")` : ""}`;
    }

    function scopeOf(el) {
      const header = el.closest("header");
      return header && header.className.includes("tools") ? "gallery-toolbar" : "app";
    }

    function parseColor(str) {
      if (!str || str === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
      const m = str.match(/rgba?\(([^)]+)\)/i);
      if (!m) return null;
      const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      if (parts.length < 3 || parts.some(Number.isNaN)) return null;
      return {
        r: parts[0],
        g: parts[1],
        b: parts[2],
        a: parts.length >= 4 ? parts[3] : 1,
      };
    }

    function blendOver(fg, bg) {
      const a = fg.a + bg.a * (1 - fg.a);
      if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
      return {
        r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
        g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
        b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
        a,
      };
    }

    function relativeLuminance({ r, g, b }) {
      const toLinear = (c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    }

    function contrastRatio(c1, c2) {
      const l1 = relativeLuminance(c1);
      const l2 = relativeLuminance(c2);
      const hi = Math.max(l1, l2);
      const lo = Math.min(l1, l2);
      return (hi + 0.05) / (lo + 0.05);
    }

    function isVisiblyRendered(el) {
      if (el.closest("[hidden], [aria-hidden='true']")) return false;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return false;
      if (Number(style.opacity) === 0) return false;
      if (el.classList.contains("sr")) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 && rect.height <= 1 && style.overflow === "hidden") return false;
      return rect.width > 0 && rect.height > 0;
    }

    function resolveEffectiveBackground(el) {
      const layers = [];
      const manualReasons = new Set();
      let cur = el;
      let effectiveOpacity = 1;

      while (cur && cur.nodeType === 1) {
        const style = getComputedStyle(cur);
        effectiveOpacity *= Number(style.opacity || 1);

        if (style.mixBlendMode && style.mixBlendMode !== "normal") {
          manualReasons.add(`mix-blend-mode:${style.mixBlendMode} on ${cur.tagName.toLowerCase()}`);
        }
        if (style.backdropFilter && style.backdropFilter !== "none") {
          manualReasons.add(`backdrop-filter on ${cur.tagName.toLowerCase()}`);
        }
        const bgImg = style.backgroundImage;
        if (bgImg && bgImg !== "none") {
          if (/gradient\(/i.test(bgImg)) {
            manualReasons.add(`gradient background on ${cur.tagName.toLowerCase()}`);
          } else if (/url\(/i.test(bgImg)) {
            manualReasons.add(`image background on ${cur.tagName.toLowerCase()}`);
          }
        }

        const bg = parseColor(style.backgroundColor);
        if (bg && bg.a > 0) {
          layers.push({ color: bg, opacity: Number(style.opacity || 1) });
          if (bg.a >= 0.999 && Number(style.opacity || 1) >= 0.999 && manualReasons.size === 0) {
            break;
          }
        }

        // Check ::after / ::before pseudo-element backdrops (e.g., .home nav li a[data-on]::after)
        for (const pseudo of ["::after", "::before"]) {
          const ps = getComputedStyle(cur, pseudo);
          if (!ps || ps.content === "none" || ps.display === "none") continue;
          if (ps.position !== "absolute" && ps.position !== "fixed") continue;
          const z = parseInt(ps.zIndex, 10);
          if (Number.isNaN(z) || z >= 0) continue;
          const pBgImg = ps.backgroundImage;
          if (pBgImg && pBgImg !== "none") {
            if (/gradient\(/i.test(pBgImg)) {
              manualReasons.add(`gradient background on ${cur.tagName.toLowerCase()}${pseudo}`);
            } else if (/url\(/i.test(pBgImg)) {
              manualReasons.add(`image background on ${cur.tagName.toLowerCase()}${pseudo}`);
            }
          }
          const pBg = parseColor(ps.backgroundColor);
          if (pBg && pBg.a > 0) {
            layers.push({ color: pBg, opacity: Number(ps.opacity || 1) * Number(style.opacity || 1) });
            if (pBg.a >= 0.999 && Number(ps.opacity || 1) >= 0.999 && manualReasons.size === 0) {
              break;
            }
          }
        }
        if (layers.length > 0) {
          const top = layers[layers.length - 1];
          if (top.color.a >= 0.999 && top.opacity >= 0.999 && manualReasons.size === 0) {
            break;
          }
        }
        cur = cur.parentElement;
      }

      // Check if positioned over a canvas or non-hidden svg/img backdrop sibling
      const rect = el.getBoundingClientRect();
      for (const media of document.querySelectorAll("canvas, img")) {
        if (media.contains(el) || el.contains(media)) continue;
        if (getComputedStyle(media).display === "none") continue;
        const mRect = media.getBoundingClientRect();
        const overlaps =
          rect.left < mRect.right &&
          rect.right > mRect.left &&
          rect.top < mRect.bottom &&
          rect.bottom > mRect.top;
        if (overlaps && media.tagName === "CANVAS") {
          manualReasons.add("overlaps <canvas>");
        }
      }

      // Composite from deepest ancestor up; default canvas base if still transparent
      let composite = { r: 255, g: 255, b: 255, a: 1 };
      const htmlBg = parseColor(getComputedStyle(document.documentElement).backgroundColor);
      const bodyBg = parseColor(getComputedStyle(document.body).backgroundColor);
      if (htmlBg && htmlBg.a > 0) composite = blendOver(htmlBg, composite);
      if (bodyBg && bodyBg.a > 0) composite = blendOver(bodyBg, composite);

      for (let i = layers.length - 1; i >= 0; i--) {
        const layer = layers[i];
        const adjusted = { ...layer.color, a: layer.color.a * layer.opacity };
        composite = blendOver(adjusted, composite);
      }

      return {
        bg: composite,
        effectiveOpacity,
        manualReasons: Array.from(manualReasons),
      };
    }

    // Check elements that directly contain visible text nodes or form controls
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    const seen = new Set();
    let node;
    while ((node = walker.nextNode())) {
      if (seen.has(node)) continue;
      if (!isVisiblyRendered(node)) continue;

      const hasDirectText = Array.from(node.childNodes).some(
        (child) => child.nodeType === 3 && child.textContent.trim().length > 0
      );
      const isControl = /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(node.tagName);
      if (!hasDirectText && !isControl) continue;

      seen.add(node);
      const style = getComputedStyle(node);
      const fgRaw = parseColor(style.color);
      if (!fgRaw) continue;

      const { bg, effectiveOpacity, manualReasons } = resolveEffectiveBackground(node);

      if (manualReasons.length > 0) {
        node.dataset.contrastCheck = String(manualReview.length);
        manualReview.push({
          ruleId: "color-contrast-manual",
          status: "needs-manual-review",
          scope: scopeOf(node),
          target: describeEl(node),
          reasons: manualReasons,
        });
        continue;
      }

      const fgEffective = blendOver(
        { ...fgRaw, a: fgRaw.a * effectiveOpacity },
        bg
      );
      const ratio = contrastRatio(fgEffective, bg);
      const fontSize = parseFloat(style.fontSize) || 16;
      const fontWeight = parseInt(style.fontWeight, 10) || 400;
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const required = isLarge ? 3.0 : 4.5;

      const entry = {
        target: describeEl(node),
        scope: scopeOf(node),
        ratio: Number(ratio.toFixed(2)),
        required,
        fontSize,
        fontWeight,
        fg: `rgb(${Math.round(fgEffective.r)}, ${Math.round(fgEffective.g)}, ${Math.round(fgEffective.b)})`,
        bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`,
      };
      checked.push(entry);

      if (ratio < required) {
        findings.push({
          ruleId: "color-contrast",
          impact: "serious",
          category: "contrast",
          scope: entry.scope,
          target: entry.target,
          message: `Contrast ratio ${entry.ratio}:1 is below WCAG AA ${required}:1 (fg ${entry.fg} on bg ${entry.bg}, ${fontSize}px w${fontWeight})`,
          ...entry,
        });
      }
    }

    // Check UI component borders/boundaries for visible interactive inputs/selects/buttons lacking fill contrast
    for (const ctrl of document.querySelectorAll("input, select, textarea")) {
      if (!isVisiblyRendered(ctrl)) continue;
      const style = getComputedStyle(ctrl);
      const { bg, manualReasons } = resolveEffectiveBackground(ctrl.parentElement || ctrl);
      if (manualReasons.length > 0) continue;

      const ctrlBg = parseColor(style.backgroundColor);
      const borderColor = parseColor(style.borderTopColor);
      const borderWidth = parseFloat(style.borderTopWidth) || 0;
      const ctrlBgEffective = ctrlBg ? blendOver(ctrlBg, bg) : bg;
      const bgDiff = contrastRatio(ctrlBgEffective, bg);

      if (bgDiff < 3.0 && borderWidth > 0 && borderColor) {
        const borderEffective = blendOver(borderColor, bg);
        const borderRatio = contrastRatio(borderEffective, bg);
        if (borderRatio < 3.0) {
          findings.push({
            ruleId: "non-text-contrast",
            impact: "serious",
            category: "contrast",
            scope: scopeOf(ctrl),
            target: describeEl(ctrl),
            message: `Control boundary contrast ${borderRatio.toFixed(2)}:1 is below WCAG AA 3:1`,
          });
        }
      }
    }

    return {
      findings,
      manualReview,
      checkedCount: checked.length,
    };
  });
}

module.exports = { checkColorContrast };
