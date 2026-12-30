/** Everything Moci says. The panel and the greeting carry both languages, and a private answer follows the reader. */
export const panel = "**Halo! Tekan tombol ini dulu supaya bisa masuk.**\nAda satu pertanyaan ringan, lalu channel lain terbuka.\n\n*Press the button to get in. One easy question, then the other channels open.*";
export const greeting = (who: string, start: string, ask: string) =>
  `Selamat datang, ${who}! Mulai dari ${start}, dan tanya di ${ask} kalau bingung.\n*Welcome! Start at ${start}, and ask in ${ask} if you get stuck.*`;

const id = {
  ask: "Mana yang kucing?",
  wrong: "Itu bukan kucing. Coba lagi 30 detik lagi, ya.",
  wait: "Tunggu sebentar, lalu tekan tombol Verify lagi.",
  already: "Kamu sudah masuk. Channel lain sudah terbuka.",
  broken: "Jawabanmu benar, tapi aku gagal membukakan pintunya. Tolong kabari admin.",
  inside: (start: string, ask: string) => `Benar! Channel lain sudah terbuka. Mulai dari ${start}, dan kalau bingung tanya di ${ask}.`,
};
const en: typeof id = {
  ask: "Which one is the cat?",
  wrong: "That is not a cat. Try again in 30 seconds.",
  wait: "Wait a moment, then press Verify again.",
  already: "You are already in. The other channels are open.",
  broken: "Your answer is right, but I could not open the door. Please tell an admin.",
  inside: (start, ask) => `Right! The other channels are open. Start at ${start}, and ask in ${ask} if you get stuck.`,
};
/** The language someone has set in their own Discord. */
export const wordsFor = (locale: string) => (locale === "id" ? id : en);

/** For the admins' own channel, in English like the rest of the server's setup. */
export const posting = {
  panel: "**Post as Moci**\nPress the button, pick a channel, and write. Members see Moci, not you.\nA message you type straight into a channel still shows your own name.",
  button: "Write as Moci",
  where: "Channel",
  text: "Message",
  hint: "Markdown and @everyone work here.",
  files: "Images or files",
  closed: "Only admins can post as Moci.",
  empty: "Nothing was sent. Write a message or add a file.",
  sent: (who: string, where: string, link: string) => `${who} posted in ${where}: ${link}`,
  heavy: "Nothing was sent. The files are over 25 MB together. Your text is attached, if you wrote any.",
  failed: (where: string) => `I could not post in ${where}. Check that I may write there, and that no file is over Discord's limit, usually 10 MB. Your text is attached, if you wrote any.`,
};
