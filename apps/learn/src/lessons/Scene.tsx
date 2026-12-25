import { type ComponentProps, type ReactNode, useContext, useEffect, useRef } from "react";
import { Theory } from "../learning/cards";
import { Frame, Moves, Reply, Task } from "../learning/Frame";
import { useHints } from "../learning/useHints";
import { journal } from "../lib/journal";

export type SceneProps = { lesson: string; onNext: () => void };

type FrameProps = SceneProps & Pick<ComponentProps<typeof Frame>, "title" | "controls" | "children"> & Pick<ComponentProps<typeof Task>, "ask" | "todo" | "step"> & {
  id: string;
  /** The task stays loud after solving, for a scene with a challenge left. */
  more?: boolean;
  solved: boolean;
  /** What just happened, in one or two sentences. */
  say?: ReactNode;
  /** The last answer was wrong. A theory card for it implies this. */
  miss?: boolean;
  /** Something went right along the way, before the scene is solved. */
  hit?: boolean;
  /** An empty list closes the hints that were open, for a scene with several problems. */
  hints?: string[];
  hintLabel?: string;
  onHint?: () => void;
  /** Another button for the scene. While unsolved it takes the place of the way forward. */
  action?: ReactNode;
  next?: string;
  /** The theory card that helps after a wrong answer. */
  card?: number;
};

export function useSolved(lesson: string, id: string, solved: boolean) {
  const logged = useRef(false);
  useEffect(() => {
    if (!solved || logged.current) return;
    logged.current = true;
    journal.add({ lesson, scene: id, kind: "solved" });
  }, [solved, lesson, id]);
}

/** One scene of a lesson: the shared frame, with what this answer means and what goes in the journal. */
export function Scene({ lesson, id, ask, todo, step, more, solved, say, miss, hit, hints = [], hintLabel, onHint, action, next = "Lanjut", card, onNext, children, ...frame }: FrameProps) {
  const theory = useContext(Theory), clues = useHints(hints);
  const help = !solved && card !== undefined && !!theory.cards[card];
  useSolved(lesson, id, solved);
  const openHint = () => {
    clues.next();
    onHint?.();
    journal.add({ lesson, scene: id, kind: "hint" });
  };
  return (
    <Frame {...frame} solved={solved}
      task={<Task ask={ask} todo={todo} step={step} done={solved && !more} />}
      reply={<Reply tone={solved || hit ? "right" : miss || help ? "wrong" : undefined} hints={solved ? [] : clues.open}>{say}</Reply>}
      moves={<Moves solved={solved} next={next} onNext={onNext} action={action}
        hint={!solved && clues.more ? { label: hintLabel ?? (clues.used ? "Colek lagi" : "Colek dikit"), open: openHint } : undefined}
        theory={help ? () => theory.open(card!) : undefined} />}>
      {children}
    </Frame>
  );
}
