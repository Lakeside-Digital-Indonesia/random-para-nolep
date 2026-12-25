// Run from apps/learn against the R02b dev server. No API or accounts.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const out = process.argv[2];
fs.mkdirSync(out,{recursive:true});
const url = "http://127.0.0.1:" + (process.env.R02_DEV_PORT || "4524") + "/";
const moods = ["Biasa","Senang","Bingung","Kaget","Ngantuk","Tidur"];
const button = (page,name)=>page.getByRole("button",{name,exact:true});
const errors=[];
async function sheet(browser,width,height,size,texture,motion,deviceScaleFactor=1) {
  const page = await browser.newPage({viewport:{width,height},deviceScaleFactor,hasTouch:true});
  page.setDefaultTimeout(5500);
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",r=>{
    if(!r.request().url().startsWith(url) || r.request().url().includes("/api/")) return r.abort();
    return r.continue();
  });
  await page.addInitScript(s=>{
    localStorage.setItem("rpn.learn.settings.v1",JSON.stringify(s));
    window.frames=[];
    const clear=CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect=function(...args) {
      if(this.canvas.closest("section")) window.frames.push(performance.now());
      return clear.apply(this,args);
    };
  },{size,texture,motion});
  await page.goto(url+"?komik=karakter#/gaya");
  await page.locator("section canvas").first().waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(200);
  return page;
}
async function layouts(browser) {
  for(const [width,height] of [[320,568],[360,740],[942,472],[1395,700]]) {
    for(const size of ["normal","big"]) for(const texture of ["full","off"]) {
      const p=await sheet(browser,width,height,size,texture,"off");
      assert.equal(await p.locator("canvas").count(),2*moods.length+2);
      assert.equal(await p.locator("main img").count(),0);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
      for(const mood of moods) {
        const target=button(p,mood);
        const box=await target.boundingBox();
        assert.ok(box.height>=44 && box.width>=44);
        await p.evaluate(()=>window.frames=[]);
        await target.tap();
        await p.waitForTimeout(140);
        assert.equal(await target.getAttribute("aria-pressed"),"true");
        assert.equal(await p.evaluate(()=>window.frames.length),mood==="Biasa"?0:2);
        if(texture==="full" && (size==="normal" || width===320))
          await p.screenshot({path:out+"/"+width+"-"+size+"-"+mood+".png",fullPage:true});
      }
      console.log(width,size,texture,await p.evaluate(()=>document.documentElement.scrollHeight));
      await p.close();
    }
  }
}
async function measure(browser) {
  const p=await sheet(browser,360,740,"normal","full","on",2);
  const client=await p.context().newCDPSession(p);
  await client.send("Emulation.setCPUThrottlingRate",{rate:6});
  const events=[];
  client.on("Tracing.dataCollected",({value})=>events.push(...value));
  await client.send("Tracing.start",{categories:"devtools.timeline,blink.user_timing,cc"});
  await p.evaluate(()=>{performance.mark("idle");window.frames=[]});
  await p.waitForTimeout(10000);
  assert.equal(await p.evaluate(()=>window.frames.length),0);
  const samples=[];
  for(const mood of [...moods.slice(1),"Biasa"]) {
    await p.evaluate(m=>{window.frames=[];performance.mark(m)},mood);
    await button(p,mood).tap();
    await p.waitForTimeout(850);
    const frames=await p.evaluate(()=>window.frames);
    assert.ok(frames.length>2 && frames.length%2===0);
    const first=frames.filter((_,i)=>i%2===0);
    samples.push({mood,draws:frames.length,elapsed:first.at(-1)-first[0],intervals:first.slice(1).map((x,i)=>x-first[i])});
  }
  const done=new Promise(resolve=>client.once("Tracing.tracingComplete",resolve));
  await client.send("Tracing.end");await done;
  fs.writeFileSync(out+"/trace.json",JSON.stringify({traceEvents:events}));
  fs.writeFileSync(out+"/samples.json",JSON.stringify(samples,null,2));
  const intervals=samples.flatMap(s=>s.intervals).sort((a,b)=>a-b);
  console.log("360×740 DPR2 CPU6x idle 10s draws 0; draws per transition",samples.map(s=>s.draws),"draw interval median / p95 ms",intervals[Math.floor(intervals.length*.5)],intervals[Math.ceil(intervals.length*.95)-1]);
  await p.close();
}
async function deterministic(browser) {
  const p=await sheet(browser,942,472,"normal","light","on");
  await p.evaluate(async()=>{
    const {draw,poses,interpolate}=await import("/src/comic/draw.ts");
    const c=document.createElement("canvas");c.width=c.height=320;
    for(const cat of ["Dini","Raka"]) for(const a of Object.values(poses)) for(const b of Object.values(poses)) {
      const sample=t=>{draw(c.getContext("2d"),cat,interpolate(a,b,t),"light",{ink:"black",paper:"white"});return c.toDataURL()};
      const mid=sample(.5);sample(.8);
      if(sample(.5)!==mid) throw Error("frame mismatch");
    }
  });
  await button(p,"Kaget").focus();await p.keyboard.press("Enter");
  await p.waitForTimeout(110);
  await p.emulateMedia({reducedMotion:"reduce"});
  await p.waitForTimeout(100);
  const read=()=>p.locator("section canvas").evaluateAll(list=>list.map(c=>c.toDataURL()));
  const reduced=await read();
  await button(p,"Senang").click();await button(p,"Kaget").click();
  assert.deepEqual(await read(),reduced);
  await button(p,"← Galeri").click();
  await button(p,"Karakter Raka dan Dini").click();
  await button(p,"Tidur").waitFor();
  await p.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:"/usr/bin/chromium"});
  try {
    console.log(browser.version());
    if(process.argv[3]==="perf") await measure(browser);
    else { await layouts(browser); await deterministic(browser); }
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
