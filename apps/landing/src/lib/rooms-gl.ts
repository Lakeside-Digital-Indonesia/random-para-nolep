/** Draws the philosophy story: six lonely rooms that get wired together. */
import { FULL, LOOK, toolkit, type Pass } from "./tube";
import { mix, ramp, type Assets, type Rect, type Size, type View } from "./view";

export const ROOM_COUNT = 6;
export type RoomsView = View & {
  /** Where each room belongs once they are together, in reading order. */
  rooms: Rect[];
  /** The room whose conversation is open, or -1. */
  pick: number;
};

const ROOMS = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D alone, together;
uniform vec2 view, lamp;
uniform vec4 rooms[${ROOM_COUNT}], waves[4];
uniform float lit[${ROOM_COUNT}], power, line, wire, travel, pick;
out vec4 color;
${LOOK}
float cable(vec2 p, vec2 a, vec2 b, float phase) {
  vec2 d = b - a;
  float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.);
  float near = step(length(p - a - d * t), 3.);
  // Packets run along the cable as the page scrolls.
  float packet = step(.62, fract(t * 5. - phase));
  return near * step(t, wire * 1.02) * mix(.35, 1., packet);
}
void main() {
  vec2 p = vec2(uv.x, 1. - uv.y) * view;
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
  float near = exp(-dot(p - lamp, p - lamp) / (2. * 150. * 150.)) * power;

  vec3 c = mix(vec3(.028,.03,.105), vec3(.05,.045,.2), h) * (1. + near * 2.5 + glow * 2.);
  for (int i = 0; i < ${ROOM_COUNT}; i++) {
    vec2 a = rooms[i].xy + rooms[i].zw * .5;
    for (int j = i + 1; j < ${ROOM_COUNT}; j++) {
      vec2 b = rooms[j].xy + rooms[j].zw * .5;
      vec2 apart = abs(a - b);
      // Only direct neighbours share a cable.
      if (min(apart.x, apart.y) > 2. || max(apart.x / rooms[i].z, apart.y / rooms[i].w) > 1.7) continue;
      float on = cable(p, a, b, travel * 14.);
      c = mix(c, vec3(.28,1.,1.), on);
    }
  }
  for (int i = 0; i < ${ROOM_COUNT}; i++) {
    vec4 r = rooms[i];
    vec2 q = (p - r.xy) / r.zw;
    vec2 edge = max(-q, q - 1.) * r.zw;
    float out_ = max(edge.x, edge.y);
    float chosen = step(abs(float(i) - pick), .5);
    float rim = mix(2., 5., chosen);
    if (out_ > 0. && out_ < rim) c = mix(vec3(.2,.2,.62), vec3(.28,1.,1.), max(chosen, lit[i] * .55));
    if (out_ > 0.) continue;
    vec2 sheet = (vec2(float(i % 3), float(i / 3)) + clamp(q, .004, .996)) / vec2(3., 2.);
    // Snap to source pixels when a room is larger than its drawing.
    vec2 size = vec2(textureSize(alone, 0));
    if (r.z > size.x / 3.) sheet = (floor(sheet * size) + .5) / size;
    vec3 before = texture(alone, sheet).rgb, after = texture(together, sheet).rgb;
    before = before * vec3(.62,.62,.78) * (1. + near * .9 + glow * .6);
    after = after * (.96 + near * .22 + glow * .25);
    // The change spreads in blocks from the computer outward.
    vec2 block = floor(q * 22.);
    float order = distance((block + .5) / 22., vec2(.68,.74)) + hash(block + float(i) * 9.) * .25;
    float age = lit[i] * 1.45 - order;
    vec3 room = mix(before, after, step(0., age));
    float pickc = hash(block + 4.);
    if (age > 0. && age < .1) room = pickc > .75 ? vec3(1.,.34,.88) : pickc > .4 ? vec3(.93,.98,1.) : vec3(.28,1.,1.);
    c = room;
  }
  c = mix(c, h > .82 ? vec3(1.,.34,.88) : h > .45 ? vec3(.93,.98,1.) : vec3(.28,1.,1.), front * .8);
  float column = mod(gl_FragCoord.x, line) / line, row = mod(gl_FragCoord.y, line) / line;
  c *= mix(.8, 1.1, step(.34, column)) * mix(.9, 1.03, step(.34, row));
  color = vec4(c, 1);
}`;

export async function roomsRenderer(gl: WebGL2RenderingContext, assets: Assets) {
  const canvas = gl.canvas;
  const { programs, load } = toolkit(gl);
  const [pass] = (await programs([FULL, ROOMS])) as [Pass];
  gl.useProgram(pass.p);
  const alone = await load(assets.alone!, false), together = await load(assets.together!, false);
  let width = 0, height = 0, scale = 1;

  function resize(next: Size, ratio: number) {
    ({ width, height } = next);
    scale = ratio;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
  }
  function draw({ progress, rooms, pick, lamp, waves }: RoomsView) {
    // Apart first. The cables reach out, then pull the rooms into one building.
    const spread = 1 - ramp(0.6, 0.71, progress);
    const cx = rooms.reduce((sum, r) => sum + r.x + r.w / 2, 0) / rooms.length;
    const cy = rooms.reduce((sum, r) => sum + r.y + r.h / 2, 0) / rooms.length;
    const placed = rooms.map((r) => {
      const size = 1 - spread * 0.2;
      const x = cx + (r.x + r.w / 2 - cx) * (1 + spread * 0.28), y = cy + (r.y + r.h / 2 - cy) * (1 + spread * 0.28);
      return { x: x - (r.w * size) / 2, y: y - (r.h * size) / 2, w: r.w * size, h: r.h * size };
    });
    // The story opens inside the first room.
    const first = placed[0]!;
    const near = Math.max(width / first.w, height / first.h) * 1.04;
    const out = ramp(0.14, 0.36, progress);
    const zoom = Math.exp(mix(Math.log(near), 0, out));
    const fx = first.x + first.w / 2, fy = first.y + first.h * 0.56;
    // Keep the room edge outside the screen while it fills it.
    const tx = mix(width / 2, fx, out), ty = mix(height * 0.56, fy, out);
    const flat = placed.flatMap((r) => [tx + (r.x - fx) * zoom, ty + (r.y - fy) * zoom, r.w * zoom, r.h * zoom]);

    const { at } = pass;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, alone);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, together);
    gl.uniform1i(at("alone"), 0);
    gl.uniform1i(at("together"), 1);
    gl.uniform2f(at("view"), width, height);
    gl.uniform4fv(at("rooms"), flat);
    gl.uniform1fv(at("lit"), rooms.map((_, i) => Math.min(1, Math.max(0, (progress - 0.67 - i * 0.022) / 0.12))));
    gl.uniform1f(at("wire"), ramp(0.5, 0.6, progress));
    gl.uniform1f(at("travel"), progress);
    gl.uniform1f(at("pick"), progress > 0.82 ? pick : -1);
    gl.uniform2f(at("lamp"), lamp.x, lamp.y);
    gl.uniform1f(at("power"), lamp.power);
    gl.uniform1f(at("line"), Math.max(3, Math.round(3 * scale)));
    const data = new Float32Array(16);
    waves.forEach(({ x, y, age }, i) => {
      data.set([x, y, (1 - (1 - age) ** 1.7) * Math.hypot(width, height) * 1.1, Math.min(1, (1 - age) * 2.2)], i * 4);
    });
    gl.uniform4fv(at("waves"), data);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return { resize, draw };
}
