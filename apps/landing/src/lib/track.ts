type Point = [number, number];

/** Catmull-Rom through the given points, sampled densely enough to walk along. */
function sample(points: Point[], steps = 40): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[i - 1] ?? points[i]!, points[i]!, points[i + 1]!, points[i + 2] ?? points[i + 1]!];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const at = (k: 0 | 1) =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      out.push([at(0), at(1)]);
    }
  }
  return [...out, points.at(-1)!];
}

const path = (points: Point[]) => "M" + points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");

/** One floor route drawn twice: as a cable (centre line) and as a railway that narrows towards `horizon`. */
export function track(points: Point[], horizon: number, spread: number) {
  const line = sample(points);
  const half = (y: number) => 0.12 + Math.max(0, y - horizon) * spread;
  const edge = (i: number, side: number): Point => {
    const [p, q] = [line[Math.max(0, i - 1)]!, line[Math.min(line.length - 1, i + 1)]!];
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const w = half(line[i]![1]) * side;
    // The floor is seen at a low angle, so width shrinks where the track runs across the view.
    return [line[i]![0] - ((q[1] - p[1]) / length) * w, line[i]![1] + ((q[0] - p[0]) / length) * w * 0.45];
  };
  const left = line.map((_, i) => edge(i, 1));
  const right = line.map((_, i) => edge(i, -1));
  let ties = "";
  let walked = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const w = half(line[i]![1]);
    walked += Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]);
    if (walked < w * 0.62) continue;
    walked = 0;
    ties += path([edge(i, 1.35), edge(i, -1.35)]);
  }
  return { centre: path(line), bed: `${path([...line.map((_, i) => edge(i, 1.6)), ...line.map((_, i) => edge(i, -1.6)).reverse()])}Z`, rails: path(left) + path(right), ties };
}
