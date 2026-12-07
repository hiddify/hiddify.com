// WebGL2 renderer of the intro. Nothing here is recorded footage: the figure is generated.
// Pattern (after the reference clip): a bundle of some 150 glossy strands. Every strand runs a figure of
// eight: round a wide disc, through a narrow neck, round a smaller disc and back. The strands are the same
// path at different sizes, nested like the grooves of a record, so they never cross; where the two branches
// meet in the neck one passes above the other. The discs lie almost flat and are seen at a low angle.
// The motion is a slow deformation, not a rotation: one disc swells while the other shrinks, both tilt, and
// ripples travel along the strands. Each strand is drawn as a round glossy tube (a camera-facing strip shaded
// as a cylinder), teal and blue on the wide disc, violet, mauve and copper through the neck.
// Born from a point, the bundle opens strand by strand; at the end the strands straighten into parallel
// streaks and their silhouette closes in on the Hiddify mark (signed distance field of the official mark).
// Everything is a pure function of the uniforms: it renders at display rate.

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aURS;         // u along the strand (0..1), r = which strand (0..1), side (-1 / +1)
uniform vec2 uRes, uCenter;
uniform float uUnit, uLogo, uTime, uM, uBirth, uCount;
out float vC; out vec3 vT; out float vK; out float vR; out float vMe; out float vShow;

float hash(float x){ return fract(sin(x * 127.1) * 43758.5453); }

// one strand, in the bundle's own space (x right, y up, z towards the viewer)
vec3 strand(float u, float r, float t, out float lobe, out float neck){
  float h1 = hash(r * 91.0 + 3.0);
  float phi = 6.2831853 * (u + 0.035 * sin(r * 11.0));
  float s = sin(phi), c = cos(phi);
  lobe = smoothstep(-0.4, 0.4, s);                            // 0 on the wide disc, 1 on the small one
  neck = pow(1.0 - s * s, 3.0);
  float as = sqrt(s * s + 0.03) - 0.1732;                     // |s|, without its corner at the neck
  float breathe = sin(t * 0.62);
  float wide = 1.14 + 0.26 * breathe, small = 0.94 - 0.26 * breathe;
  float rr = mix(0.34, 1.0, r) * (1.0 + 0.035 * sin(phi * 2.0 + r * 19.0 + t * 0.55) + 0.02 * (h1 - 0.5));
  float size = rr * mix(wide, small, lobe);
  vec3 p;
  p.x = size * s * 1.28 + 0.2 * (r - 0.5) * c * neck;      // in the neck the strands fan out instead of meeting in a point
  p.z = size * s * c * 2.1;
  // the neck: the two branches pass one above the other; then each disc sits at its own height
  p.y = c * (0.14 + 0.5 * rr) * (0.35 + 0.65 * neck)
      + mix(0.2, -0.26, lobe) * as * size
      + 0.05 * sin(phi * 3.0 + r * 7.0 + t * 0.9) * rr;
  // each disc tilts on its own, slowly
  float tilt = mix(0.4 * sin(t * 0.47), -0.5 * sin(t * 0.53 + 1.0), lobe);
  p.y += p.z * tilt + p.x * 0.1 * sin(t * 0.38 + 0.7);
  return p;
}
vec3 view(vec3 p, float t){
  float e = 0.46 + 0.16 * sin(t * 0.33);                       // seen from a little above
  p.yz = mat2(cos(e), sin(e), -sin(e), cos(e)) * p.yz;
  float roll = -0.2 + 0.2 * sin(t * 0.29 + 0.4);              // rising to the right, like the reference
  p.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * p.xy;
  return p;
}
void main(){
  float u = aURS.x, r = aURS.y, side = aURS.z, t = uTime;
  float lobe, neck, l2, n2;
  vec3 p = view(strand(u, r, t, lobe, neck), t);
  vec3 p2 = view(strand(u + 0.004, r, t, l2, n2), t);
  vec3 T = normalize(p2 - p);

  // birth: a point that opens, the inner strands first
  float open = 1.0 - uBirth;
  float grow = open * open * (3.0 - 2.0 * open);
  vShow = smoothstep(0.0, 0.12, open * 1.15 - r);
  float scale = uUnit * (0.02 + 0.98 * grow);
  vec2 a = p.xy / (1.0 - p.z * 0.16) * scale;
  vec2 b = p2.xy / (1.0 - p2.z * 0.16) * scale;

  // the end: the strands straighten into parallel streaks a little wider than the mark, on a slant
  float me = uM * uM * (3.0 - 2.0 * uM), bump = sin(3.14159265 * uM);
  mat2 slant = mat2(0.921, -0.389, 0.389, 0.921);
  vec2 qa = slant * (vec2(u - 0.5, r - 0.5) * 1.5 * uLogo) + vec2(0.0, sin(u * 9.0 + r * 5.0 + t * 1.5)) * bump * 0.06 * uLogo;
  vec2 qb = slant * (vec2(u + 0.004 - 0.5, r - 0.5) * 1.5 * uLogo) + vec2(0.0, sin((u + 0.004) * 9.0 + r * 5.0 + t * 1.5)) * bump * 0.06 * uLogo;
  a = mix(a, qa, me); b = mix(b, qb, me);

  vec2 d = b - a;
  vec2 nrm = length(d) > 0.00001 ? normalize(vec2(-d.y, d.x)) : vec2(0.0, 1.0);
  // strands differ: some are bands, some hairlines; at the end each is as wide as its share of the mark
  float hw = uUnit * (0.0075 + 0.016 * hash(r * 57.0)) * (0.3 + 0.7 * grow) / (1.0 - p.z * 0.16);
  hw = mix(hw, uLogo * 1.5 / uCount * 0.62, me);
  vec2 px = uCenter + a + nrm * side * hw;

  // colour position: teal on the wide disc, violet to copper through the neck and on the small disc
  vK = clamp(0.06 + 0.5 * lobe + 0.34 * neck + 0.045 * (hash(r * 13.0) - 0.5) + 0.1 * (r - 0.5) + 0.07 * sin(t * 0.3 + u * 6.28 + r * 3.0), 0.0, 1.0);
  vC = side; vT = T; vR = r; vMe = me;
  gl_Position = vec4((px / uRes * 2.0 - 1.0) * vec2(1.0, -1.0), clamp(-p.z * 0.22 * (1.0 - me) - 0.001 * side, -0.9, 0.9), 1.0);
}`;

const FS = `#version 300 es
precision highp float;
uniform sampler2D uSdf;
uniform vec2 uRes, uCenter;
uniform float uDpr, uLogo, uM, uAlpha, uSettle, uSpan, uRange;
in float vC; in vec3 vT; in float vK; in float vR; in float vMe; in float vShow;
out vec4 o;

