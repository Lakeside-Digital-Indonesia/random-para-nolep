/**
 * Accessible name, reduced motion (prefers-reduced-motion + data-motion="off"),
 * dialog presence, and screen reader semantic checks.
 */

async function checkAccessibleNames(page) {
  return page.evaluate(() => {
    const findings = [];
    const checked = [];

    function describeEl(el) {
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : "";
      const cls =
        typeof el.className === "string" && el.className.trim()
          ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
          : "";
      return `${tag}${id}${cls}`;
    }

    function scopeOf(el) {
      const header = el.closest("header");
      return header && header.className.includes("tools") ? "gallery-toolbar" : "app";
    }

    function isVisible(el) {
      if (el.closest("[hidden], [aria-hidden='true']")) return false;
      const s = getComputedStyle(el);
      if (s.display === "none" || s.visibility === "hidden") return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 || r.height > 0 || el.getClientRects().length > 0;
    }

    function getAccessibleName(el) {
      const ariaLabel = (el.getAttribute("aria-label") || "").trim();
      if (ariaLabel) return ariaLabel;

      const labelledBy = (el.getAttribute("aria-labelledby") || "").trim();
      if (labelledBy) {
        const text = labelledBy
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent || "")
          .join(" ")
          .trim();
        if (text) return text;
      }

      if (el.matches("input, select, textarea")) {
        const id = el.getAttribute("id");
        if (id) {
          const label = document.querySelector(`label[for="${CSS.escape(id)}"]`);
          if (label && label.textContent.trim()) return label.textContent.trim();
        }
        const wrap = el.closest("label");
        if (wrap) {
          const clone = wrap.cloneNode(true);
          clone.querySelectorAll("input, select, textarea").forEach((n) => n.remove());
          if (clone.textContent.trim()) return clone.textContent.trim();
        }
        if (el.matches("input[type='submit'], input[type='button'], input[type='reset']") && el.value.trim()) {
          return el.value.trim();
        }
      }

      // Compute visible text + img alt inside buttons/links/summary
      function collectText(node) {
        if (node.nodeType === 3) return node.textContent;
        if (node.nodeType !== 1) return "";
        if (node.getAttribute("aria-hidden") === "true") return "";
        if (node.tagName === "IMG") return node.getAttribute("alt") || "";
        let out = "";
        for (const child of node.childNodes) out += collectText(child);
        return out;
      }

      const content = collectText(el).replace(/\s+/g, " ").trim();
      if (content) return content;

      const title = (el.getAttribute("title") || "").trim();
      if (title) return title;

      return "";
    }

    const controls = document.querySelectorAll(
      "button, a[href], input:not([type='hidden']), select, textarea, summary, [role='button'], [role='link']"
    );

    for (const el of controls) {
      if (!isVisible(el)) continue;
      const name = getAccessibleName(el);
      const target = describeEl(el);
      const scope = scopeOf(el);
      checked.push({ target, scope, name });

      if (!name) {
        findings.push({
          ruleId: "accessible-name-missing",
          impact: "critical",
          category: "accessible-name",
          scope,
          target,
          message: `Interactive ${el.tagName.toLowerCase()} has no accessible name`,
        });
      } else if (/^[\s×✕✖+\-•·./\\|]+$/.test(name)) {
        findings.push({
          ruleId: "accessible-name-meaningless",
          impact: "serious",
          category: "accessible-name",
          scope,
          target,
          message: `Interactive ${el.tagName.toLowerCase()} has non-descriptive symbol-only accessible name "${name}"`,
        });
      }
    }

    return {
      checkedCount: checked.length,
      findings,
    };
  });
}

/**
 * Inspect active CSS transitions and animations under reducedMotion: "reduce"
 * and under data-motion="off".
 */
async function checkReducedMotion(page, modeLabel = "prefers-reduced-motion: reduce") {
  return page.evaluate((label) => {
    const findings = [];
    const subMsClamped = [];

    function parseDurationMs(raw) {
      if (!raw) return [];
      return raw.split(",").map((part) => {
        const v = part.trim();
        if (v.endsWith("ms")) return parseFloat(v) || 0;
        if (v.endsWith("s")) return (parseFloat(v) || 0) * 1000;
        return parseFloat(v) || 0;
      });
    }

    function describeEl(el) {
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : "";
      const cls =
        typeof el.className === "string" && el.className.trim()
          ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
          : "";
      return `${tag}${id}${cls}`;
    }

    function scopeOf(el) {
      const header = el.closest("header");
      return header && header.className.includes("tools") ? "gallery-toolbar" : "app";
    }

    const elements = document.querySelectorAll("*");
    for (const el of elements) {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;

      for (const pseudo of [null, "::before", "::after"]) {
        const ps = pseudo ? getComputedStyle(el, pseudo) : style;
        if (pseudo && ps.content === "none") continue;
        if (ps.display === "none") continue;

        const target = `${describeEl(el)}${pseudo || ""}`;
        const animNames = (ps.animationName || "none").split(",").map((s) => s.trim());
        const animDurs = parseDurationMs(ps.animationDuration);
        const transDurs = parseDurationMs(ps.transitionDuration);
        const transProps = (ps.transitionProperty || "all").split(",").map((s) => s.trim());

        animNames.forEach((name, idx) => {
          if (name === "none") return;
          const dur = animDurs[idx % animDurs.length] ?? 0;
          if (dur > 1) {
            findings.push({
              ruleId: "reduced-motion-animation",
              impact: "serious",
              category: "motion",
              mode: label,
              scope: scopeOf(el),
              target,
              durationMs: dur,
              animationName: name,
              message: `Active CSS animation "${name}" (${dur}ms > 0ms) under ${label}`,
            });
          } else if (dur > 0) {
            subMsClamped.push({ target, kind: "animation", name, durationMs: dur });
          }
        });

        transDurs.forEach((dur, idx) => {
          const prop = transProps[idx % transProps.length] || "all";
          if (prop === "none") return;
          if (dur > 1) {
            findings.push({
              ruleId: "reduced-motion-transition",
              impact: "moderate",
              category: "motion",
              mode: label,
              scope: scopeOf(el),
              target,
              durationMs: dur,
              transitionProperty: prop,
              message: `Active CSS transition (${prop}: ${dur}ms > 0ms) under ${label}`,
            });
          } else if (dur > 0) {
            subMsClamped.push({ target, kind: "transition", property: prop, durationMs: dur });
          }
        });
      }
    }

    return {
      mode: label,
      dataMotion: document.documentElement.dataset.motion || null,
      prefersReducedMotionMatch: matchMedia("(prefers-reduced-motion: reduce)").matches,
      findings,
      subMsClampedCount: subMsClamped.length,
    };
  }, modeLabel);
}

