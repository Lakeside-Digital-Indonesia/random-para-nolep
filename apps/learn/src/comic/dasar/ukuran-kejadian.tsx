import type { Display, Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { sheet } from "../../lessons/kasus-ulang";

/** A recording as it was measured: seconds, samples in a second, bits for each, and channels. */
export type Sound = { long: number; per: number; bits: number; channels: number };
export const samples = ({ long, per, channels }: Sound) => long * per * channels;
/** The raw size. Nothing is squeezed and nothing is added. */
export const bytes = (sound: Sound) => samples(sound) * sound.bits / 8;
export const count = (value: number) => value.toLocaleString("id-ID");
/** 1 KB is 1,000 bytes in this lesson, and the learner is told so where it first appears. */
export const kb = (sound: Sound) => `${count(bytes(sound) / 1000)} KB`;
export const sizeOf = (sound: Sound) => `${count(bytes(sound))} byte`;
/** The four things that make up the size. `look` points at rows by their place. */
export const card = ({ long, per, bits, channels }: Sound, legend: string[], look: number[] = []): Display =>
  sheet([["Lama", `${long} detik`], ["Sampel per detik", count(per)], ["Bit per sampel", String(bits)], ["Kanal", String(channels)]], look, legend);

export const FIRST: Sound = { long: 2, per: 8, bits: 4, channels: 1 }, SECOND: Sound = { long: 2, per: 16, bits: 4, channels: 2 };
const two = (): Experiment => ({
  ask: "Dini punya dua rekaman suara Moci. Lamanya sama-sama 2 detik.", task: "Lihat berapa ruang yang dipakai masing-masing di HP.",
  display: sheet([["Rekaman pertama", "2 detik"], ["Rekaman kedua", "2 detik"]], [], ["Suara Moci"]), says: "Sama panjang, kan?",
  moves: [{ label: "Lihat ukurannya", next: () => ({
    feedback: "seen", mood: "Kaget", ask: `Yang pertama ${sizeOf(FIRST)}, yang kedua ${sizeOf(SECOND)}. Empat kali lebih besar.`, task: "Lamanya sama, jadi ada hal lain yang membuat rekaman kedua besar.",
    display: sheet([["Rekaman pertama", sizeOf(FIRST)], ["Rekaman kedua", sizeOf(SECOND)]], [1], ["Sama-sama 2 detik"]), says: "Kok beda jauh?", complete: true, go: "Cara menghitungnya",
  }) }],
});

export const UkuranKejadian = trials("kejadian", null, two);
