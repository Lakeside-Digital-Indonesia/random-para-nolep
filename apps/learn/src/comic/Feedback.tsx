import css from "./Feedback.module.css";

/**
 * What the page says about the last press. Without one it stays cyan: go on and try.
 * `seen` is what the machine did, and is never a judgement of the learner. Only `wrong` and `right` judge.
 */
export type Feedback = "guess" | "seen" | "wrong" | "right" | "hint";

const signs: Record<Feedback, [word: string, shape: string]> = {
  guess: ["Dugaan", "M5 8V5l4-3h6l4 3v6l-5 4v2h-4v-4l5-4V7l-1-1h-4L9 7v1zM10 19h4v4h-4z"],
  seen: ["Hasil coba", "M0 12l7-7h10l7 7-7 7H7zM9 8l-3 4 3 4h6l3-4-3-4zM11 10h2l1 2-1 2h-2l-1-2z"],
  wrong: ["Belum", "M6 2l6 6 6-6 4 4-6 6 6 6-4 4-6-6-6 6-4-4 6-6-6-6z"],
  right: ["Mantap", "M2 13l4-4 4 4 8-9 4 4-12 13z"],
  hint: ["Petunjuk", "M8 1h8l4 4v6l-4 4v2H8v-2l-4-4V5zM9 5v5h2V7h3V5zM8 19h8v2l-2 2h-4l-2-2z"],
};

export const Mark = ({ of, className }: { of: Feedback; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d={signs[of][1]} /></svg>
);
export const Tag = ({ of }: { of: Feedback }) => <><strong className={css.tag}><Mark of={of} /><span>{signs[of][0]}</span></strong>{" "}</>;
