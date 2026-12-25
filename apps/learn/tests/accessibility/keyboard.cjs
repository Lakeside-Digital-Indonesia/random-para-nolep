/**
 * Keyboard navigation, focus indicator, Menu arrow navigation,
 * and <dialog> focus trap / restoration / listener leak checks.
 */

async function inspectFocusIndicator(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body || el === document.documentElement) {
      return { focused: false, target: "body" };
    }

    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : "";
    const cls =
      typeof el.className === "string" && el.className.trim()
        ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
        : "";
    const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 35);
    const target = `${tag}${id}${cls}${text ? ` ("${text}")` : ""}`;

    function hasVisibleStyle(node) {
      const s = getComputedStyle(node);
      const outlineW = parseFloat(s.outlineWidth) || 0;
      const outlineVisible =
        s.outlineStyle !== "none" &&
        outlineW > 0 &&
        s.outlineColor !== "rgba(0, 0, 0, 0)" &&
        s.outlineColor !== "transparent";
      const shadowVisible = s.boxShadow && s.boxShadow !== "none";
      return {
        outlineVisible,
        outlineWidth: s.outlineWidth,
        outlineStyle: s.outlineStyle,
        outlineColor: s.outlineColor,
        shadowVisible,
        boxShadow: s.boxShadow,
      };
    }

    const selfStyle = hasVisibleStyle(el);
    let wrapperStyle = null;
    let cur = el.parentElement;
    for (let depth = 0; depth < 2 && cur; depth += 1) {
      const st = hasVisibleStyle(cur);
      if (st.outlineVisible || st.shadowVisible) {
        wrapperStyle = {
          wrapper: cur.tagName.toLowerCase() + (cur.className ? `.${String(cur.className).trim().split(/\s+/)[0]}` : ""),
          ...st,
        };
        break;
      }
      cur = cur.parentElement;
    }

    const visible =
      selfStyle.outlineVisible ||
      selfStyle.shadowVisible ||
      Boolean(wrapperStyle);

    const rect = el.getBoundingClientRect();
    const header = el.closest("header");
    const scope = header && header.className.includes("tools") ? "gallery-toolbar" : "app";

    return {
      focused: true,
      target,
      scope,
      tag,
      visible,
      inViewport: rect.width > 0 && rect.height > 0,
      selfStyle,
      wrapperStyle,
      matchesFocusVisible: el.matches(":focus-visible"),
    };
  });
}

/**
 * Walk Tab and Shift+Tab across the current view, checking focus order,
 * focus indicator visibility, and absence of unintended keyboard traps.
 */
