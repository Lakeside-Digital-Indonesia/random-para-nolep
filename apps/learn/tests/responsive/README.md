# Responsive Regression Harness (`apps/learn/tests/responsive`)

Automated responsive, scaling, texture, font-load CLS, and screenshot regression suite for `@rpn/learn`, built on `playwright-core` and following the isolation patterns from D01 (`packages/design/tokens/check.cjs`) and D08 (`apps/learn/src/dev/check-gallery.cjs`).

## Structure

- `config.cjs` — Default viewports (`1395x700`, `942x472`, `360x740`, `320x568`, `568x320`), screen presets (`gallery`, `menu`, `notes`, `lesson`, `tree`), thresholds, and CLI argument parsing.
- `playwright.cjs` — isolated browser contexts that abort `/api` and external origins and mock `localStorage` read-only for `rpn.learn.settings.v1` only.
- `checks.cjs` — Modular checks for:
  1. Horizontal overflow (`scrollWidth > innerWidth`)
  2. Unintentionally clipped text/interactive elements (ignoring `aria-hidden`, `.sr`, decorative strips/backdrops, and pan/zoom map `.world`)
  3. Unreachable interactive controls (out-of-bounds or occluded by non-`pointer-events: none` overlays)
  4. Touch targets `< 44x44px` on touch viewports (excluding inline prose links)
  5. Font scaling (`data-size="normal"` vs `data-size="big"` 118%, including static `px` element detection + layout re-checks)
  6. Texture modes (`full`, `light`, `off`) on target screens
  7. Delayed font-load layout shift (`PerformanceObserver` CLS + landmark `getBoundingClientRect` deltas)
- `compare.cjs` — Zero-dependency PNG screenshot comparison (SHA-256 fast-path + Chromium `<canvas>` RGBA pixel diff + highlight diff PNG generation).
- `run.cjs` — CLI entrypoint outputting structured console summary + `report.json` + screenshots.

## Usage

Start dev (`#/gaya`) and/or production preview servers (default ports `4610` and `4611`), then run:

```bash
# Strict mode (exits 1 if any check fails)
node apps/learn/tests/responsive/run.cjs --out /tmp/rpn-f04a-out

# Report-only mode (exits 0 while reporting baseline findings)
node apps/learn/tests/responsive/run.cjs --report-only --out /tmp/rpn-f04a-out

# Target specific screens/routes or ports (e.g. for V01 verification)
node apps/learn/tests/responsive/run.cjs \
  --dev-port 4610 \
  --prod-port 4611 \
  --screens menu,notes,lesson,tree \
  --routes /#/isi,/#/jarak \
  --viewports 1395x700,360x740,320x568 \
  --out /tmp/rpn-v01-out

# Compare candidate screenshots against a saved baseline directory
node apps/learn/tests/responsive/run.cjs \
  --out /tmp/rpn-candidate \
  --compare /tmp/rpn-baseline/screenshots

# Standalone screenshot directory diff
node apps/learn/tests/responsive/compare.cjs \
  /tmp/rpn-baseline/screenshots \
  /tmp/rpn-candidate/screenshots \
  /tmp/rpn-diffs
```

## Environment Variables

- `CHROMIUM_PATH`: Path to Chromium executable (defaults to `/usr/bin/chromium`).
- `RPN_DEV_URL` / `RPN_PROD_URL` / `RPN_OUT_DIR`: Default URLs and artifact output directory.
