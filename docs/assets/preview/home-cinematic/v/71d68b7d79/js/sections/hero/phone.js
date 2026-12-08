// The phone of the hero: an iPhone 18 Pro Max running the Hiddify app 5.9.11 home screen.
// Owns everything inside `.hero__phone > .ph` (partials/_hero-phone.html, css/sections/hero-phone.css).
// The hero only moves the phone as a whole and drives two paused timelines:
//   connect : progress 0 -> 1 = idle -> tap -> connecting -> searching -> connected
//   sheen   : progress 0 -> 1 = the glass reflection sweeping across the screen
// flow(k) : 0..1, how much traffic is passing; the connected button's light grows with it, as in the app.
//
// The connect button is the app's own EclipseButtonPainter (lib/features/home/widget/eclipse_button_painter.dart)
// redrawn on a canvas: same geometry, colours, clocks and easings. Which look shows, and how far into it we are,
// is a pure function of `connect` progress, so scrubbing back and forth is exact; the endless motion inside a
// look (the bars' wave, the radar, the light round the button) runs on a clock of its own while the phone is on
// screen, and stands still under reduced motion.

const R = 74;            // the white button's radius (the app: _size 148)
const C = 184;           // centre of the 368 canvas (148 + 2 x 110 of room for the light)
const TAU = Math.PI * 2;

// progress at which each look begins, and how many seconds of the look's own clock the scroll plays
const LOOKS = [
  { name: 'idle', at: 0, secs: 1, color: [74, 77, 139] },          // ConnectionButtonTheme.idleColor 0xFF4a4d8b
  { name: 'starting', at: 0.11, secs: 4.2, color: [69, 95, 233] }, // the logo's own blue while on its way
  { name: 'waiting', at: 0.40, secs: 3.6, color: [69, 95, 233] },
  { name: 'connected', at: 0.65, secs: 3.4, color: [68, 163, 52] }, // connectedColor 0xFF44a334
];
const SUN = [245, 158, 11];    // download, close to the button (light theme)
const PLASMA = [37, 99, 235];  // upload, further out

// the Hi logo in its 64 x 64 units, in four parts: short bar + crossbar, tall bar, stem, dot
const HI = {
  dot: 'M47.1582 14.4283C47.1582 13.8368 47.4684 13.2886 47.9757 12.9842L61.4494 4.89891C62.5721 4.22529 64.0003 5.03389 64.0003 6.34306V20.2103C64.0003 21.1405 63.2461 21.8945 62.3161 21.8945H48.8424C47.9124 21.8945 47.1582 21.1405 47.1582 20.2103V14.4283Z',
  h: 'M24.3966 26.4593C23.8893 26.7637 23.5789 27.3118 23.5789 27.9034V43.7921L23.5789 45.4751L23.5789 45.4763L23.5789 48.0001C23.5789 48.9301 22.8249 49.6001 21.8947 49.6001H18.5263C17.5962 49.6001 16.8421 48.9301 16.8421 48.0001V45.4751V34.976C16.8421 33.6669 15.4139 32.8583 14.2913 33.5319L0.817607 41.6171C0.310362 41.9216 0 42.4696 0 43.0615V60.6342C0 61.5642 0.754048 62.3184 1.68421 62.3184H15.1579C16.0881 62.3184 16.8421 61.5642 16.8421 60.6342V58.9488V56.8314C16.8421 55.9011 17.5962 55.3376 18.5263 55.3376H21.8947C22.8249 55.3376 23.5789 55.9011 23.5789 56.8314V58.9488L23.5789 60.6342C23.5789 61.5642 24.333 62.3184 25.2632 62.3184H38.7368C39.6669 62.3184 40.4211 61.5642 40.4211 60.6342V45.4763V43.7921V19.8182C40.4211 18.509 38.9928 17.7004 37.8701 18.374L24.3966 26.4593Z',
  stem: 'M47.1592 28.7999V60.7999C47.1592 61.6836 47.9132 62.3999 48.8434 62.3999H62.3171C63.2472 62.3999 64.0013 61.6836 64.0013 60.7999V28.7999C64.0013 27.9162 63.2472 27.1999 62.3171 27.1999H48.8434C47.9132 27.1999 47.1592 27.9162 47.1592 28.7999Z',
};
const TOPS = [32.9, 18.2, 27.2, 4.2], BOTTOMS = [62.32, 62.32, 62.4, 21.9], CENTERS = [8.4, 32, 55.6, 55.6];
const CLIPS = [[-2, -2, 25.58, 68], [23.58, -2, 18.42, 68], [-2, -2, 68, 68], [-2, -2, 68, 68]];
const RANK = [0, 1, 2, 2.6];

