import { type Experiment, points, trials } from "../../lessons/dasar";

/** The guess is judged by the screen it leads to. The next question waits for a screen of its own, so the verdict is not read as an answer to it. */
function start(): Experiment {
  const wrong: Record<number, { thought: string; truth: string }> = {
    8: { thought: "Game yang hanya menghitung poin baru tetap menampilkan 8 poin.", truth: "Poin lama 6 tidak ikut dibaca. Yang dihitung hanya 2 poin baru, jadi layar menampilkan 2." },
    6: { thought: "Game yang hanya menghitung poin baru tetap menampilkan poin lama, yaitu 6.", truth: "Layar menampilkan hitungan poin baru, yaitu 2. Poin lama 6 tidak ikut dibaca." },
  };
  return {
    feedback: "guess",
    ask: "Poin Dini 6, lalu ia mendapat 2 poin. Game ini hanya menghitung poin yang baru didapat.",
    task: "Tebak angka yang muncul di layar game.",
    display: points(6, 2), says: "Dua poin lagi!",
    moves: [2, 6, 8].map(n => ({ label: n + " poin", assessment: wrong[n] ?? "correct" as const, next: (): Experiment => ({
      ask: "Layar menampilkan 2 poin. Enam poin lama tidak kelihatan lagi.",
      more: "Dini mau layarnya menampilkan 8 poin.", task: "Tekan “Cari yang kurang”.",
      display: points(2), says: n === 2 ? "Poin lamaku mana?" : "Kok cuma dua?",
      moves: [{ label: "Cari yang kurang", next: () => needs("Apa yang kurang?") }],
    }) })),
  };
}

function needs(says: string): Experiment {
  const back = [{ label: "Coba lagi", next: () => needs("Apa lagi, ya?") }];
  return {
    ask: "Dini mau layar menampilkan 8 poin.",
    task: "Pilih apa saja yang harus dibaca game supaya layar jadi 8.",
    display: points(2), says,
    moves: [
      { label: "Hanya poin baru", assessment: {
        thought: "Supaya layar menampilkan 8, game cukup membaca poin baru.",
        truth: "Poin baru hanya 2. Game juga perlu membaca poin lama 6.",
      }, next: () => ({
        ask: "Hasilnya sama seperti tadi. Kalau hanya poin baru, layar menampilkan 2.",
        task: "Cari angka lain yang ikut membentuk 8.",
        display: points(2), says: "Masih dua.", moves: back,
      }) },
      { label: "Hanya poin lama", assessment: {
        thought: "Supaya layar menampilkan 8, game cukup membaca poin lama.",
        truth: "Poin lama hanya 6. Game juga perlu membaca 2 poin baru.",
      }, next: () => ({
        ask: "Kalau hanya poin lama, layar menampilkan 6. Dua poin baru tidak terhitung.",
        task: "Cari angka lain yang ikut membentuk 8.",
        display: points(6), says: "Dua poinku hilang?", moves: back,
      }) },
      { label: "Poin lama dan poin baru", assessment: "correct", next: () => ({
        ask: "Game perlu dua angka: poin lama 6 dan poin baru 2.",
        more: "Dua angka itu belum jadi 8 dengan sendirinya. Harus ada [instruksi] yang menyuruh HP menggabungkannya.",
        display: points(6, 2), says: "Siapa yang menghitung?", complete: true,
      }) },
    ],
  };
}

export const ProsesorKejadian = trials("kejadian", 1, start);
