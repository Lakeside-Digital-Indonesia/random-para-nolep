const fs = require("node:fs");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

/** axe-core, then the few things about structure that it does not look at. A page axe cannot read is a failed test. */
async function runAxeAndBuiltin(page, context = {}) {
  await page.evaluate(AXE);
  const raw = await page.evaluate(() => window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } }));
  return {
    axe: { violations: raw.violations, passesCount: raw.passes.length },
    builtinFindings: await runBuiltinDomChecks(page, context),
  };
}

/**
 * Built-in WCAG/DOM/ARIA checks equivalent to core axe-core rules:
 * landmarks, heading hierarchy, duplicate IDs, form labels, image alt & decorative SVGs,
 * valid ARIA attributes/references, and role semantics.
 */
async function runBuiltinDomChecks(page) {
  return page.evaluate(() => {
    const findings = [];

    function describeEl(el) {
      if (!el || el.nodeType !== 1) return "";
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : "";
      const cls =
        typeof el.className === "string" && el.className.trim()
          ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
          : "";
      const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
      return `${tag}${id}${cls}${text ? ` ("${text}")` : ""}`;
    }

    function scopeOf(el) {
      return el.closest("header") && el.closest("header").className.includes("tools")
        ? "gallery-toolbar"
        : "app";
    }

    function isVisible(el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.closest("[hidden], [aria-hidden='true']")) return false;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 || rect.height > 0 || el.getClientRects().length > 0;
    }

    function push(ruleId, impact, message, el, extra = {}) {
      findings.push({
        ruleId,
        impact,
        category: "dom-aria",
        scope: el ? scopeOf(el) : "document",
        target: el ? describeEl(el) : "document",
        message,
        ...extra,
      });
    }

    // 1. Document language & title
    const lang = (document.documentElement.getAttribute("lang") || "").trim();
    if (!lang) {
      push("html-has-lang", "serious", "<html> missing non-empty lang attribute", document.documentElement);
    }
    if (!document.title || !document.title.trim()) {
      push("document-title", "serious", "Document missing non-empty <title>", document.head);
    }

    // 2. Duplicate IDs
    const idMap = new Map();
    for (const el of document.querySelectorAll("[id]")) {
      const id = el.getAttribute("id");
      if (!id) continue;
      if (!idMap.has(id)) idMap.set(id, []);
      idMap.get(id).push(el);
    }
    for (const [id, els] of idMap.entries()) {
      if (els.length > 1) {
        push(
          "duplicate-id",
          "serious",
          `Duplicate id="${id}" found ${els.length} times`,
          els[1],
          { count: els.length }
        );
      }
    }

    // 3. Landmarks
    const mains = Array.from(document.querySelectorAll("main, [role='main']")).filter(isVisible);
    if (mains.length === 0) {
      push("landmark-one-main", "moderate", "Page has no visible <main> landmark", document.body);
    } else if (mains.length > 1) {
      push("landmark-no-duplicate-main", "moderate", `Page has ${mains.length} visible <main> landmarks`, mains[1]);
    }

    const navs = Array.from(document.querySelectorAll("nav, [role='navigation']")).filter(isVisible);
    if (navs.length > 1) {
      for (const nav of navs) {
        if (!nav.getAttribute("aria-label") && !nav.getAttribute("aria-labelledby")) {
          push(
            "landmark-unique",
            "moderate",
            "Multiple <nav> landmarks present without unique aria-label/aria-labelledby",
            nav
          );
        }
      }
    }

    // 4. Heading hierarchy
    const headings = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6, [role='heading']")).filter(isVisible);
    let h1Count = 0;
    let prevLevel = 0;
    for (const h of headings) {
      const tagLevel = /^H[1-6]$/.test(h.tagName)
        ? Number(h.tagName[1])
        : Number(h.getAttribute("aria-level") || 2);
      const text = (h.textContent || "").trim();
      if (!text) {
        push("empty-heading", "minor", "Visible heading has no text content", h);
      }
      if (tagLevel === 1) h1Count += 1;
      if (prevLevel > 0 && tagLevel > prevLevel + 1) {
        push(
          "heading-order",
          "moderate",
          `Heading level skipped from h${prevLevel} to h${tagLevel}`,
          h
        );
      }
      prevLevel = tagLevel;
    }
    if (h1Count === 0) {
      push("page-has-heading-one", "moderate", "Page has no visible <h1> heading", document.body);
    } else if (h1Count > 1) {
      push("multiple-h1", "minor", `Page has ${h1Count} visible <h1> headings`, headings.find((h) => h.tagName === "H1"));
    }

    // 5. Form labels
    const formControls = Array.from(
      document.querySelectorAll("input:not([type='hidden']):not([type='submit']):not([type='button']):not([type='reset']), select, textarea")
    ).filter(isVisible);

    for (const ctrl of formControls) {
      const id = ctrl.getAttribute("id");
      const explicitLabel = id ? document.querySelector(`label[for="${CSS.escape(id)}"]`) : null;
      const wrappingLabel = ctrl.closest("label");
      const ariaLabel = (ctrl.getAttribute("aria-label") || "").trim();
      const ariaLabelledBy = (ctrl.getAttribute("aria-labelledby") || "").trim();
      const title = (ctrl.getAttribute("title") || "").trim();
      const hasLabelledBy =
        ariaLabelledBy &&
        ariaLabelledBy.split(/\s+/).some((ref) => {
          const target = document.getElementById(ref);
          return target && (target.textContent || "").trim().length > 0;
        });

      const hasExplicitText = explicitLabel && (explicitLabel.textContent || "").trim().length > 0;
      const hasWrapText = wrappingLabel && (wrappingLabel.textContent || "").trim().length > 0;

      if (!hasExplicitText && !hasWrapText && !ariaLabel && !hasLabelledBy && !title) {
        push("label", "critical", "Form control lacks an accessible label", ctrl);
      }
    }

    // 6. Image alt & SVG decorative hygiene
    for (const img of document.querySelectorAll("img")) {
      if (!isVisible(img)) continue;
      if (!img.hasAttribute("alt")) {
        push("image-alt", "critical", "<img> element is missing an alt attribute", img);
      }
    }

    for (const svg of document.querySelectorAll("svg")) {
      if (svg.closest("[aria-hidden='true']")) continue;
      const style = getComputedStyle(svg);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const ariaHidden = svg.getAttribute("aria-hidden") === "true";
      const role = svg.getAttribute("role");
      const hasName =
        Boolean((svg.getAttribute("aria-label") || "").trim()) ||
        Boolean((svg.getAttribute("aria-labelledby") || "").trim()) ||
        Boolean(svg.querySelector("title")?.textContent?.trim());
      if (!ariaHidden && role !== "presentation" && role !== "none" && !hasName) {
        push(
          "svg-img-alt",
          "serious",
          "Visible <svg> is neither aria-hidden='true'/presentation nor given an accessible name",
          svg
        );
      }
    }

    // 7. ARIA attribute references & role semantics
    const validRoles = new Set([
      "alert", "alertdialog", "application", "article", "banner", "button", "cell", "checkbox",
      "columnheader", "combobox", "complementary", "contentinfo", "definition", "dialog",
      "directory", "document", "feed", "figure", "form", "grid", "gridcell", "group",
      "heading", "img", "link", "list", "listbox", "listitem", "log", "main", "marquee",
      "math", "menu", "menubar", "menuitem", "menuitemcheckbox", "menuitemradio", "navigation",
      "none", "note", "option", "presentation", "progressbar", "radio", "radiogroup",
      "region", "row", "rowgroup", "rowheader", "scrollbar", "search", "searchbox",
      "separator", "slider", "spinbutton", "status", "switch", "tab", "table", "tablist",
      "tabpanel", "term", "textbox", "timer", "toolbar", "tooltip", "tree", "treegrid", "treeitem",
    ]);

    for (const el of document.querySelectorAll("[role]")) {
      const roles = (el.getAttribute("role") || "").trim().split(/\s+/).filter(Boolean);
      for (const r of roles) {
        if (!validRoles.has(r)) {
          push("aria-roles", "serious", `Invalid ARIA role="${r}"`, el);
        }
      }
    }

    for (const attr of ["aria-labelledby", "aria-describedby", "aria-controls", "aria-owns"]) {
      for (const el of document.querySelectorAll(`[${attr}]`)) {
        const refs = (el.getAttribute(attr) || "").trim().split(/\s+/).filter(Boolean);
        for (const ref of refs) {
          if (!document.getElementById(ref)) {
            push(
              "aria-valid-attr-value",
              "serious",
              `${attr} references missing element id="${ref}"`,
              el
            );
          }
        }
      }
    }

    // Focusable element inside aria-hidden="true"
    for (const el of document.querySelectorAll("[aria-hidden='true']")) {
      const focusable = el.querySelector(
        "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
      );
      if (focusable && getComputedStyle(focusable).display !== "none") {
        push(
          "aria-hidden-focus",
          "serious",
          "aria-hidden='true' container holds a focusable descendant",
          focusable
        );
      }
    }

    return findings;
  });
}

module.exports = {
  runAxeAndBuiltin,
  runBuiltinDomChecks,
};