/**
 * Screen reader semantic checks for live regions, state attributes, and form feedback.
 */
async function checkScreenReaderSemantics(page, context = {}) {
  return page.evaluate((ctx) => {
    const findings = [];

    function describeEl(el) {
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : "";
      const cls =
        typeof el.className === "string" && el.className.trim()
          ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
          : "";
      return `${tag}${id}${cls}`;
    }

    function scopeOf(el) {
      const header = el.closest("header");
      return header && header.className.includes("tools") ? "gallery-toolbar" : "app";
    }

    // Check ARIA boolean / token attribute values
    const boolAttrs = ["aria-invalid", "aria-disabled", "aria-pressed", "aria-hidden", "aria-expanded"];
    for (const attr of boolAttrs) {
      for (const el of document.querySelectorAll(`[${attr}]`)) {
        const val = el.getAttribute(attr);
        const allowed =
          attr === "aria-invalid"
            ? ["true", "false", "grammar", "spelling"]
            : attr === "aria-pressed"
              ? ["true", "false", "mixed"]
              : ["true", "false"];
        if (!allowed.includes(val)) {
          findings.push({
            ruleId: "aria-valid-boolean",
            impact: "serious",
            category: "screen-reader",
            scope: scopeOf(el),
            target: describeEl(el),
            message: `Invalid value ${attr}="${val}"`,
          });
        }
      }
    }

    // Check aria-current values
    const validCurrent = new Set(["page", "step", "location", "date", "time", "true", "false"]);
    for (const el of document.querySelectorAll("[aria-current]")) {
      const val = el.getAttribute("aria-current");
      if (!validCurrent.has(val)) {
        findings.push({
          ruleId: "aria-current-valid",
          impact: "serious",
          category: "screen-reader",
          scope: scopeOf(el),
          target: describeEl(el),
          message: `Invalid aria-current="${val}"`,
        });
      }
    }

    // Check form error & busy state expectations in Formulir
    if (ctx.group === "Formulir" && ctx.state === "Salah") {
      const invalid = document.querySelector("[aria-invalid='true']");
      if (!invalid) {
        findings.push({
          ruleId: "sr-form-invalid-missing",
          impact: "serious",
          category: "screen-reader",
          scope: "app",
          target: "form",
          message: "Error state form lacks [aria-invalid='true']",
        });
      } else {
        const desc = invalid.getAttribute("aria-describedby");
        const note = desc ? document.getElementById(desc) : null;
        if (!note || !note.textContent.trim()) {
          findings.push({
            ruleId: "sr-form-error-describedby",
            impact: "serious",
            category: "screen-reader",
            scope: "app",
            target: describeEl(invalid),
            message: "Invalid field lacks non-empty aria-describedby error message",
          });
        }
      }
      const alerts = Array.from(document.querySelectorAll("[role='alert'], [aria-live='assertive']"));
      const hasAlertText = alerts.some((a) => (a.textContent || "").trim().length > 0);
      if (!hasAlertText) {
        findings.push({
          ruleId: "sr-form-alert-missing",
          impact: "serious",
          category: "screen-reader",
          scope: "app",
          target: "form",
          message: "Error state form lacks populated role='alert' or aria-live='assertive' region",
        });
      }
    }

    if (ctx.group === "Formulir" && ctx.state === "Memuat") {
      const busyBtn = document.querySelector("form [aria-disabled='true']");
      if (!busyBtn) {
        findings.push({
          ruleId: "sr-form-busy-missing",
          impact: "moderate",
          category: "screen-reader",
          scope: "app",
          target: "form button",
          message: "Loading form submit button lacks aria-disabled='true'",
        });
      }
    }

    // Check live regions present (informative inventory)
    const liveRegions = Array.from(
      document.querySelectorAll("[role='status'], [role='alert'], [aria-live]")
    ).map((el) => ({
      target: describeEl(el),
      role: el.getAttribute("role"),
      ariaLive: el.getAttribute("aria-live"),
      text: (el.textContent || "").trim().slice(0, 60),
    }));

    return {
      findings,
      liveRegions,
    };
  }, context);
}

module.exports = {
  checkAccessibleNames,
  checkReducedMotion,
  checkScreenReaderSemantics,
};
