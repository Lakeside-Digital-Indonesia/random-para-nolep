const viewports = [
  { name: "320x568 (full)", w: 320, h: 568 },
  { name: "320x512 (pane without 56px bar)", w: 320, h: 512 },
  { name: "360x740 (full)", w: 360, h: 740 },
  { name: "360x684 (pane without 56px bar)", w: 360, h: 684 },
  { name: "942x416 (pane without 56px bar)", w: 942, h: 416 },
  { name: "1395x644 (pane without 56px bar)", w: 1395, h: 644 },
];

const rows: any[] = [];
for (const vp of viewports) {
  for (const dpr of [1, 2, 3, 4]) {
    const effDprGlitch = Math.min(2, dpr);
    const pxGlitch = Math.round(vp.w * effDprGlitch) * Math.round(vp.h * effDprGlitch);
    const rgbaGlitchMiB = pxGlitch * 4 / (1024 * 1024);
    const pxUncapped = Math.round(vp.w * dpr) * Math.round(vp.h * dpr);
    const rgbaUncappedMiB = pxUncapped * 4 / (1024 * 1024);
    const effDprLanding = Math.min(1.75, dpr);
    const pxLanding = Math.round(vp.w * effDprLanding) * Math.round(vp.h * effDprLanding);
    const rgbaLandingMiB = pxLanding * 4 / (1024 * 1024);
    rows.push({
      viewport: vp.name,
      dpr,
      glitchBufferPx: `${Math.round(vp.w * effDprGlitch)}x${Math.round(vp.h * effDprGlitch)}`,
      glitch1BufferMiB: +rgbaGlitchMiB.toFixed(2),
      glitch2BuffersMiB: +(rgbaGlitchMiB * 2).toFixed(2),
      uncapped1BufferMiB: +rgbaUncappedMiB.toFixed(2),
      landing1BufferMiB: +rgbaLandingMiB.toFixed(2),
    });
  }
}
console.table(rows);

// Sprite cache memory estimate for steady-state 80 entries (3 canvases each)
// Typical mix at zoom 0.8, dpr 2: trunk wide=300 (300x319), sub wide=168 (168x179), skill wide=108 (108x115)
const spriteSizes = [
  { name: "trunk (wide=300, dpr=2, k=0.8)", w: 300, h: Math.round(300 * 66 / 62) },
  { name: "sub (wide=168, dpr=2, k=0.8)", w: 168, h: Math.round(168 * 66 / 62) },
  { name: "skill (wide=108, dpr=2, k=0.8)", w: 108, h: Math.round(108 * 66 / 62) },
  { name: "trunk max (wide=648, dpr=2, k=1.7)", w: 648, h: Math.round(648 * 66 / 62) },
];
for (const s of spriteSizes) {
  const bytes3 = s.w * s.h * 4 * 3;
  console.log(`${s.name}: ${s.w}x${s.h}, 3 canvases = ${(bytes3 / 1024).toFixed(1)} KiB (${(bytes3 / (1024 * 1024)).toFixed(2)} MiB)`);
}
