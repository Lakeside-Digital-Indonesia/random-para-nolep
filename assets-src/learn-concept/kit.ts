/** Small drawing kit for the learn-app style stills. Draws with jj-engine from ../video-factory. */
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import type { DrawOpV2 } from "../../../video-factory/packages/contracts/src/drawlist-v2.ts";
import { runJjMeasure } from "../../../video-factory/packages/explainer-scenes/src/native/measure.ts";

export type Op = DrawOpV2;
export type C = [number, number, number];
export type M = [number, number, number, number, number, number];
export type Font = "display" | "mono" | "strong" | "sans";
export const [W, H] = [1920, 1080];
export const BLACK: C = [10, 10, 13], WHITE: C = [250, 250, 252], CYAN: C = [71, 255, 255], PINK: C = [255, 86, 224];
const factory = resolve(import.meta.dir, "../../../video-factory");
const plates = resolve(import.meta.dir, "../plates");
const fontDir = resolve(factory, "packages/explainer-scenes/assets/fonts");
const fonts = {
  display: { file: `${fontDir}/chakra-petch-700.ttf` },
  mono: { file: `${fontDir}/ibm-plex-mono-600.ttf` },
  sans: { file: `${fontDir}/ibm-plex-sans.ttf` },
  strong: { file: `${fontDir}/ibm-plex-sans.ttf`, axes: { wght: 650 } },
};

export const c = (k: C, a = 1): [number, number, number, number] => [...k, a];
export const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
export const fill = (d: string, k: C, a = 1): Op => ({ op: "path", d, fill: { color: c(k, a) } });
export const line = (d: string, k: C, width: number, more: object = {}, a = 1): Op => ({ op: "path", d, stroke: { color: c(k, a), width, ...more } }) as Op;
export const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
export const slab = (x: number, y: number, w: number, h: number, k = 0.24) => `M${x + h * k} ${y}H${x + w + h * k}L${x + w} ${y + h}H${x}Z`;
export const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
export const poly = (p: [number, number][]) => `M${p.map((q) => q.join(" ")).join("L")}Z`;
export const group = (ops: Op[], o: { matrix?: M; clip?: string; opacity?: number; blend?: string } = {}): Op =>
  ({ op: "group", ops, ...(o.matrix ? { matrix: o.matrix } : {}), ...(o.clip ? { clip: { path: o.clip } } : {}), ...(o.opacity ? { opacity: o.opacity } : {}), ...(o.blend ? { blend: o.blend } : {}) }) as Op;
export const turn = (deg: number, x: number, y: number, s = 1): M => { const a = (deg * Math.PI) / 180; return [s * Math.cos(a), s * Math.sin(a), -s * Math.sin(a), s * Math.cos(a), x, y]; };

// Widths come from one measuring pass: the first build only records what it needs.
const widths = new Map<string, number>();
const wanted = new Map<string, { text: string; id: Font }>();
/** Width of a run at size 100, without letter spacing. */
const unit = (s: string, id: Font) => {
  const key = `${id}|${s}`;
  if (!widths.has(key)) wanted.set(key, { text: s, id });
  return widths.get(key) ?? s.length * 55;
};
export const widthOf = (s: string, size: number, id: Font = "display", ls = 0) => (unit(s, id) * size) / 100 + ls * s.length;
export const fit = (s: string, w: number, id: Font = "display") => (100 * w) / unit(s, id);
export type TextOptions = { font?: Font; ls?: number; align?: 0 | 0.5 | 1; lean?: number; rot?: number; sx?: number; sy?: number; outline?: number; a?: number };
/** Text at a baseline. `lean` shears, `sx`/`sy` stretch, `outline` draws only the edge. */
export function type(s: string, x: number, y: number, size: number, k: C, o: TextOptions = {}): Op {
  const { font = "display", ls = 0, align = 0, lean = 0, rot = 0, sx = 1, sy = 1, outline, a = 1 } = o;
  const t = { op: "text", text: s, x: -widthOf(s, size, font, ls) * align, y: 0, font: { id: font, size, ls }, fill: outline ? [0, 0, 0, 0] : c(k, a), ...(outline ? { stroke: { width: outline, color: c(k, a) } } : {}) } as Op;
  const [co, si] = [Math.cos((rot * Math.PI) / 180), Math.sin((rot * Math.PI) / 180)];
  return group([t], { matrix: [co * sx, si * sx, (-lean * co - si) * sy, (-lean * si + co) * sy, x, y] });
}
export const lines = (list: string[], x: number, y: number, size: number, k: C, o: TextOptions & { lead?: number } = {}) =>
  list.flatMap((s, i) => (s ? [type(s, x, y + i * size * (o.lead ?? 1.4), size, k, { font: "strong", ...o })] : []));

