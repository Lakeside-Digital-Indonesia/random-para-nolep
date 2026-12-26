const assert = require("node:assert/strict");

const status = page => page.locator("[data-comic] [role=status]").innerText();
const drawn = page => page.locator("[data-comic] section span.sr").first().textContent();
const says = async (page, kind) => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);
const guesses = (page, scene) => page.evaluate(scene => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
  .filter(event => event.lesson === "misi-foto" && event.scene === scene && event.kind === "guess"), scene);
const presses = async (tap, ...names) => { for (const name of names) await tap(name); };
const room = "Cek ruang HP", net = "Cek jaringan", code = "Baca kode server", point = "Tunjuk sebabnya";

require("./main-dasar.cjs")(process.env.DASAR_PORT, "misi-foto", ["kirim", "wifi", "misi-hp"], [
  // Full bars, and nothing beyond the router.
  async (tap, page) => {
    assert.doesNotMatch(await status(page), /putus|habis|menolak/);
    await presses(tap, code, point);
    assert.equal(await drawn(page), "Ruang HP: belum dicek. Situs lain: belum dicek. Kode server: tidak ada.");
    await tap("Server-nya menolak");
    await says(page, "wrong");
    await presses(tap, "Periksa lagi", room, point, "Ruang HP-nya habis", "Minta petunjuk");
    await says(page, "hint");
    await presses(tap, "Periksa lagi", net);
    assert.match(await drawn(page), /Garis sinyal: penuh\. Situs lain: gagal dibuka/);
    await presses(tap, point, "Jaringannya putus", "Pilih tindakan", "Perkecil fotonya");
    await says(page, "seen");
    await presses(tap, "Coba tindakan lain", "Pakai data seluler");
    await says(page, "right");
    assert.deepEqual((await guesses(page, "kejadian")).map(event => event.ok), [false, false, true, true]);
    await tap("Lanjut");
  },
  // No room for the copy, and so none for a smaller photo either.
  async (tap, page) => {
    await presses(tap, net, room);
    assert.match(await drawn(page), /Ruang kosong: 1 MB\. Salinan foto: 4 MB/);
    await presses(tap, point, "Ruang HP-nya habis", "Pilih tindakan", "Perkecil fotonya");
    assert.match(await status(page), /tidak bisa dibuat/);
    await presses(tap, "Coba tindakan lain", "Pindahkan video lama");
    await says(page, "right");
    await tap("Lanjut");
  },
  // The signal is the claim, and the code disproves it.
  async (tap, page) => {
    await presses(tap, code);
    assert.match(await drawn(page), /Garis di HP: 100%\. Kode server: 413/);
    await presses(tap, point, "Jaringannya putus");
    await says(page, "wrong");
    await presses(tap, "Periksa lagi", net, point, "Server-nya menolak", "Pilih tindakan", "Perkecil fotonya");
    await says(page, "right");
    await tap("Lanjut");
  },
  // The refusal shows only once the line works.
  async (tap, page) => {
    await presses(tap, code);
    assert.match(await drawn(page), /Kode server: tidak ada/);
    await presses(tap, net, point, "Jaringannya putus", "Pilih tindakan", "Pakai data seluler");
    await says(page, "seen");
    await presses(tap, "Periksa lagi", code);
    assert.match(await drawn(page), /Kode server: 413/);
    await presses(tap, point, "Server-nya menolak", "Pilih tindakan", "Pakai data seluler");
    assert.match(await status(page), /sudah dilakukan tadi/);
    await presses(tap, "Coba tindakan lain", "Perkecil fotonya");
    await says(page, "right");
    assert.ok((await guesses(page, "coba")).every(event => event.ok || event.thought && event.truth));
    await tap("Lanjut");
  },
]);
