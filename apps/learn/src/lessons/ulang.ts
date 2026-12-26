import { binerCases } from "../comic/dasar/biner-ulang";
import { byteCases } from "../comic/dasar/byte-ulang";
import { dataDigitalCases } from "../comic/dasar/data-digital-ulang";
import { hardwareCases } from "../comic/dasar/hardware-ulang";
import { ioCases } from "../comic/dasar/io-ulang";
import { memoriCases } from "../comic/dasar/memori-ulang";
import { misiHpCases } from "../comic/dasar/misi-hp-ulang";
import { nurutCases } from "../comic/dasar/nurut-ulang";
import { prosesorCases } from "../comic/dasar/prosesor-ulang";
import { simpanCases } from "../comic/dasar/simpan-ulang";
import { teksCases } from "../comic/dasar/teks-ulang";
import { type Entry, statusOf } from "../lib/journal";
import type { Cases } from "./kasus-ulang";

/** The part these rounds are written under in the journal. */
export const ROUND = "ulang";
/** Lessons whose review is a short round. The others are played whole. */
export const cases: Partial<Record<string, Cases>> = {
  nurut: nurutCases, "data-digital": dataDigitalCases, prosesor: prosesorCases, simpan: simpanCases, memori: memoriCases, "misi-hp": misiHpCases,
  // One line for each KOM lesson, by code, so two tickets do not meet in the same line.
  io: ioCases, hardware: hardwareCases,
  biner: binerCases,
  byte: byteCases,
  teks: teksCases,
};

/**
 * Which case is next, and in which state it starts, from the journal alone. Every miss and every round that did not count
 * moves it on, so leaving halfway and coming back never brings the question that was just explained.
 */
export function turnOf(all: Entry[], lesson: string) {
  const own = all.filter((entry) => entry.lesson === lesson).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const since = own.slice(own.map((entry) => entry.kind === "passed" && entry.ok === true).lastIndexOf(true) + 1);
  const turn = since.filter((entry) => entry.ok === false && (entry.kind === "passed" || (entry.kind === "guess" && entry.scene === ROUND))).length;
  return { which: statusOf(all, lesson).reviews ? 1 as const : 0 as const, turn };
}
