// Use a fresh Chromium context for each test. All API traffic is blocked.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { watchWords } = require("./istilah.cjs");
const { runAxeAndBuiltin } = require("./accessibility/axe-runner.cjs");
const { safeUrl } = require("./browser.cjs");
const given = process.argv.indexOf("--url"), origin = safeUrl(given > 0 ? process.argv[given + 1] : "http://127.0.0.1:" + (process.env.V03B_PORT || "4531"));
const output = process.argv[2]?.startsWith("--") ? "" : process.argv[2];
const btn = (p,name)=>p.getByRole("button",{name,exact:true});
const journal = p=>p.evaluate(()=>JSON.parse(localStorage.getItem("rpn.learn.journal.v1") || "[]"));
const bookmark = p=>p.evaluate(()=>JSON.parse(localStorage.getItem("rpn.learn.place.v1") || "[]").find(x=>x.lesson==="penjawab")?.at);
const steps=["Buka halaman Raka","Tutup laptop Raka","Buka lagi","HP Dini rusak","Halamannya terhapus","Nggak ada yang menjawab","Lanjut"];
const rest=["Colek dikit","Tutup laptop","Buka halaman Raka","Titipkan halaman","Buka halaman Raka","Lanjut","Terus?","Sebelumnya","Terus?","Terus?","Terus?","Coba di kejadian lain","HP-ku, walau lagi mati","Server tempat video itu disimpan","Lanjut","Server kalkulatornya masih nyala","Dia nggak perlu mengirim request","Lanjut","HP-ku yang harus diperbaiki","Server-nya lagi berhenti mengirim response","Lanjut","Buka gambar pertama","Terus?","Terus?","Terus?","Selesai"];
// What the lesson writes down, in order.
const written=[["tetap-bisa","hint"],["tetap-bisa","solved"],["namanya-1","solved"],["namanya-2","solved"],["namanya-1","solved"],["namanya-2","solved"],["namanya-3","solved"],["namanya-4","solved"],
  ["lain-video","guess",false,"Siapa yang membalas request temanmu? HP-ku, walau lagi mati","HP yang mati nggak bisa mengirim response. Videonya sudah ada di server"],["lain-video","guess",true],
  ["lain-kalkulator","guess",false,"Kenapa kalkulatornya masih jalan? Server kalkulatornya masih nyala","Tanpa internet HP nggak bisa mengirim request. Kalkulator menghitung sendiri di HP"],["lain-kalkulator","guess",true],
  ["lain-game","guess",false,"Kenapa kamu nggak bisa masuk? HP-ku yang harus diperbaiki","Yang diperbaiki server game-nya, bukan HP-mu"],["lain-game","guess",true],["kejadian-lain","solved"],["kesimpulan","solved"],["akhir","passed"]];
