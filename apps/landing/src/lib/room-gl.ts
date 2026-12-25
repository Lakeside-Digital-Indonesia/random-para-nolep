/** Draws the hero room. Runs in a worker where it can, so it never touches the DOM. */
import { FULL, LOOK, toolkit, type Pass } from "./tube";
import { blank, diveAt, mix, ramp, type Assets, type Rect, type Size, type View } from "./view";

export type RoomView = View & {
  rects: Record<"wall" | (typeof LAYERS)[number]["name"], Rect>;
  lean: { x: number; y: number };
  spin: number;
};
export type RoomLayout = { icons: Rect[] };

const QUAD = `#version 300 es
in vec2 corner;
uniform vec2 view;
uniform vec4 rect;
uniform float spin;
out vec2 uv;
void main() {
  uv = corner;
  vec2 p = corner - .5;
  p = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * p + .5;
  gl_Position = vec4((rect.xy + p * rect.zw) / view * 2. - 1., 0, 1);
}`;

// Colour, plus a second target holding normal.xy, depth and coverage.
const LAYER = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D image;
uniform float gain, blur, shadow, relief, fade;
uniform vec2 depth;
layout(location=0) out vec4 color;
layout(location=1) out vec4 surface;
float tone(vec2 p, float lod) { return dot(textureLod(image, p, lod).rgb, vec3(.3,.6,.1)); }
void main() {
  if (shadow > 0.) {
    float a = textureLod(image, uv, 4.).a * shadow;
    color = vec4(0, 0, 0, a);
    surface = vec4(0);
    return;
  }
  vec4 c = blur > 0. ? textureLod(image, uv, blur) : texture(image, uv);
  c *= 1. - fade * smoothstep(.45, 1., uv.y);
  if (relief == 0.) {
    color = vec4(c.rgb * gain, c.a);
    surface = vec4(.5, .5, depth.x, 1) * c.a;
    return;
  }
  vec2 px = 1.5 / vec2(textureSize(image, 0));
  vec2 bump = vec2(tone(uv + vec2(px.x,0), 1.) - tone(uv - vec2(px.x,0), 1.),
                   tone(uv + vec2(0,px.y), 1.) - tone(uv - vec2(0,px.y), 1.));
  vec2 e = px * 5.;
  vec2 edge = vec2(textureLod(image, uv + vec2(e.x,0), 3.).a - textureLod(image, uv - vec2(e.x,0), 3.).a,
                   textureLod(image, uv + vec2(0,e.y), 3.).a - textureLod(image, uv - vec2(0,e.y), 3.).a);
  vec2 n = clamp(-bump * 1.6 * relief - edge * 1.3, -1., 1.);
  color = vec4(c.rgb * gain, c.a);
  surface = vec4(n * .5 + .5, mix(depth.x, depth.y, uv.y), 1) * c.a;
}`;

const LIGHT = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D surface;
uniform vec2 view, lamp;
uniform float reach;
out vec4 color;
const float LAMP_Z = .6;
void main() {
  vec4 s = texture(surface, uv);
  vec2 p = uv * view;
  vec3 n = normalize(vec3(s.xy * 2. - 1., .55));
  vec3 d = vec3(lamp - p, (LAMP_Z - s.z) * reach * .9);
  float dist = length(d) / reach;
  float lit = max(dot(n, normalize(d)), 0.) / (1. + 5. * dist * dist) * smoothstep(1.9, .5, dist);
  // Anything between this point and the lamp that rises above the line blocks it.
  float jitter = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))));
  float block = 0.;
  for (int i = 0; i < 12; i++) {
    float t = (float(i) + jitter) / 12.;
    float z = texture(surface, mix(uv, lamp / view, t * .92)).z;
    block += smoothstep(.04, .12, z - mix(s.z, LAMP_Z, t));
  }
  lit *= 1. - .9 * min(block / 2.5, 1.);
  color = vec4(lit, 0, 0, 1);
}`;

