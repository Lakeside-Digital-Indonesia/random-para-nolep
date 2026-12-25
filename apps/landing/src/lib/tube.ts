/** What every tube-screen canvas shares: the full-frame pass, the palette and GL plumbing. */

export const FULL = `#version 300 es
in vec2 corner;
out vec2 uv;
void main() { uv = corner; gl_Position = vec4(corner * 2. - 1., 0, 1); }`;

/** Indigo, violet, then blown white. Used by each grading shader. */
export const LOOK = `float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 tube(float t) {
  vec3 c = mix(vec3(.055,.035,.27), vec3(.15,.13,.86), smoothstep(0., .34, t));
  c = mix(c, vec3(.42,.45,1.), smoothstep(.26, .62, t));
  return mix(c, vec3(.93,.97,1.), smoothstep(.55, .95, t));
}`;

export type Pass = { p: WebGLProgram; at: (name: string) => WebGLUniformLocation };

/** Lets input and paint in between two pieces of setup. */
export const pause = (ms = 0) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function toolkit(gl: WebGL2RenderingContext) {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");

  /** Compiles every pass at once, off the main thread where the browser can. */
  async function programs(...sources: [vertex: string, fragment: string][]) {
    const built = sources.map(([vertex, fragment]) => {
      const p = gl.createProgram()!;
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(p, shader);
      }
      gl.bindAttribLocation(p, 0, "corner");
      gl.linkProgram(p);
      return p;
    });
    const passes: Pass[] = [];
    for (const p of built) {
      // Asking for LINK_STATUS too early would block until the driver is done.
      while (parallel && !gl.isContextLost() && !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)) await pause(16);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        const logs = gl.getAttachedShaders(p)?.map((shader) => gl.getShaderInfoLog(shader)).join("\n");
        throw new Error(`Shader failed: ${gl.getProgramInfoLog(p)}\n${logs}`);
      }
      const cache = new Map<string, WebGLUniformLocation | null>();
      const at = (name: string) => {
        if (!cache.has(name)) cache.set(name, gl.getUniformLocation(p, name));
        return cache.get(name)!;
      };
      passes.push({ p, at });
      await pause();
    }
    return passes;
  }
  function upload(source: TexImageSource, texture = gl.createTexture()!) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  /** Decodes off the main thread, then hands one texture over per task. */
  async function load(image: ImageBitmap, flip = true) {
    const bitmap = await createImageBitmap(image, { imageOrientation: flip ? "flipY" : "none", premultiplyAlpha: "premultiply" });
    await pause();
    const texture = upload(bitmap);
    bitmap.close();
    return texture;
  }
  return { programs, upload, load };
}
