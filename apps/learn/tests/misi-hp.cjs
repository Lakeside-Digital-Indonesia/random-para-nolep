const assert = require("node:assert/strict");

const status = page => page.locator("[data-comic] [role=status]").innerText();
const journal = (page, scene) => page.evaluate(scene => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
  .filter(event => event.lesson === "misi-hp" && event.scene === scene), scene);
const says = async (page, kind) => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);
const drawn = page => page.locator("[data-comic] section .sr").first().textContent();
const presses = async (tap, ...names) => { for (const name of names) await tap(name); };

/** The free lab over a part of the mission: what is tried there changes one thing, is explained, and is never written down. */
async function lab(page) {
  const all = () => page.evaluate(() => JSON.stringify([localStorage.getItem("rpn.learn.journal.v1"), localStorage.getItem("rpn.learn.place.v1")]));
  const inLab = page.getByRole("dialog", { name: "Lab HP bebas" }), door = page.getByRole("button", { name: "Lab HP bebas" });
  const mission = page.locator("[data-comic]").first(), before = [await all(), await mission.textContent()];
  const press = async (...names) => { for (const name of names) await inLab.getByRole("button", { name, exact: true }).click(); };
  const boxes = () => inLab.locator("section .sr").textContent(), told = () => inLab.getByRole("status").innerText();
  const row = async (name) => (await boxes()).match(name === "RAM" ? /^RAM.*?(?=\. Penyimpanan)/ : /Penyimpanan \d.*/)[0];
  assert.equal(await door.evaluate(one => one === document.activeElement), false, "the way in takes the focus of the part");
  await door.focus(); await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Ukuran ruang");
  const start = await boxes();

  // More storage leaves RAM as it was, so the game still does not fit.
  await press("Ide percobaan", "RAM sempit");
  const ram = await row("RAM");
  await press("Ukuran ruang", "Tambah penyimpanan", "Tambah penyimpanan");
  assert.equal(await row("RAM"), ram);
  assert.match(await row("Simpan"), /^Penyimpanan 10 kotak/);
  await press("Tambah penyimpanan");
  assert.match(await told(), /paling banyak 10 kotak/);
  await press("Kembali", "Aplikasi", "Buka game");
  assert.match(await told(), /Game perlu 4 kotak RAM, sisanya 1/);
  assert.equal(await row("RAM"), ram);
  await press("Kembali", "Ukuran ruang", "Kurangi RAM", "Kurangi RAM");
  assert.match(await told(), /tidak bisa jadi 6 kotak. Yang terpakai 7/);

  // Without power only what was saved is left.
  await press("Kembali", "Ide percobaan", "Foto belum disimpan");
  const files = await row("Simpan");
  await press("Matikan HP");
  assert.match(await told(), /belum disimpan hilang/);
  assert.match(await row("RAM"), /^RAM 8 kotak\. Kosong 8$/);
  assert.equal((await row("Simpan")).replace(" HP mati.", ""), files);
  await press("Aplikasi", "Buka kamera");
  assert.match(await told(), /HP sedang mati/);
  await press("Kembali", "Nyalakan HP", "Aplikasi", "Buka kamera", "Kembali", "Foto & video", "Potret Moci", "Simpan foto", "Kembali", "Matikan HP");
  assert.match(await row("Simpan"), /Foto 3/);
  await press("Lihat jejak");
  assert.equal(await inLab.locator("ol li").count(), 8);
  await press("Ulang dari awal");
  assert.equal(await boxes(), start);

  await page.keyboard.press("Escape");
  assert.equal(await inLab.count(), 0);
  assert.equal(await door.evaluate(one => one === document.activeElement), true, "the focus does not come back to the way in");
  assert.deepEqual([await all(), await mission.textContent()], before);
}

