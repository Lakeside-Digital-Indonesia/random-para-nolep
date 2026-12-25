import { useContext, useState } from "react";
import { Theory } from "../learning/cards";
import { TheoryCard } from "../learning/Theory";
import { ActionButton } from "../ui/controls/Action";
import { Scene, type SceneProps } from "./Scene";

export { type Card, Theory } from "../learning/cards";
export { TheoryBook, Try } from "../learning/Theory";

/** The cards as a scene: read one, press its example, go on. Skipping is always allowed. */
export function ReadTheory(props: SceneProps) {
  const { cards } = useContext(Theory);
  const [at, setAt] = useState(0);
  const card = cards[at]!, last = at === cards.length - 1;
  return (
    <Scene key={at} {...props} id={`teori-${at + 1}`} title={card.name} solved more
      ask={`Teori ${at + 1} dari ${cards.length}.`} todo="Baca, lalu pencet contohnya."
      next={last ? "Kerjain bareng" : "Kartu berikutnya"} onNext={() => (last ? props.onNext() : setAt(at + 1))}
      action={at ? <ActionButton variant="quiet" onClick={() => setAt(at - 1)}>Sebelumnya</ActionButton> : <ActionButton variant="quiet" onClick={props.onNext}>Lewati teori</ActionButton>}>
      <TheoryCard card={card} />
    </Scene>
  );
}
