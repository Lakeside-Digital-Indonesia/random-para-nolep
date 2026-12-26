const assert = require("node:assert/strict");

const status = page => page.locator("[data-comic] [role=status]").innerText();
const drawn = page => page.locator("[data-comic] section span.sr").first().textContent();
const says = async (page, kind) => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);
const guesses = (page, scene) => page.evaluate(scene => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
  .filter(event => event.lesson === "misi-video" && event.scene === scene && event.kind === "guess"), scene);
const presses = async (tap, ...names) => { for (const name of names) await tap(name); };
const line = "Cek jalurnya", cpu = "Cek CPU", stock = "Cek cadangan video", point = "Tunjuk sebabnya";

require("./main-dasar.cjs")(process.env.DASAR_PORT, "misi-video", ["bandwidth", "ganda"], [
  // Shared. Looking costs nothing, and what was not opened is not given away.
  async (tap, page) => {
    assert.doesNotMatch(await page.locator("[data-comic] [role=status]").innerText(), /dibagi|sibuk|telat/);
    await presses(tap, stock, cpu);
    assert.equal((await guesses(page, "kejadian")).length, 0);
    await tap(point);
    assert.equal(await drawn(page), "Cadangan: 0 detik. Data yang datang: belum dicek. Giliran video: 4 dari 8.");
    await tap("CPU-nya sibuk");
    await says(page, "wrong");
    await presses(tap, "Periksa lagi", line, point, "Situsnya telat mengirim");
    await tap("Minta petunjuk");
    await says(page, "hint");
    await presses(tap, "Periksa lagi", line, point, "Jalurnya dibagi");
    await says(page, "right");
    // What does not help shows why, and is put back.
    await presses(tap, "Pilih tindakan", "Turunkan mutu video");
    await says(page, "seen");
    assert.match(await status(page), /buram/);
    assert.equal(await drawn(page), "Videonya berjalan, tapi buram.");
    await presses(tap, "Coba tindakan lain", "Tutup aplikasi lain");
    await presses(tap, "Periksa lagi", line);
    assert.match(await drawn(page), /3 perangkat/);
    await presses(tap, point, "Jalurnya dibagi", "Pilih tindakan", "Jeda unduhan lain");
    await says(page, "right");
    assert.deepEqual((await guesses(page, "kejadian")).map(event => event.ok), [false, false, true, true, true]);
    await tap("Lanjut");
  },
  // The same words on the first screen, and another cause.
  async (tap, page) => {
    await presses(tap, stock);
    assert.match(await drawn(page), /2 menit 40 detik/);
    await presses(tap, cpu, point, "CPU-nya sibuk", "Pilih tindakan", "Tutup aplikasi lain");
    await says(page, "right");
    await tap("Lanjut");
  },
  // The claim is wrong: the line at home is wide, and hardly anything comes.
  async (tap, page) => {
    await presses(tap, line);
    assert.match(await drawn(page), /Kabel rumah: 40 Mbps\. Mengunduh juga: tidak ada\. Yang didapat: 3 Mbps/);
    await presses(tap, point, "Situsnya telat mengirim", "Pilih tindakan", "Turunkan mutu video");
    await says(page, "right");
    await tap("Lanjut");
  },
  // Two at once. What helped stays, and the clues are read again.
  async (tap, page) => {
    await presses(tap, line, point, "Jalurnya dibagi", "Pilih tindakan", "Jeda unduhan lain");
    await says(page, "seen");
    await presses(tap, "Periksa lagi", stock);
    assert.match(await drawn(page), /2 menit 40 detik/);
    // Asked for a second time, it does not claim to have changed anything again.
    await presses(tap, cpu, point, "CPU-nya sibuk", "Pilih tindakan", "Jeda unduhan lain");
    assert.match(await status(page), /sudah dilakukan tadi/);
    await presses(tap, "Coba tindakan lain", "Tutup aplikasi lain");
    await says(page, "right");
    const all = await guesses(page, "coba");
    assert.ok(all.every(event => event.ok || event.thought && event.truth));
    await tap("Lanjut");
  },
]);