vec3 pal(float k){
  vec3 c[7] = vec3[7](vec3(0.50, 0.86, 0.96), vec3(0.26, 0.58, 0.96), vec3(0.20, 0.32, 0.92), vec3(0.38, 0.22, 0.84),
                      vec3(0.64, 0.30, 0.84), vec3(0.86, 0.46, 0.76), vec3(0.94, 0.52, 0.32));
  k = clamp(k, 0.0, 0.9999) * 6.0;
  int i = int(floor(k));
  float f = k - floor(k); f = f * f * (3.0 - 2.0 * f);
  return mix(c[i], c[i + 1], f);
}
void main(){
  if (vShow < 0.02) discard;
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 l = (p - uCenter) / uLogo;

  // the strand as a round tube: its normal turns from one edge to the other
  vec3 T = normalize(vT);
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 S = normalize(cross(T, V) + vec3(0.0, 0.00001, 0.0));
  float c = clamp(vC, -1.0, 1.0);
  vec3 n = normalize(S * c + V * sqrt(max(1.0 - c * c, 0.0)));
  n = normalize(mix(n, V, vMe * 0.8));

  vec3 L = normalize(vec3(-0.35, 0.75, 0.56));
  float diff = max(dot(n, L), 0.0);
  float spec = pow(max(dot(reflect(-L, n), V), 0.0), 34.0);
  float spec2 = pow(max(dot(reflect(-normalize(vec3(0.6, 0.2, 0.75)), n), V), 0.0), 18.0);
  // glossy and slightly iridescent: the tone shifts round the tube
  vec3 base = pal(vK + 0.07 * n.y - 0.04 * n.x);
  vec3 col = base * (0.62 + 0.6 * diff);
  col += spec * vec3(1.0, 0.98, 0.95) * 0.75 + spec2 * base * 0.35;
  col *= 0.8 + 0.2 * sqrt(max(1.0 - c * c, 0.0));               // the groove between two strands

  // the silhouette closes in on the mark
  float sd = (texture(uSdf, l / uSpan + 0.5).r - 0.5) * 2.0 * uRange;
  float thr = mix(0.32, 0.0, smoothstep(0.4, 1.0, uM));
  float sa = fwidth(sd) * 0.8 + 0.0015;
  float mask = 1.0 - smoothstep(thr - sa, thr + sa, sd);
  float gx = l.x - l.y * 0.35;
  vec3 brand = mix(vec3(0.07, 0.78, 1.0), vec3(0.27, 0.373, 0.914), smoothstep(-0.5, 0.0, gx));
  brand = mix(brand, vec3(0.48, 0.18, 0.97), smoothstep(0.05, 0.55, gx));
  col = mix(col, brand * (0.86 + 0.14 * sqrt(max(1.0 - c * c, 0.0))), smoothstep(0.55, 1.0, uM) * 0.9);
  col = mix(col, vec3(0.2706, 0.3725, 0.9137), uSettle);

  float alpha = mask * uAlpha * smoothstep(0.02, 0.5, vShow);
  if (alpha < 0.02) discard;
  o = vec4(clamp(col, 0.0, 1.0) * alpha, alpha);
}`;

function program(gl, vs, fs) {
  const mk = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
  return { p, u };
}

// exact squared Euclidean distance transform (Felzenszwalb & Huttenlocher), one dimension
function edt1d(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s;
    do { const r = v[k]; s = (f[q] + q * q - (f[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k >= 0);
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + f[r]; }
}
function edt(mask, S, want) {      // squared distance to the nearest pixel where mask == want
  const g = new Float64Array(S * S), f = new Float64Array(S), d = new Float64Array(S), v = new Int32Array(S), z = new Float64Array(S + 1);
  for (let i = 0; i < S * S; i++) g[i] = mask[i] === want ? 0 : 1e20;
  for (let x = 0; x < S; x++) {
    for (let y = 0; y < S; y++) f[y] = g[y * S + x];
    edt1d(f, S, d, v, z);
    for (let y = 0; y < S; y++) g[y * S + x] = d[y];
  }
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) f[x] = g[y * S + x];
    edt1d(f, S, d, v, z);
    for (let x = 0; x < S; x++) g[y * S + x] = d[x];
  }
  return g;
}
const SPAN = 1.5, RANGE = 0.25;   // the field covers 1.5 logo boxes; distances are kept up to +-0.25 box
/** Signed distance field of the official mark (the #hd-mark symbol), centred on its optical centre. */
function markField(S) {
  const MARK = 890, CX = 445, CY = 465.5;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d', { willReadFrequently: true });
  const k = S / (MARK * SPAN);
  g.translate(S / 2, S / 2); g.scale(k, k); g.translate(-CX, -CY);
  const paths = document.querySelectorAll('#hd-mark path');
  if (!paths.length) throw new Error('mark symbol not found');
  paths.forEach((p) => g.fill(new Path2D(p.getAttribute('d'))));
  const px = g.getImageData(0, 0, S, S).data;
  const mask = new Uint8Array(S * S);
  let filled = 0;
  for (let i = 0; i < S * S; i++) { mask[i] = px[i * 4 + 3] >= 128 ? 1 : 0; filled += mask[i]; }
  if (filled < S) throw new Error('mark not rasterised');
  const toIn = edt(mask, S, 1), toOut = edt(mask, S, 0);
  const out = new Uint8Array(S * S);
  const perBox = S / SPAN;            // pixels per logo box
  for (let i = 0; i < S * S; i++) {
    // half a pixel is taken off each side so the zero level sits on the pixel boundary
    const sd = (mask[i] ? -(Math.sqrt(toOut[i]) - 0.5) : Math.sqrt(toIn[i]) - 0.5) / perBox;
    out[i] = Math.max(0, Math.min(255, Math.round((0.5 + sd / (2 * RANGE)) * 255)));
  }
  return out;
}

export function createRibbon({ canvas, tier }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = program(gl, VS, FS);
  const U = prog.u;

  // every strand is a strip of SEG quads along its path
  const COUNT = tier === 'low' ? 90 : tier === 'mid' ? 130 : 170, SEG = tier === 'low' ? 150 : 230;
  const verts = new Float32Array(COUNT * (SEG + 1) * 2 * 3);
  const idx = new Uint32Array(COUNT * SEG * 6);
  let k = 0, m = 0;
  for (let i = 0; i < COUNT; i++) {
    const r = (i + 0.5) / COUNT, base = i * (SEG + 1) * 2;
    for (let j = 0; j <= SEG; j++) {
      for (const side of [-1, 1]) { verts[k++] = j / SEG; verts[k++] = r; verts[k++] = side; }
      if (j < SEG) { const o = base + j * 2; idx[m++] = o; idx[m++] = o + 1; idx[m++] = o + 2; idx[m++] = o + 1; idx[m++] = o + 3; idx[m++] = o + 2; }
    }
  }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  const S = 448;
  const sdf = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, sdf);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, S, S, 0, gl.RED, gl.UNSIGNED_BYTE, markField(S));

  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const G = { W: 1, H: 1, dpr: 1, unit: 1, logo: 1 };
  return {
    resize(W, H, dpr, unit, logo) {
      Object.assign(G, { W, H, dpr, unit, logo });
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    /** u: { alpha, birth (1 -> 0), p (morph 0 -> 1), settle, flow (the bundle's own clock) } */
    render(u) {
      if (gl.isContextLost()) return;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (u.alpha <= 0.002) return;
      gl.useProgram(prog.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sdf); gl.uniform1i(U.uSdf, 0);
      gl.uniform2f(U.uRes, G.W, G.H); gl.uniform1f(U.uDpr, G.dpr);
      gl.uniform2f(U.uCenter, G.W / 2, G.H / 2);
      gl.uniform1f(U.uUnit, G.unit); gl.uniform1f(U.uLogo, G.logo); gl.uniform1f(U.uCount, COUNT);
      gl.uniform1f(U.uTime, u.flow); gl.uniform1f(U.uM, u.p); gl.uniform1f(U.uBirth, u.birth);
      gl.uniform1f(U.uAlpha, u.alpha); gl.uniform1f(U.uSettle, u.settle);
      gl.uniform1f(U.uSpan, SPAN); gl.uniform1f(U.uRange, RANGE);
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);
    },
    dispose() {
      gl.deleteBuffer(vbo); gl.deleteBuffer(ibo); gl.deleteVertexArray(vao); gl.deleteTexture(sdf); gl.deleteProgram(prog.p);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    },
  };
}
