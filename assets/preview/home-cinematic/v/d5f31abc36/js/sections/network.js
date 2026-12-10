// Chapter: network management. Dotted world map on Canvas, a main panel + nodes joined by arcs,
// then one subscription link that reaches every server. Server positions are illustrative.
// Two canvases: the dotted map is painted once per layout; only arcs, nodes and packets are redrawn per frame.
import mask from './network/dots.js';
import { t, isFa, rtl } from '../i18n.js';

// normalized map coordinates (0..1) of the illustrative servers; [0] is the main panel
const SERVERS = [
  { x: 0.505, y: 0.262, main: true },
  { x: 0.270, y: 0.330 },
  { x: 0.548, y: 0.170 },
  { x: 0.578, y: 0.335 },
  { x: 0.622, y: 0.430 },
  { x: 0.772, y: 0.572 },
  { x: 0.862, y: 0.330 },
];
const TAU = Math.PI * 2;

export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  const cv = el.querySelector('.network__map');
  const g = cv.getContext('2d');
  const base = el.querySelector('.network__dots');
  const linkEl = el.querySelector('.network__link');

  // decode the land mask into dot positions once
  const dots = [];
  mask.rows.forEach((hex, y) => {
    const bits = BigInt('0x' + hex).toString(2).padStart(mask.w, '0');
    for (let x = 0; x < mask.w; x++) if (bits[x] === '1') dots.push((x + 0.5) / mask.w, (y + 0.5) / mask.h);
  });

  const S = { main: 0, arc: SERVERS.map(() => 0), node: SERVERS.map(() => 0), gauge: 0, link: 0, lit: SERVERS.map(() => 0) };
  let W = 0, H = 0, dpr = 1, view = null, pts = [], linkPt = { x: 0, y: 0 }, dirty = true, visible = false, phone = false;

  function layout() {
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    W = r.width; H = r.height;
    dpr = Math.min(q.dpr, 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    phone = W <= 640;
    const tall = W / H < 1.05;
    // desktop: whole map; narrow screens: zoom on Europe / Asia so the story stays vertical
    const mw = phone ? W * 2.2 : tall ? W * 1.7 : Math.min(W * 0.94, H * 1.72);
    const mh = mw * mask.h / mask.w;
    const cx = phone ? 0.6 : tall ? 0.6 : 0.5, cy = phone ? 0.34 : tall ? 0.38 : 0.47;
    view = { mw, mh, ox: W / 2 - cx * mw, oy: H * (phone ? 0.52 : 0.58) - cy * mh };
    pts = SERVERS.map((s) => ({ ...s, px: view.ox + s.x * mw, py: view.oy + s.y * mh }))
      .map((p) => ({ ...p, on: p.px > 28 && p.px < W - 28 }));
    const lr = linkEl.getBoundingClientRect();
    linkPt = { x: lr.left - r.left + lr.width / 2, y: lr.top - r.top };

    // the dotted map: painted once, tinted from cyan (west) through blue to violet (east)
    base.width = cv.width; base.height = cv.height;
    const lg = base.getContext('2d');
    lg.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rad = Math.max(1, mw / mask.w * 0.27);
    for (let i = 0; i < dots.length; i += 2) {
      const x = view.ox + dots[i] * mw, y = view.oy + dots[i + 1] * mh;
      if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
      const k = dots[i];
      lg.fillStyle = `rgba(${Math.round(60 + 110 * k)},${Math.round(190 - 100 * k)},255,${(0.5 + 0.18 * Math.sin(k * 9 + dots[i + 1] * 7)).toFixed(2)})`;
      lg.beginPath(); lg.arc(x, y, rad, 0, TAU); lg.fill();
    }
    dirty = true;
  }

  // point on the arc main -> p at t (quadratic, lifted)
  function arcPt(p, t) {
    const a = pts[0];
    const mx = (a.px + p.px) / 2, my = (a.py + p.py) / 2;
    const d = Math.hypot(p.px - a.px, p.py - a.py);
    const u = 1 - t;
    return [u * u * a.px + 2 * u * t * mx + t * t * p.px, u * u * a.py + 2 * u * t * (my - d * 0.32) + t * t * p.py];
  }
  function strokeArc(p, to, w, style) {
    if (to <= 0) return;
    g.beginPath();
    const n = 32;
    for (let i = 0; i <= n; i++) {
      const [x, y] = arcPt(p, (i / n) * to);
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.lineWidth = w; g.strokeStyle = style; g.stroke();
  }
  function glowDot(x, y, r, a, col = '90,150,255') {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }

  function draw(time) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.lineCap = 'round';
    const a = pts[0];
    const live = visible && !q.reduced;
    const k = phone ? 0.78 : 1;

    // arcs: a soft wide stroke under a sharp gradient one, and quiet traffic on finished arcs
    pts.forEach((p, i) => {
      if (!i || !p.on || S.arc[i] <= 0) return;
      const grad = g.createLinearGradient(a.px, a.py, p.px, p.py);
      grad.addColorStop(0, '#12c8ff'); grad.addColorStop(0.55, '#5b7bff'); grad.addColorStop(1, '#c64bff');
      strokeArc(p, S.arc[i], 8 * k, 'rgba(69,110,255,.16)');
      strokeArc(p, S.arc[i], 2.2 * k, grad);
      if (live && S.arc[i] >= 1) {
        for (let n = 0; n < 2; n++) {
          const tt = (time * 0.00024 + i * 0.37 + n * 0.5) % 1;
          const [x, y] = arcPt(p, tt);
          glowDot(x, y, 9 * k, 0.7 * Math.sin(tt * Math.PI), '170,215,255');
        }
      }
    });

    // the single subscription link: chip -> main panel -> every node
    if (S.link > 0 && S.link < 1) {
      const kk = S.link;
      if (kk < 0.38) {
        const t = kk / 0.38, e = t * t * (3 - 2 * t);
        const x = linkPt.x + (a.px - linkPt.x) * e, y = linkPt.y + (a.py - linkPt.y) * e;
        const tr = g.createLinearGradient(linkPt.x, linkPt.y, x, y);
        tr.addColorStop(0, 'rgba(18,200,255,0)'); tr.addColorStop(1, 'rgba(160,225,255,.75)');
        g.beginPath(); g.moveTo(linkPt.x, linkPt.y); g.lineTo(x, y);
        g.lineWidth = 2; g.strokeStyle = tr; g.stroke();
        glowDot(x, y, 26, 0.95, '150,220,255'); glowDot(x, y, 5.5, 1, '255,255,255');
      } else {
        const t = (kk - 0.38) / 0.62;
        pts.forEach((p, i) => {
          if (!i || !p.on) return;
          const [x, y] = arcPt(p, t);
          glowDot(x, y, 22, 0.95, '150,220,255'); glowDot(x, y, 5, 1, '255,255,255');
        });
      }
    }

    // nodes
    pts.forEach((p, i) => {
      const s = i ? S.node[i] : S.main;
      if (s <= 0 || !p.on) return;
      const R = (p.main ? 10 : 6.5) * s * k;
      const lit = S.lit[i];
      const pulse = live ? 0.5 + 0.5 * Math.sin(time * 0.003 + i) : 0.5;
      glowDot(p.px, p.py, (p.main ? 56 : 34) * s * (1 + lit * 0.45) * k, 0.34 + lit * 0.3 + pulse * 0.1, lit ? '60,240,170' : '80,130,255');
      g.beginPath(); g.arc(p.px, p.py, R + 5.5, 0, TAU);
      g.lineWidth = 1.8; g.strokeStyle = `rgba(${lit > 0.5 ? '60,240,170' : '120,170,255'},${0.8 * s})`; g.stroke();
      g.beginPath(); g.arc(p.px, p.py, R, 0, TAU);
      g.fillStyle = p.main ? '#fff' : lit > 0.5 ? '#5cf5b5' : '#a9c1ff'; g.fill();

      // node health: a small live gauge beside each node
      if (!p.main && S.gauge > 0) {
        const gx = p.px + 26 * k, gy = p.py - 22 * k, gr = 10 * k;
        const tm = live ? time : 0;
        const v = 0.42 + 0.22 * Math.sin(tm * 0.0011 + i * 1.7) + 0.1 * Math.sin(tm * 0.0031 + i);
        g.globalAlpha = S.gauge;
        g.beginPath(); g.arc(gx, gy, gr + 4, 0, TAU); g.fillStyle = 'rgba(6,9,28,.85)'; g.fill();
        g.beginPath(); g.arc(gx, gy, gr, 0.75 * Math.PI, 2.25 * Math.PI);
        g.lineWidth = 3.2 * k; g.strokeStyle = 'rgba(150,170,255,.28)'; g.stroke();
        g.beginPath(); g.arc(gx, gy, gr, 0.75 * Math.PI, (0.75 + 1.5 * v) * Math.PI);
        g.strokeStyle = '#2ee6a6'; g.stroke();
        g.globalAlpha = 1;
      }
    });

    // label of the main panel
    if (S.main > 0 && a.on) {
      g.globalAlpha = S.main;
      g.font = `800 ${phone ? 12.5 : 15}px ${isFa ? 'Vazirmatn' : 'Inter, Vazirmatn'}, sans-serif`;
      g.textAlign = 'center'; g.direction = rtl ? 'rtl' : 'ltr';
      g.fillStyle = '#fff';
      g.fillText(t('js.network.main'), a.px, a.py - 26 * k);
      g.globalAlpha = 1;
    }
  }

  const mark = () => { dirty = true; };

  // entrance: plays while the chapter slides into view, so its first pinned frame is never empty
  const enter = gsap.timeline({ defaults: { ease: 'power2.out' } });
  enter.fromTo(base, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.8 }, 0)
    .fromTo('.network__head', { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2)
    .fromTo('.network__facts li', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.1 }, 0.5)
    .set({}, {}, 1);
  ctx.scrub(el, enter, { start: 'top 85%', end: 'top top' });

  const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: mark });
  tl.to(S, { main: 1, duration: 0.06, ease: 'back.out(2)' }, 0.03);
  SERVERS.forEach((s, i) => {
    if (!i) return;
    const at = 0.1 + (i - 1) * 0.065;
    tl.to(S.arc, { [i]: 1, duration: 0.11, ease: 'power1.inOut' }, at)
      .to(S.node, { [i]: 1, duration: 0.04, ease: 'back.out(2.5)' }, at + 0.1);
  });
  tl.to(S, { gauge: 1, duration: 0.06 }, 0.56)
    .fromTo(linkEl, { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.07, ease: 'back.out(1.6)' }, 0.62)
    .to(S, { link: 1, duration: 0.24 }, 0.7)
    .to(S.lit, { 0: 1, duration: 0.03 }, 0.79);
  SERVERS.forEach((s, i) => { if (i) tl.to(S.lit, { [i]: 1, duration: 0.04 }, 0.92); });
  tl.set({}, {}, 1);
  ctx.scrub(el, tl);

  layout();
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 150); });
  if (document.fonts) document.fonts.ready.then(mark);

  // redraw only when the scroll changed something, or while the quiet ambient motion is running
  const tick = (time) => {
    if (!visible) return;
    const loop = !q.reduced && (S.gauge > 0 || S.main > 0);
    if (!dirty && !loop) return;
    dirty = false;
    draw(time * 1000);
  };
  ctx.visible(el, (on) => {
    visible = on;
    if (on) { layout(); gsap.ticker.add(tick); } else gsap.ticker.remove(tick);
  });
}
