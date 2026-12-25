const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const out = process.argv[2];
const dev = "http://127.0.0.1:" + (process.env.R02_DEV_PORT || "4524") + "/";
const prod = "http://127.0.0.1:" + (process.env.R02_PREVIEW_PORT || "4525") + "/";
const direct = dev + "?komik=penjawab#/gaya";
const button = (p, name) => p.getByRole("button", {name, exact:true});
const errors = [];

async function open(browser, viewport, settings, record = false) {
  const p = await browser.newPage({viewport, hasTouch:true, serviceWorkers:"block",
    ...(record ? {recordVideo:{dir:out, size:viewport}} : {})});
  p.setDefaultTimeout(4500);
  p.on("pageerror", e => errors.push(e.message));
  await p.route("**/*", r => {
    const url = r.request().url();
    if (url.startsWith(dev) && /\/api|\/lib\/(journal|sync|place|progress)\.ts/.test(url)) errors.push(url);
    return (url.startsWith(dev) || url.startsWith(prod)) && !url.includes("/api") ? r.continue() : r.abort();
  });
  await p.addInitScript(s => localStorage.setItem("rpn.learn.settings.v1", JSON.stringify(s)), settings);
  return p;
}

async function matrix(browser) {
  for (const [width,height] of [[320,568],[360,740],[942,472],[1395,700]]) {
    for (const texture of ["full","off"]) for (const size of ["normal","big"]) {
      const p = await open(browser,{width,height},{size,texture,motion:"off"});
      await p.goto(dev+"#/gaya");
      await button(p,"Mainkan Siapa yang menjawab?").tap();
      for (const name of ["Buka halaman Raka","Tutup laptop Raka","Buka lagi","HP Dini rusak","Halamannya terhapus","Nggak ada yang menjawab","Main lagi"]) {
        const target = button(p,name);
        await target.waitFor();
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(120);
        assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),0,name+width+texture+size);
        const box=await target.boundingBox();
        assert.ok(box.height >= 44 && box.y >= 0 && box.y+box.height <= height,JSON.stringify({box,name,width,size}));
        if (await target.getAttribute("aria-pressed") !== null) {
          assert.equal(await p.evaluate(()=>document.documentElement.scrollHeight),height);
          assert.equal(await p.getByText(/tanpa balasan|laptop tidur|tidak membalas/i).count(),0);
        }
        if (texture === "full" && (width === 320 || width === 942))
          await p.screenshot({path:out+"/"+width+"-"+size+"-"+name+".png",fullPage:true});
        await target.tap();
        if(name==="HP Dini rusak" || name==="Halamannya terhapus") {
          assert.equal(await target.getAttribute("aria-pressed"),"true");
          const fits = await p.locator('[data-mood="Bingung"] canvas').evaluate(async canvas=>{
            await Promise.all(canvas.parentElement.getAnimations().map(a=>a.finished));
            const panel=canvas.closest("section").getBoundingClientRect();
            const rect=canvas.getBoundingClientRect();
            const right=rect.left+(rect.width+Math.min(rect.width,rect.height))/2;
            return right<=panel.right+0.5;
          });
          assert.ok(fits,"Dini’s question mark must fit inside the panel");
          await target.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
          assert.equal(await target.evaluate(el=>{
            const probe=document.createElement("span");
            probe.style.backgroundColor="var(--signal)";
            el.append(probe);
            const match=getComputedStyle(el).backgroundColor===getComputedStyle(probe).backgroundColor;
            probe.remove();
            return match;
          }),true);
        }
        if (name === "HP Dini rusak") await p.getByText(/HP yang sama tadi/).waitFor();
        if (name === "Halamannya terhapus") await p.getByText(/Menutup laptop/).waitFor();
      }
      await button(p,"Buka halaman Raka").waitFor();
      assert.deepEqual(await p.evaluate(() => Object.keys(localStorage)),["rpn.learn.settings.v1"]);
      await button(p,"← Galeri").tap();
      await p.getByText("Galeri gaya").waitFor();
      await p.close();
      console.log(width,texture,size,"OK");
    }
  }
}

async function motion(browser) {
  const p = await open(browser,{width:942,height:472},{motion:"on",texture:"light",size:"normal"});
  await p.goto(direct);
  await button(p,"Buka halaman Raka").focus();
  await p.keyboard.press("Enter");
  await p.locator("[data-message]").waitFor();
  // Simulate a hidden document since headless pages stay visible in background tabs.
  await p.evaluate(() => {
    Object.defineProperty(document,"hidden",{value:true, configurable:true});
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await p.waitForTimeout(1800);
  assert.equal(await p.locator("[data-message]").evaluate(el=>el.getAnimations()[0].playState),"paused");
  await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event("visibilitychange")); });
  await p.emulateMedia({reducedMotion:"reduce"});
  for (const name of ["Tutup laptop Raka","Buka lagi","HP Dini rusak"]) {
    await button(p,name).waitFor();
    assert.ok(await button(p,name).evaluate(el=>el===document.activeElement));
    await p.keyboard.press("Enter");
  }
  await p.keyboard.press("Tab");
  await p.keyboard.press("Enter");
  await button(p,"Main lagi").waitFor();
  await p.goto(prod+"#/gaya");
  await p.locator("nav a").first().waitFor();
  assert.equal(await p.getByText(/Mainkan Siapa/).count(),0);
  await p.goto(prod+"#/penjawab");
  await p.locator("[data-comic=penjawab]").waitFor();
  await p.close();
  console.log("Keyboard, simulated visibility, reduced motion, production routes OK");
}

