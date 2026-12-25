/** Draws the finale city. Runs in a worker where it can, so it never touches the DOM. */
import { COLORS, COLUMNS, ROWS, type Color } from "./panes";
import { FULL, LOOK, toolkit, type Pass } from "./tube";
import { mix, ramp, type Assets, type Size, type View } from "./view";

export type CityView = View & { panes: string };

const CITY = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D city, panes;
uniform vec2 view, size, focus, at, lamp;
uniform float zoom, awake, power, line;
uniform vec4 mine, waves[4];
uniform vec3 aura;
out vec4 color;
${LOOK}
void main() {
  vec2 p = vec2(uv.x, 1. - uv.y) * view;
  vec2 i = focus + (p - at) / zoom;
  // Up close the drawing turns into honest pixels instead of a blur.
  vec2 crisp = floor(i) + .5;
  vec2 from = zoom > 2.6 ? crisp : i;
  vec3 c = texture(city, from / size).rgb;

  const float SLANT = .34;
  float cell = view.x > view.y ? 14. : 11.;
  vec2 id = floor(vec2(p.x + p.y * SLANT, p.y) / cell);
  vec2 mid = (id + .5) * cell;
  mid.x -= mid.y * SLANT;
  float h = hash(id), front = 0., glow = 0.;
  for (int n = 0; n < 4; n++) {
    float gap = waves[n].z - distance(mid, waves[n].xy) - h * cell * 3.;
    front = max(front, step(0., gap) * step(gap, cell * 3.) * waves[n].w);
    glow += step(0., gap) * exp(-gap / (cell * 20.)) * waves[n].w;
  }

  // Warm pixels are lit rooms. Each block of them has its own moment to switch on.
  float warm = smoothstep(.05, .22, c.r - c.b);
  vec2 block = floor(from / 26.);
  vec2 home = mine.xy + mine.zw * .5;
  float due = distance((block + .5) * 26., home) / size.x * .85 + hash(block) * .3;
  float since = awake * 1.35 - due;
  float near = exp(-dot(p - lamp, p - lamp) / (2. * 110. * 110.)) * power;
  float on = max(step(0., since), step(.35, near + glow));
  float fresh = step(0., since) * step(since, .05);
  vec3 room = mix(vec3(.05,.04,.2), c * 1.3, on);
  room = mix(room, hash(block + 3.) > .5 ? vec3(.28,1.,1.) : vec3(1.,.34,.88), fresh);

  // The sky stays low so the type above it reads and the windows carry the light.
  c *= mix(.42, 1., smoothstep(330., 500., i.y));
  float t = dot(c, vec3(.24,.5,.26)) * (1. + near * .9 + glow * .8);
  vec3 g = mix(tube(t * 1.3), c, .22);
  c = mix(g, room, warm);

  vec2 w = (i - mine.xy) / mine.zw;
  vec2 far = max(abs(w - .5) - .5, 0.) * mine.zw;
  c += aura * exp(-length(far) / 16.) * .55;
  float frame = step(max(far.x, far.y), 2.4);
  c = mix(c, vec3(.5,.56,.95), frame);
  if (max(far.x, far.y) <= 0.) {
    vec2 f = w * vec2(${COLUMNS}., ${ROWS}.);
    vec4 pane = texture(panes, (floor(f) + .5) / vec2(${COLUMNS}., ${ROWS}.));
    vec2 e = abs(fract(f) - .5);
    float inside = smoothstep(.5, .46, max(e.x, e.y));
    vec3 dark = vec3(.06,.05,.3) + hash(floor(f)) * vec3(.02,.02,.1);
    vec3 lit = pane.rgb * mix(.72, 1., smoothstep(.9, .1, length(fract(f) - vec2(.4,.35))));
    c = mix(vec3(.2,.21,.62), mix(dark, lit, pane.a), inside);
  }

  c = mix(c, h > .82 ? vec3(1.,.34,.88) : h > .45 ? vec3(.93,.98,1.) : vec3(.28,1.,1.), front * .8);
  float column = mod(gl_FragCoord.x, line) / line, row = mod(gl_FragCoord.y, line) / line;
  c *= mix(.72, 1.14, step(.34, column)) * mix(.87, 1.04, step(.34, row));
  vec2 v = uv - .5;
  color = vec4(c * (1. - dot(v, v) * .4), 1);
}`;

/** The visitor's window in skyline pixels: x, y, width, height. */
const MINE = [729, 698, 51, 46] as const;
const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

export async function cityRenderer(gl: WebGL2RenderingContext, assets: Assets) {
  const canvas = gl.canvas;
  const { programs, load } = toolkit(gl);
  const [pass] = (await programs([FULL, CITY])) as [Pass];
  gl.useProgram(pass.p);
  // Skyline coordinates run top-down, so this one texture is stored unflipped.
  const cityTexture = await load(assets.skyline!, false);
  const paneTexture = gl.createTexture()!;
  const size = { w: assets.skyline!.width, h: assets.skyline!.height };
  let width = 0, height = 0, scale = 1, painted = "";
  let aura = [0, 0, 0];

  function paint(panes: string) {
    painted = panes;
    const data = new Uint8Array(COLUMNS * ROWS * 4);
    const sum = [0, 0, 0];
    [...panes].forEach((key, i) => {
      if (key === ".") return;
      const value = parseInt(COLORS[key as Color].hex.slice(1), 16);
      [value >> 16, (value >> 8) & 255, value & 255].forEach((x, k) => {
        data[i * 4 + k] = x;
        sum[k]! += x / 255;
      });
      data[i * 4 + 3] = 255;
    });
    aura = sum.map((x) => Math.min(1, x / 9));
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, paneTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, COLUMNS, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
  }
  function resize(next: Size, ratio: number) {
    ({ width, height } = next);
    scale = ratio;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
  }
  function draw(view: CityView) {
    const { lamp, progress } = view;
    if (view.panes !== painted) paint(view.panes);
    const portrait = width <= height;

    const cover = Math.max(width / size.w, height / size.h);
    const near = (Math.max(width, height) * 0.62) / (MINE[2] / COLUMNS);
    const back = (portrait ? Math.min(width * 0.42, height * 0.2) : Math.min(width * 0.2, height * 0.34)) / MINE[2];
    const out = ramp(0.02, 0.5, progress), home = ramp(0.68, 0.86, progress);
    // Zoom in equal ratios, so every step out feels as long as the last.
    const zoom = Math.exp(mix(mix(Math.log(near), Math.log(cover), out), Math.log(Math.max(back, cover)), home));

    // The first lit pane is where the pull-back starts.
    const lit = Math.max(0, view.panes.search(/[^.]/));
    const paneX = MINE[0] + ((lit % COLUMNS) + 0.5) * (MINE[2] / COLUMNS);
    const paneY = MINE[1] + (Math.floor(lit / COLUMNS) + 0.5) * (MINE[3] / ROWS);
    const centre = ramp(0.05, 0.3, progress);
    const focusX = mix(paneX, MINE[0] + MINE[2] / 2, centre), focusY = mix(paneY, MINE[1] + MINE[3] / 2, centre);
    let atX = mix(width / 2, portrait ? width / 2 : width * 0.27, home);
    let atY = mix(height / 2, portrait ? 60 + (height - 60) * 0.18 : height * 0.55, home);
    // Never show past the edge of the drawing.
    atX = clamp(atX, width - (size.w - focusX) * zoom, focusX * zoom);
    atY = clamp(atY, height - (size.h - focusY) * zoom, focusY * zoom);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, cityTexture);
    const { at } = pass;
    gl.uniform1i(at("city"), 0);
    gl.uniform1i(at("panes"), 1);
    gl.uniform2f(at("view"), width, height);
    gl.uniform2f(at("size"), size.w, size.h);
    gl.uniform2f(at("focus"), focusX, focusY);
    gl.uniform2f(at("at"), atX, atY);
    gl.uniform1f(at("zoom"), zoom);
    gl.uniform1f(at("awake"), ramp(0.36, 0.7, progress));
    gl.uniform4f(at("mine"), ...MINE);
    gl.uniform3f(at("aura"), aura[0]!, aura[1]!, aura[2]!);
    gl.uniform2f(at("lamp"), lamp.x, lamp.y);
    gl.uniform1f(at("power"), lamp.power);
    gl.uniform1f(at("line"), Math.max(3, Math.round(3 * scale)));
    const data = new Float32Array(16);
    view.waves.forEach(({ age, ...wave }, i) => {
      data.set([wave.x, wave.y, (1 - (1 - age) ** 1.7) * Math.hypot(width, height) * 1.1, Math.min(1, (1 - age) * 2.2)], i * 4);
    });
    gl.uniform4fv(at("waves"), data);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return { resize, draw };
}
