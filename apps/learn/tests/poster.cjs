#!/usr/bin/env node
/**
 * The account screens, a locked lesson, the finish, the exam's door and result, and the project: the one action stays in reach, also above a phone's keyboard,
 * a lock names what it waits for, and everyone is sent where they belong.
 *   node tests/poster.cjs --url http://127.0.0.1:4740 [--only "part of a name"]
 * The server is made up inside the test browser. Nothing reaches an API.
 */
const assert = require("node:assert/strict");
const { safeUrl, settle, openAs, runTests } = require("./browser.cjs");
const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : ""), url = safeUrl(option("--url")), { origin } = new URL(url);
const passed = (lessons, days = 1) => lessons.map((lesson) => ({ id: `${lesson}-${days}`, v: 1, at: new Date(Date.now() - days * 86_400_000).toISOString(), lesson, scene: "akhir", kind: "passed" }));
const someone = { id: "u1", username: "contoh", email: "contoh@example.test", photo: null, admin: false }, newcomer = { ...someone, username: null };

const open = (browser, route, options) => openAs(browser, origin, route, options);
const settled = (page, hash) => page.waitForFunction((want) => location.hash === want, hash);
/** Plays the last part of "Rebut halamannya", since the finish is only reached by finishing. */
async function finish(page) {
  const answers = [["judul utama", "h1"], ["cuma ada di penutup", "/"], ["Tag untuk foto", "img"], ["kalimat biasa", "p"], ["Nama file foto", "src"]], done = page.getByRole("button", { name: "Selesai", exact: true });
  for (let i = 0; i < 6 && !(await done.isEnabled()); i++) {
    const ask = await page.locator('label[for="ingat"]').textContent();
    await page.locator("#ingat").fill(answers.find(([part]) => ask.includes(part))[1]);
    await page.getByRole("button", { name: "Cek", exact: true }).click();
    await page.waitForTimeout(100);
  }
  await done.click();
  await page.locator("[data-board]").waitFor();
}
const lastPart = { saved: passed(["penjawab"]), places: [{ lesson: "isi", at: 6, changed: new Date().toISOString() }] };
/** Whether this is whole on the screen with nothing over it. */
const inSight = (page, selector) => page.evaluate((what) => {
  const one = what ? document.querySelector(what) : document.activeElement, box = one.getBoundingClientRect(), at = [[box.left + 6, box.top + 6], [box.right - 6, box.bottom - 6]];
  if (box.top < -0.5 || box.bottom > innerHeight + 0.5) return `${one.textContent.trim() || one.name}: ${Math.round(box.top)}-${Math.round(box.bottom)} of ${innerHeight}`;
  const over = at.map(([x, y]) => document.elementFromPoint(x, y)).find((top) => top !== one && !one.contains(top));
  return over ? `${one.textContent.trim() || one.name}: under ${over.localName}.${over.className}` : "";
}, selector);
const ACTION = "[data-board] .go";

