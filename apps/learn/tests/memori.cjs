const assert = require("node:assert/strict");

const status = page => page.locator("[data-comic] [role=status]").innerText();
const journal = (page, scene) => page.evaluate(scene => JSON.parse(localStorage.getItem("rpn.learn.journal.v1"))
  .filter(event => event.lesson === "memori" && event.scene === scene), scene);
// What the page says about the last press. A guess is not judged before the evidence, and what the machine did is no mistake.
const says = async (page, kind) => assert.equal(await page.locator("[data-comic]").getAttribute("data-feedback"), kind);
const drawn = page => page.locator("[data-comic] section .sr").first().textContent();

/** The look inside is extra: leaving it halfway or at the end changes nothing, and the focus goes back to the button. */
async function lookInside(tap, page) {
  const all = () => page.evaluate(() => JSON.stringify(localStorage)), focused = () => page.evaluate(() => document.activeElement.textContent);
  // By its class: a closed dialog has no role any more, a moment before it is gone from the page.
  const opener = page.getByRole("button", { name: "Lihat RAM asli" }), dialog = page.locator("dialog.guide"), news = text => dialog.getByText(text).waitFor();
  const [kept, asked, seen] = [await all(), await status(page), await drawn(page)];
  assert.notEqual(await focused(), "Lihat RAM asli");
  await opener.press("Enter");
  assert.equal(await focused(), "RAM-nya di mana?");
  await presses(tap, "Lebih dekat", "Mundur");
  assert.equal(await focused(), "Lebih dekat");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  assert.equal(await focused(), "Lihat RAM asli");
  await opener.press("Enter");
  await presses(tap, "Lebih dekat", "Lebih dekat", "Lebih dekat", "Tunggu", "Isi ulang");
  await news(/jadi ditulis 1 lagi/);
  await presses(tap, "Tunggu", "Tunggu", "Isi ulang");
  await news(/Terlambat/);
  assert.equal(await focused(), "Tulis 1 lagi");
  await presses(tap, "Tulis 1 lagi", "Matikan HP");
  await news(/isinya hilang/);
  await presses(tap, "Lanjut", "Lanjut", "Mundur", "Lanjut", "Tidak, harus berjejer");
  await news(/sudah cukup/);
  await tap("Ke simulasi");
  await dialog.waitFor({ state: "detached" });
  assert.equal(await focused(), "Lihat RAM asli");
  assert.deepEqual([await all(), await status(page), await drawn(page)], [kept, asked, seen]);
}
const presses = async (tap, ...names) => { for (const name of names) await tap(name); };

