/** Reads a page as it would be at another width, then puts the width back. */
export function at<T>(doc: Document, width: number, read: () => T) {
  const frame = doc.defaultView!.frameElement as HTMLElement, { width: before, transitionProperty } = frame.style;
  // calm.css leaves a tiny transition on everything, and `read` would still see the old width.
  frame.style.transitionProperty = "none";
  frame.style.width = `${width}px`;
  const result = read();
  frame.style.width = before;
  frame.style.transitionProperty = transitionProperty;
  return result;
}
