#!/usr/bin/env python3
"""One-off: the intro no longer uses the user's video at all. The fluid ribbon is generated: a 3D sheet of
coloured streaks (a mesh shaped in the vertex shader). Already applied; kept for the record."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
GL = ROOT / 'src/js/sections/intro/gl.js'

HEAD = r'''// WebGL2 renderer of the intro. Nothing here is recorded footage: the ribbon is generated.
// It is a 3D sheet of silk (a mesh of ALONG x ACROSS quads) shaped in the vertex shader: a centre line that
// flows through space, a width direction that twists round it, a curl across the width. Its surface carries
// fine coloured streaks. Time moves the phase along the sheet, so the motion is a flow (cloth in water), not
// a rotation. Born from a point, it unfurls; at the end the sheet settles into the plane of the screen and
// its silhouette closes in on the Hiddify mark (signed distance field of the official mark), so the streaks
// themselves become the mark. Everything is a pure function of the uniforms: it renders at display rate.

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aSV;          // s along the sheet, v across it (both 0..1)
uniform vec2 uRes, uCenter;
uniform float uUnit, uLogo, uTime, uM, uBirth;
out float vS; out float vV; out vec3 vN; out float vShow;

vec3 centre(float s, float t){
  float a = 6.2831853 * (s * 1.12) + t * 0.5;
  float r = 0.80 + 0.17 * sin(t * 0.63 + s * 5.0);
  return vec3(r * cos(a) + 0.30 * sin(2.0 * a - t * 0.55),
              0.52 * r * sin(a) + 0.24 * sin(1.5 * a + t * 0.8),
              0.55 * sin(1.5 * a + t * 0.42) + 0.22 * cos(2.5 * a - t * 0.3));
}
vec3 sheet(float s, float v, float t){
  vec3 c = centre(s, t);
  vec3 T = normalize(centre(s + 0.004, t) - centre(s - 0.004, t));
  vec3 B = normalize(cross(T, normalize(vec3(0.15, 1.0, 0.35))));
  vec3 N = cross(B, T);
  float phi = 3.14159265 * 1.5 * s + 0.62 * t + 0.9 * sin(t * 0.47 + s * 4.0);      // the twist
  vec3 wd = cos(phi) * B + sin(phi) * N;
  float w = (0.36 + 0.2 * sin(s * 9.0 - t * 0.85)) * pow(sin(3.14159265 * clamp(s, 0.0, 1.0)), 0.5);
  float vv = v - 0.5;
  vec3 p = c + wd * vv * 2.0 * w + cross(T, wd) * 0.24 * sin(vv * 3.3 + t * 0.9 + s * 6.0) * w;   // + the curl
  // seen at an angle, swaying slowly
  float ax = 0.52 + 0.1 * sin(t * 0.31), ay = 0.3 * sin(t * 0.37);
  p.yz = mat2(cos(ax), -sin(ax), sin(ax), cos(ax)) * p.yz;
  p.xz = mat2(cos(ay), -sin(ay), sin(ay), cos(ay)) * p.xz;
  return p;
}
void main(){
  float s = aSV.x, v = aSV.y, t = uTime;
  // birth: only the middle of the sheet exists at first; it unfurls towards both ends while it grows
  float open = 1.0 - uBirth;
  float sb = 0.5 + (s - 0.5) * (0.12 + 0.88 * open);
  vec3 p = sheet(sb, v, t);
  vec3 ps = sheet(sb + 0.006, v, t), pv = sheet(sb, v + 0.012, t);
  vec3 n = normalize(cross(ps - p, pv - p));
  float grow = open * open * (3.0 - 2.0 * open);
  vec2 flat3 = p.xy / (1.0 + p.z * 0.26) * uUnit * (0.03 + 0.97 * grow);
  // the end: the sheet lies down in the plane of the screen, a little wider than the mark, streaks on a slant
  float me = uM * uM * (3.0 - 2.0 * uM), bump = sin(3.14159265 * uM);
  vec2 q = vec2(s - 0.5, v - 0.5) * 1.5 * uLogo;
  q = mat2(0.921, -0.389, 0.389, 0.921) * q;
  q += vec2(0.0, sin(s * 9.0 + t * 1.6)) * bump * 0.07 * uLogo;      // one last wave as it settles
  vec2 px = uCenter + mix(flat3, q, me);
  vN = normalize(mix(n, vec3(0.0, 0.0, 1.0), me));
  vS = s; vV = v;
  vShow = 1.0;
  gl_Position = vec4((px / uRes * 2.0 - 1.0) * vec2(1.0, -1.0), clamp(p.z * 0.3 * (1.0 - me), -0.9, 0.9), 1.0);
}`;

const FS = `#version 300 es
precision highp float;
uniform sampler2D uSdf;
uniform vec2 uRes, uCenter;
uniform float uDpr, uLogo, uTime, uM, uAlpha, uSettle, uSpan, uRange, uLines;
in float vS; in float vV; in vec3 vN; in float vShow;
out vec4 o;

float hash(float x){ return fract(sin(x * 127.1) * 43758.5453); }
vec3 pal(float x){
  vec3 c[5] = vec3[5](vec3(0.08, 0.80, 0.99), vec3(0.14, 0.36, 0.96), vec3(0.34, 0.14, 0.86), vec3(0.68, 0.14, 0.90), vec3(0.98, 0.30, 0.70));
  x = fract(x) * 5.0;
  int i = int(floor(x));
  float f = x - floor(x); f = f * f * (3.0 - 2.0 * f);
  return mix(c[i], c[(i + 1) % 5], f);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 l = (p - uCenter) / uLogo;

  // the streaks: bands across the sheet, each with its own tone and brightness, fine dark seams between them
  float ln = vV * uLines, id = floor(ln), fr = fract(ln), h = hash(id), h2 = hash(id + 31.7);
  vec3 col = pal(vS * 0.85 + vV * 0.5 + uTime * 0.035 + (h - 0.5) * 0.2);
  float aa = fwidth(ln) * 1.2 + 0.05;
  float seam = smoothstep(0.0, aa, fr) * smoothstep(1.0, 1.0 - aa, fr);
  col *= 0.6 + 0.4 * h2;
  col = mix(col * 0.38, col, seam);
  col += 0.2 * step(0.86, h) * seam;                                   // a few bright threads

  // light: the sheet is glossy; its back is deeper and warmer
  vec3 n = normalize(vN);
  float facing = abs(n.z);
  float spec = pow(abs(dot(n, normalize(vec3(-0.35, 0.55, 0.76)))), 26.0);
  col *= 0.4 + 0.6 * facing;
  if (!gl_FrontFacing) col = mix(col, vec3(0.30, 0.06, 0.42), 0.38) * 0.82;
  col += spec * 0.55;
  col *= 1.0 - 0.25 * pow(1.0 - facing, 3.0);                          // folds seen edge-on go dark

  // the silhouette closes in on the mark
  float sd = (texture(uSdf, l / uSpan + 0.5).r - 0.5) * 2.0 * uRange;  // logo units, negative inside
  float thr = mix(0.32, 0.0, smoothstep(0.38, 1.0, uM));
  float sa = fwidth(sd) * 0.8 + 0.0015;
  float mask = 1.0 - smoothstep(thr - sa, thr + sa, sd);
  float gx = l.x - l.y * 0.35;
  vec3 brand = mix(vec3(0.07, 0.78, 1.0), vec3(0.27, 0.373, 0.914), smoothstep(-0.5, 0.0, gx));
  brand = mix(brand, vec3(0.48, 0.18, 0.97), smoothstep(0.05, 0.55, gx));
  col = mix(col, brand * (0.82 + 0.18 * seam), smoothstep(0.55, 1.0, uM) * 0.88);
  col = mix(col, vec3(0.2706, 0.3725, 0.9137), uSettle);

  float edge = smoothstep(0.0, 0.012, vV) * smoothstep(1.0, 0.988, vV);
  float alpha = edge * mask * uAlpha * vShow;
  if (alpha < 0.02) discard;
  o = vec4(clamp(col, 0.0, 1.0) * alpha, alpha);
}`;

'''

TAIL = r'''
export function createRibbon({ canvas, tier }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = program(gl, VS, FS);
  const U = prog.u;

  // the sheet: ALONG x ACROSS quads
  const ALONG = tier === 'low' ? 150 : 260, ACROSS = tier === 'low' ? 20 : 34;
  const verts = new Float32Array((ALONG + 1) * (ACROSS + 1) * 2);
  let k = 0;
  for (let i = 0; i <= ALONG; i++) for (let j = 0; j <= ACROSS; j++) { verts[k++] = i / ALONG; verts[k++] = j / ACROSS; }
  const idx = new Uint32Array(ALONG * ACROSS * 6);
  k = 0;
  for (let i = 0; i < ALONG; i++) for (let j = 0; j < ACROSS; j++) {
    const a = i * (ACROSS + 1) + j, b = a + ACROSS + 1;
    idx[k++] = a; idx[k++] = b; idx[k++] = a + 1; idx[k++] = a + 1; idx[k++] = b; idx[k++] = b + 1;
  }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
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
    /** u: { alpha, birth (1 -> 0), p (morph 0 -> 1), settle, flow (the sheet's own clock) } */
    render(u) {
      if (gl.isContextLost()) return;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (u.alpha <= 0.002) return;
      gl.useProgram(prog.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sdf); gl.uniform1i(U.uSdf, 0);
      gl.uniform2f(U.uRes, G.W, G.H); gl.uniform1f(U.uDpr, G.dpr);
      gl.uniform2f(U.uCenter, G.W / 2, G.H / 2);
      gl.uniform1f(U.uUnit, G.unit); gl.uniform1f(U.uLogo, G.logo);
      gl.uniform1f(U.uTime, u.flow); gl.uniform1f(U.uM, u.p); gl.uniform1f(U.uBirth, u.birth);
      gl.uniform1f(U.uAlpha, u.alpha); gl.uniform1f(U.uSettle, u.settle);
      gl.uniform1f(U.uSpan, SPAN); gl.uniform1f(U.uRange, RANGE);
      gl.uniform1f(U.uLines, tier === 'low' ? 30 : 46);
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
'''

src = GL.read_text()
mid = src[src.index('function program(gl, vs, fs) {'):src.index('/** still: an <img>')]
GL.write_text(HEAD + mid.rstrip() + '\n' + TAIL)

INTRO = r'''// Cinematic intro. The page opens pure white (CSS alone), then, with no recorded footage at all:
//   0.0 - 2.0  a fluid ribbon of coloured streaks is born from a point in the middle of the screen and unfurls
//   0.0 - 4.2  it dances: a sheet of silk flowing and twisting in space (generated in a shader, see intro/gl.js)
//   4.2 - 6.6  the sheet lies down and its streaks close in on the Hiddify mark
//   6.4 - 6.9  the exact vector mark takes over, perfectly sharp; it rests
//   7.3 - 8.8  the mark fades slowly, then the white clears and the homepage fades in
// The clock advances by real time but never by more than 1/30 s per frame: a slow frame makes the intro
// a little longer instead of making it skip.
// Modes: 'gl' (WebGL2) · 'plain' (no WebGL2: the mark draws itself) · 'rm' (reduced motion: the mark fades
// in and out). Test hook: ?introhold pauses at 0 and exposes window.__intro.seek(t).
const MORPH = [4.2, 6.6], HANDOVER = 7.3, END = 8.8;

export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  const root = document.documentElement;
  if (root.classList.contains('intro-seen')) { el.remove(); ctx.finishIntro(); return; }
  el.classList.add('is-running');
  ctx.lock(true);
  scrollTo(0, 0);

  const qs = new URLSearchParams(location.search);
  const hold = qs.has('introhold');
  const canvas = el.querySelector('.intro__gl');
  const white = el.querySelector('.intro__white');
  const fill = el.querySelector('.intro__fill'), stroke = el.querySelector('.intro__stroke');
  const skip = el.querySelector('.intro__skip');

  // ---- geometry, sized for the viewport
  const G = { W: 0, H: 0, unit: 0, logo: 0, dpr: 1 };
  let ribbon = null;
  function measure() {
    const W = innerWidth, H = innerHeight;
    const unit = Math.min(W * 0.4, H * 0.3, 330);          // one unit of the sheet's space, in px
    const logo = Math.min(Math.max(W * 0.3, 150), H * 0.34, 340);
    Object.assign(G, { W, H, unit, logo, dpr: Math.min(devicePixelRatio || 1, q.tier === 'high' ? 2 : 1.5) });
    el.style.setProperty('--intro-l', logo + 'px');
    if (ribbon) ribbon.resize(W, H, G.dpr, unit, logo);
  }
  measure();

  // ---- pick the mode
  const marks = { start: performance.now() };
  let mode = q.reduced ? 'rm' : 'plain';
  if (!q.reduced && q.webgl) {
    try {
      const { createRibbon } = await import('./intro/gl.js');
      ribbon = createRibbon({ canvas, tier: q.tier });
      if (ribbon) { mode = 'gl'; ribbon.resize(G.W, G.H, G.dpr, G.unit, G.logo); }
    } catch (err) { console.warn('[intro] WebGL ribbon unavailable, plain intro', err); ribbon = null; }
  }
  marks.built = performance.now();
  if (mode !== 'gl') canvas.remove();
  addEventListener('resize', measure);

  // ---- the timeline, moved by our own clock
  const u = { alpha: 0, birth: 1, p: 0, settle: 0, flow: 0 };
  const tl = gsap.timeline({ paused: true });
  let ended = false, handed = false, clock = 0, last = 0;
  const pace = [];
  const handOver = () => { if (!handed) { handed = true; ctx.finishIntro(); } };
  const draw = () => { if (ribbon) ribbon.render(u); };
  let total = END;
  const step = () => {
    if (ended) return;
    const now = performance.now();
    const dt = last ? (now - last) / 1000 : 0;
    last = now;
    if (dt) pace.push(dt * 1000);
    clock += Math.min(dt, 1 / 30);
    tl.time(Math.min(clock, total));
    draw();
    if (clock >= total) end();
  };
  function end() {
    if (ended) return;
    ended = true;
    removeEventListener('resize', measure);
    removeEventListener('keydown', onKey);
    gsap.ticker.remove(step);
    if (ribbon) ribbon.dispose();
    el.remove();
    ctx.lock(false);
    handOver();
  }
  function finish() {            // skip: a quick, clean cross-fade to the page
    if (ended || handed) return;
    gsap.ticker.remove(step);
    skip.disabled = true;
    handOver();
    gsap.to(el, { opacity: 0, duration: 0.45, ease: 'power1.out', onComplete: end });
  }
  const onKey = (e) => { if (e.key === 'Escape') finish(); };
  skip.addEventListener('click', finish);
  addEventListener('keydown', onKey);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); finish(); });

  // the hand-over, shared by every mode: the mark fades slowly on the white, and the white then clears
  // to the page (the mark never sits on top of the page)
  const outro = (at) => tl
    .to(fill, { opacity: 0, duration: 1.0, ease: 'power1.inOut' }, at)
    .add(handOver, at + 0.45)
    .to(white, { opacity: 0, duration: 1.0, ease: 'power1.inOut' }, at + 0.45)
    .add(() => ctx.lock(false), at + 1.2);

  if (mode === 'rm') {
    tl.to(fill, { opacity: 1, duration: 0.5 }, 0.1);
    outro(1.3);
    total = 2.8;
  } else if (mode === 'plain') {
    tl.set(stroke, { opacity: 1 }, 0.3)
      .to(stroke, { attr: { 'stroke-dashoffset': 0 }, duration: 1.7, ease: 'power2.inOut' }, 0.3)
      .to(fill, { opacity: 1, duration: 0.6, ease: 'power1.inOut' }, 1.7)
      .to(stroke, { opacity: 0, duration: 0.3 }, 2.3);
    outro(3.0);
    total = 4.5;
  } else {
    tl.set(skip, { visibility: 'visible' }, 1)
      .to(skip, { opacity: 1, duration: 0.4 }, 1)
      .to(skip, { opacity: 0, duration: 0.3 }, HANDOVER - 0.5)
      .to(u, { alpha: 1, duration: 0.35, ease: 'power1.out' }, 0)
      // born from a point: it grows and unfurls
      .to(u, { birth: 0, duration: 2.0, ease: 'power2.out' }, 0)
      // the sheet's own clock: lively while it dances, slowing as it settles into the mark
      .to(u, { flow: 5.4, duration: MORPH[0], ease: 'none' }, 0)
      .to(u, { flow: 7.0, duration: MORPH[1] - MORPH[0], ease: 'power2.out' }, MORPH[0])
      // the streaks close in on the mark
      .to(u, { p: 1, duration: MORPH[1] - MORPH[0], ease: 'sine.inOut' }, MORPH[0])
      .to(u, { settle: 1, duration: 0.55, ease: 'power1.inOut' }, MORPH[1] - 0.45)
      // the exact vector mark takes over
      .to(fill, { opacity: 1, duration: 0.4, ease: 'power1.inOut' }, MORPH[1] - 0.15)
      .to(u, { alpha: 0, duration: 0.3, ease: 'power1.in' }, MORPH[1] + 0.2);
    outro(HANDOVER);
  }
  tl.set({}, {}, total);

  if (hold) {
    // deterministic frames for the capture tools
    window.__intro = {
      mode, marks, duration: total,
      async seek(t) {
        clock = t; tl.time(t); draw();
        await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      },
    };
    return;
  }

  // ---- go: the first frame is compiled and on screen (still invisible) before the clock starts
  if (mode === 'gl') {
    draw();
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  }
  marks.play = performance.now();
  gsap.ticker.add(step);
  window.__intro = { mode, marks, pace, get clock() { return clock; } };
}
'''
(ROOT / 'src/js/sections/intro.js').write_text(INTRO)

# markup, styles, preloads: no video, no still
p = ROOT / 'src/partials/intro.html'
s = p.read_text()
a = s.index('  <!-- the ribbon is drawn here'); b = s.index('  <!-- the exact vector mark')
s = s[:a] + '  <!-- the ribbon is generated here in real time (a 3D sheet of coloured streaks); no video, no image -->\n  <canvas class="intro__gl" aria-hidden="true"></canvas>\n' + s[b:]
p.write_text(s)

p = ROOT / 'src/shell.html'
s = p.read_text()
old = '<link rel="preload" href="media/ribbon-first.webp" as="image" fetchpriority="high">\n'
assert old in s
p.write_text(s.replace(old, ''))

p = ROOT / 'src/css/sections/intro.css'
s = p.read_text()
a = s.index('/* texture source:'); b = s.index('/* the mark: its optical centre')
p.write_text(s[:a] + s[b:])
print('applied')
