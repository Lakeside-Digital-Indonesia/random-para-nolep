const assert = require("node:assert/strict");

require("./main-dasar.cjs")(process.env.DASAR_PORT, "sesi", ["ingat"], [async (tap, page) => {
  const status = () => page.locator("[data-comic] [role=status]").innerText();
  const drawn = () => page.locator("[data-comic] section span.sr").first().textContent();
  const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem("rpn.learn.journal.v1")).filter(event => event.lesson === "sesi"));

  // Asked once yesterday, and asked again today.
  await tap("Buka halaman foto");
  await tap("Buka hari ini");
  assert.match(await status(), /meminta Dini masuk lagi/);
  await tap("Cari sebabnya");

  // 1/4. The password goes to the server once, and what goes after that is not the password.
  await tap("Lihat pemberiannya");
  assert.match(await status(), /bukan kata sandi Dini/);
  await tap("Buka halaman foto");
  assert.match(await drawn(), /Dari browser: tanda masuk/);
  await tap("Tebak kirimannya");
  await tap("Kata sandi");
  await tap("Coba yang lain");
  await tap("Tanda masuk");
  await tap("Minta petunjuk");
  await tap("Coba yang lain");
  await tap("Tidak ada");
  await tap("Lanjut");

  // 2/4. The mark has run out, and the account is still there.
  const slips = async () => (await entries()).filter(event => event.ok === false).length, before = await slips();
  await tap("Lihat keputusannya");
  assert.match(await drawn(), /Di server: sudah habis\. Akun Dini: ada/);
  await tap("Masuk lagi");
  assert.equal(await slips(), before);
  await tap("Cari sebab lain");
  await tap("Diminta masuk lagi");
  await tap("Lanjut");

  // 3/4. Leaving strikes the mark out on the server, so it is refused from anywhere.
  await tap("Coret nomor 27");
  assert.match(await drawn(), /27 dicoret/);
  await tap("Layani yang lain");
  await tap("Kirim halamannya");
  await tap("Coba yang lain");
  await tap("Kirim halamannya");
  await tap("Lanjut");

  // 4/4. A borrowed phone: leave there, or from afar when it is out of reach.
  await tap("Pilih yang dilakukan");
  await tap("Biarkan tetap masuk");
  await tap("Coba yang lain");
  await tap("Biarkan tetap masuk");
  await tap("Tebak akibatnya");
  await tap("Tidak ada");
  const all = await entries();
  assert.equal(all.filter(event => event.kind === "hint").length, 1);
  assert.ok(all.filter(event => event.ok === false).every(event => event.thought && event.truth));
  await tap("Lanjut");
}]);