require("./main-dasar.cjs")(process.env.DASAR_PORT, "memori", ["prosesor", "simpan"], [
  async (tap, page) => {
    await tap("Buka kamera");
    await says(page, "seen");
    // The numbers are shown, and what to close is not.
    assert.match(await status(page), /perlu 3 kotak, yang kosong cuma 2/);
    assert.doesNotMatch(await status(page), /tutup|hentikan/i);
    await tap("Periksa game");
    assert.match(await status(page), /4 kotak untuk data arena/);
    await tap("Periksa musik");
    await tap("Atur aplikasi");
    // Opening and closing is free, and brings back what was there.
    await tap("Tutup game");
    await tap("Buka game");
    assert.match(await drawn(page), /Game 4, Musik 2, kosong 2/);
    await tap("Buka kamera");
    await says(page, "seen");
    await tap("Atur aplikasi");
    assert.deepEqual(await journal(page, "kejadian"), []);
    // Without music the camera fits, but that is only half of what Dini wants.
    await tap("Hentikan musik");
    await tap("Buka kamera");
    await says(page, "guess");
    await tap("4 kotak");
    await says(page, "wrong");
    await tap("Cek lagunya");
    await says(page, "seen");
    assert.match(await status(page), /lagunya berhenti/);
    await tap("Atur lagi");
    await tap("Putar musik");
    await tap("Tutup game");
    await tap("Buka kamera");
    await tap("3 kotak");
    await says(page, "right");
    assert.match(await drawn(page), /Musik 2, Kamera 3, kosong 3/);
    assert.deepEqual((await journal(page, "kejadian")).map(event => event.kind + event.ok), ["guessfalse", "guesstrue"]);
    await tap("Cek lagunya");
    await tap("Lanjut");
  },
  async (tap, page) => {
    await tap("Pindah ke RAM");
    await says(page, "wrong");
    assert.match(await drawn(page), /Foto 2, Kosong 1\. Simpan\. Foto/);
    await tap("Lihat satu baris foto");
    await tap("2 titik");
    await says(page, "wrong");
    assert.match(await status(page), /5 \+ 3 = 8/);
    await tap("Lanjut");
  },
  async (tap, page) => {
    const entries = () => journal(page, "coba");
    await says(page, "guess");
    await tap("Cek pemakaian");
    await says(page, null);
    await tap("Buat dugaan");
    await tap("4 kotak");
    await says(page, "guess");
    await tap("Hentikan musik");
    assert.match(await status(page), /1 \+ 2 = 3/);
    await says(page, "wrong");
    await tap("Buka game");
    assert.match(await status(page), /kurang satu/);
    await says(page, "seen");
    const before = await entries();
    await lookInside(tap, page);
    await tap("Mulai dari awal");
    await tap("Tutup kamera");
    await tap("Buka game");
    assert.doesNotMatch(await status(page), /\d \+ \d/);
    assert.deepEqual(await entries(), before);
    await tap("Foto tersimpan hilang");
    await tap("Periksa lagi");
    await tap("RAM jadi lebih besar");
    await tap("Periksa lagi");
    await tap("3 kotak RAM jadi kosong");
    await says(page, "right");
    assert.match(await status(page), /1 kotak kosong ditambah 3/);
    await tap("Jalankan game");
    await tap("Coba panggilan");
    // The evidence comes before anything is closed. Counting it and choosing again is no mistake.
    const hint = page.getByRole("button", { name: "Minta petunjuk" }), chosen = await entries();
    await tap("Pilih jadwal (B)");
    await tap("3 kosong + 2 dari jadwal");
    await says(page, "guess");
    assert.match(await drawn(page), /Jadwal 2/);
    await tap("Pilih yang lain");
    assert.deepEqual(await entries(), chosen);
    // Whoever only switches to the other button after a miss has to miss again.
    await tap("Pilih jadwal (B)");
    await tap("3 kosong + 2 dari jadwal");
    await tap("Tutup jadwal");
    await says(page, "wrong");
    assert.match(await status(page), /3 \+ 2 = 5/);
    await tap("Coba lagi");
    assert.equal(await hint.count(), 0);
    await tap("Pilih peta (A)");
    await tap("2 kosong + 2 dari peta");
    await tap("Tutup peta");
    assert.match(await status(page), /2 \+ 2 = 4/);
    await tap("Coba lagi");
    await tap("Minta petunjuk");
    await says(page, "hint");
    await tap("Tandai musik");
    assert.equal((await entries()).filter(event => event.kind === "hint").length, 1);
    await tap("Pilih peta (A)");
    await tap("Yang dibuka pertama pasti berat");
    assert.match(await status(page), /belum tentu berat/);
    await tap("Peta dan jadwal sama besar");
    assert.match(await status(page), /tidak sama besar/);
    await tap("2 kosong + 4 dari peta");
    assert.doesNotMatch(await status(page), /= 6/);
    await tap("Tutup peta");
    await says(page, "right");
    assert.match(await status(page), /jadwal tetap terbuka/);
    assert.ok(!(await entries()).some(event => event.kind === "solved"));
    await tap("Lanjut");
  },
  async (tap, page) => {
    await tap("Foto berkumis");
    await says(page, "guess");
    await tap("Buka foto");
    await says(page, "wrong");
    // The saved photo is another one now, so the button that was left is wrong as well.
    await tap("Coba foto lain");
    assert.match(await drawn(page), /RAM berpita\. Foto di Simpan berkumis/);
    await tap("Foto berkumis");
    await tap("Buka foto");
    await says(page, "right");
    await tap("Bandingkan dengan HP asli");
    assert.match(await status(page), /belum tentu RAM/);
    await tap("Lanjut");
  },
]);
