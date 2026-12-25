// Run against the local Learn build. No account, saved progress or API required.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const origin = "http://127.0.0.1:4518";
const output = process.argv[2];

async function test(browser, width, height, size, texture) {
  const page = await browser.newPage({ viewport:{width,height}, hasTouch:true, serviceWorkers:"block" });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", r => {
    const url = new URL(r.request().url());
    return url.origin === origin && !url.pathname.startsWith("/api") ? r.continue() : r.abort();
  });
  await page.addInitScript(settings => localStorage.setItem("rpn.learn.settings.v1", JSON.stringify(settings)), {size,texture,motion:"off"});
  await page.goto(origin + "/#/");
  const links = page.locator("nav a"), gear = page.locator(".gear");
  await links.first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const box = await gear.boundingBox();
  assert.ok(box.width >= 44 && box.height >= 44);
  const first = await links.first().boundingBox();
  assert.ok(first.height >= 44 && first.y + first.height <= height, JSON.stringify({first,width,size}));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),0);
  await gear.focus();
  await page.keyboard.press("Enter");
  await page.locator("dialog[open]").waitFor();
  for (const arrow of ["ArrowDown","ArrowUp"]) {
    await page.keyboard.press(arrow);
    assert.ok(await page.evaluate(() => document.activeElement.closest("dialog") !== null));
    assert.equal(await page.locator("nav [data-on]").getAttribute("href"),"#/penjawab");
  }
  await page.keyboard.press("Escape");
  await page.keyboard.press("ArrowDown");
  assert.equal(await page.locator("nav a:focus").getAttribute("href"),"#/skill");
  await page.keyboard.press("ArrowUp");
  assert.equal(await page.locator("nav a:focus-visible").getAttribute("href"),"#/penjawab");
  await links.nth(1).tap();
  assert.equal(page.url(),origin+"/#/");
  assert.equal(await page.locator("nav [data-on]").getAttribute("href"),"#/skill");
  assert.match(await page.locator(".strip.front").innerText(),/skill tree/i);
  assert.match(await page.locator(".strip.back").innerText(),/0 dari 9 lulus/i);
  await links.nth(1).tap();
  await page.locator(".map .world .node").first().waitFor({state:"attached"});
  await page.goto(origin+"/#/");
  await links.first().tap();
  await page.locator(".play [data-comic=penjawab]").waitFor();
  assert.deepEqual(errors,[]);
  console.log(width,size,texture,"OK",box.width,box.height);
  await page.close();
}

async function main() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || "/usr/bin/chromium"});
  try {
    for (const [width,height] of [[1395,700],[942,472],[360,740],[320,568]])
      for (const size of ["normal","big"])
        for (const texture of ["full","off"]) await test(browser,width,height,size,texture);
    if (!output) return;
    fs.mkdirSync(output,{recursive:true});
    const page = await browser.newPage({viewport:{width:1395,height:700},serviceWorkers:"block"});
    await page.route("**/*",r=>r.request().url().startsWith(origin+"/") && !r.request().url().startsWith(origin+"/api") ? r.continue() : r.abort());
    await page.goto(origin+"/#/");
    await page.locator("nav a").first().waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const client = await page.context().newCDPSession(page);
    await client.send("Emulation.setCPUThrottlingRate",{rate:6});
    const events = [];
    client.on("Tracing.dataCollected", event => events.push(...event.value));
    const complete = new Promise(resolve=>client.once("Tracing.tracingComplete",resolve));
    await client.send("Tracing.start",{categories:"devtools.timeline,blink.user_timing",transferMode:"ReportEvents"});
    await page.waitForTimeout(10000);
    await client.send("Tracing.end");
    await complete;
    fs.writeFileSync(output+"/idle.json",JSON.stringify({traceEvents:events}));
    console.log(browser.version(),events.length,"trace events");
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1});