const parts = ["isi-halaman", "tampilan", "interaksi", "cara-kerja"].map((one) => `ujian-${one}`), known = passed(["penjawab", "isi", "struktur", "alamat", "jarak", "layar"]);
const note = (lesson, scene, kind, more) => ({ ...passed([lesson])[0], id: `${lesson}-${scene}-${kind}`, scene, kind, ...more });
const tried = [...known, note("ujian-tampilan", "jarak", "guess", { ok: false }), note("ujian-tampilan", "layar", "guess", { ok: false }), note("ujian-tampilan", "nilai", "record", { value: 4 })];
const sent = (status, remark = null) => ({ id: "p1", trunk: "frontend", live_url: "https://a.contoh.test/halaman-yang-alamatnya-panjang-sekali", code_url: "https://b.contoh.test", story: "Menunya.", status, remark, sent_at: "2026-12-20T03:00:00Z", decided_at: null, username: null });
/** A project in one state, as someone who is signed in sees it. */
const project = (list, saved = [...known, ...passed(parts)], api = {}) => ["proyek/frontend", { user: someone, saved, api: { projects: (to) => to.fulfill({ json: list }), ...api } }];
const accepted = [...known, ...passed(parts), ...passed(["proyek-frontend"])], REMARK = "Di HP kecil menunya keluar layar.\nCek lebar gambarnya.";
/** Hands in all six pages as they are. */
async function fail(page) {
  await page.getByRole("button", { name: "Mulai ujian" }).click();
  for (let i = 1; i <= 6; i++) {
    await page.locator(".instruction .task", { hasText: `Kasus ${i} dari 6.` }).waitFor();
    await page.locator(".dock .go").click();
  }
  await page.getByRole("heading", { name: "Belum lulus", exact: true }).waitFor();
}
const SCREENS = {
  masuk: ["masuk"], daftar: ["daftar"], lupa: ["lupa"], "atur ulang": ["atur-ulang/contoh"], kenalan: ["kenalan", { user: newcomer }], "server mati": ["masuk", { down: true }],
  "sambung google": ["masuk/google-sambung", { api: { "google/join": (to) => to.fulfill({ json: { email: "kucing_yang_alamatnya_panjang@contoh.test" } }) } }],
  terkunci: ["bengkel"], tamat: ["isi", lastPart, finish],
  "pintu ujian": ["ujian-tampilan", { saved: known }], "pintu ujian lagi": ["ujian-tampilan", { saved: tried }], "hasil ujian": ["ujian-tampilan", { saved: known }, fail],
  "proyek belum bisa": project([], known), "proyek siap": project([]), "proyek menunggu": project([sent("waiting")]), "proyek perlu perbaikan": project([sent("returned", REMARK)]), "proyek diterima": project([sent("accepted", "Rapi.")], accepted),
};
const tests = {};
for (const [name, [route, options, act]] of Object.entries(SCREENS)) tests[`${name}: the one action is in sight in every window`] = async (browser) => {
  const wrong = [];
  for (const size of ["normal", "big"]) {
    const { page, close } = await open(browser, route, { ...options, width: 1395, height: 700, size });
    await act?.(page);
    await page.locator(ACTION).waitFor();
    assert.equal(await page.locator(".form .go").count(), 1, "more than one main action");
    for (const [width, height] of [[1395, 700], [942, 472], [568, 320], [412, 500], [375, 553], [360, 740], [320, 568]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => { scrollTo(0, 0); document.querySelector(".form").scrollTo(0, 0); });
      await settle(page);
      const out = await inSight(page, ACTION), wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (out || wide > 0) wrong.push(`${width}x${height} ${size}: ${out || `${wide}px too wide`}`);
    }
    await close();
  }
  assert.deepEqual(wrong, []);
};
const TYPED = ["masuk", "daftar", "lupa", "atur ulang", "kenalan", "sambung google", "proyek siap", "proyek perlu perbaikan"];
for (const [name, [route, options]] of TYPED.map((one) => [one, SCREENS[one]])) for (const [width, tall, low] of [[412, 800, 500], [375, 812, 553]]) tests[`${name}: typing above the keyboard, ${width}x${tall} to ${low}`] = async (browser) => {
  const { page, close } = await open(browser, route, { ...options, width, height: tall });
  const words = { email: "aku@contoh.test", password: "kucing suka ngoding", username: "kucing_kode", live_url: "contoh.test", code_url: "contoh.test", story: "Menunya susah." }, wrong = [];
  for (const field of await page.locator("[data-board] :is(input,textarea)[name]").evaluateAll((all) => all.map((one) => one.name))) {
    await page.setViewportSize({ width, height: tall });
    // What was sent before is already there.
    await page.locator(`[name=${field}]`).fill("");
    await page.locator(`[name=${field}]`).tap();
    // The keyboard takes its room after the tap, and the browser brings the field back in view.
    await page.setViewportSize({ width, height: low });
    await page.waitForTimeout(120);
    await settle(page);
    await page.keyboard.type(words[field]);
    await settle(page);
    assert.equal(await page.locator(`[name=${field}]`).inputValue(), words[field]);
    for (const what of [await inSight(page), await inSight(page, ACTION)]) if (what) wrong.push(`${field}: ${what}`);
  }
  assert.deepEqual(wrong, []);
  await close();
};
Object.assign(tests, {
  async "a project offers what its state allows, and says that state once, on a phone too"(browser) {
    const LIST = "Lihat skill tree", want = {
      "proyek belum bisa": ["Belum bisa dikirim", [LIST]], "proyek siap": ["Siap dikirim", ["live_url", "code_url", "story", "Kirim proyek"]],
      "proyek menunggu": ["Lagi diperiksa", ["a.contoh.test/halaman-yang-alamatnya-panjang-sekali", "b.contoh.test", LIST, "Batalkan kiriman"]],
      "proyek perlu perbaikan": ["Perlu diperbaiki", ["live_url", "code_url", "story", "Kirim lagi"]], "proyek diterima": ["Diterima", ["Lihat di skill tree"]],
    };
    for (const [name, [said, controls]] of Object.entries(want)) for (const [width, height] of [[360, 740], [568, 320], [1395, 700]]) {
      const { page, close } = await open(browser, SCREENS[name][0], { ...SCREENS[name][1], width, height });
      await page.getByRole("heading", { name: said, exact: true }).waitFor().catch(() => assert.fail(`${name} ${width}x${height}: "${said}" is not shown`));
      assert.equal(await page.getByRole("heading", { name: said, exact: true }).count(), 1, `${name} ${width}x${height}: "${said}" more than once`);
      assert.deepEqual(await page.locator("[data-board] :is(a,button,input,textarea)").evaluateAll((all) => all.map((one) => one.name || one.textContent)), controls, `${name} ${width}x${height}`);
      await close();
    }
  },
  async "a double press anywhere on the button withdraws nothing"(browser) {
    const wrong = [];
    for (const [width, height, size] of [[1395, 700, "normal"], [1395, 700, "big"], [942, 472, "big"], [360, 740, "normal"], [360, 740, "big"], [320, 568, "normal"], [320, 568, "big"], [568, 320, "normal"]]) for (const side of ["left", "right"]) {
      let gone = 0; const [route, options] = project([sent("waiting")]);
      const { page, close } = await open(browser, route, { ...options, width, height, size, api: { ...options.api, "projects/p1": (to) => { gone++; return to.fulfill({ status: 204 }); } } });
      const ask = page.getByRole("button", { name: "Batalkan kiriman" });
      await ask.scrollIntoViewIfNeeded();
      await settle(page);
      const box = await ask.boundingBox();
      await page.mouse.dblclick(side === "left" ? box.x + 3 : box.x + box.width - 3, box.y + box.height / 2);
      await page.waitForTimeout(150);
      if (gone) wrong.push(`${width}x${height} ${size}, ${side} end: withdrawn ${gone} time(s)`);
      await close();
    }
    assert.deepEqual(wrong, []);
  },
  async "withdrawing asks first, keeps the focus, and happens once"(browser) {
    let gone = 0, refuse = true; const [route, options] = project([sent("waiting")]);
    const { page, close } = await open(browser, route, { ...options, api: { projects: (to) => to.fulfill({ json: gone ? [] : [sent("waiting")] }), "projects/p1": (to) => { assert.equal(to.request().method(), "DELETE"); if (refuse) { refuse = false; return to.fulfill({ status: 409, json: {} }); } gone++; return to.fulfill({ status: 204 }); } } });
    // The second press lands on "Nggak jadi" and takes the question back.
    await page.getByRole("button", { name: "Batalkan kiriman" }).dblclick({ position: { x: 5, y: 20 } });
    await page.waitForTimeout(150);
    assert.equal(refuse, true, "a double press reached the server");
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Batalkan kiriman", "the focus is lost");
    await page.getByRole("button", { name: "Batalkan kiriman" }).click();
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Nggak jadi", "the focus is lost");
    await page.getByRole("button", { name: "Ya, batalkan" }).click();
    await page.getByRole("alert").filter({ hasText: "Belum batal" }).waitFor();
    await page.getByRole("button", { name: "Ya, batalkan" }).click();
    await page.getByRole("heading", { name: "Siap dikirim" }).waitFor();
    assert.equal(gone, 1);
    await close();
  },
  async "a project that is refused says so in sight, keeps the words, and can be sent again"(browser) {
    const bodies = []; let list = [sent("returned", REMARK)];
    const [route, options] = project(list, undefined, { projects: (to) => {
      if (to.request().method() === "GET") return to.fulfill({ json: list });
      bodies.push(to.request().postDataJSON());
      if (bodies.length === 1) return to.fulfill({ status: 409, json: {} });
      list = [sent("waiting")]; return to.fulfill({ json: list[0] });
    } });
    const { page, close } = await open(browser, route, { ...options, width: 360, height: 740 });
    await page.locator("[name=story]").fill("");
    await page.locator(ACTION).click();
    assert.equal(await page.evaluate(() => document.activeElement.name), "story", "the empty field has no focus");
    assert.equal(await inSight(page), "");
    assert.equal(bodies.length, 0);
    await page.keyboard.type("Menunya, lalu kubetulkan.");
    await page.evaluate(() => scrollTo(0, 0));
    await page.locator(ACTION).click();
    await page.locator("[data-board] [role=alert]", { hasText: "Kirimannya nggak masuk" }).waitFor();
    await settle(page);
    assert.equal(await inSight(page, "[data-board] [role=alert]"), "");
    await page.locator(ACTION).click();
    await page.getByRole("heading", { name: "Lagi diperiksa" }).waitFor();
    assert.deepEqual(bodies[1], { trunk: "frontend", live_url: sent("").live_url, code_url: sent("").code_url, story: "Menunya, lalu kubetulkan." });
    await close();
  },
  async "the door tells the last score on a phone, and the result leads back per skill"(browser) {
    const door = await open(browser, "ujian-tampilan", { saved: tried, width: 360, height: 740 });
    assert.equal(await door.page.getByRole("heading", { name: "Terakhir 4 dari 6" }).filter({ visible: true }).count(), 1);
    assert.equal(await door.page.getByText("Masih lemah: Tarik sampai lega, Muat di HP teman.").filter({ visible: true }).count(), 1);
    await fail(door.page);
    const groups = await door.page.locator("[data-board] section").evaluateAll((all) => all.map((one) => [one.querySelectorAll("li").length, one.querySelector("a").textContent, one.querySelector("a").getAttribute("href")]));
    assert.equal(groups.reduce((sum, [count]) => sum + count, 0), 6);
    assert.deepEqual(groups.map(([, ...link]) => link).sort(), [["Ulangi Muat di HP teman", "#/layar"], ["Ulangi Tarik sampai lega", "#/jarak"]]);
    await door.close();
  },
  async "a lock names every need, how it stands, and where to start"(browser) {
    const look = (page) => page.evaluate(() => ({ said: document.querySelector("[data-board] p").textContent, needs: [...document.querySelectorAll("[data-board] li")].map((one) => [one.querySelector("b").textContent, one.querySelector("small").textContent, !!one.querySelector("svg")]), go: document.querySelector("[data-board] .go").getAttribute("href"), aside: [...document.querySelectorAll("[data-board] p")].slice(1).map((one) => one.textContent) }));
    const fresh = await open(browser, "bengkel");
    assert.deepEqual(await look(fresh.page), { said: "Syaratnya, 0 dari 3 beres", needs: ["Pecah yang numpuk", "Foto yang hilang", "Muat di HP teman"].map((name) => [name, "Terkunci", true]), go: "#/penjawab", aside: ["Yang terkunci punya syarat juga. Jalannya mulai dari “Siapa yang menjawab?”."] });
    await fresh.page.locator(ACTION).click(); await settled(fresh.page, "#/penjawab");
    await fresh.close();
    // Covered by an exam counts, and the way on is one of the needs itself.
    const near = await open(browser, "bengkel", { saved: [...passed(["penjawab"]), ...passed(["isi", "struktur"]), ...passed(["ujian-tampilan"])] });
    assert.deepEqual(await look(near.page), { said: "Syaratnya, 2 dari 3 beres", needs: [["Pecah yang numpuk", "Tes ulang", true], ["Foto yang hilang", "Bisa", true], ["Muat di HP teman", "Lewat ujian", true]], go: "#/alamat", aside: [] });
    await near.close();
    const single = await open(browser, "isi");
    assert.deepEqual((await look(single.page)).needs, [["Siapa yang menjawab?", "Bisa", true]]);
    await single.close();
  },
  async "the finish says what someone can do now, on a phone too, and leads on"(browser) {
    const { page, close } = await open(browser, "isi", { ...lastPart, width: 360, height: 740 });
    await finish(page);
    assert.equal(await page.getByText("Kamu bisa mengganti isi halaman lewat kodenya.").filter({ visible: true }).count(), 1);
    assert.match(await page.locator("[data-board]").textContent(), /Tes ulang besok, 0 dari 2 hari berhasil\./);
    assert.deepEqual(await page.locator(ACTION).evaluate((one) => [one.textContent, one.getAttribute("href")]), ["Lanjut: Seribu orang bareng", "#/ramai"]);
    // Left open overnight. The run of yesterday did count, so it may not say otherwise.
    await page.evaluate(() => {
      const Real = Date, DAY = 86_400_000;
      window.Date = class extends Real { constructor(...given) { super(...(given.length ? given : [Real.now() + DAY])); } static now() { return Real.now() + DAY; } };
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.getByText("Waktunya tes ulang, 0 dari 2 hari berhasil.").waitFor();
    assert.equal(await page.getByText("Belum dihitung").count(), 0);
    // Asked once: "Nanti aja" is remembered.
    await page.getByRole("button", { name: "Nanti aja" }).click();
    assert.equal(await page.getByText("Simpan progres ini?").count(), 0);
    assert.ok(await page.evaluate(() => localStorage.getItem("rpn.learn.offer.v1")));
    await page.locator(ACTION).click(); await settled(page, "#/ramai");
    await close();
    const own = await open(browser, "isi", { ...lastPart, user: someone });
    await finish(own.page);
    assert.equal(await own.page.getByText("Simpan progres ini?").count(), 0, "offers an account to someone who has one");
    await own.close();
  },
  async "the finish leads to an exam, a project, or says it stuck"(browser) {
    const ends = async (saved) => {
      const { page, close } = await open(browser, "isi", { ...lastPart, saved });
      await finish(page);
      const out = await page.evaluate(() => ({ title: document.querySelector("h1").textContent, go: [document.querySelector("[data-board] .go").textContent, document.querySelector("[data-board] .go").getAttribute("href")], said: document.querySelector("[data-board]").textContent }));
      await close();
      return out;
    };
    const part = passed(["penjawab", "ramai", "struktur", "alamat"]);
    assert.deepEqual((await ends(part)).go, ["Ikut ujian Isi halaman", "#/ujian-isi-halaman"]);
    assert.deepEqual((await ends([...part, ...passed(["isi-halaman", "tampilan", "interaksi", "cara-kerja"].map((one) => `ujian-${one}`))])).go, ["Kirim proyek Frontend", "#/proyek/frontend"]);
    const partial = await ends(passed(["penjawab", "isi"], 10));
    // Picked up at the last part, so it is no whole run and today's turn is still there.
    assert.match(partial.said, /Belum dihitung.*Masih bisa hari ini, 0 dari 2 hari/);
    const again = await ends([...passed(["penjawab", "isi"], 10), ...passed(["isi"], 2)]);
    assert.equal(again.title, "Ini udah nempel.");
    assert.match(again.said, /Tes ulang selesai/);
    assert.doesNotMatch(again.said, /besok|hari ini/);
  },
  async "everyone is sent where they belong"(browser) {
    for (const [route, user, to] of [["akun", null, "#/masuk"], ["kenalan", null, "#/masuk"], ["proyek/frontend", null, "#/masuk"], ["masuk", newcomer, "#/kenalan"], ["akun", newcomer, "#/kenalan"], ["masuk", someone, "#/"], ["daftar", someone, "#/"], ["lupa", someone, "#/"], ["kenalan", someone, "#/"]]) {
      const { page, close } = await open(browser, route, { user });
      await settled(page, to).catch(() => assert.fail(`${route} as ${user ? user.username ?? "someone without a name" : "a guest"} ends at ${page.url().split("#")[1]}, not ${to}`));
      await close();
    }
    for (const [route, user] of [["atur-ulang/contoh", null], ["atur-ulang/contoh", someone], ["akun", someone]]) {
      const { page, close } = await open(browser, route, { user });
      await page.waitForTimeout(200);
      assert.equal(new URL(page.url()).hash, `#/${route}`);
      await close();
    }
  },
  async "signing in waits, complains, keeps what was typed and goes on"(browser) {
    let answer; const answers = [(to) => to.abort(), (to) => to.fulfill({ status: 401, json: {} }), (to, server) => { server.user = someone; return to.fulfill({ json: someone }); }];
    const { page, close } = await open(browser, "masuk", { api: { login: async (to, server) => { await new Promise((done) => (answer = done)); return answers.shift()(to, server); } } });
    await page.locator("[name=email]").click(); await page.keyboard.type("contoh@example.test");
    await page.locator("[name=password]").click(); await page.keyboard.type("kucing suka ngoding");
    for (const said of [/Servernya nggak menjawab/, /nggak cocok/]) {
      await page.keyboard.press("Enter");
      await page.locator(`${ACTION}[aria-busy=true]`).waitFor();
      assert.equal(await page.locator(ACTION).textContent(), "Sebentar...");
      // The pointer is still on the button that was just pressed, which used to turn it white under pale words.
      await page.locator(ACTION).hover({ force: true });
      // With motion off a colour still takes a few frames to arrive.
      await page.waitForTimeout(150);
      assert.notEqual(await page.locator(ACTION).evaluate((one) => getComputedStyle(one).backgroundColor), "rgb(255, 255, 255)", "the waiting button turns white");
      answer();
      await page.locator("[data-board] [role=alert]", { hasText: said }).waitFor();
      assert.equal(await page.locator("[name=password]").inputValue(), "kucing suka ngoding");
    }
    await page.keyboard.press("Enter"); await page.locator(`${ACTION}[aria-busy=true]`).waitFor(); answer();
    await settled(page, "#/");
    await close();
  },
  async "a forgotten password, a used link and a new password each say what comes next"(browser) {
    const lost = await open(browser, "lupa", { api: { forgot: (to) => to.fulfill({ status: 204 }) } });
    await lost.page.locator("[name=email]").click(); await lost.page.keyboard.type("aku@contoh.test"); await lost.page.keyboard.press("Enter");
    await lost.page.locator("[role=status]", { hasText: "aku@contoh.test" }).waitFor();
    assert.equal(await lost.page.locator(ACTION).getAttribute("href"), "#/masuk");
    await lost.close();
    for (const [status, said, to] of [[410, /kedaluwarsa/, "#/lupa"], [204, /sudah diganti/, "#/masuk"]]) {
      const { page, close } = await open(browser, "atur-ulang/contoh", { api: { reset: (answer) => answer.fulfill({ status, ...(status === 410 && { json: {} }) }) } });
      await page.locator("[name=password]").click(); await page.keyboard.type("kucing suka ngoding"); await page.keyboard.press("Enter");
      await page.locator("[role=status]", { hasText: said }).waitFor();
      assert.equal(await page.locator(ACTION).getAttribute("href"), to);
      await close();
    }
  },
  async "a server that is away says so again, and lets someone in once it is back"(browser) {
    const { page, server, close } = await open(browser, "masuk", { down: true });
    await page.locator(ACTION).click();
    await page.locator("[role=status]", { hasText: "Masih belum menjawab" }).waitFor();
    server.down = false;
    await page.locator(ACTION).click();
    await page.locator("[name=email]").waitFor();
    await close();
  },
  async "a name that cannot be used takes the focus, and three quick taps send once"(browser) {
    let calls = 0, answer; const held = new Promise((done) => (answer = done));
    const { page, close } = await open(browser, "kenalan", { user: newcomer, api: { username: async (to) => { calls++; await held; return to.fulfill({ status: 409, json: {} }); } } });
    const complaint = () => page.evaluate(() => { const one = document.querySelector("[name=username]"); return [document.activeElement === one, one.getAttribute("aria-invalid"), document.getElementById(one.getAttribute("aria-describedby")).textContent]; });
    await page.locator("[name=username]").click(); await page.keyboard.type("a b");
    await page.locator(ACTION).click();
    await page.locator("[name=username][aria-invalid=true]").waitFor();
    assert.deepEqual(await complaint(), [true, "true", "Pakai 3 sampai 20 huruf, angka, atau garis bawah. Tanpa spasi."]);
    assert.equal(calls, 0, "sent a name it could have refused itself");
    await page.locator("[name=username]").fill(""); await page.keyboard.type("contoh");
    await page.evaluate((what) => { const button = document.querySelector(what); button.click(); button.click(); button.click(); }, ACTION);
    await page.locator(`${ACTION}[aria-busy=true]`).waitFor(); await page.waitForTimeout(100);
    assert.equal(calls, 1);
    answer();
    await page.locator("[name=username][aria-invalid=true]").waitFor();
    assert.deepEqual(await complaint(), [true, "true", "Sudah dipakai orang lain. Coba yang lain."]);
    await close();
  },
  async "a name is sent by Enter, and by the button outside the form"(browser) {
    for (const press of [(page) => page.keyboard.press("Enter"), (page) => page.locator(ACTION).click()]) {
      let calls = 0;
      const { page, close } = await open(browser, "kenalan", { user: newcomer, api: { username: (to, server) => { calls++; server.user = someone; return to.fulfill({ json: someone }); } } });
      await page.locator("[name=username]").click(); await page.keyboard.type("contoh");
      await press(page); await settled(page, "#/");
      assert.equal(calls, 1);
      await close();
    }
  },
});

runTests(tests, option("--only"));
