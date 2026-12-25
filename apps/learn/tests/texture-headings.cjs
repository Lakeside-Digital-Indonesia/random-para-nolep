// Run after bun run build. Exercise production CSS without account or journal access.
const { chromium } = require("playwright-core")
const { readdirSync, readFileSync } = require("node:fs")
const { resolve } = require("node:path")
const assert = require("node:assert/strict")

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" })
  try {
    const page = await browser.newPage()
    const dir = resolve(process.env.RPN_DIST || resolve(__dirname, "../dist"), "assets"), sheets = readdirSync(dir).filter(name => name.endsWith(".css"))
    // The build gives the classes of Page.module.css a name of their own.
    const [, main, title] = sheets.map(name => readFileSync(resolve(dir, name), "utf8").match(/\.([\w-]*main[\w-]*)\s*>\s*\.([\w-]*title[\w-]*)/)).find(Boolean) ?? []
    assert.ok(main && title, "the title of Page.module.css is not in the build")
    await page.setContent(`
      <main class="${main}"><h1 class="${title}">Kukira, <em>ternyata</em></h1></main>
      <div class="play"></div>
    `)
    for (const file of sheets) {
      await page.addStyleTag({ path: resolve(dir, file) })
    }
    const failures = []
    for (const texture of ["full", "light", "off"]) {
      const result = await page.evaluate(value => {
        document.documentElement.dataset.texture = value
        return {
          stickers: Array.from(document.querySelectorAll("h1"), node => {
            const style = getComputedStyle(node)
            return style.backgroundColor !== "rgba(0, 0, 0, 0)" && style.boxShadow !== "none"
          }),
          ink: getComputedStyle(document.querySelector(".play"), "::before").display !== "none",
        }
      }, texture)
      console.log(texture, result)
      if (!result.stickers.every(Boolean) || result.ink !== (texture === "full")) failures.push(texture)
    }
    assert.deepEqual(failures, [])
  } finally {
    await browser.close()
  }
}
check().catch(error => { console.error(error); process.exitCode = 1 })