const errors=[];
async function fresh(browser,width,height,settings) {
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,serviceWorkers:"block"});
  p.setDefaultTimeout(5500);
  p.on("pageerror",e=>errors.push(e.message));
  await p.route("**/*",r=>r.request().url().startsWith(origin+"/")&&!r.request().url().includes("/api")?r.continue():r.abort());
  await p.addInitScript(s=>{
    localStorage.setItem("rpn.learn.settings.v1",JSON.stringify(s));
    window.draws=0;
    const clear=CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect=function(...args) {
      if(this.canvas.closest("[data-comic]")) window.draws++;
      return clear.apply(this,args);
    };
  },settings);
  await p.goto(origin+"/#/penjawab");
  await btn(p,steps[0]).waitFor();
  await p.evaluate(()=>document.fonts.ready);
  return p;
}
// Large letters leave the least room, so every window has them. Normal ones are for axe, with and without texture.
const sizes=[[360,740,"normal","full"],[1395,700,"normal","off"],...[[568,320],[320,568],[360,740],[942,472],[1395,700]].map(([width,height])=>[width,height,"big","full"])];
async function play(browser,width,height,size,texture) {
  const p=await fresh(browser,width,height,{size,texture,motion:"off"});
  const words=watchWords(p,"penjawab");
  for(const [i,name] of steps.entries()) {
    const button=btn(p,name);
    await button.waitFor();
    await p.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished)));
    await words();
    const box=await button.boundingBox();
    assert.ok(box.height>=44 && box.y>=0 && box.y+box.height<=height+.5,JSON.stringify({width,size,name,box}));
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.querySelector("main").scrollHeight<=document.querySelector("main").clientHeight+1),name+" overflow "+width);
    if(output && texture==="full" && size==="big") await p.screenshot({path:output+"/"+width+"-"+i+".png"});
    if(size==="normal") {
      const {axe}=await runAxeAndBuiltin(p);
      assert.deepEqual(axe.violations.map(v=>v.id),[],name);
    }
    if(i===3) assert.equal((await journal(p)).length,0);
    if(i===6) {
      await p.waitForFunction(()=>JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).length>=4);
      const entries=await journal(p);
      assert.ok(entries.every(e=>e.lesson==="penjawab"&&e.scene==="kok-kosong"&&e.v===1));
      assert.deepEqual(entries.map(({kind,ok,thought,truth})=>[kind,ok,thought,truth]),[
        ["guess",false,steps[3],"HP-nya baik-baik saja. Laptop Raka yang tertutup, jadi nggak ada yang menjawab"],
        ["guess",false,steps[4],"Halamannya masih ada, tapi laptop yang menyimpannya lagi tertutup"],
        ["guess",true,undefined,undefined],["solved",undefined,undefined,undefined]]);
      assert.equal(await bookmark(p),undefined);
      await p.setViewportSize({width:width+5,height});
      assert.deepEqual(await journal(p),entries);
    }
    await button.tap();
  }
  await btn(p,"Titipkan halaman").waitFor();
  assert.equal(await bookmark(p),1);
  const saved=await journal(p);
  await p.reload();
  await btn(p,"Titipkan halaman").waitFor();
  assert.deepEqual(await journal(p),saved);
  for(const [i,name] of rest.entries()) {
    const button=btn(p,name);
    await button.waitFor();
    await p.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished)));
    await words();
    const box=await button.boundingBox();
    assert.ok(box.height>=44 && box.y>=0 && box.y+box.height<=height+.5,JSON.stringify({width,size,name,i,box}));
    const room=await p.evaluate(()=>{const status=document.querySelector("article [role=status]"),panels=document.querySelector("[data-shot]").getBoundingClientRect();return {wide:document.documentElement.scrollWidth-document.documentElement.clientWidth,main:document.querySelector("main").scrollHeight-document.querySelector("main").clientHeight,status:status.scrollHeight-status.clientHeight,panels:panels.height};});
    assert.ok(room.wide<=0 && room.main<=1 && room.status<=1 && room.panels>=120,JSON.stringify({width,size,name,i,room}));
    if(size==="normal") assert.deepEqual((await runAxeAndBuiltin(p)).axe.violations.map(v=>v.id),[],name);
    if(output && texture==="full") await p.screenshot({path:`${output}/${width}-${size}-r${String(i).padStart(2,"0")}.png`});
    await button.tap();
  }
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).some(e=>e.kind==="passed"));
  assert.deepEqual((await journal(p)).slice(4).map(({scene,kind,ok,thought,truth})=>[scene,kind,ok,thought,truth]),written.map(e=>[...e,...Array(5-e.length)]));
  await p.close();
  console.log(width,size,texture,"OK");
}
async function legacy(browser) {
  const p=await fresh(browser,320,568,{size:"big",texture:"light",motion:"on"});
  const old=[{id:"existing",v:1,at:"2025-01-01T00:00:00.000Z",lesson:"penjawab",scene:"kok-kosong",kind:"solved"}];
  await p.evaluate(entries=>{
    localStorage.setItem("rpn.learn.journal.v1",JSON.stringify(entries));
    localStorage.setItem("rpn.learn.place.v1",JSON.stringify([{lesson:"penjawab",at:1}]));
  },old);
  await p.reload();
  await btn(p,"Titipkan halaman").waitFor();
  assert.deepEqual(await journal(p),old);
  assert.equal(await bookmark(p),1);
  await p.close();

  const q=await fresh(browser,360,740,{size:"normal",texture:"light",motion:"on"});
  await q.emulateMedia({reducedMotion:"reduce"});
  for (const i of [0,1,2,5]) await btn(q,steps[i]).click();
  await btn(q,"Lanjut").waitFor();
  await q.getByText("Keluar",{exact:true}).click();
  await q.locator("nav a").first().waitFor();
  assert.equal(await bookmark(q),undefined);
  const saved=await journal(q);
  assert.deepEqual(saved.map(e=>e.kind),["guess","solved"]);
  await q.goto(origin+"/#/penjawab");
  await btn(q,steps[0]).waitFor();
  assert.deepEqual(await journal(q),saved);
  await q.close();
  console.log("Legacy bookmark, reduced motion and exit before Lanjut OK");
}
async function full(browser) {
  const p=await fresh(browser,360,740,{size:"normal",texture:"light",motion:"on"});
  for(const i of [0,1,2,3]) {
    const button=btn(p,steps[i]);
    await button.waitFor();
    assert.ok(await button.evaluate(el=>el===document.activeElement));
    if(i===3) {
      await p.waitForTimeout(750);
      const before=await p.evaluate(()=>window.draws);
      await p.waitForTimeout(10000);
      assert.equal(await p.evaluate(()=>window.draws),before);
      assert.equal((await journal(p)).length,0);
    }
    await p.keyboard.press("Enter");
  }
  await p.keyboard.press("Tab");
  await p.keyboard.press("Enter");
  await btn(p,"Lanjut").waitFor();
  await p.keyboard.press("Enter");
  for(const name of ["Tutup laptop","Titipkan halaman","Buka halaman Raka","Lanjut","Terus?","Terus?","Terus?","Coba di kejadian lain","Server tempat video itu disimpan","Lanjut","Dia nggak perlu mengirim request","Lanjut","Server-nya lagi berhenti mengirim response","Lanjut","Buka gambar pertama","Terus?","Terus?","Terus?","Selesai"])
    await btn(p,name).click();
  assert.equal(await bookmark(p),0);
  const entries=await journal(p);
  assert.equal(entries.filter(e=>e.kind==="passed"&&e.lesson==="penjawab").length,1);
  assert.deepEqual(entries.filter(e=>e.scene==="kok-kosong").map(e=>e.kind),["guess","guess","solved"]);
  await p.reload();
  await btn(p,steps[0]).waitFor();
  assert.deepEqual(await journal(p),entries);
  console.log("Keyboard, idle, four parts, pass and reopen OK");
  await p.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium"});
  try {
    const jobs=[...(process.argv[3]!=="matrix"?[()=>full(browser),()=>legacy(browser)]:[]),...(process.argv[3]!=="full"?sizes.map(one=>()=>play(browser,...one)):[])];
    await Promise.all(Array.from({length:4},async()=>{for(let job;(job=jobs.shift());)await job();}));
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
