/** Crate-style stamp label whose bars are derived deterministically from the letters themselves. */
const barsOf = (text: string) => {
  let x = 0;
  let path = "";
  for (const letter of `*${text}*`) {
    for (let bit = 0; bit < 5; bit++) {
      const wide = (letter.charCodeAt(0) >> bit) & 1 ? 5 : 2;
      if (bit % 2 === 0) path += `M${x} 0h${wide}v40h-${wide}z`;
      x += wide + 1;
    }
  }
  return { path, width: x };
};

export function Barcode({ label }: { label: string }) {
  const { path, width } = barsOf(label);
  return (
    <div className="barcode" aria-hidden="true">
      <svg viewBox={`0 0 ${width} 40`} preserveAspectRatio="none"><path d={path} /></svg>
      <span>{label}</span>
    </div>
  );
}
