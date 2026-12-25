/** Flat machine-print shapes for the lit side. */
const TICKS = Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * 2 * Math.PI;
  const far = i % 4 ? 186 : 176;
  return `M${Math.cos(a) * far} ${Math.sin(a) * far}L${Math.cos(a) * 196} ${Math.sin(a) * 196}`;
}).join("");

const TEETH = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * 2 * Math.PI;
  const w = 0.1;
  const p = (r: number, t: number) => `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
  return `M${p(136, a - w)}L${p(160, a - w * 0.7)}L${p(160, a + w * 0.7)}L${p(136, a + w)}Z`;
}).join("");

/** A sight with a gear that turns, crosses at the corner, and arrows. */
export function Machine() {
  return (
    <>
      {/* On its own, so turning it is work for the graphics card and not a new layout every frame. */}
      <svg className="sight gear-of" viewBox="-200 -200 400 400" aria-hidden="true"><path d={TEETH} /><circle r="126" fill="none" stroke="currentColor" strokeWidth="22" /></svg>
      <svg className="sight" viewBox="-200 -200 400 400" aria-hidden="true">
        <path d={TICKS} stroke="currentColor" strokeWidth="3" />
        <circle r="198" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle r="78" fill="none" stroke="var(--third)" strokeWidth="10" strokeDasharray="122 41" />
        <path d="M-200 0H-60M60 0H200M0 -200V-60M0 60V200" stroke="currentColor" strokeWidth="3" />
      </svg>
      <svg className="marks" viewBox="0 0 120 120" aria-hidden="true"><path d="M8 20h24M20 8v24M88 20h24M100 8v24M8 100h24M20 88v24M88 100h24M100 88v24M48 60h24M60 48v24" stroke="currentColor" strokeWidth="5" /></svg>
      <svg className="arrows" viewBox="0 0 60 150" aria-hidden="true"><path d="M0 50L30 20L60 50V72L30 42L0 72ZM0 92L30 62L60 92V114L30 84L0 114ZM0 134L30 104L60 134V150H52L30 127L8 150H0Z" /></svg>
    </>
  );
}