async function checkTabOrderAndFocus(page) {
  const findings = [];
  const tabbable = await page.evaluate(() => {
    const selector =
      "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex='-1'])";
    return Array.from(document.querySelectorAll(selector))
      .filter((el) => {
        if (el.closest("[hidden], [aria-hidden='true']")) return false;
        const s = getComputedStyle(el);
        if (s.display === "none" || s.visibility === "hidden") return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      })
      .map((el) => {
        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : "";
        const cls =
          typeof el.className === "string" && el.className.trim()
            ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
            : "";
        return `${tag}${id}${cls}`;
      });
  });

  await page.evaluate(() => {
    if (document.activeElement && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    document.body.focus();
  });

  const maxSteps = Math.max(25, tabbable.length + 6);
  const forwardPath = [];
  let consecutiveSame = 0;
  let lastTarget = null;

  for (let i = 0; i < maxSteps; i += 1) {
    await page.keyboard.press("Tab");
    const info = await inspectFocusIndicator(page);
    if (!info.focused) {
      // Wrapped out to document/body at end of page
      break;
    }
    if (info.target === lastTarget) {
      consecutiveSame += 1;
      if (consecutiveSame >= 2) {
        findings.push({
          ruleId: "no-keyboard-trap",
          impact: "critical",
          category: "keyboard",
          scope: info.scope,
          target: info.target,
          message: `Focus appears trapped on ${info.target} during Tab navigation`,
        });
        break;
      }
    } else {
      consecutiveSame = 0;
    }
    lastTarget = info.target;

    // Avoid looping infinitely if page cycles cleanly back to first item
    if (forwardPath.length >= tabbable.length && forwardPath[0]?.target === info.target) {
      break;
    }
    forwardPath.push(info);

    if (info.matchesFocusVisible && !info.visible) {
      findings.push({
        ruleId: "focus-visible-indicator",
        impact: "serious",
        category: "keyboard",
        scope: info.scope,
        target: info.target,
        message: `Element matches :focus-visible without visible outline or box-shadow (outline: ${info.selfStyle.outlineWidth} ${info.selfStyle.outlineStyle})`,
      });
    }
  }

  // Verify Shift+Tab moves backward without trapping
  if (forwardPath.length >= 2) {
    const beforeShift = await inspectFocusIndicator(page);
    await page.keyboard.press("Shift+Tab");
    const afterShift = await inspectFocusIndicator(page);
    if (afterShift.focused && afterShift.target === beforeShift.target) {
      findings.push({
        ruleId: "shift-tab-navigation",
        impact: "serious",
        category: "keyboard",
        scope: afterShift.scope,
        target: afterShift.target,
        message: `Shift+Tab did not move focus backward from ${beforeShift.target}`,
      });
    }
  }

  return {
    tabbableCount: tabbable.length,
    visitedCount: forwardPath.length,
    findings,
  };
}

/**
 * Test ArrowDown / ArrowUp / Enter keyboard interaction on #/gaya Menu (MenuExample) or production Menu.
 */
async function checkMenuKeyboard(page) {
  const findings = [];
  const navLinks = page.locator("nav ol a");
  const count = await navLinks.count();
  if (count === 0) {
    return { skipped: true, reason: "No nav ol a links present", findings };
  }

  const firstLink = navLinks.first();
  await firstLink.focus();

  const initialOn = await page.evaluate(() => {
    const active = document.querySelector("nav a[data-on]");
    return active ? active.getAttribute("href") : null;
  });

  await page.keyboard.press("ArrowDown");
  const afterDown = await page.evaluate(() => ({
    focusedHref: document.activeElement?.getAttribute("href") || null,
    dataOnHref: document.querySelector("nav a[data-on]")?.getAttribute("href") || null,
    describedBy: document.activeElement?.getAttribute("aria-describedby") || null,
  }));

  if (count > 1 && afterDown.focusedHref === initialOn) {
    findings.push({
      ruleId: "menu-arrow-down",
      impact: "serious",
      category: "keyboard",
      scope: "app",
      target: "nav ol",
      message: "ArrowDown did not advance focus to the next menu item",
    });
  }
  if (afterDown.describedBy !== "detail") {
    findings.push({
      ruleId: "menu-aria-describedby",
      impact: "moderate",
      category: "keyboard",
      scope: "app",
      target: `nav a[href="${afterDown.focusedHref}"]`,
      message: `Focused active menu link has aria-describedby="${afterDown.describedBy}" instead of "detail"`,
    });
  }

  await page.keyboard.press("ArrowUp");
  const afterUp = await page.evaluate(() => ({
    focusedHref: document.activeElement?.getAttribute("href") || null,
    dataOnHref: document.querySelector("nav a[data-on]")?.getAttribute("href") || null,
  }));

  if (count > 1 && afterUp.focusedHref !== initialOn) {
    findings.push({
      ruleId: "menu-arrow-up",
      impact: "serious",
      category: "keyboard",
      scope: "app",
      target: "nav ol",
      message: `ArrowUp expected to return to ${initialOn}, landed on ${afterUp.focusedHref}`,
    });
  }

  // Test Enter activation in #/gaya (Gallery intercepts link clicks and shows .notice)
  const isGallery = (await page.locator("header strong", { hasText: "Galeri gaya" }).count()) > 0;
  if (isGallery) {
    await page.keyboard.press("Enter");
    const notice = page.locator("button", { hasText: /Tujuan contoh/ });
    const noticeVisible = await notice.isVisible().catch(() => false);
    if (!noticeVisible) {
      findings.push({
        ruleId: "menu-enter-activation",
        impact: "serious",
        category: "keyboard",
        scope: "app",
        target: "nav ol a",
        message: "Pressing Enter on focused menu link did not activate Gallery notice",
      });
    } else {
      await notice.click();
    }
  }

  return {
    skipped: false,
    itemCount: count,
    initialOn,
    afterDown,
    afterUp,
    findings,
  };
}

/**
 * Test <dialog class="settings"> opened via .gear with keyboard:
 * - accessible name, modal state, close button
 * - Tab / Shift+Tab containment inside dialog
 * - window keydown listener leak check (ArrowDown/ArrowUp must not affect Menu behind dialog)
 * - Escape and Selesai focus restoration back to .gear
 */
async function checkSettingsDialogTrapAndRestore(page) {
  const findings = [];
  const gear = page.locator(".gear");
  if ((await gear.count()) === 0) {
    return { skipped: true, reason: "No .gear trigger found", findings };
  }

  // Capture menu state before opening dialog if a menu exists
  const menuBefore = await page.evaluate(() => {
    const on = document.querySelector("nav a[data-on]");
    return on ? on.getAttribute("href") : null;
  });

  // Open via keyboard
  await gear.focus();
  await page.keyboard.press("Enter");

  const dialog = page.locator("dialog.settings");
  const isOpen = await dialog.evaluate((el) => el.open).catch(() => false);
  if (!isOpen) {
    findings.push({
      ruleId: "dialog-keyboard-open",
      impact: "critical",
      category: "dialog",
      scope: "app",
      target: ".gear -> dialog.settings",
      message: "Pressing Enter on .gear did not open dialog.settings",
    });
    return { skipped: false, opened: false, findings };
  }

  const dialogMeta = await page.evaluate(() => {
    const d = document.querySelector("dialog.settings");
    if (!d) return null;
    const ariaLabel = (d.getAttribute("aria-label") || "").trim();
    const labelledId = (d.getAttribute("aria-labelledby") || "").trim();
    const labelledEl = labelledId ? document.getElementById(labelledId) : null;
    const accessibleName = ariaLabel || (labelledEl ? labelledEl.textContent.trim() : "");
    const isModal = d.matches(":modal");
    const buttons = Array.from(d.querySelectorAll("button, a[href], input, select, textarea"));
    return {
      accessibleName,
      isModal,
      focusableCount: buttons.length,
      activeInsideDialog: d.contains(document.activeElement),
      activeTag: document.activeElement ? document.activeElement.tagName.toLowerCase() : null,
    };
  });

  if (!dialogMeta.accessibleName) {
    findings.push({
      ruleId: "dialog-accessible-name",
      impact: "serious",
      category: "dialog",
      scope: "app",
      target: "dialog.settings",
      message: "<dialog> has no accessible name via aria-label or aria-labelledby",
    });
  }
  if (!dialogMeta.isModal) {
    findings.push({
      ruleId: "dialog-modal-state",
      impact: "serious",
      category: "dialog",
      scope: "app",
      target: "dialog.settings",
      message: "<dialog> is open but does not match :modal (showModal() not used)",
    });
  }

  // Tab & Shift+Tab containment inside dialog
  // Native <dialog>.showModal() makes background DOM inert, while Chromium Tab may pass
  // through browser UI chrome (reported as document.body) for 1 step before cycling back in.
  let escapedToBackgroundTab = false;
  let chromeStepsTab = 0;
  for (let i = 0; i < dialogMeta.focusableCount + 3; i += 1) {
    await page.keyboard.press("Tab");
    const state = await page.evaluate(() => {
      const d = document.querySelector("dialog.settings");
      const a = document.activeElement;
      return {
        inside: Boolean(d && d.contains(a)),
        isRootFallback: a === document.body || a === document.documentElement || a === null,
        target: a ? a.tagName.toLowerCase() + (a.className ? `.${String(a.className).trim().split(/\s+/)[0]}` : "") : "null",
      };
    });
    if (!state.inside) {
      if (state.isRootFallback && chromeStepsTab === 0) {
        chromeStepsTab += 1;
        continue;
      }
      escapedToBackgroundTab = state.target;
      break;
    }
    chromeStepsTab = 0;
  }
  if (escapedToBackgroundTab) {
    findings.push({
      ruleId: "dialog-focus-trap-tab",
      impact: "critical",
      category: "dialog",
      scope: "app",
      target: "dialog.settings",
      message: `Tab escaped outside open modal dialog.settings to ${escapedToBackgroundTab}`,
    });
  }

  let escapedToBackgroundShiftTab = false;
  let chromeStepsShift = 0;
  for (let i = 0; i < dialogMeta.focusableCount + 3; i += 1) {
    await page.keyboard.press("Shift+Tab");
    const state = await page.evaluate(() => {
      const d = document.querySelector("dialog.settings");
      const a = document.activeElement;
      return {
        inside: Boolean(d && d.contains(a)),
        isRootFallback: a === document.body || a === document.documentElement || a === null,
        target: a ? a.tagName.toLowerCase() + (a.className ? `.${String(a.className).trim().split(/\s+/)[0]}` : "") : "null",
      };
    });
    if (!state.inside) {
      if (state.isRootFallback && chromeStepsShift === 0) {
        chromeStepsShift += 1;
        continue;
      }
      escapedToBackgroundShiftTab = state.target;
      break;
    }
    chromeStepsShift = 0;
  }
  if (escapedToBackgroundShiftTab) {
    findings.push({
      ruleId: "dialog-focus-trap-shift-tab",
      impact: "critical",
      category: "dialog",
      scope: "app",
      target: "dialog.settings",
      message: `Shift+Tab escaped outside open modal dialog.settings to ${escapedToBackgroundShiftTab}`,
    });
  }

  // Check global window keydown listener leak (e.g. MenuView ArrowDown/ArrowUp) while focus is inside dialog
  if (menuBefore !== null) {
    await page.evaluate(() => {
      const btn = document.querySelector("dialog.settings button");
      if (btn instanceof HTMLElement) btn.focus();
    });
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    const menuDuring = await page.evaluate(() => {
      const on = document.querySelector("nav a[data-on]");
      return {
        onHref: on ? on.getAttribute("href") : null,
        activeInsideDialog: Boolean(document.querySelector("dialog.settings")?.contains(document.activeElement)),
      };
    });
    if (menuDuring.onHref !== menuBefore || !menuDuring.activeInsideDialog) {
      findings.push({
        ruleId: "dialog-keydown-leak",
        impact: "serious",
        category: "dialog",
        scope: "app",
        target: "dialog.settings",
        message: `Global window keydown leaked while dialog was open (menu changed ${menuBefore} -> ${menuDuring.onHref}, activeInsideDialog=${menuDuring.activeInsideDialog})`,
      });
    }
  }

  // Verify background page interactive elements cannot receive programmatic focus while modal is open
  const backgroundFocused = await page.evaluate(() => {
    const candidate = document.querySelector("header.tools a, nav a, main a, main button");
    if (!candidate || !(candidate instanceof HTMLElement)) return null;
    candidate.focus();
    const d = document.querySelector("dialog.settings");
    const leaked = d && !d.contains(document.activeElement) && document.activeElement === candidate
      ? candidate.tagName.toLowerCase()
      : null;
    // Restore focus to a dialog control before testing Escape restoration
    const firstBtn = d?.querySelector("button");
    if (firstBtn instanceof HTMLElement) firstBtn.focus();
    return leaked;
  });
  if (backgroundFocused) {
    findings.push({
      ruleId: "dialog-background-inert",
      impact: "critical",
      category: "dialog",
      scope: "app",
      target: "dialog.settings",
      message: `Background element (${backgroundFocused}) accepted focus while modal dialog.settings was open`,
    });
  }

  // Close with Escape and check focus restoration to .gear
  await page.keyboard.press("Escape");
  const afterEscape = await page.evaluate(() => ({
    open: Boolean(document.querySelector("dialog.settings")?.open),
    activeIsGear: document.activeElement?.classList.contains("gear") || false,
    activeTag: document.activeElement?.tagName.toLowerCase() || null,
  }));

  if (afterEscape.open) {
    findings.push({
      ruleId: "dialog-escape-close",
      impact: "serious",
      category: "dialog",
      scope: "app",
      target: "dialog.settings",
      message: "Pressing Escape did not close dialog.settings",
    });
  } else if (!afterEscape.activeIsGear) {
    findings.push({
      ruleId: "dialog-focus-restore-escape",
      impact: "serious",
      category: "dialog",
      scope: "app",
      target: ".gear",
      message: `Focus did not return to .gear after closing dialog via Escape (active: ${afterEscape.activeTag})`,
    });
  }

  // Re-open with keyboard and close via "Selesai" button
  await gear.focus();
  await page.keyboard.press("Enter");
  const doneBtn = dialog.getByRole("button", { name: "Selesai" });
  await doneBtn.focus();
  await page.keyboard.press("Enter");

  const afterDone = await page.evaluate(() => ({
    open: Boolean(document.querySelector("dialog.settings")?.open),
    activeIsGear: document.activeElement?.classList.contains("gear") || false,
    activeTag: document.activeElement?.tagName.toLowerCase() || null,
  }));

  if (afterDone.open) {
    findings.push({
      ruleId: "dialog-close-button",
      impact: "serious",
      category: "dialog",
      scope: "app",
      target: "dialog.settings button.go",
      message: "Activating Selesai button did not close dialog.settings",
    });
  } else if (!afterDone.activeIsGear) {
    findings.push({
      ruleId: "dialog-focus-restore-button",
      impact: "serious",
      category: "dialog",
      scope: "app",
      target: ".gear",
      message: `Focus did not return to .gear after closing dialog via Selesai button (active: ${afterDone.activeTag})`,
    });
  }

  return {
    skipped: false,
    opened: true,
    dialogMeta,
    nativeChromeCycle: chromeStepsTab > 0 || chromeStepsShift > 0,
    afterEscape,
    afterDone,
    findings,
  };
}

module.exports = {
  checkTabOrderAndFocus,
  checkMenuKeyboard,
  checkSettingsDialogTrapAndRestore,
};