const sources = { cat: "mascot.png", topics: "topics.png", alone: "rooms-alone.png", together: "rooms-together.png", city: "skyline.png" } as const;
export type Picture = keyof typeof sources;
let serial = 0;
export type Effect = { id: string; uniforms?: Record<string, number> };
/** A picture through an effect, clipped if asked. */
export function picture(id: Picture, at: [number, number, number, number], o: { src?: [number, number, number, number]; effect?: Effect; clip?: string; matrix?: M; blend?: string } = {}): Op[] {
  const layer = `p${serial++}`;
  const use = { op: "use", id: layer, ...(o.effect ? { effect: o.effect } : {}), ...(o.matrix ? { matrix: o.matrix } : {}), ...(o.blend ? { blend: o.blend } : {}) } as Op;
  return [{ op: "layer", id: layer, ops: [{ op: "image", id, rect: at, ...(o.src ? { src: o.src } : {}) }] }, o.clip ? group([use], { clip: o.clip }) : use];
}
/** 0 typing, 1 puzzled, 2 happy, 3 sunglasses. */
export const pose = (i: number): [number, number, number, number] => [(i % 2) * 627, Math.floor(i / 2) * 627, 627, 627];
export const icon = (i: number): [number, number, number, number] => [(i % 3) * 512, Math.floor(i / 3) * 512, 512, 512];
/** Cut out with a solid border, like a sticker. */
export function sticker(id: Picture, at: [number, number, number, number], src: [number, number, number, number], border: number, k: C, matrix: M = [1, 0, 0, 1, 0, 0], effect?: Effect): Op[] {
  const layer = `s${serial++}`;
  const [r, g, b] = k.map((v) => v / 255) as C;
  return [
    { op: "layer", id: layer, ops: [{ op: "image", id, rect: at, src }] },
    ...Array.from({ length: 28 }, (_, i) => ({ op: "use", id: layer, matrix: [...matrix.slice(0, 4), matrix[4] + border * Math.cos((i / 14) * Math.PI), matrix[5] + border * Math.sin((i / 14) * Math.PI)], effect: { id: "flat", uniforms: { r, g, b } } }) as Op),
    { op: "use", id: layer, matrix, ...(effect ? { effect } : {}) } as Op,
  ];
}
export const shade = (id: string, uniforms: Record<string, number>, r: [number, number, number, number] = [0, 0, W, H], blend?: string): Op => ({ op: "shader", rect: r, effect: { id, uniforms }, ...(blend ? { blend } : {}) }) as Op;
export const ink = (k: C) => ({ r: k[0] / 255, g: k[1] / 255, b: k[2] / 255 });
export const brand = (x: number, y: number, k: C, s = 1, ear: C = PINK, face: C = CYAN): Op[] => {
  const svg = readFileSync(resolve(import.meta.dir, "../../apps/landing/src/assets/emblem.svg"), "utf8");
  return [
    group([...svg.matchAll(/<path([^>]*) d="([^"]+)"/g)].map(([, attrs, d]) => fill(d!, attrs!.includes("ff56e0") ? ear : face)), { matrix: [1.2 * s, 0, 0, 1.2 * s, x, y] }),
    type("RANDOM PARA NOLEP", x + 76 * s, y + 36 * s, 31 * s, k, { lean: 0.24, ls: -1 }),
  ];
};

const HASH = "float h21(float2 p){p=fract(p*float2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float ns(float2 p){float2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+float2(1,0)),f.x),mix(h21(i+float2(0,1)),h21(i+float2(1,1)),f.x),f.y);} float lum(half4 c){return dot(float3(c.rgb),float3(.3,.59,.11));}";
const effects = {
  flat: { sksl: "uniform shader image; uniform float r; uniform float g; uniform float b; half4 main(float2 p){ float a=smoothstep(.35,.65,float(image.eval(p).a)); return half4(half3(r,g,b)*a,a); }" },
  /** Dots growing along (ax, ay) from lo to hi. */
  dots: { sksl: `uniform float size; uniform float ax; uniform float ay; uniform float lo; uniform float hi; uniform float r; uniform float g; uniform float b;
half4 main(float2 p){ float2 q=float2(p.x+p.y,p.y-p.x)*.7071; float2 f=(fract(q/size)-.5)*size; float k=clamp((p.x/${W}.*ax+p.y/${H}.*ay-lo)/(hi-lo),0.,1.); float a=smoothstep(.8,-.8,length(f)-size*.62*k); if(k<=0.)a=0.; return half4(half3(r,g,b)*a,a); }` },
  /** Halftone print of a picture in one ink. */
  print: { sksl: `${HASH} uniform shader image; uniform float size; uniform float ang; uniform float r; uniform float g; uniform float b; uniform float gain;
half4 main(float2 p){ float s=sin(ang),k=cos(ang); float2 q=float2(p.x*k+p.y*s,p.y*k-p.x*s); float2 m=(floor(q/size)+.5)*size; float2 at=float2(m.x*k-m.y*s,m.x*s+m.y*k); half4 v=image.eval(at); float d=(1.-lum(v))*gain*step(.5,float(v.a)); float a=smoothstep(.9,-.9,length(q-m)-size*.72*sqrt(clamp(d,0.,1.))); return half4(half3(r,g,b)*a,a); }` },
  /** Two-colour ordered dither on a coarse grid. */
  dither: { sksl: `${HASH} uniform shader image; uniform float cell; uniform float bias; uniform float r; uniform float g; uniform float b; uniform float r2; uniform float g2; uniform float b2;
float b2x(float2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);} float bay(float2 a){return b2x(.25*a)*.0625+b2x(.5*a)*.25+b2x(a);}
half4 main(float2 p){ float2 i=floor(p/cell); half4 v=image.eval((i+.5)*cell); if(v.a<.5) return half4(0); float on=step(bay(i)*.94+.03,clamp(lum(v)*1.25+bias,0.,1.)); return half4(mix(half3(r2,g2,b2),half3(r,g,b),half(on)),1); }` },
  /** Flat black, grey and white, for inked figures. */
  manga: { sksl: `${HASH} uniform shader image; uniform float size; half4 main(float2 p){ half4 v=image.eval(p); if(v.a<.02) return half4(0); float l=lum(v)/max(float(v.a),.01); float2 q=float2(p.x+p.y,p.y-p.x)*.7071; float2 f=(fract(q/size)-.5)*size; float dot_=smoothstep(.8,-.8,length(f)-size*.36); float o=l<.2?0.:l<.56?1.-dot_:1.; return half4(half3(o)*v.a,v.a); }` },
  /** Photocopy: hard contrast, toner noise. */
  copy: { sksl: `${HASH} uniform shader image; uniform float cut; half4 main(float2 p){ half4 v=image.eval(p); if(v.a<.3) return half4(0); float l=lum(v)/float(v.a); float o=smoothstep(cut-.13,cut+.13,l+(h21(p)-.5)*.34+(ns(p/26.)-.5)*.2); return half4(half3(.07+.86*o),1); }` },
  paper: { sksl: `${HASH} uniform float r; uniform float g; uniform float b; uniform float k; half4 main(float2 p){ float n=(h21(p)-.5)*.09+(ns(p/90.)-.5)*.1+(ns(p*float2(.012,.6))-.5)*.05; float speck=step(.9975,h21(floor(p/2.)))*.35; return half4(half3(clamp(float3(r,g,b)+n*k-speck*k,0.,1.)),1); }` },
  /** Liquid chrome from any flat shape. */
  chrome: { sksl: `${HASH} uniform shader image; uniform float amp; half4 main(float2 p){ float2 q=p+float2(sin(p.y/61.)*amp+sin(p.y/23.+1.)*amp*.35,sin(p.x/97.)*amp*1.3+sin(p.x/41.)*amp*.4); float a=float(image.eval(q).a); float e=float(image.eval(q+float2(0,-7)).a)-float(image.eval(q+float2(0,7)).a); float f=float(image.eval(q+float2(-7,0)).a)-float(image.eval(q+float2(7,0)).a); float t=q.y/64.+sin(q.x/120.)*1.1+e*1.6+f*.8; float s=.5+.5*sin(t*2.4); float3 k=mix(float3(.06,.05,.16),float3(.93,.97,1.),smoothstep(.25,.62,s)); k=mix(k,float3(.72,.35,1.),smoothstep(.62,.7,s)*(1.-smoothstep(.7,.86,s))*.75); k+=clamp(-e-f,0.,1.)*.7; return half4(half3(clamp(k,0.,1.))*a,a); }` },
  /** Melting colour bands. */
  acid: { sksl: `${HASH} uniform float t; half4 main(float2 p){ float2 q=p/float2(520.,430.); float v=ns(q*1.7+t)*2.2+ns(q*3.1+ns(q*2.)*2.)*1.1+q.y*.6; float w=fract(v*2.6); float3 k=w<.33?float3(.78,1.,.05):w<.52?float3(.05,.04,.12):w<.8?float3(.55,.16,1.):float3(1.,.24,.6); return half4(half3(k),1); }` },
  foil: { sksl: `${HASH} uniform float a; half4 main(float2 p){ float t=(p.x+p.y*.7)/330.; float3 k=.5+.5*cos(6.283*(t+float3(0.,.33,.67))); float s=pow(.5+.5*sin((p.x-p.y*.4)/90.),6.); k=mix(k,float3(1),.35+.45*s); return half4(half3(k)*a,a); }` },
  /** Corrupts a finished picture: torn rows, lost blocks, sorted pixels, split guns. k is how broken it is. */
  glitch: { sksl: `${HASH} uniform shader image; uniform float k; uniform float keep; uniform float bits;
half4 main(float2 p){
  float2 q=p;
  float calm=smoothstep(keep+260.,keep-60.,p.x);
  float z=k*(1.-.75*calm);
  float band=floor(p.y/18.); float wide=floor(p.y/108.);
  float tear=step(1.-.42*z,h21(float2(wide,3.)))*(h21(float2(wide,9.))-.5)*520.*z;
  tear+=step(1.-.2*z,h21(float2(band,5.)))*(h21(float2(band,7.))-.5)*230.*z;
  q.x-=floor(tear/12.)*12.;
  float2 big=floor(p/float2(96.,54.)); float2 small=floor(p/float2(24.,18.));
  float lost=step(1.-.26*z,ns(big*.55+2.)*.55+h21(big)*.5);
  q+=lost*(floor((float2(h21(big+4.),h21(big+8.))-.5)*8.)*float2(96.,36.));
  float col=floor(p.x/6.); float zone=smoothstep(.46,.62,ns(float2(p.x/230.,p.y/330.+4.)))*z;
  float len=40.+260.*h21(float2(col,2.));
  float sorted=step(.5,zone);
  float y0=floor((q.y+h21(float2(col,6.))*len)/len)*len;
  q.y=mix(q.y,y0,sorted);
  float s=(5.+26.*step(.72,h21(float2(band,12.))))*z+1.5;
  half4 a=image.eval(q+float2(s,0)); half4 b=image.eval(q); half4 d=image.eval(q-float2(s,0));
  float3 c=float3(a.r,b.g,d.b);
  float bad=step(1.-.13*z*bits,h21(small+floor(big.x)*3.))*step(.42,ns(big*.8+7.));
  float pick=h21(small+20.);
  float3 hot=pick<.36?float3(.28,1.,1.):pick<.62?float3(1.,.34,.88):pick<.8?float3(.98):float3(.13,.1,.86);
  c=mix(c,hot,bad);
  float neg=step(1.-.09*z,h21(big+31.)); float g0=dot(c,float3(.3,.59,.11)); c=mix(c,mix(float3(.06,.03,.3),h21(big+44.)>.5?float3(.28,1.,1.):float3(1.,.34,.88),g0),neg);
  float rough=step(.55,ns(big*.6+15.))*z; c=mix(c,floor(c*4.+.5)/4.,rough);
  float row=mod(floor(p.y),4.); c*=1.-.16*step(2.,row);
  c+=(h21(p+3.)-.5)*.07*(.4+z);
  return half4(half3(clamp(c,0.,1.)),1); }` },
  /** Indigo, violet and white, the landing page's own colours, with the hot tones kept. */
  night: { sksl: `${HASH} uniform shader image; uniform float mixin; half4 main(float2 p){ half4 v=image.eval(p); float t=lum(v); float3 c=mix(float3(.05,.03,.24),float3(.2,.15,.9),smoothstep(0.,.34,t)); c=mix(c,float3(.5,.5,1.),smoothstep(.28,.62,t)); c=mix(c,float3(.95,.98,1.),smoothstep(.55,.92,t)); return half4(half3(mix(c,float3(v.rgb),mixin)),1); }` },
  scan: { sksl: `uniform float a; half4 main(float2 p){ float v=step(2.,mod(p.y,4.))*a; return half4(0,0,0,v); }` },
};

export type Frame = { name: string; build: () => Op[] };
export function render(frames: Frame[], out: string) {
  frames.forEach((frame) => frame.build());
  const list = [...wanted.values()];
  const measured = runJjMeasure({ fonts, fallbackFonts: [], texts: list.map(({ text, id }) => ({ text, font: { id, size: 100, ls: 0 } })), metrics: [] } as never);
  list.forEach(({ text, id }, i) => widths.set(`${id}|${text}`, measured.widths[i]!));
  serial = 0;
  const images = Object.fromEntries(Object.entries(sources).map(([id, file]) => [id, { file: `${plates}/${file}` }]));
  const manifest = { version: 2, width: W, height: H, fps: 60, frames: frames.length, fonts, fallbackFonts: [], images, effects };
  const dir = mkdtempSync(`${tmpdir()}/styles-`);
  const run = Bun.spawnSync([resolve(factory, "workers/jj-engine/.venv/bin/jj"), "drawlist", "--frames-dir", dir], {
    stdin: Buffer.from([manifest, ...frames.map((frame, f) => ({ f, ops: frame.build() }))].map((row) => JSON.stringify(row)).join("\n") + "\n"),
  });
  if (run.exitCode) throw new Error(run.stderr.toString().slice(-2500));
  mkdirSync(out, { recursive: true });
  frames.forEach((frame, i) => copyFileSync(`${dir}/${String(i).padStart(5, "0")}.png`, `${out}/${frame.name}.png`));
}
