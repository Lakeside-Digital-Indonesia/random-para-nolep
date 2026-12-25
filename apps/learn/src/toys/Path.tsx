/** An address in pieces, so folders read as folders. Pieces already walked are ticked. */
export const Path = ({ parts, walked }: { parts: string[]; walked: string[] }) => (
  <span className="path">
    {parts.map((part, i) => {
      const last = i === parts.length - 1, done = !last && walked.length > i && walked.slice(0, i + 1).join("/") === parts.slice(0, i + 1).join("/");
      return <span key={part} data-kind={last ? "file" : "folder"} data-done={done || undefined}><b>{part}</b>{!last && "/"}</span>;
    })}
  </span>
);
