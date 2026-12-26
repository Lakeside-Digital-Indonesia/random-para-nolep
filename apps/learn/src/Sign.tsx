import { ENOUGH } from "./lib/journal";
import type { SkillState } from "./lib/progress";
import type { Skill, Trunk } from "./lib/tree";
import css from "./Sign.module.css";

const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" });
/** Every state a skill can be in, and the one the rules leave as open or halfway: covered by an exam that was passed. */
export type Look = SkillState | "proven";
export const lookAt = (skill: Skill, trunks: Trunk[]): Look => ((skill.state === "open" || skill.state === "now") && trunks.some((trunk) => trunk.subs.some((sub) => sub.state === "whole" && sub.skills.some((own) => own.key === skill.key))) ? "proven" : skill.state);
/** When and how far the reviews are. Every screen says it with these two, so they cannot disagree. No date means its turn comes after others. */
export const whenOf = (due: Date | null) => {
  if (!due) return "menyusul";
  const now = new Date(), tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return due < tomorrow ? "hari ini" : due.getTime() === tomorrow.getTime() ? "besok" : day.format(due).replace(" ", "\u00a0");
};
export const countOf = (reviews: number) => `${reviews} dari ${ENOUGH} hari berhasil`;
export const noteOf = ({ state, due, reviews }: { state: Look; due: Date | null; reviews: number }) => ({ none: "Segera hadir", proven: "Dikuasai lewat ujian", again: `Waktunya tes ulang, ${countOf(reviews)}`, firm: "Udah nempel", done: `Lulus, tes ulang ${whenOf(due)}, ${countOf(reviews)}`, now: "Lanjut dari sini", open: "Bisa dimainkan", locked: "Terkunci" })[state];

const PLAY = "M7 3l13 9-13 9z", CHECK = "M2 13l4-4 4 4 8-9 4 4-12 13z";
/** One sign for each state, told apart by shape. Not made yet has none, which is what sets it apart. */
const SIGNS: Record<Exclude<Look, "none">, string> = {
  locked: "M6 10V6l3-4h6l3 4v4h2v12H4V10zM9 10h6V7l-1.5-2h-3L9 7z", open: PLAY, now: PLAY, done: CHECK,
  again: "M12 4V0l8 6-8 6V8H8l-2 2v4l2 2h8l2-2h4v2l-4 4H6l-4-4V8l4-4z",
  firm: "M0 13l3-3 3 3 7-8 3 3-10 11zM10 17l2-2 9-10 3 3-11 12z",
  proven: "M2 3h13v3H5v13h13v-6h3v9H2zM7 11l3-3 3 3 7-8 3 3-10 11z",
};
export const Sign = ({ look }: { look: string }) => (look in SIGNS ? <svg className={css.sign} viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={SIGNS[look as keyof typeof SIGNS]} /></svg> : null);

/** One or two words for each state. The panel and the legend use the same ones. */
export const WORDS: Record<Look, string> = { open: "Bisa", now: "Bisa", locked: "Terkunci", done: "Lulus", again: "Tes ulang", firm: "Nempel", proven: "Lewat ujian", none: "Segera hadir" };