// the painter's easings
const c01 = (x) => Math.min(1, Math.max(0, x));
const easeOut = (x) => 1 - (1 - c01(x)) ** 3;
const easeInOut = (x) => { x = c01(x); return x < 0.5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2; };
const osc = (t, period, phase = 0) => 0.5 - 0.5 * Math.cos(TAU * (t / period + phase));
const bump = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
const soft = (x) => (x <= 0 || x >= 1 ? 0 : 0.5 - 0.5 * Math.cos(TAU * x));
const spring = (x) => (x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(9 * x));
const fract = (x) => x - Math.floor(x);
const hash = (i, salt) => fract(Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c01(a).toFixed(3)})`;

// one colour of the eclipse's light: rays, flares and sparks (the app's _Light)
function makeLight({ reach, flareReach, curled, rays, raySeed, seed }) {
  const L = { reach, flareReach, curled, seed, n: rays, angle: [], turn: [], length: [], flarePhase: [], sparkSpeed: [], sparkPhase: [], sx: [], sy: [] };
  for (let i = 0; i < rays; i++) {
    L.angle.push(TAU * hash(i, raySeed)); L.turn.push(hash(i, raySeed + 1) > 0.5 ? 1 : -1); L.length.push(0.45 + 0.55 * hash(i, raySeed + 2));
  }
  for (let k = 0; k < 7; k++) L.flarePhase.push(hash(k, seed));
  for (let i = 0; i < 16; i++) {
    L.sparkSpeed.push(0.18 + 0.1 * hash(i, seed + 4)); L.sparkPhase.push(hash(i, seed + 5));
    L.sx.push(Math.cos(TAU * hash(i, seed + 6))); L.sy.push(Math.sin(TAU * hash(i, seed + 6)));
  }
  return L;
}

const RAYS = false;

export function createPhone(ctx, root) {
  const { gsap, q } = ctx;
  const $ = (s) => root.querySelector(s);
  const cv = $('.app__cv'), g = cv.getContext('2d');
  const dpr = q.tier === 'high' ? 2 : 1.5;
  cv.width = cv.height = Math.round(368 * dpr);
  const lite = q.tier !== 'high';
  const sun = makeLight({ reach: 0.6, flareReach: 0.75, curled: false, rays: lite ? 20 : 32, raySeed: 10, seed: 60 });
  const plasma = makeLight({ reach: 0.95, flareReach: 1.05, curled: true, rays: lite ? 30 : 52, raySeed: 40, seed: 80 });
  const P = { dot: new Path2D(HI.dot), h: new Path2D(HI.h), stem: new Path2D(HI.stem) };
  const partPath = (i) => (i < 2 ? P.h : i === 2 ? P.stem : P.dot);

  const S = { p: 0, clock: 0, down: 0, up: 0, k: 0 };
  let GA = 1;                                   // the layer's opacity (looks cross-fade)
  const alpha = (a) => { g.globalAlpha = GA * c01(a); };

  // ---------- the button's body: soft shadow, white disc, bevel (the app's _Body) ----------
  function disc() {
    alpha(1);
    const sh = g.createRadialGradient(C, C + 3, R - 6, C, C + 3, R + 20);
    for (const [at, share] of [[-0.75, 0.773], [-0.25, 0.599], [0.25, 0.401], [0.75, 0.227], [1.25, 0.106], [1.75, 0.04], [2.4, 0.008], [3.2, 0]]) {
      sh.addColorStop(c01((at * 6 + 6) / 26), `rgba(0,0,0,${(0.18 * share).toFixed(4)})`);
    }
    g.fillStyle = sh; g.beginPath(); g.arc(C, C + 3, R + 20, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(C, C, R, 0, TAU); g.fill();
    const bevel = g.createRadialGradient(C, C, R * 0.8, C, C, R);
    bevel.addColorStop(0, 'rgba(0,0,0,0)'); bevel.addColorStop(1, 'rgba(0,0,0,.07)');
    g.fillStyle = bevel; g.beginPath(); g.arc(C, C, R, 0, TAU); g.fill();
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.03)'; g.lineWidth = 8;
    g.beginPath(); g.arc(C, C, R - 4.5, Math.PI * 0.1, Math.PI * 0.65); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2;
    g.beginPath(); g.arc(C, C, R - 2.5, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
  }

  // ---------- the logo, in its own 64 units (it fills half the button's width) ----------
  const K = R / 64, LX = C - R / 2, LY = C - R * 0.02 - R / 2;
  function logoSpace(fn) { g.save(); g.translate(LX, LY); g.scale(K, K); fn(); g.restore(); }
  function logo(color, parts) {
    logoSpace(() => {
      for (let i = 0; i < 4; i++) {
        const s = parts ? parts[i] : null;
        g.save();
        if (s && s.dy) g.translate(0, s.dy);
        if (s && s.scaleY !== undefined && s.scaleY !== 1) { g.translate(CENTERS[i], BOTTOMS[i]); g.scale(1, s.scaleY); g.translate(-CENTERS[i], -BOTTOMS[i]); }
        const [x, y, w, h] = CLIPS[i];
        g.beginPath(); g.rect(x, y, w, h); g.clip();
        g.fillStyle = color;
        g.fill(partPath(i), i < 2 ? 'evenodd' : 'nonzero');
        g.restore();
      }
    });
  }
  // the bars brighten one after another, left to right
  function barsWave(col, time) {
    const shade = RANK.map((r) => 0.4 + 0.6 * bump(fract((time - r * 0.3) / 1.6) * 1.6));
    logoSpace(() => {
      const grad = g.createLinearGradient(16.84, 0, 23.58, 0);
      grad.addColorStop(0, rgba(col, shade[0])); grad.addColorStop(1, rgba(col, shade[1]));
      g.fillStyle = grad; g.fill(P.h, 'evenodd');
      g.fillStyle = rgba(col, shade[2]); g.fill(P.stem);
      g.fillStyle = rgba(col, shade[3]); g.fill(P.dot);
    });
  }
  // a soft sweep turning inside the button, over two faint guide circles, kept out of the logo
  function radar(col, time) {
    const sweep = g.createConicGradient((TAU * time) / 3.6, C, C);
    sweep.addColorStop(0, rgba(col, 0)); sweep.addColorStop(0.72, rgba(col, 0)); sweep.addColorStop(1, rgba(col, 0.14));
    g.fillStyle = sweep; g.beginPath(); g.arc(C, C, R - 0.5, 0, TAU); g.fill();
    g.lineWidth = 1; g.strokeStyle = rgba(col, 0.07);
    for (const k of [0.45, 0.75]) { g.beginPath(); g.arc(C, C, R * k, 0, TAU); g.stroke(); }
    logoSpace(() => { g.fillStyle = '#fff'; g.fill(P.h, 'evenodd'); g.fill(P.stem); g.fill(P.dot); });
  }

  // ---------- the light round the connected button ----------
  // a soft stroke: a wide faint pass under a narrow brighter one, fading along its length
  function stroke(col, a0, widths, ang, from, span, bent, lead, opacity) {
    if (span <= 0 || opacity <= 0.004) return;
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const x0 = C + cs * from, y0 = C + sn * from, x1 = C + cs * (from + span), y1 = C + sn * (from + span);
    const grad = g.createLinearGradient(x0, y0, x1, y1);
    if (lead > 0) { grad.addColorStop(0, rgba(col, 0)); grad.addColorStop(lead, rgba(col, opacity)); } else grad.addColorStop(0, rgba(col, opacity));
    grad.addColorStop(1, rgba(col, 0));
    g.strokeStyle = grad;
    g.beginPath(); g.moveTo(x0, y0);
    if (bent) g.quadraticCurveTo((x0 + x1) / 2 - sn * bent, (y0 + y1) / 2 + cs * bent, x1, y1); else g.lineTo(x1, y1);
    for (const [w, k] of widths) { g.lineWidth = w; alpha(a0 * k); g.stroke(); }
  }
  function light(L, col, level, a0, time) {
    if (level <= 0.01) return;
    const outer = R * (1.04 + L.reach * level), inner = R * 0.98;
    const peak = L.curled ? inner + (outer - inner) * 0.35 : inner;
    const at = (r) => c01((r - inner) / (outer - inner));
    const halo = g.createRadialGradient(C, C, inner, C, C, outer);
    if (L.curled) halo.addColorStop(0, rgba(col, 0));
    halo.addColorStop(at(peak), rgba(col, 0.3 * level));
    halo.addColorStop(at(peak + (outer - peak) * 0.35), rgba(col, 0.1 * level));
    halo.addColorStop(1, rgba(col, 0));
    alpha(a0); g.fillStyle = halo; g.beginPath(); g.arc(C, C, outer, 0, TAU); g.fill();
    g.lineCap = 'round';
    const rayW = L.curled ? [[6, 0.3], [2.2, 0.8]] : [[10, 0.3], [3.5, 0.75]];
    const from = R - 2 + (L.curled ? R * 0.12 : 0), drift = time * (L.curled ? 0.04 : 0.025);
    for (let i = 0; i < L.n; i++) {
      const len = R * L.reach * 1.2 * level * L.length[i] * (0.7 + 0.3 * Math.sin(time * 0.35 + i));
      stroke(col, a0, rayW, L.angle[i] + drift * L.turn[i], from, R + len - from,
        L.curled ? len * 0.18 * Math.sin(time * 0.5 + i * 1.7) : 0, 0, 0.45 * level);
    }
    // flares: long streamers that rise from behind the button, each from a new place, curl a little and fade
    for (let k = 0; k < 7; k++) {
      const clock = time / 3.4 + L.flarePhase[k], round = Math.floor(clock), p = clock - round, fade = soft(p);
      const len = R * L.flareReach * level * (0.6 + 0.4 * hash(round * 7 + k, L.seed + 2)) * easeOut(p / 0.6);
      if (fade <= 0 || len <= 0) continue;
      stroke(col, a0, [[14, 0.14], [7, 0.3], [2.4, 0.7]], TAU * hash(round * 7 + k, L.seed + 1), R - 1, len + 1,
        len * 0.25 * (hash(round, L.seed + 3) - 0.5), 0.1, level * fade);
    }
    // small sparks drifting out
    for (let i = 0; i < 16; i++) {
      const p = fract(time * L.sparkSpeed[i] + L.sparkPhase[i]), a = 0.7 * level * bump(p);
      if (a <= 0) continue;
      const out = R + 3 + p * R * L.flareReach * level;
      alpha(a0 * a); g.fillStyle = rgba(col, 1);
      g.beginPath(); g.arc(C + L.sx[i] * out, C + L.sy[i] * out, 1.6, 0, TAU); g.fill();
    }
  }
  function ring(radius, color, width) {
    g.lineWidth = width; g.strokeStyle = color; g.beginPath(); g.arc(C, C, radius, 0, TAU); g.stroke();
  }

  // ---------- one frame ----------
  function frameAt(p) {
    let i = 0;
    while (i < LOOKS.length - 1 && p >= LOOKS[i + 1].at) i++;
    const end = i < LOOKS.length - 1 ? LOOKS[i + 1].at : 1;
    const since = i === 0 ? 10 : ((p - LOOKS[i].at) / (end - LOOKS[i].at)) * LOOKS[i].secs;
    return { i, since };
  }
  // what a look draws over the white disc; `s` is the look's own clock
  function over(name, col, s, time, a0) {
    GA = a0; alpha(1);
    if (name === 'idle') logo(rgba(col, 1));
    else if (name === 'starting') barsWave(col, time);
    else if (name === 'waiting') { radar(col, time); barsWave(col, time); } else {
      const total = Math.max(S.down, S.up), appear = easeOut((s - 0.6) / 1.4);
      const down = S.down * appear, up = S.up * appear;
      alpha(1);
      ring(R - 0.5, rgba(mix(SUN, PLASMA, up / (down + up + 1e-6)), 0.55 * Math.max(down, up)), 1.6);
      // the bars settle with a spring, then breathe in a slow wave, a little taller with more traffic; the dot floats
      const alive = easeInOut((s - 1.2) / 1.2), motion = q.reduced ? 0 : alive;
      const h = [0, 1, 2].map((b) => 0.75 + 0.25 * spring(s * 1.1 - b * 0.12));
      const breathe = (bar) => 1 - motion * (0.035 * osc(time, 3.2, -bar * 0.12) - 0.03 * total);
      const stem = h[2] * breathe(2);
      logo(rgba(col, 1), [{ scaleY: h[0] * breathe(0) }, { scaleY: h[1] * breathe(1) }, { scaleY: stem },
        { dy: (1 - stem) * 35.2 - 1.2 * motion * osc(time, 2.6) }]);
      // the spark of the moment it connects
      const star = 6 * bump((s - 0.5) / 0.9);
      if (star > 0) {
        const x = LX + 67 * K, y = LY - 2 * K;
        g.fillStyle = rgba(col, 1); g.beginPath(); g.moveTo(x, y - star);
        g.quadraticCurveTo(x, y, x + star, y); g.quadraticCurveTo(x, y, x, y + star);
        g.quadraticCurveTo(x, y, x - star, y); g.quadraticCurveTo(x, y, x, y - star); g.fill();
      }
      if (alive > 0) {
        logoSpace(() => {
          g.beginPath(); g.rect(-2, -2, 68, 68); g.clip();
          const top = g.createLinearGradient(0, 0, 0, 64);
          top.addColorStop(0, `rgba(255,255,255,${0.16 * alive})`); top.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = top; g.fillRect(-2, -2, 68, 68);
          // a faint shine now and then
          const sp = fract((s + S.clock - 1.5) / 6) * 6 / 1.6;
          if (sp > 0 && sp < 1 && !q.reduced) {
            const cx = -30 + 124 * easeInOut(sp);
            g.translate(32, 32); g.rotate(0.35); g.translate(-32, -32);
            const band = g.createLinearGradient(cx - 12, 0, cx + 12, 0);
            band.addColorStop(0, 'rgba(255,255,255,0)'); band.addColorStop(0.5, `rgba(255,255,255,${0.28 * alive})`); band.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = band; g.fillRect(cx - 12, -30, 24, 124);
          }
        });
      }
    }
  }
  function render() {
    const { i, since } = frameAt(S.p);
    const cur = LOOKS[i], prev = LOOKS[Math.max(0, i - 1)];
    const time = S.clock + S.p * 12;                   // scrubbing moves the endless motion too
    const a = i === 0 ? 1 : easeInOut(since / 0.35);   // the looks cross-fade over .35 s
    const col = mix(prev.color, cur.color, i === 0 ? 1 : easeInOut(since / 0.45));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, 368, 368);
    GA = 1;
    if (cur.name === 'connected') {
      // the eclipse: the button covers the sun, and the traffic is the light round it
      const appear = easeOut((since - 0.6) / 1.4);
      // (the user asked for the button without its rays: the light round it is switched off, the code stays)
      if (RAYS) { light(sun, SUN, S.down * appear, a, time); light(plasma, PLASMA, S.up * appear, a, time); }
      const rp = since / 1.4;                          // one ring that leaves the button and fades
      if (rp >= 0 && rp < 1) { alpha(a); ring(R * (1 + 0.45 * easeOut(rp)), rgba(col, 0.6 * (1 - rp)), 3 * (1 - rp) + 0.5); }
    }
    GA = 1; disc();
    if (a < 1) over(prev.name, prev.color, 3 + since, time, 1 - a);
    over(cur.name, col, since, time, a);
    GA = 1; g.globalAlpha = 1;
  }

  // ---------- connect: the screen around the button, in step with it ----------
  const lab = (n) => $(`.app__l[data-l="${n}"]`);
  const U = 100;                                       // local units = percent of progress
  const connect = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    .to(S, { p: 1, duration: U }, 0)
    // the tap: the ink on the button's face
    .fromTo($('.app__ink'), { scale: 0.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 4, ease: 'power2.out' }, 5)
    .to($('.app__ink'), { opacity: 0, duration: 5 }, 9.5)
    .to(lab('idle'), { opacity: 0, duration: 3 }, 10)
    .to(lab('starting'), { opacity: 1, duration: 3 }, 11.5)
    .to(lab('starting'), { opacity: 0, duration: 3 }, 38.5)
    .to(lab('waiting'), { opacity: 1, duration: 3 }, 40)
    .to(lab('waiting'), { opacity: 0, duration: 3 }, 63.5)
    .to(lab('connected'), { opacity: 1, duration: 3 }, 65)
    // connected: the proxy card takes its place at the bottom, the button moves up for it, the ping shows
    .to($('.app__center'), { y: -74, duration: 15, ease: 'power2.inOut' }, 66)
    .fromTo($('.app__proxy'), { y: 30 }, { y: 0, opacity: 1, duration: 12, ease: 'power2.out' }, 70)
    .fromTo($('.app__ping'), { y: 8 }, { y: 0, opacity: 1, duration: 8, ease: 'power2.out' }, 77)
    .set({}, {}, U);

  // ---------- drawing: on scrub, and on the button's own clock while a look is alive ----------
  let visible = true, dirty = true, skip = false, held = 0;
  connect.eventCallback('onUpdate', () => { dirty = true; });
  const follow = (from, to, dt) => from + (to - from) * (1 - Math.exp(-dt / (to > from ? 0.8 : 2.5)));
  function tick(time, delta) {
    if (!visible || document.hidden) return;
    const look = LOOKS[frameAt(S.p).i].name;
    const on = look === 'connected';
    // a quiet line just after connecting, more light as the traffic grows
    const down = on ? 0.3 + 0.7 * S.k : 0, up = on ? 0.2 + 0.72 * S.k : 0;
    if (q.reduced) {
      if (S.down !== down || S.up !== up) { S.down = down; S.up = up; dirty = true; }
      if (dirty) { dirty = false; render(); }
      return;
    }
    let dt = Math.min(0.1, delta / 1000);
    const moving = look !== 'idle' || Math.abs(S.down) + Math.abs(S.up) > 0.01;
    if (!moving && !dirty) return;
    // light mode: the button is redrawn every other frame (its own clock keeps the right pace)
    // without the rays only the bars breathe: every other frame is plenty (and always was in light mode)
    if ((q.lite || !RAYS) && !dirty) { held += dt; if ((skip = !skip)) return; dt = held; held = 0; }
    S.clock += dt;
    S.down = follow(S.down, down, dt); S.up = follow(S.up, up, dt);
    dirty = false;
    render();
  }
  render();
  gsap.ticker.add(tick);
  ctx.visible(root, (on) => { visible = on; dirty = true; }, '20% 0px');

  const sheen = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    .fromTo($('.ph__glare'), { xPercent: -34 }, { xPercent: 34, duration: 1 });

  return {
    connect, sheen,
    /** progress of `connect` at which the app reads "connected" (the dashboard wakes up here) */
    connectedAt: 0.65,
    button: $('.app__btn'),
    flow(k) { S.k = k; },
  };
}
