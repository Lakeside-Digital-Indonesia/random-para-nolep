const assert = require("node:assert/strict");

const status = page => page.locator("[data-comic] [role=status]").innerText();
const drawn = page => page.locator("[data-comic] section span.sr").first().textContent();
const says = async (page, kind) => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);
const guesses = (page, scene) => page.evaluate(scene => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
  .filter(event => event.lesson === "misi-game" && event.scene === scene && event.kind === "guess"), scene);
const presses = async (tap, ...names) => { for (const name of names) await tap(name); };
const latency = "Ukur latency", line = "Cek jalurnya", pictures = "Hitung gambarnya", point = "Tunjuk sebabnya";

require("./main-dasar.cjs")(process.env.DASAR_PORT, "misi-game", ["ngelag"], [
  // A film takes the whole line, so presses wait.
  async (tap, page) => {
    assert.doesNotMatch(await status(page), /jauh|penuh|lambat/);
    await presses(tap, pictures, point);
    assert.equal(await drawn(page), "Latency: belum dicek. Sisa jalur rumah: belum dicek. Gambar tiap detik: 60.");
    await tap("HP lambat menggambar");
    await says(page, "wrong");
    await presses(tap, "Periksa lagi", latency);
    assert.match(await drawn(page), /Jarak: 30\. Banyaknya router: 20\. Queue di router: 180\. Latency: 230/);
    await presses(tap, point, "Server-nya jauh", "Minta petunjuk");
    await says(page, "hint");
    await presses(tap, "Periksa lagi", line, point, "Jalurnya penuh unduhan", "Pilih tindakan", "Kurangi hiasan game");
    await says(page, "seen");
    await presses(tap, "Coba tindakan lain", "Jeda unduhan lain");
    await says(page, "right");
    assert.deepEqual((await guesses(page, "kejadian")).map(event => event.ok), [false, false, true, true]);
    await tap("Lanjut");
  },
  // The internet is fine, and the phone cannot keep up.
  async (tap, page) => {
    await presses(tap, latency, pictures);
    assert.match(await drawn(page), /12 gambar tiap detik\. Yang diperlukan 30/);
    await presses(tap, point, "HP lambat menggambar", "Pilih tindakan", "Kurangi hiasan game");
    await says(page, "right");
    await tap("Lanjut");
  },
  // More bandwidth is the claim. The line is almost empty, and the server is far.
  async (tap, page) => {
    await presses(tap, line);
    assert.match(await drawn(page), /Sisanya: 45 Mbps/);
    await presses(tap, latency, point, "Server-nya jauh", "Pilih tindakan", "Pilih server dekat");
    await says(page, "right");
    await tap("Lanjut");
  },
  // Far and full. Either helps, and only measuring again shows that it was not enough.
  async (tap, page) => {
    await presses(tap, latency, point, "Server-nya jauh", "Pilih tindakan", "Pilih server dekat");
    await says(page, "seen");
    await presses(tap, "Periksa lagi", latency);
    assert.match(await drawn(page), /Jarak: 20\..*Queue di router: 180\. Latency: 220/);
    await presses(tap, line, point, "Jalurnya penuh unduhan", "Pilih tindakan", "Pilih server dekat");
    assert.match(await status(page), /sudah dilakukan tadi/);
    await presses(tap, "Coba tindakan lain", "Jeda unduhan lain");
    await says(page, "right");
    assert.ok((await guesses(page, "coba")).every(event => event.ok || event.thought && event.truth));
    await tap("Lanjut");
  },
]);
