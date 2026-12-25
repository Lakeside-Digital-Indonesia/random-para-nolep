/** The wall of cells from the landing page: every cell its own shade, a few of them lit towards the lower right. */
const ACROSS = 30;
const DOWN = 46;
const CELL = 20;

const WALL = (() => {
  const roll = (a: number, b: number) => {
    const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const shades = ["", "", "", "", ""];
  const lit = ["", "", ""];
  for (let y = 0; y < DOWN; y++) {
    for (let x = 0; x < ACROSS; x++) {
      const cell = `M${x * CELL + 1} ${y * CELL + 1}h${CELL - 2}v${CELL - 2}h${2 - CELL}z`;
      const near = x / ACROSS + y / DOWN - 1.45;
      if (near > 0 && roll(x + 40, y) < near * 0.75) {
        lit[Math.floor(roll(x, y + 60) * 3)] += cell;
      } else {
        shades[Math.floor(roll(x, y) * 5)] += cell;
      }
    }
  }
  return { shades, lit };
})();

export function Wall({ lights }: { lights?: boolean }) {
  return (
    <svg className="wall" viewBox={`0 0 ${ACROSS * CELL} ${DOWN * CELL}`} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      {WALL.shades.map((path, i) => <path key={i} className={`shade-${i}`} d={path} />)}
      {lights && WALL.lit.map((path, i) => <path key={i} className={`lit-${i}`} d={path} />)}
    </svg>
  );
}
