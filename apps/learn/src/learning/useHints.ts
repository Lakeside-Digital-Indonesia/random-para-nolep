import { useState } from "react";

/**
 * How many hints are open. A scene that takes its hints away is done with that problem,
 * so the next problem in the same frame starts with all of them closed.
 */
export function useHints(hints: string[]) {
  const [count, setCount] = useState(0);
  if (count && !hints.length) setCount(0);
  return { open: hints.slice(0, count), used: count > 0, more: count < hints.length, next: () => setCount(count + 1) };
}
