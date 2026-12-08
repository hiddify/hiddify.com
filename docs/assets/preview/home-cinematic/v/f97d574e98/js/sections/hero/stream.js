// The data stream between the phone and the dashboard.
// Two braided bundles of light ribbons (send: phone -> panel, receive: panel -> phone) with packets
// riding on them, drawn with Three.js shaders on a transparent canvas. Three is loaded lazily while
// the intro plays; until it arrives, or without WebGL, a Canvas 2D version of the same idea is drawn.
//   layout(geo)      : geo = { W, H, v, a: [x1,y1,x2,y2] phone -> dashboard, b: dashboard -> phone }
//   draw(time, s)    : s = { flow 0..1, ra 0..1 reveal of bundle a, rb, fade 0..1 }
//   onArrive(fn)     : fn('a' | 'b') each time a packet reaches the other side
const VERT_LIB = /* glsl */`
uniform vec2 uRes; uniform vec2 uP0; uniform vec2 uP1; uniform vec2 uP2; uniform vec2 uP3;
uniform float uTime; uniform float uSpread; uniform float uWave; uniform float uTwist;
vec2 bez(float t){ float s = 1.0 - t; return s*s*s*uP0 + 3.0*s*s*t*uP1 + 3.0*s*t*t*uP2 + t*t*t*uP3; }
vec2 dbez(float t){ float s = 1.0 - t; return 3.0*s*s*(uP1-uP0) + 6.0*s*t*(uP2-uP1) + 3.0*t*t*(uP3-uP2); }
// a strand's sideways offset from the spine: the bundle fans out in the middle and braids as time passes
float strandOffset(float u, float seed){
  float env = pow(sin(3.14159265 * u), 0.8);
  float ph = seed * 6.2831853;
  return ((seed - 0.5) * uSpread + sin(u * uTwist + uTime * 0.55 + ph) * uWave
          + sin(u * uTwist * 2.3 - uTime * 0.31 + ph * 1.7) * uWave * 0.4) * env;
}
vec4 toClip(vec2 p){ return vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0); }
`;
const RIBBON_VERT = VERT_LIB + /* glsl */`
attribute float aU; attribute float aSide; attribute float aSeed;
uniform float uWidth;
varying float vU; varying float vSide; varying float vSeed; varying float vWide;
void main(){
  vec2 d = dbez(aU); vec2 n = normalize(vec2(-d.y, d.x));
  float env = sin(3.14159265 * aU);
  // one strand in four is a broad translucent band, like the surfaces of the intro ribbon
  vWide = step(0.74, fract(aSeed * 3.77));
  float w = uWidth * (0.3 + 0.7 * env) * (0.55 + 0.9 * fract(aSeed * 7.31)) * mix(1.0, 5.0, vWide);
  vec2 p = bez(aU) + n * (strandOffset(aU, aSeed) + aSide * w);
  vU = aU; vSide = aSide; vSeed = aSeed;
  gl_Position = toClip(p);
}`;
const RIBBON_FRAG = /* glsl */`
precision highp float;
uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
uniform float uTime; uniform float uReveal; uniform float uAlpha; uniform float uFlow; uniform float uSoft;
varying float vU; varying float vSide; varying float vSeed; varying float vWide;
void main(){
  float edge = smoothstep(0.0, uSoft, 1.0 - abs(vSide));
  // light running along the strand, in the direction of travel
  float f = fract(vU * 2.4 - uTime * (0.22 + 0.16 * fract(vSeed * 3.3)) + vSeed * 5.1);
  float pulse = smoothstep(0.0, 0.12, f) * smoothstep(0.62, 0.12, f);
  float ends = smoothstep(0.0, 0.05, vU) * smoothstep(1.0, 0.95, vU);
  float shown = smoothstep(uReveal, uReveal - 0.08, vU) * step(0.001, uReveal);
  float a = (0.2 + 0.8 * pulse * uFlow) * edge * ends * shown * uAlpha * mix(1.0, 0.42, vWide);
  vec3 col = mix(mix(uC1, uC2, smoothstep(0.0, 0.55, vU)), uC3, smoothstep(0.45, 1.0, vU));
  col = mix(col, vec3(1.0), 0.55 * pow(pulse, 3.0) * uFlow * (1.0 - abs(vSide)));
  gl_FragColor = vec4(col * a, a);
}`;
const POINT_VERT = VERT_LIB + /* glsl */`
attribute float aSeed; attribute float aPhase;
uniform float uSize; uniform float uSpeed; uniform float uReveal;
varying float vA;
void main(){
  float u = fract(aPhase + uTime * uSpeed * (0.8 + 0.4 * fract(aSeed * 9.7)));
  vec2 d = dbez(u); vec2 n = normalize(vec2(-d.y, d.x));
  vec2 p = bez(u) + n * strandOffset(u, aSeed);
  vA = smoothstep(0.0, 0.07, u) * smoothstep(1.0, 0.93, u) * step(u, uReveal);
  gl_PointSize = uSize * (0.7 + 0.6 * fract(aSeed * 5.3));
  gl_Position = toClip(p);
}`;
const POINT_FRAG = /* glsl */`
precision highp float;
uniform vec3 uC1; uniform vec3 uC2; uniform float uAlpha;
varying float vA;
void main(){
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float core = smoothstep(0.34, 0.0, r), halo = smoothstep(1.0, 0.0, r);
  float a = (core + halo * halo * 0.45) * vA * uAlpha;
  vec3 col = mix(uC2, vec3(1.0), core * 0.85);
  gl_FragColor = vec4(col * a, a);
}`;