require("./main-dasar.cjs")(process.env.DASAR_PORT, "misi-hp", ["memori", "simpan"], [
  // The photo that is not saved. Looking everywhere costs nothing, and only a cause that is pointed at gets judged.
  async (tap, page) => {
    assert.equal(await page.getByRole("button", { name: "Lab HP bebas" }).count(), 0, "the lab is offered beside the challenges");
    await presses(tap, "Periksa RAM", "Periksa aplikasi", "Periksa penyimpanan");
    assert.match(await drawn(page), /Video 4, Foto 4, Kosong 0/);
    assert.deepEqual(await journal(page, "kejadian"), []);
    await tap("Periksa RAM");
    await tap("Ini sebabnya");
    await says(page, "wrong");
    assert.match(await status(page), /3 kotak kosong/);
    await presses(tap, "Periksa penyimpanan", "Ini sebabnya");
    await says(page, "right");
    // Closing an app gives room in one row only.
    const before = await drawn(page);
    await presses(tap, "Atur aplikasi", "Hentikan musik");
    assert.equal((await drawn(page)).split("Penyimpanan")[1], before.split("Penyimpanan")[1]);
    await tap("Simpan foto");
    await says(page, "seen");
    assert.match(await status(page), /tidak tersimpan/);
    await presses(tap, "Atur lagi", "Atur penyimpanan", "Hapus video di HP");
    assert.match(await status(page), /belum ada salinannya/);
    await presses(tap, "Kembalikan video", "Salin ke laptop", "Hapus video di HP");
    assert.match(await status(page), /cuma separuh/);
    await presses(tap, "Kembalikan video", "Salin lagi", "Putar salinan di laptop", "Hapus video di HP", "Simpan foto");
    assert.match(await status(page), /lagunya berhenti/);
    await presses(tap, "Atur lagi", "Atur aplikasi", "Putar musik", "Simpan foto");
    await says(page, "right");
    // What was tried on the way is no wrong guess. The one that was pointed at is.
    assert.deepEqual((await journal(page, "kejadian")).filter(event => event.kind === "guess").map(event => event.ok), [false, true, true]);
    await tap("Lanjut");
  },
  // The camera that does not open. The game or the editor gives enough room, and either will do.
  async (tap, page) => {
    await presses(tap, "Periksa RAM", "Ini sebabnya", "Atur aplikasi", "Tutup editor", "Buka kamera");
    await says(page, "right");
    assert.match(await drawn(page), /Kamera 3/);
    await tap("Lanjut");
  },
  // Both are short. Storage first here, and the hint waits for a second failure.
  async (tap, page) => {
    const hint = page.getByRole("button", { name: "Minta petunjuk" });
    await presses(tap, "Periksa penyimpanan", "Ini sebabnya", "Rekam");
    assert.match(await status(page), /belum mau terbuka/);
    assert.equal(await hint.count(), 0);
    await presses(tap, "Atur lagi", "Atur penyimpanan", "Salin ke laptop", "Putar salinan di laptop", "Hapus video di HP", "Rekam");
    assert.match(await status(page), /belum mau terbuka/);
    await tap("Minta petunjuk");
    await says(page, "hint");
    await presses(tap, "Atur HP", "Atur aplikasi", "Tutup game", "Rekam");
    await says(page, "right");
    assert.match(await drawn(page), /Rekaman 3/);
    await tap("Lanjut");
  },
  // The black screen. No room that is freed brings the picture back, and nothing on the first screen names the cause.
  async (tap, page) => {
    assert.doesNotMatch(await page.locator("[data-comic]").innerText(), /izin|boleh/i);
    await presses(tap, "Periksa RAM", "Ini sebabnya");
    await says(page, "wrong");
    await presses(tap, "Periksa aplikasi", "Ini sebabnya", "Atur penyimpanan", "Hapus satu foto", "Coba pindai");
    assert.match(await status(page), /masih hitam/);
    await presses(tap, "Atur lagi", "Atur aplikasi", "Hentikan musik", "Coba pindai");
    assert.match(await status(page), /masih hitam/);
    await presses(tap, "Atur lagi", "Atur aplikasi", "Izinkan pemindai pakai kamera", "Atur aplikasi", "Putar musik", "Coba pindai");
    assert.match(await status(page), /satu foto Dini hilang/);
    await presses(tap, "Atur lagi", "Atur penyimpanan", "Kembalikan foto", "Coba pindai");
    await says(page, "right");
    assert.ok((await journal(page, "coba")).every(event => event.kind !== "guess" || event.ok || (event.thought && event.truth)));
    await tap("Lanjut");
    // Halfway through the four pictures, which have to be as they were.
    await tap("Buka gambar pertama");
    await lab(page);
    await page.reload();
  },
]);
