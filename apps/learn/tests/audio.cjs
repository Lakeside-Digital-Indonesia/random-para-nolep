const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "audio", ["byte"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "audio"));
  // It has to work without any sound, and may never ask to hear anything.
  await page.evaluate(() => { for (const name of ["AudioContext", "Audio"]) window[name] = () => { throw new Error(`${name} was used`); }; navigator.mediaDevices && (navigator.mediaDevices.getUserMedia = () => { throw new Error("the microphone was asked for"); }); });

  await tap("Simpan di HP");
  await tap("Ukur tingginya");

  // 1/4. The number under a sample is its moment, and not its height.
  await tap("Ukur 4 kali");
  assert.match(await drawn(), /4 titik\. Tingginya 2, 6, 1, 5\./);
  await tap("Baca sampel lain");
  await tap("3");
  assert.match(await status(), /ke-3 tingginya 6[\s\S]*nomor waktunya/);
  await tap("Coba yang lain");
  await tap("5");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("1");
  await tap("Lanjut");

  // 2/4. Only the samples in a second change. Four of them happen to fall at the same height.
  assert.match(await drawn(), /Tingginya 3, 3, 3, 3\./);
  await tap("Suaranya terlalu pelan");
  await tap("Tidak kena sampel");
  const before = await entries();
  await tap("Pakai 8 sampel per detik");
  assert.match(await drawn(), /8 titik\. Tingginya 3, 5, 3, 7, 3, 0, 3, 6\./);
  await tap("Pakai 16 sampel per detik");
  assert.match(await status(), /puluhan ribu sampel per detik/);
  await tap("Lanjut");

  // 3/4. Only the bits change. The samples stay eight, and their heights are rounded.
  await tap("6 tingkat");
  await tap("Coba yang lain");
  await tap("4 tingkat");
  await tap("Pakai 2 bit per sampel");
  assert.match(await drawn(), /8 titik\. Tingginya 2, 5, 2, 7, 2, 0, 2, 7\./);
  await tap("Pakai 4 bit per sampel");
  assert.match(await drawn(), /8 titik\. Tingginya 3, 5, 3, 7, 3, 0, 3, 6\./);
  await tap("Lanjut");

  // 4/4. Too few bits, too few samples, and more of either than it takes.
  await tap("Sudah cukup");
  assert.match(await status(), /dua tingkat, 0 dan 7/);
  await tap("Coba yang lain");
  assert.match(await drawn(), /Tingginya 0, 0, 0, 0\./);
  await tap("Sampelnya kurang");
  await tap("Tebak akibatnya");
  await tap("Suaranya lebih bagus");
  await tap("Catatannya dua kali lipat");
  const all = await entries();
  assert.ok(all.length > before.length);
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