async function perf(browser) {
  const p=await open(browser,{width:360,height:740},{motion:"on",texture:"full",size:"normal"});
  await p.addInitScript(()=>{
    const original=CanvasRenderingContext2D.prototype.clearRect;
    window.draws=[];
    CanvasRenderingContext2D.prototype.clearRect=function(...args) {
      if(this.canvas.closest("section")) window.draws.push({at:performance.now(),cat:this.canvas.getAttribute("aria-label")});
      return original.apply(this,args);
    };
  });
  const client=await p.context().newCDPSession(p);
  await client.send("Emulation.setDeviceMetricsOverride",{width:360,height:740,deviceScaleFactor:2,mobile:true});
  await p.goto(direct);
  await button(p,"Buka halaman Raka").waitFor();
  await p.waitForTimeout(600);
  await client.send("Emulation.setCPUThrottlingRate",{rate:6});
  const events=[];
  client.on("Tracing.dataCollected",({value})=>events.push(...value));
  await client.send("Tracing.start",{categories:"devtools.timeline,blink.user_timing,cc"});
  const samples=[];
  for(const [name,target] of [["Buka halaman Raka","Tutup laptop Raka"],["Tutup laptop Raka","Buka lagi"],["Buka lagi","HP Dini rusak"],["HP Dini rusak","Nggak ada yang menjawab"],["Nggak ada yang menjawab","Main lagi"]]) {
    await p.evaluate(m=>{window.draws=[];performance.mark(m)},name);
    await button(p,name).tap();
    await button(p,target).waitFor();
    await p.waitForTimeout(750);
    const draws=await p.evaluate(()=>window.draws);
    const idle=name==="Buka lagi"?10000:600;
    await p.waitForTimeout(idle);
    assert.equal(await p.evaluate(()=>window.draws.length),draws.length);
    assert.equal(await p.evaluate(()=>document.getAnimations().length),0);
    samples.push({name,draws,idle});
    console.log(name,draws.length,"draws, idle ms",idle,"idle draws 0");
  }
  const done=new Promise(resolve=>client.once("Tracing.tracingComplete",resolve));
  await client.send("Tracing.end");await done;
  fs.writeFileSync(out+"/cpu6.json",JSON.stringify({traceEvents:events}));
  fs.writeFileSync(out+"/draws.json",JSON.stringify(samples,null,2));
  await p.close();
}

async function capture(browser) {
  const p = await open(browser,{width:1395,height:700},{motion:"on",texture:"full",size:"normal"},true);
  await p.goto(direct);
  await button(p,"Buka halaman Raka").waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const client = await p.context().newCDPSession(p);
  async function trace(name,run) {
    const events = [];
    const collect = ({value}) => events.push(...value);
    client.on("Tracing.dataCollected",collect);
    await client.send("Tracing.start",{categories:"devtools.timeline,blink.user_timing,cc"});
    await run();
    const done = new Promise(resolve=>client.once("Tracing.tracingComplete",resolve));
    await client.send("Tracing.end");
    await done;
    client.off("Tracing.dataCollected",collect);
    fs.writeFileSync(out+"/"+name+".json",JSON.stringify({traceEvents:events}));
  }
  await trace("idle",()=>p.waitForTimeout(10000));
  assert.equal(await p.evaluate(()=>document.getAnimations().length),0);
  await trace("active",async()=>{
    for (const [image,name] of [["awal","Buka halaman Raka"],["terima","Tutup laptop Raka"],["tengah","Buka lagi"],["kosong","HP Dini rusak"],["salah","Nggak ada yang menjawab"],["akhir","Main lagi"]]) {
      await button(p,name).waitFor();
      await p.waitForTimeout(1450);
      await p.screenshot({path:out+"/"+image+".png",fullPage:true});
      await button(p,name).click();
    }
    await p.waitForTimeout(900);
  });
  const video = p.video();
  await p.close();
  fs.renameSync(await video.path(),out+"/main.webm");
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({executablePath:"/usr/bin/chromium"});
  try {
    console.log(browser.version());
    if (process.argv[3] === "record") await capture(browser);
    else if(process.argv[3]==="perf") await perf(browser);
    else { await matrix(browser); await motion(browser); }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