const BLUR = `#version 300 es
precision mediump float;
in vec2 uv;
uniform sampler2D image;
uniform vec2 axis;
uniform float cut;
out vec4 color;
void main() {
  vec3 sum = vec3(0);
  float total = 0.;
  for (int i = -6; i <= 6; i++) {
    float w = exp(-float(i * i) / 14.);
    vec3 c = texture(image, uv + axis * float(i)).rgb;
    sum += w * (cut > 0. ? c * smoothstep(cut, cut + .4, max(c.g, c.b)) : c);
    total += w;
  }
  color = vec4(sum / total, 1);
}`;

const GRADE = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D scene, light, bloom, emblem;
uniform vec2 view, screenO, screenX, screenY;
uniform float cell, line, power, morph, night;
uniform vec2 grid, fit;
uniform vec4 waves[4]; // origin.xy, radius, strength
out vec4 color;
${LOOK}
void main() {
  vec2 p = uv * view;
  // Cells lean like the display type and the studio's slash marks.
  float slant = .34;
  vec2 id = floor(vec2(p.x - p.y * slant, p.y) / cell);
  vec2 mid = (id + .5) * cell;
  mid.x += mid.y * slant;
  float h = hash(id);

  float front = 0., glow = 0.;
  for (int i = 0; i < 4; i++) {
    float gap = waves[i].z - distance(mid, waves[i].xy) - h * cell * 3.;
    front = max(front, step(0., gap) * step(gap, cell * 3.5) * waves[i].w);
    glow += step(0., gap) * exp(-gap / (cell * 22.)) * waves[i].w;
  }

  vec2 at = mix(uv, mid / view, step(.01, front));
  vec3 c = texture(scene, at).rgb;
  // Misregistered tube guns: a pink ghost on one side, cyan on the other.
  vec2 split = vec2(1.6 + abs(uv.x - .5) * 5. + glow * 5., 0) / view;
  const vec3 LUMA = vec3(.24,.5,.26);
  float here = dot(c, LUMA);
  float left = dot(texture(scene, at - split).rgb, LUMA), right = dot(texture(scene, at + split).rgb, LUMA);

  // The monitor face shows the emblem as coarse phosphor cells.
  vec2 q = p - screenO;
  float det = screenX.x * screenY.y - screenX.y * screenY.x;
  vec2 f = vec2(q.x * screenY.y - q.y * screenY.x, screenX.x * q.y - screenX.y * q.x) / det;
  // Rounded, slightly bulging glass. Negative rim means inside.
  vec2 g2 = abs(f - .5) - .5 + .11 + dot(f - .5, f - .5) * .05;
  float rim = length(max(g2, 0.)) - .11;
  float face = step(rim, 0.);
  float bezel = smoothstep(.2, .05, rim);
  if (face > 0.) {
    vec2 cellAt = (f - .5) * grid;
    vec2 dotMid = (floor(cellAt) + .5) / grid;
    vec2 spot = dotMid * fit + .5;
    vec4 mark = texture(emblem, spot) * step(abs(spot.x - .5), .5) * step(abs(spot.y - .5), .5);
    vec2 dot_ = abs(fract(cellAt) - .5);
    float gap = smoothstep(.5, .36, max(dot_.x, dot_.y));
    vec3 paper = mix(vec3(.5,.86,1.), vec3(.93,1.,1.), smoothstep(.8, .1, distance(f, vec2(.5))));
    // Going in, the bright glass turns to night mode so a dark room never flashes white.
    paper = mix(paper, mix(vec3(.05,.04,.3), vec3(.13,.1,.72), smoothstep(.75, .05, distance(f, vec2(.5)))) * mix(.8, 1.2, hash(floor(cellAt))), night);
    vec3 ink = mix(mark.rgb, mark.r > mark.b ? vec3(1.,.34,.88) : mark.r > .5 ? paper : vec3(.28,1.,1.), night);
    c = mix(paper, ink, step(.5, mark.a)) * mix(.72, 1.04, gap) * mix(.35, 1., smoothstep(0., -.07, rim));
    // Phosphor cells flip outward from the centre, then split until the map is sharp.
    if (morph > 0.) {
      float order = length(dotMid) * 1.25 + hash(floor(cellAt)) * .3;
      float age = morph * 1.75 - order;
      if (age > 0.) {
        vec2 fine = grid * exp2(floor(clamp((age - .16) * 9., 0., 5.)));
        vec2 m = (floor((f - .5) * fine) + .5) / fine + .5;
        vec3 map = texture(scene, (screenO + m.x * screenX + m.y * screenY) / view).rgb;
        map *= mix(mix(.72, 1.04, gap), 1., smoothstep(.1, .4, age));
        float flash = step(age, .09);
        float pick = hash(floor(cellAt) + 7.);
        c = mix(map, pick > .8 ? vec3(1.,.34,.88) : pick > .4 ? vec3(.93,.98,1.) : vec3(.28,1.,1.), flash);
      }
    }
  }

  float keep = 1. - face;
  vec3 glass = c;
  float lit = texture(light, uv).r * power;
  // Ordered steps turn the falloff into cells instead of a smooth gradient.
  float steps = floor(lit * 9. + h * .9) / 9.;
  lit = mix(lit, steps, .45);
  c = c * (1. + lit * 3.4) + vec3(.16,.2,.62) * lit * .75;
  c = c * (1. + glow * 1.5) + vec3(.1,.08,.42) * glow * .5;
  c += texture(bloom, uv).rgb * vec3(.42,.46,.8) * (1. - face) * (1. - bezel * .8);
  c *= 1. - bezel * (1. - face) * .45;

  float t = dot(c, vec3(.24,.5,.26));
  float pink = smoothstep(.04, .3, c.r - c.g);
  vec3 g = tube(t * 1.12);
  g = mix(g, vec3(1.,.34,.88) * (.35 + t * 1.25), pink * .75);
  g += (vec3(1.,.2,.75) * max(left - here, 0.) + vec3(.1,.9,1.) * max(right - here, 0.)) * 1.5 * keep;
  c = mix(mix(g, c, .12), glass * (1. + glow * .15), face);

  c = mix(c, h > .82 ? vec3(1.,.34,.88) : h > .45 ? vec3(.93,.98,1.) : vec3(.28,1.,1.), front * .85);

  // Aperture grille and scanlines sit on whole device pixels, so no moire.
  float column = mod(gl_FragCoord.x, line) / line;
  float row = mod(gl_FragCoord.y, line) / line;
  float calm = smoothstep(.72, 1., morph);
  c *= mix(mix(.7, 1.16, step(.34, column)) * mix(.86, 1.04, step(.34, row)), 1., calm);
  vec2 v = uv - .5;
  c *= 1. - dot(v, v) * .42 * (1. - calm);
  color = vec4(c, 1);
}`;

type Target = { frame: WebGLFramebuffer; textures: WebGLTexture[]; w: number; h: number };

const DESK_Z = 0.4;
/** Glass corners inside the desk plate, as fractions of the plate. */
const GLASS = { o: [0.323, 0.33], x: [0.536, 0.292], y: [0.308, 0.12] } as const;
/** At the end of the dive the glass is this much larger than the viewport. */
const OVERSCAN = 1.25;

/** Depth 0 is the wall and 1 is the lens. */
const LAYERS = [
  { name: "fridge", z: 0.3, gain: 0.95, blur: 0 },
  { name: "desk", z: DESK_Z, gain: 1.05, blur: 0 },
  { name: "mattress", z: 0.62, gain: 0.95, blur: 0 },
  { name: "bottle", z: 0.72, gain: 1, blur: 0 },
  { name: "chair", z: 0.95, gain: 0.5, blur: 0 },
] as const;

/** The map section as a picture, so the canvas can build it out of cells. */
function paintMap(base: Size, icons: Rect[], atlas: ImageBitmap, scale: number) {
  const canvas = blank(base.width * scale, base.height * scale);
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  ctx.scale(scale, scale);
  // Same gradient as .topics in TopicMap.astro.
  const angle = (148 * Math.PI) / 180, dx = Math.sin(angle), dy = -Math.cos(angle);
  const half = (Math.abs(base.width * dx) + Math.abs(base.height * dy)) / 2;
  const cx = base.width / 2, cy = base.height / 2;
  const fill = ctx.createLinearGradient(cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half);
  fill.addColorStop(0.1, "#07081b");
  fill.addColorStop(0.58, "#13218d");
  fill.addColorStop(1, "#232ac8");
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, base.width, base.height);
  const w = atlas.width / 3, h = atlas.height / 2;
  icons.forEach((r, i) => ctx.drawImage(atlas, (i % 3) * w, Math.floor(i / 3) * h, w, h, r.x, r.y, r.w, r.h));
  return canvas;
}

function paintFloor(w: number, h: number) {
  const canvas = blank(w, h);
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  ctx.scale(canvas.width / 100, canvas.height / 30);
  ctx.fillStyle = "#060a24";
  ctx.fillRect(0, 0, 100, 30);
  const pool = ctx.createRadialGradient(64, 2, 0, 64, 2, 48);
  pool.addColorStop(0, "#477fc4");
  pool.addColorStop(0.45, "#152d61");
  pool.addColorStop(1, "#152d6100");
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, 100, 30);
  ctx.strokeStyle = "#03061acc";
  ctx.lineWidth = 0.16;
  ctx.beginPath();
  for (let i = -12; i <= 12; i++) {
    ctx.moveTo(50 + i * 9, 0);
    ctx.lineTo(50 + i * 26, 30);
  }
  for (const y of [2.6, 7, 14, 25]) {
    ctx.moveTo(0, y);
    ctx.lineTo(100, y);
  }
  ctx.stroke();
  const cable = new Path2D("M60 -1C64 11 26 7 35 17S61 20 49 32");
  ctx.strokeStyle = "#020314";
  ctx.lineWidth = 0.8;
  ctx.stroke(cable);
  ctx.translate(0, -0.28);
  ctx.strokeStyle = "#6f9be0";
  ctx.lineWidth = 0.16;
  ctx.stroke(cable);
  return canvas;
}

export async function roomRenderer(gl: WebGL2RenderingContext, assets: Assets) {
  const canvas = gl.canvas;
  const { programs, upload, load } = toolkit(gl);
  const [layerPass, lightPass, blurPass, gradePass] = (await programs([QUAD, LAYER], [FULL, LIGHT], [FULL, BLUR], [FULL, GRADE])) as [Pass, Pass, Pass, Pass];
  const textures = new Map<string, WebGLTexture>();
  for (const { name } of LAYERS) textures.set(name, await load(assets[name]!));
  const wallTexture = await load(assets.wall!);
  const emblemTexture = await load(assets.emblem!);
  const bladesTexture = await load(assets.blades!);
  const sleepTexture = await load(assets.sleep!);
  const floorTexture = gl.createTexture()!;
  const mapTexture = gl.createTexture()!;

  function target(w: number, h: number, count = 1): Target {
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    const list = Array.from({ length: count }, (_, i) => {
      const texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
      return texture;
    });
    gl.drawBuffers(list.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return { frame, textures: list, w, h };
  }

  let targets: { scene: Target; light: Target; a: Target; b: Target } | null = null;
  let width = 0, height = 0, scale = 1, unlit = false, mapDrawn = false;
  let icons: Rect[] = [];
  let lean = { x: 0, y: 0 };
  /** Zoom about the monitor glass while the camera dives in. */
  const camera = { zoom: 1, dive: 0, fromX: 0, fromY: 0, toX: 0, toY: 0 };

  function drawMap() {
    mapDrawn = true;
    upload(paintMap({ width, height }, icons, assets.atlas!, scale), mapTexture);
  }
  function resize(size: Size, ratio: number, layout: RoomLayout) {
    ({ width, height } = size);
    scale = ratio;
    icons = layout.icons;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    if (targets) for (const t of Object.values(targets)) {
      gl.deleteFramebuffer(t.frame);
      t.textures.forEach((x) => gl.deleteTexture(x));
    }
    const part = (n: number) => [Math.ceil(canvas.width / n), Math.ceil(canvas.height / n)] as const;
    targets = { scene: target(canvas.width, canvas.height, 2), light: target(...part(2)), a: target(...part(4)), b: target(...part(4)) };
    upload(paintFloor(width, height * 0.29), floorTexture);
    mapDrawn = false;
  }

  function use(texture: WebGLTexture, unit: number) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  }
  function quad(texture: WebGLTexture, r: Rect, o: { z: readonly [number, number]; gain?: number; blur?: number; shadow?: number; relief?: number; fade?: number; spin?: number }) {
    const { at } = layerPass;
    use(texture, 0);
    // Nearer layers lean further, which is what sells the depth.
    const near = (o.z[0] + o.z[1]) / 2;
    let x = r.x + lean.x * near * 30, y = r.y + lean.y * near * 16, w = r.w, h = r.h;
    if (camera.dive > 0) {
      const z = camera.zoom * Math.exp(camera.dive * (near - DESK_Z) * 1.6);
      x = camera.toX + (x - camera.fromX) * z;
      y = camera.toY + (y - camera.fromY) * z;
      w *= z;
      h *= z;
    }
    if (x > width || y > height || x + w < 0 || y + h < 0) return { x, y, w, h };
    gl.uniform4f(at("rect"), x * scale, (height - y - h) * scale, w * scale, h * scale);
    gl.uniform2f(at("depth"), o.z[0], o.z[1]);
    gl.uniform1f(at("gain"), o.gain ?? 1);
    gl.uniform1f(at("blur"), o.blur ?? 0);
    gl.uniform1f(at("shadow"), o.shadow ?? 0);
    // Relief only matters to the lamp, which is off during the dive.
    gl.uniform1f(at("relief"), unlit ? 0 : o.relief ?? 1);
    gl.uniform1f(at("fade"), o.fade ?? 0);
    gl.uniform1f(at("spin"), o.spin ?? 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return { x, y, w, h };
  }

  function draw(view: RoomView) {
    const { lamp, progress } = view;
    lean = view.lean;
    const { scene: s, light, a, b } = targets!;
    const portrait = width <= height;
    const dive = diveAt(progress);
    const morph = Math.min(1, Math.max(0, (progress - 0.7) / 0.17));
    const inside = dive >= 1;
    unlit = dive > 0.3 || lamp.power < 0.004;
    const plate = view.rects.desk;
    const glassW = plate.w * 0.213, glassH = plate.h * 0.21;
    camera.dive = dive;
    camera.zoom = Math.exp(dive * Math.log(1.2 * Math.max(width / glassW, height / glassH)));
    camera.fromX = plate.x + plate.w * 0.422;
    camera.fromY = plate.y + plate.h * 0.225;
    camera.toX = mix(camera.fromX, width / 2, dive);
    camera.toY = mix(camera.fromY, height / 2, dive);

    gl.bindFramebuffer(gl.FRAMEBUFFER, s.frame);
    gl.viewport(0, 0, s.w, s.h);
    gl.clearBufferfv(gl.COLOR, 0, [0.02, 0.03, 0.11, 1]);
    gl.clearBufferfv(gl.COLOR, 1, [0.5, 0.5, 0, 1]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(layerPass.p);
    gl.uniform2f(layerPass.at("view"), s.w, s.h);

    let desk = plate;
    if (!inside) {
      const wall = view.rects.wall;
      const ratio = assets.wall!.width / assets.wall!.height;
      const plateH = portrait ? wall.h * 0.69 : wall.h;
      const plateW = portrait ? plateH * ratio : wall.w;
      quad(wallTexture, {
        x: wall.x + (wall.w - plateW) * 0.75 - plateW * 0.01,
        y: wall.y + wall.h - plateH, w: plateW * 1.02, h: plateH,
      }, { z: [0, 0], gain: 0.9, relief: 1.5, fade: portrait ? 1 : 0 });
      quad(floorTexture, { x: -width * 0.03, y: height * 0.71, w: width * 1.06, h: height * 0.31 }, { z: [0.62, 0.08], relief: 0.8 });

      for (const layer of LAYERS) {
        const texture = textures.get(layer.name)!;
        const r = view.rects[layer.name];
        const z = [layer.z, layer.z] as const;
        if (layer.name !== "chair") quad(texture, { ...r, x: r.x - r.w * 0.025, y: r.y + r.h * 0.018 }, { z, shadow: 0.62 });
        const placed = quad(texture, r, { z, gain: layer.gain, blur: layer.blur });
        if (layer.name === "desk") desk = placed;
        if (layer.name === "fridge") {
          const size = r.w * 0.32;
          quad(bladesTexture, { x: r.x + r.w * 0.61, y: r.y + r.h * 0.158, w: size, h: size }, { z, gain: 0.3, spin: view.spin });
        }
        if (layer.name === "mattress") {
          const w = r.w * 0.15;
          quad(sleepTexture, { x: r.x + r.w * 0.44, y: r.y + r.h * 0.3, w, h: (w * 52) / 72 }, { z });
        }
      }
    } else {
      camera.dive = 0;
      if (!mapDrawn) drawMap();
      quad(mapTexture, { x: 0, y: 0, w: width, h: height }, { z: [0, 0], relief: 0 });
    }
    gl.disable(gl.BLEND);

    const pass = (t: Target | null, p: typeof lightPass) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t?.frame ?? null);
      gl.viewport(0, 0, t?.w ?? canvas.width, t?.h ?? canvas.height);
      gl.useProgram(p.p);
    };
    if (!unlit) {
      pass(light, lightPass);
      use(s.textures[1]!, 0);
      gl.uniform2f(lightPass.at("view"), width, height);
      gl.uniform2f(lightPass.at("lamp"), lamp.x, height - lamp.y);
      gl.uniform1f(lightPass.at("reach"), Math.max(280, Math.min(width, height) * 0.52));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    pass(a, blurPass);
    use(s.textures[0]!, 0);
    gl.uniform2f(blurPass.at("axis"), 1.6 / a.w, 0);
    gl.uniform1f(blurPass.at("cut"), 0.42);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    pass(b, blurPass);
    use(a.textures[0]!, 0);
    gl.uniform2f(blurPass.at("axis"), 0, 1.6 / b.h);
    gl.uniform1f(blurPass.at("cut"), 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    pass(null, gradePass);
    const { at } = gradePass;
    use(s.textures[0]!, 0);
    use(light.textures[0]!, 1);
    use(b.textures[0]!, 2);
    use(emblemTexture, 3);
    ["scene", "light", "bloom", "emblem"].forEach((name, i) => gl.uniform1i(at(name), i));
    gl.uniform2f(at("view"), width, height);
    gl.uniform1f(at("cell"), portrait ? 11 : 14);
    gl.uniform1f(at("line"), Math.max(3, Math.round(3 * scale)));
    gl.uniform1f(at("power"), unlit ? 0 : lamp.power * (1 - dive / 0.3));
    // The tilted glass straightens into the viewport as the camera arrives.
    const square = ramp(0.5, 1, dive);
    const left = (width * (1 - OVERSCAN)) / 2, right = width - left;
    const low = (height * (1 - OVERSCAN)) / 2, high = height - low;
    const corner = ([u, v]: readonly [number, number], ex: number, ey: number) => [
      mix(desk.x + desk.w * u, ex, square), mix(height - (desk.y + desk.h * v), ey, square),
    ] as const;
    const o = corner(GLASS.o, left, low), x = corner(GLASS.x, right, low), y = corner(GLASS.y, left, high);
    gl.uniform2f(at("screenO"), o[0], o[1]);
    gl.uniform2f(at("screenX"), x[0] - o[0], x[1] - o[1]);
    gl.uniform2f(at("screenY"), y[0] - o[0], y[1] - o[1]);
    const dot = Math.max(14, Math.min(width, height) / 30), logo = Math.min(width * 0.72, height * 0.66);
    gl.uniform2f(at("grid"), mix(46, (OVERSCAN * width) / dot, square), mix(44, (OVERSCAN * height) / dot, square));
    gl.uniform2f(at("fit"), mix(1.3, (OVERSCAN * width) / logo, square), mix(1.5, (OVERSCAN * height * 1.2) / logo, square));
    gl.uniform1f(at("morph"), morph);
    gl.uniform1f(at("night"), ramp(0.25, 0.8, dive));
    const data = new Float32Array(16);
    view.waves.forEach(({ age, ...wave }, i) => {
      const far = Math.hypot(width, height) * 1.1;
      data.set([wave.x, height - wave.y, (1 - (1 - age) ** 1.7) * far, Math.min(1, (1 - age) * 2.2)], i * 4);
    });
    gl.uniform4fv(at("waves"), data);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return { resize, draw };
}