// vivid, straight from the intro ribbon: cyan -> brand blue -> violet, and violet -> magenta -> pink
const PALETTE = {
  a: [[0.07, 0.78, 1.0], [0.27, 0.37, 0.91], [0.48, 0.18, 0.97]],
  b: [[0.48, 0.18, 0.97], [0.89, 0.24, 0.94], [1.0, 0.42, 0.72]],
};

export function createStream(ctx, el) {
  const { q } = ctx;
  const linkA = el.querySelector('.hero__link--a'), linkB = el.querySelector('.hero__link--b');
  const canvas2d = el.querySelector('.hero__fx'), g = canvas2d.getContext('2d');
  const glCanvas = el.querySelector('.hero__gl');
  const S = { W: 0, H: 0, v: false, A: null, B: null, ctl: { a: null, b: null } };
  let arrive = () => {};
  let gl3 = null; // the Three.js renderer state, once loaded

  // ---- geometry shared by both renderers: one cubic spine per bundle
  function control([x1, y1, x2, y2], sign, v, H) {
    if (!v) {
      const gap = x1 - x2, bow = Math.max(40, H * 0.07) * sign;
      return [x1, y1, x1 - gap * 0.5, y1 - bow, x2 + gap * 0.5, y2 - bow, x2, y2];
    }
    const m = (y1 + y2) / 2, bow = 30 * sign;
    return [x1, y1, x1 - bow, m, x2 - bow, m, x2, y2];
  }
  const pathOf = (c) => `M${c[0]} ${c[1]} C${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]}`;
  const sample = (path, n = 96) => {
    const len = path.getTotalLength(), pts = new Float32Array((n + 1) * 2);
    for (let i = 0; i <= n; i++) { const p = path.getPointAtLength((len * i) / n); pts[i * 2] = p.x; pts[i * 2 + 1] = p.y; }
    return pts;
  };
  const at = (pts, u) => {
    const n = pts.length / 2 - 1, f = Math.min(Math.max(u, 0), 1) * n, i = Math.min(Math.floor(f), n - 1), k = f - i;
    return [pts[i * 2] + (pts[i * 2 + 2] - pts[i * 2]) * k, pts[i * 2 + 1] + (pts[i * 2 + 3] - pts[i * 2 + 1]) * k];
  };
  const setGrad = (id, c) => {
    const n = el.querySelector('#' + id);
    n.setAttribute('x1', c[0]); n.setAttribute('y1', c[1]); n.setAttribute('x2', c[6]); n.setAttribute('y2', c[7]);
  };

  function layout({ W, H, v, a, b, ca, cb }) {
    Object.assign(S, { W, H, v });
    // ca / cb: explicit cubic control points (8 numbers) when the default bow does not fit the composition
    S.ctl.a = ca || control(a, 1, v, H); S.ctl.b = cb || control(b, -1, v, H);
    linkA.setAttribute('d', pathOf(S.ctl.a)); linkB.setAttribute('d', pathOf(S.ctl.b));
    setGrad('hero-ga', S.ctl.a); setGrad('hero-gb', S.ctl.b);
    S.A = sample(linkA); S.B = sample(linkB);
    const dpr = Math.min(q.dpr, v ? 1.5 : 2);
    S.dpr = dpr;
    canvas2d.width = Math.round(W * dpr); canvas2d.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (gl3) gl3.resize();
  }

  // ---- packet arrivals (same clock in both renderers)
  const SPEED = 0.2, PACKETS = q.tier === 'high' ? 5 : 3;
  const last = { a: -1, b: -1 };
  function arrivals(time, flow) {
    for (const key of ['a', 'b']) {
      const wraps = Math.floor((time * SPEED + (key === 'b' ? 0.37 : 0)) * PACKETS);
      if (wraps !== last[key] && last[key] !== -1 && flow > 0.5) arrive(key);
      last[key] = wraps;
    }
  }

  // ---- Canvas 2D version (fallback, and the first moments before Three has loaded)
  const COL2 = { A: ['18,200,255', '69,95,233'], B: ['226,60,240', '122,47,247'] };
  function draw2d(time, s) {
    g.clearRect(0, 0, S.W, S.H);
    if (!S.A || s.fade < 0.01) return;
    for (const key of ['A', 'B']) {
      const pts = S[key], [c1, c2] = COL2[key], rev = key === 'A' ? s.ra : s.rb;
      if (rev < 0.01) continue;
      g.lineCap = 'round';
      for (const [w, al] of [[9, 0.1], [3, 0.5]]) {     // soft body + bright spine, drawn up to the reveal point
        g.strokeStyle = `rgba(${c2},${al * s.fade})`; g.lineWidth = w; g.beginPath();
        const n = Math.round(96 * rev);
        for (let i = 0; i <= n; i++) { const x = pts[i * 2], y = pts[i * 2 + 1]; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke();
      }
      const base = time * SPEED + (key === 'B' ? 0.37 : 0);
      for (let i = 0; i < PACKETS; i++) {
        const u = (base + i / PACKETS) % 1;
        if (u > rev) continue;
        const fade = Math.min(1, u * 7, (1 - u) * 7) * s.flow * s.fade;
        for (let k = 7; k >= 1; k--) {
          const [tx, ty] = at(pts, u - k * 0.014);
          g.fillStyle = `rgba(${c2},${0.03 * (8 - k) * fade})`;
          g.beginPath(); g.arc(tx, ty, 3.6 - k * 0.3, 0, 6.283); g.fill();
        }
        const [x, y] = at(pts, u);
        const glow = g.createRadialGradient(x, y, 0, x, y, 14);
        glow.addColorStop(0, `rgba(${c1},${0.6 * fade})`); glow.addColorStop(1, `rgba(${c1},0)`);
        g.fillStyle = glow; g.beginPath(); g.arc(x, y, 14, 0, 6.283); g.fill();
        g.fillStyle = `rgba(255,255,255,${0.95 * fade})`; g.beginPath(); g.arc(x, y, 1.8, 0, 6.283); g.fill();
      }
    }
  }

  // ---- Three.js version
  async function loadGL() {
    if (!q.webgl || q.tier === 'low' || !glCanvas) return;
    try {
      const THREE = await import('three');
      const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x000000, 0);
      const scene = new THREE.Scene();
      const camera = new THREE.Camera();              // positions are written in clip space by the shaders
      const STRANDS = q.tier === 'high' ? 16 : 9, SEG = 72, DOTS = q.tier === 'high' ? 42 : 20;
      const common = () => ({
        uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 },
        uP0: { value: new THREE.Vector2() }, uP1: { value: new THREE.Vector2() }, uP2: { value: new THREE.Vector2() }, uP3: { value: new THREE.Vector2() },
        uSpread: { value: 60 }, uWave: { value: 12 }, uTwist: { value: 9 },
        uReveal: { value: 0 }, uAlpha: { value: 0 },
      });
      const blend = { transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, blending: THREE.NormalBlending };
      function bundle(key) {
        const [c1, c2, c3] = PALETTE[key].map((c) => new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace));
        // ribbons: STRANDS strips of SEG quads
        const n = STRANDS * (SEG + 1) * 2;
        const aU = new Float32Array(n), aSide = new Float32Array(n), aSeed = new Float32Array(n), idx = [];
        let k = 0;
        for (let s = 0; s < STRANDS; s++) {
          const seed = (s + 0.5) / STRANDS;
          for (let j = 0; j <= SEG; j++) {
            for (const side of [-1, 1]) { aU[k] = j / SEG; aSide[k] = side; aSeed[k] = seed; k++; }
            if (j < SEG) { const o = s * (SEG + 1) * 2 + j * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
        geo.setAttribute('aU', new THREE.BufferAttribute(aU, 1));
        geo.setAttribute('aSide', new THREE.BufferAttribute(aSide, 1));
        geo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
        geo.setIndex(idx);
        const ribU = { ...common(), uC1: { value: c1 }, uC2: { value: c2 }, uC3: { value: c3 }, uWidth: { value: 2 }, uFlow: { value: 0 }, uSoft: { value: 0.75 } };
        // a wide, faint copy underneath gives the bundle its glow on a light background
        const glowU = { ...common(), uC1: { value: c1 }, uC2: { value: c2 }, uC3: { value: c3 }, uWidth: { value: 9 }, uFlow: { value: 0 }, uSoft: { value: 1 } };
        const mk = (u) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: RIBBON_VERT, fragmentShader: RIBBON_FRAG, uniforms: u, ...blend })); m.frustumCulled = false; return m; };
        const glow = mk(glowU), rib = mk(ribU);
        // packets
        const pg = new THREE.BufferGeometry();
        const ps = new Float32Array(DOTS), pp = new Float32Array(DOTS);
        for (let i = 0; i < DOTS; i++) { ps[i] = (((i * 7) % STRANDS) + 0.5) / STRANDS; pp[i] = (i / DOTS + (key === 'b' ? 0.37 : 0)) % 1; }
        pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DOTS * 3), 3));
        pg.setAttribute('aSeed', new THREE.BufferAttribute(ps, 1));
        pg.setAttribute('aPhase', new THREE.BufferAttribute(pp, 1));
        const dotU = { ...common(), uC1: { value: c1 }, uC2: { value: c2 }, uSize: { value: 16 }, uSpeed: { value: SPEED } };
        const dots = new THREE.Points(pg, new THREE.ShaderMaterial({ vertexShader: POINT_VERT, fragmentShader: POINT_FRAG, uniforms: dotU, ...blend }));
        dots.frustumCulled = false;
        scene.add(glow, rib, dots);
        return { all: [glowU, ribU, dotU], glowU, ribU, dotU, geo, pg };
      }
      const B = { a: bundle('a'), b: bundle('b') };
      const resize = () => {
        renderer.setPixelRatio(S.dpr || 1);
        renderer.setSize(S.W, S.H, false);
        const span = S.v ? Math.max(18, S.W * 0.07) : Math.max(34, S.H * 0.085);
        for (const key of ['a', 'b']) {
          const c = S.ctl[key];
          for (const u of B[key].all) {
            u.uRes.value.set(S.W, S.H);
            u.uP0.value.set(c[0], c[1]); u.uP1.value.set(c[2], c[3]); u.uP2.value.set(c[4], c[5]); u.uP3.value.set(c[6], c[7]);
            u.uSpread.value = span; u.uWave.value = span * 0.22;
          }
          B[key].ribU.uWidth.value = S.v ? 1.5 : 2.2;
          B[key].glowU.uWidth.value = S.v ? 6 : 10;
          B[key].dotU.uSize.value = (S.v ? 11 : 15) * (S.dpr || 1);
        }
      };
      const draw = (time, s) => {
        for (const key of ['a', 'b']) {
          const rev = key === 'a' ? s.ra : s.rb;
          for (const u of B[key].all) { u.uTime.value = time; u.uReveal.value = rev; }
          B[key].ribU.uAlpha.value = 0.95 * s.fade; B[key].ribU.uFlow.value = s.flow;
          B[key].glowU.uAlpha.value = 0.16 * s.fade; B[key].glowU.uFlow.value = s.flow * 0.6;
          B[key].dotU.uAlpha.value = s.flow * s.fade;
        }
        renderer.render(scene, camera);
      };
      glCanvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl3 = null; el.classList.remove('has-gl'); });
      gl3 = { resize, draw };
      if (S.W) resize();
      g.clearRect(0, 0, S.W, S.H);
      el.classList.add('has-gl');                    // hides the SVG guide paths and the 2D canvas
      if (lastArgs) draw(lastArgs[0], lastArgs[1]);
    } catch (err) {
      console.warn('[hero] WebGL stream unavailable, using the canvas version', err);
      gl3 = null;
    }
  }

  let lastArgs = null;
  function draw(time, s) {
    lastArgs = [time, s];
    arrivals(time, s.flow);
    if (gl3) gl3.draw(time, s); else draw2d(time, s);
  }

  // light mode: back to the Canvas 2D stream (no second WebGL context next to the page's other canvases)
  ctx.onLite(() => { gl3 = null; el.classList.remove('has-gl'); if (glCanvas) glCanvas.style.display = 'none'; if (lastArgs) draw2d(lastArgs[0], lastArgs[1]); });
  return { layout, draw, loadGL, onArrive(fn) { arrive = fn; } };
}
