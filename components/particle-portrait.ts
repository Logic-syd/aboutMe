// Each vertex samples the same decoded portrait that is already on screen.
// Generate the grid on the GPU so a pointer move only changes a few uniforms.
const vertex = `#version 300 es
precision highp float;
uniform sampler2D photo;
uniform vec2 grid;
uniform vec2 size;
uniform vec4 crop;
uniform vec3 trail[5];
uniform float forming;
out vec3 tint;
out float glint;

vec3 noise3(float id) {
  vec3 p = fract(vec3(id) * vec3(.1031, .1030, .0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.xxy + p.yzz) * p.zyx);
}
void main() {
  vec3 seed = noise3(float(gl_VertexID));
  float row = floor(float(gl_VertexID) / grid.x);
  vec2 cell = vec2(mod(float(gl_VertexID), grid.x), row);
  vec2 uv = (cell + vec2(.25 + .5 * mod(row, 2.), .5) + (seed.xy - .5) * .34) / grid;
  vec3 color = texture(photo, crop.xy + uv * crop.zw).rgb;
  float light = dot(color, vec3(.299, .587, .114));
  vec2 pos = uv * size;
  float radius = min(size.x, size.y) * .24;
  float force = 0.;
  vec2 delta = vec2(0.);
  for (int i = 0; i < 5; i++) {
    vec2 d = (pos - trail[i].xy * size) / radius;
    float f = trail[i].z * (1. - smoothstep(.0, 1., length(d)));
    if (f > force) { force = f; delta = d; }
  }
  vec2 tangent = vec2(-delta.y, delta.x);
  // A local eddy lifts only the pigment under the pointer. The original
  // position is always recoverable, even after rapid direction changes.
  pos += radius * force * (delta * 1.72 + tangent * 1.35 + (seed.xy - .5) * .56);
  pos += radius * forming * (seed.xy - .5) * 2.7 * (1.1 - light * .6);
  gl_Position = vec4((pos / size * 2. - 1.) * vec2(1., -1.), 0., 1.);
  glint = smoothstep(.92, 1., seed.z) * min(1., 3. * force + forming);
  gl_PointSize = size.x / grid.x * (1.47 + .28 * seed.z + .12 * light - .52 * force + 3.5 * glint);
  tint = color * (.98 + seed.z * .14) + vec3(.02, .014, .005) * light;
  tint = mix(tint, vec3(.09, .22, .15), .42 * smoothstep(.35, 1.12, uv.y));
  tint = mix(tint, vec3(1., .8, .5), min(1., (1.5 * force + .36 * forming) * seed.z));
}`;

const fragment = `#version 300 es
precision mediump float;
in vec3 tint;
in float glint;
out vec4 ink;
void main() {
  vec2 d = gl_PointCoord - .5;
  float r = dot(d, d);
  if (r > .25) discard;
  float halo = exp(-24. * r);
  float alpha = mix(1. - smoothstep(.14, .25, r), halo, glint);
  ink = vec4(tint * (1.08 - .42 * r) + vec3(.6, .53, .42) * glint * halo, alpha);
}`;

function makeProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw new Error('Unable to render the particle portrait');
  }
  return program;
}

// Match object-fit: cover, including the phone's different focal point.
function bounds(photo: HTMLImageElement, width: number, height: number) {
  const [x, y] = getComputedStyle(photo).objectPosition.split(' ').map(value => parseFloat(value) / 100);
  const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
  const w = width / scale, h = height / scale;
  return { x: (photo.naturalWidth - w) * x, y: (photo.naturalHeight - h) * y, w, h };
}

