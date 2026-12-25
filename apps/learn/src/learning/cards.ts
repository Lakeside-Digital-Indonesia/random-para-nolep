import { type ComponentType, createContext, type ReactNode } from "react";

/** One idea, one rule to remember, and something to press that shows it. */
export type Card = { name: string; text: ReactNode; code: ReactNode; rule: ReactNode; Demo: ComponentType };

/** The cards of the lesson being played, and a way to open one from anywhere in it. */
export const Theory = createContext<{ cards: Card[]; open: (card: number) => void }>({ cards: [], open: () => {} });
