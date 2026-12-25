import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Backdrop as SideBackdrop, Side as LegacySide, Steps as SideSteps } from "../../Side";
import { Barcode as LegacyBarcode, Machine as LegacyMachine, Strip as LegacyStrip, Wall as LegacyWall } from "../../Vectors";
import { Backdrop, Barcode, Machine, Side, Steps, Strip, Wall } from "./index";

/** Collects text segments not covered by an ancestor with aria-hidden="true". */
function exposedTextNodes(html: string): string[] {
  const tokens = html.match(/<\/?[a-zA-Z][^>]*>|[^<]+/g) ?? [];
  const stack: boolean[] = [];
  const exposed: string[] = [];
  const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

  for (const token of tokens) {
    if (token.startsWith("</")) {
      stack.pop();
      continue;
    }
    if (token.startsWith("<")) {
      const match = token.match(/^<([a-zA-Z][\w-]*)/);
      if (!match) continue;
      const tag = match[1]!.toLowerCase();
      const selfClosing = token.endsWith("/>") || voidTags.has(tag);
      const hidden = /aria-hidden="true"/.test(token);
      if (!selfClosing) {
        stack.push((stack[stack.length - 1] ?? false) || hidden);
      }
      continue;
    }
    const text = token.trim();
    if (!text) continue;
    if (!(stack[stack.length - 1] ?? false)) {
      exposed.push(text);
    }
  }
  return exposed;
}

describe("ui/art Strip accessibility", () => {
  test("says its words once, without the slashes between them", () => {
    const html = renderToStaticMarkup(createElement(Strip, { className: "status", text: "Dasar 2/5 /// Web 0/3" }));
    expect(exposedTextNodes(html)).toEqual(["Dasar 2/5, Web 0/3"]);
    // Outside the strip, which texture off hides.
    expect(html.indexOf("Dasar 2/5, Web 0/3")).toBeLessThan(html.indexOf('class="strip'));
  });

  test("the strips beside the cat add nothing to what the box already says", () => {
    const html = renderToStaticMarkup(createElement(Side, { name: "a", mark: "01", pose: "sapa", tape: { front: "Judul", back: "Tentang" }, children: "Judul" }));
    expect(exposedTextNodes(html)).toEqual(["Judul"]);
  });

  test("a strip without words is not drawn", () => {
    const html = renderToStaticMarkup(createElement(Side, { name: "a", mark: "01", pose: "sapa", tape: { front: "Judul" }, children: "Isi" }));
    expect(html).toContain('class="strip front"');
    expect(html).not.toContain('class="strip back"');
  });

  test("checker fails when decorative loop copies are not aria-hidden", () => {
    const brokenHtml = '<div class="strip status"><div>Dasar web 2/5</div><p><span>Dasar web 2/5 /// </span><span>Dasar web 2/5 /// </span></p></div>';
    expect(exposedTextNodes(brokenHtml).length).toBeGreaterThan(1);
    expect(() => expect(exposedTextNodes(brokenHtml)).toEqual(["Dasar web 2/5"])).toThrow();
  });

  test("Backdrop keeps its decorative watermark strip hidden from screen readers", () => {
    const html = renderToStaticMarkup(createElement(Backdrop, { word: "01" }));
    expect(exposedTextNodes(html)).toEqual([]);
  });
});

describe("ui/art decorative pieces and re-exports", () => {
  test("Wall, Barcode, Machine and Steps stay aria-hidden", () => {
    expect(exposedTextNodes(renderToStaticMarkup(createElement(Wall, { lights: true })))).toEqual([]);
    expect(exposedTextNodes(renderToStaticMarkup(createElement(Barcode, { label: "DASAR-01" })))).toEqual([]);
    expect(exposedTextNodes(renderToStaticMarkup(createElement(Machine)))).toEqual([]);
    expect(exposedTextNodes(renderToStaticMarkup(createElement(Steps, { at: 3, of: 8 })))).toEqual([]);
  });

  test("Vectors and Side re-export exact ui/art references", () => {
    expect(LegacyMachine).toBe(Machine);
    expect(LegacyBarcode).toBe(Barcode);
    expect(LegacyWall).toBe(Wall);
    expect(LegacyStrip).toBe(Strip);
    expect(LegacySide).toBe(Side);
    expect(SideBackdrop).toBe(Backdrop);
    expect(SideSteps).toBe(Steps);
  });
});