export function paintPortrait(canvas: HTMLCanvasElement, photo: HTMLImageElement, close: () => void, onCount: (count: number) => void) {
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const options = { signal: events.signal };
  const program = gl && makeProgram(gl);
  const texture = gl?.createTexture();
  const uniform = (name: string) => gl && program && gl.getUniformLocation(program, name);
  const brush = uniform('trail[0]'), forming = uniform('forming');
  const trail = new Float32Array(5 * 3);
  const timestamps = new Float64Array(5).fill(-Infinity);
  let frame = 0, count = 0, head = 0;
  const start = performance.now();

  function render(now: number) {
    frame = 0;
    if (!gl || document.hidden) return;
    for (let i = 0; i < timestamps.length; i++) {
      const age = Math.max(0, now - timestamps[i]);
      trail[3 * i + 2] = motion.matches ? 0 : Math.max(0, 1 - age / 920) ** 2;
    }
    const scatter = motion.matches ? 0 : Math.max(0, 1 - Math.max(0, now - start) / 1450);
    gl.uniform3fv(brush, trail);
    gl.uniform1f(forming, scatter ** 3);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
    if (trail[head * 3 + 2] > 0 || scatter > 0) frame = requestAnimationFrame(render);
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2300000 / (canvas.clientWidth * canvas.clientHeight)));
    const width = canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    const crop = bounds(photo, width, height);
    const step = Math.max(Math.min(width, height) / 210, 2.6, Math.sqrt(width * height / 110000));
    const columns = Math.ceil(width / step), rows = Math.ceil(height / step);
    if (!gl) {
      // Static dot screen for browsers without WebGL2. No readback of user pixels.
      const ctx = canvas.getContext('2d');
      if (!ctx) return close();
      const dots = document.createElement('canvas');
      dots.width = dots.height = Math.ceil(step);
      const dot = dots.getContext('2d')!;
      dot.arc(dots.width / 2, dots.height / 2, dots.width * .47, 0, Math.PI * 2);
      dot.fill();
      ctx.fillStyle = ctx.createPattern(dots, 'repeat')!;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-in';
      ctx.drawImage(photo, crop.x, crop.y, crop.w, crop.h, 0, 0, width, height);
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = '#122922';
      ctx.fillRect(0, 0, width, height);
      canvas.dataset.renderer = '2d';
      return;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(uniform('size'), width, height);
    gl.uniform2f(uniform('grid'), columns, rows);
    gl.uniform4f(uniform('crop'), crop.x / photo.naturalWidth, crop.y / photo.naturalHeight,
      crop.w / photo.naturalWidth, crop.h / photo.naturalHeight);
    count = columns * rows;
    onCount(motion.matches ? 0 : count);
    schedule();
  }
  function upload() {
    if (gl) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
    resize();
  }
  if (gl && program && texture) {
    gl.useProgram(program);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // Let the photograph show through the brush stroke as the dots move.
    gl.clearColor(.018, .046, .038, .36);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    canvas.dataset.renderer = 'webgl';
    canvas.addEventListener('webglcontextlost', close, options);
    let lastSample = -Infinity;
    function dab(x: number, y: number) {
      if (motion.matches) return;
      const now = performance.now();
      if (now - lastSample > 52) {
        head = (head + 1) % timestamps.length;
        lastSample = now;
      }
      trail[head * 3] = x;
      trail[head * 3 + 1] = y;
      timestamps[head] = now;
      schedule();
    }
    const move = (event: PointerEvent) => {
      dab(event.offsetX / canvas.clientWidth, event.offsetY / canvas.clientHeight);
    };
    canvas.addEventListener('pointermove', move, options);
    canvas.addEventListener('pointerdown', move, options);
    const toggle = canvas.closest('[data-portrait-scene]')?.querySelector<HTMLButtonElement>('[data-particle-toggle]');
    toggle?.addEventListener('keydown', event => {
      if (motion.matches || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === 'ArrowLeft') dab(.32, .45);
      else if (event.key === 'ArrowRight') dab(.68, .45);
      else if (event.key === 'ArrowUp') dab(.5, .28);
      else if (event.key === 'ArrowDown') dab(.5, .62);
      else return;
      event.preventDefault();
    }, options);
    document.addEventListener('visibilitychange', schedule, options);
    motion.addEventListener('change', () => {
      timestamps.fill(-Infinity);
      onCount(motion.matches ? 0 : count);
      schedule();
    }, options);
  }
  upload();
  photo.addEventListener('load', upload, options);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  return () => {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    if (gl && program) {
      gl.deleteTexture(texture ?? null);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
