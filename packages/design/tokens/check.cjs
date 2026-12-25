const { chromium } = require("playwright-core")
const fs = require("node:fs")
const assert = require("node:assert/strict")
const output = process.argv[2]
const routes = {
  landing: "/",
  menu: "/",
  notes: "/#/catatan",
  lesson: "/#/penjawab",
  tree: "/#/skill",
}
const sizes = [[1395,700], [942,472], [360,740], [320,568]]
const properties = "color backgroundColor backgroundImage fontFamily fontSize fontWeight lineHeight letterSpacing border borderBottom outline padding margin gap width height clipPath boxShadow textShadow transition animation display transform".split(" ")

async function capture(browser, screen, width, height, texture, size) {
  const landing = screen === "landing"
  const origin = "http://127.0.0.1:" + (landing ? 4517 : 4518)
  const id = [screen, width, texture, size].join("-")
  const context = await browser.newContext({ viewport: {width,height}, reducedMotion: "reduce", serviceWorkers: "block" })
  const errors = [], assets = []
  await context.route("**/*", route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith("/api")) return route.abort()
    if (route.request().resourceType() === "font" && process.env.FONT_DELAY_MS)
      return new Promise(resolve => setTimeout(resolve, Number(process.env.FONT_DELAY_MS))).then(() => route.continue())
    return route.continue()
  })
  await context.addInitScript(({landing,texture,size}) => {
    // No account or progress storage. Only supply the visual preferences.
    const prefs = new Map(landing
      ? [["texture", texture === "full" ? "on" : "off"]]
      : [["rpn.learn.settings.v1", JSON.stringify({texture,size,motion:"off"})]])
    Object.defineProperty(window, "localStorage", {value: {
      getItem: key => prefs.get(key) ?? null,
      setItem() { throw new Error("Unexpected storage write during capture") },
      removeItem() { throw new Error("Unexpected storage removal during capture") },
    }})
  }, {landing,texture,size})
  const page = await context.newPage()
  page.on("pageerror", e => errors.push(e.message))
  page.on("response", r => {
    if (!r.ok()) errors.push(r.url())
    if (["image","font"].includes(r.request().resourceType())) assets.push(new URL(r.url()).pathname)
  })
  await page.goto(origin + routes[screen], {waitUntil:"domcontentloaded"})
  if (landing && size === "big") await page.addStyleTag({content:"html {font-size:118%}"})
  await page.waitForSelector("h1", {state:"attached",timeout:4000})
  if (screen === "lesson") await page.locator(".play [data-comic=penjawab]").first().waitFor({timeout:4000})
  if (screen === "tree") await page.locator(".map .world .node").first().waitFor({state:"attached",timeout:4000})
  await page.evaluate(async () => {
    await Promise.all([...document.images].filter(i => i.loading !== "lazy").map(i => i.decode()))
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  await page.keyboard.press("Tab")
  await page.waitForTimeout(120)
  const data = await page.evaluate(props => {
    const root = document.documentElement
    return {
      settings: {...root.dataset}, line:getComputedStyle(root).getPropertyValue("--line").trim(),
      overflow:root.scrollWidth-innerWidth, focus:document.activeElement.tagName,
      heading:document.querySelector("h1").textContent,
      styles:[...document.querySelectorAll("html,body,body *:not(script,style,svg *)")].map(el => {
        const style = getComputedStyle(el)
        return [el.localName,...props.map(p => style[p])]
      })
    }
  }, properties)
  await page.screenshot({path:output+"/"+id+".png",animations:"disabled"})
  if (screen === "menu" && width === 942 && texture === "full" && size === "normal") {
    // Exercise legacy rules outside the menu without loading lessons or changing progress.
    data.probes = await page.evaluate(props => {
      document.documentElement.dataset.motion = "on"
      return ["code","options","instruction","card solo","cat","note","sample","line hot"].map(name => {
        const el = document.createElement("div")
        el.className = name
        el.innerHTML = "<button>Test</button>"
        document.body.append(el)
        return [name, ...[el,el.firstChild].map(node => props.map(p => getComputedStyle(node)[p]))]
      })
    }, properties)
  }
  data.assets = [...new Set(assets)].sort()
  // Mobile lessons hide the serial label. Verify even unused fonts after the screenshot.
  const fonts = await page.evaluate(async () => {
    const faces = await Promise.all([...document.fonts].map(face => face.load()))
    return faces.map(face => face.family).sort()
  })
  assert.deepEqual(fonts, ["Chakra", "Mono", "Plex"])
  fs.writeFileSync(output+"/"+id+".json", JSON.stringify(data,null,1))
  console.log(id,data.heading.slice(0,30),data.line,data.overflow,data.focus,errors)
  assert.deepEqual(errors,[])
  assert.equal(data.overflow,0)
  assert.equal(data.line, landing ? "#8792c1" : "#5b63d8")
  assert.equal(data.settings.texture,landing && texture==="full" ? "on" : texture)
  if (!landing) assert.equal(data.settings.size,size)
  await context.close()
}

async function main() {
  const screens = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(routes)
  for (const screen of screens) assert.ok(Object.hasOwn(routes, screen), "Unknown screen: " + screen)
  fs.mkdirSync(output,{recursive:true})
  const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined)
  const browser = await chromium.launch({executablePath, args:["--disable-gpu", "--num-raster-threads=1"]})
  try {
    console.log(browser.version(),properties)
    for (const [width,height] of sizes)
      for (const texture of ["full","off"])
        for (const size of ["normal","big"])
          for (const screen of screens)
            await capture(browser,screen,width,height,texture,size)
    if (screens.includes("menu")) await capture(browser,"menu",942,472,"light","normal")
  } finally {
    await browser.close()
  }
}
main().catch(e => { console.error(e); process.exitCode=1 })
