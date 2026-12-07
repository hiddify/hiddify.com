// Hero: one live scene, no scroll story. From the first moment the app on the phone (right) is connected
// and the panel (left) is alive: its charts move, and data streams run between the two.
// The phone floats (a slow bob, CSS) and is turned towards the panel.
// Scrolling only hands the scene over to the next chapter, which slides up over it (no empty black screen).
// The phone, the dashboard and the stream live in ./hero/*.js; this file owns the stage and the clock.
import { createPhone } from './hero/phone.js';
import { createDash } from './hero/dash.js';
import { createStream } from './hero/stream.js';

const T = 100;            // timeline units over the section's scroll
const HOLD = 28;          // the scene stays as it is for the first part of the scroll

export default async function init(ctx, el) {
  const { gsap, ScrollTrigger, q } = ctx;
  const $ = (s) => el.querySelector(s);
  const stage = $('.hero__stage'), world = $('.hero__world');
  const phoneEl = $('.hero__phone'), dashEl = $('.hero__dash');
  const phone = createPhone(ctx, phoneEl);
  const dash = createDash(ctx, dashEl);
  const stream = createStream(ctx, el);
  const st = { flow: 1, ra: 1, rb: 1, fade: 1 };
  const dirA = $('.hero__dir--a'), dirB = $('.hero__dir--b');
  const btnApp = $('.hero__btn--app'), btnMgr = $('.hero__btn--mgr');
  const noteApp = $('.hero__note--app'), noteMgr = $('.hero__note--mgr'), headEl = $('.hero__head');

  // connected and alive from the start
  phone.connect.progress(1);
  phone.sheen.progress(0.42);
  phone.flow(1);
  dash.wake.progress(1);
  dash.busy.progress(0.8);

  // ---------- layout: where both devices rest; everything stays inside the frame ----------
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const v = W < 900 || W / H < 1.02;
    el.dataset.layout = v ? 'v' : 'h';
    const PW = phoneEl.offsetWidth, PH = phoneEl.offsetHeight;
    const DW = dashEl.offsetWidth, DH = dashEl.firstElementChild.offsetHeight;
    const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 56;
    // the slogan stands under the top bar; the devices start below it
    const head = headEl.offsetTop + headEl.offsetHeight + Math.max(8, 0.018 * H);
    const cx = W / 2, cy = H / 2;
    let ph, da;
    if (!v) {
      // side by side: panel on the left, phone on the right, turned towards the panel
      const BH = 48, BG = Math.max(12, H * 0.02);                  // the two buttons stand under the devices
      const NH = noteApp.offsetHeight + 8;                         // one line of text between a device and its button
      const room = H * 0.975 - head - BH - BG - NH;
      const ps = Math.min((room * 0.92) / PH, 0.22 * W / PW);
      const ds = Math.min(0.6 * W / DW, (room * 0.94) / DH);
      const midY = head + room / 2 - cy;
      // the phone is turned far enough for its side (side button, Camera Control) and its colour to show
      ph = { x: W / 2 - 0.05 * W - (PW * ps) / 2, y: midY, s: ps, ry: 0, rx: 0, rz: 0 };   // its turn is in the render
      da = { x: -(W / 2 - 0.035 * W - (DW * ds) / 2), y: midY + room * 0.02, s: ds, ry: 7, rx: 1, rz: 0 };
      const x1 = cx + ph.x - (PW * ps) / 2 * 0.62, x2 = cx + da.x + (DW * ds) / 2 - 14 * ds;
      const ya = cy + ph.y - PH * ps * 0.2, yb = cy + ph.y + PH * ps * 0.2, bow = Math.max(40, H * 0.07);
      stream.layout({ W, H, v,
        a: [x1, ya, x2, cy + da.y - DH * ds * 0.24],
        b: [x2, cy + da.y + DH * ds * 0.06, x1, yb] });
      gsap.set(dirA, { x: (x1 + x2) / 2, y: ya - bow * 1.5 - H * 0.06, xPercent: -50, yPercent: -50 });
      gsap.set(dirB, { x: (x1 + x2) / 2, y: yb + bow * 1.5 + H * 0.06, xPercent: -50, yPercent: -50 });
      const by = head + room + BG + NH + BH / 2, ny = head + room + BG + NH / 2 - 2;
      // each line is centred under its device, but never leaves the frame
      const inside = (x, el) => Math.min(W - el.offsetWidth / 2 - 12, Math.max(el.offsetWidth / 2 + 12, x));
      gsap.set(noteApp, { x: inside(cx + ph.x, noteApp), y: ny, xPercent: -50, yPercent: -50 });
      gsap.set(noteMgr, { x: inside(cx + da.x, noteMgr), y: ny, xPercent: -50, yPercent: -50 });
      gsap.set(btnApp, { x: cx + ph.x, y: by, xPercent: -50, yPercent: -50 });
      gsap.set(btnMgr, { x: cx + da.x, y: by, xPercent: -50, yPercent: -50 });
    } else {
      // phones: a diagonal. The panel sits bottom left, the phone top right, a little in front of it:
      // it only covers a corner of the panel's top bar, never a number or a chart.
      const BH = 44, BG = 12;
      const NH = Math.max(noteApp.offsetHeight, noteMgr.offsetHeight) + 6;
      const y0 = head, y1 = H * 0.985 - BH - BG - NH, room = y1 - y0, m = W * 0.04;
      const ds = Math.min(0.92 * W / DW, (room * 0.5) / DH);
      const over = 0.16 * DH * ds;                                  // the phone stands a little in front of the display
      const ps = Math.min((room - DH * ds + over) / PH, 0.56 * W / PW);
      const used = PH * ps + DH * ds - over, pad = Math.max(0, (room - used) / 2);
      const pTop = y0 + pad, dTop = pTop + PH * ps - over;
      ph = { x: cx - m - (PW * ps) / 2, y: pTop + (PH * ps) / 2 - cy, s: ps, ry: 0, rx: 0, rz: 0 };
      da = { x: -(cx - m - (DW * ds) / 2), y: dTop + (DH * ds) / 2 - cy, s: ds, ry: 0, rx: 0, rz: 0 };
      // the streams run through the free corner: from the phone's left edge down to the panel's top edge
      const pl = cx + ph.x - (PW * ps) / 2 * 0.6, pcy = cy + ph.y;
      const dl = cx + da.x - (DW * ds) / 2, dw = DW * ds;
      const a0 = [pl, pcy - PH * ps * 0.16], a3 = [dl + dw * 0.1, dTop + 8];
      const b0 = [dl + dw * 0.3, dTop + 8], b3 = [pl + 4, pcy + PH * ps * 0.12];
      stream.layout({ W, H, v,
        a: [a0[0], a0[1], a3[0], a3[1]], b: [b0[0], b0[1], b3[0], b3[1]],
        ca: [a0[0], a0[1], a3[0] + (a0[0] - a3[0]) * 0.25, a0[1], a3[0], a0[1] + (a3[1] - a0[1]) * 0.35, a3[0], a3[1]],
        cb: [b0[0], b0[1], b0[0], b0[1] - (b0[1] - b3[1]) * 0.6, b0[0] + (b3[0] - b0[0]) * 0.4, b3[1], b3[0], b3[1]] });
      gsap.set(dirA, { x: a3[0], y: a0[1] - 22, xPercent: -50, yPercent: -50 });
      gsap.set(dirB, { x: b0[0] - 6, y: dTop - 22, xPercent: -50, yPercent: -50 });
      // one row under the display: the app's button on the phone's side (right), the manager's on the left
      const by = Math.min(H - BH / 2 - 8, dTop + DH * ds + BG + NH + BH / 2);
      gsap.set(noteApp, { x: W * 0.74, y: by - BH / 2 - NH / 2, xPercent: -50, yPercent: -50 });
      gsap.set(noteMgr, { x: W * 0.27, y: by - BH / 2 - NH / 2, xPercent: -50, yPercent: -50 });
      // (longer labels, as on the English page: when the two buttons would touch or leave the frame at those
      // places, they share the row evenly instead)
      let xa = W * 0.74, xm = W * 0.27;
      const wa = btnApp.offsetWidth, wm = btnMgr.offsetWidth;
      if (xm - wm / 2 < 8 || xa + wa / 2 > W - 8 || xm + wm / 2 + 8 > xa - wa / 2) {
        const g = Math.max(4, (W - wa - wm) / 3);
        xm = g + wm / 2; xa = W - g - wa / 2;
      }
      gsap.set(btnApp, { x: xa, y: by, xPercent: -50, yPercent: -50 });
      gsap.set(btnMgr, { x: xm, y: by, xPercent: -50, yPercent: -50 });
    }
    gsap.set(phoneEl, { x: ph.x, y: ph.y, scale: ph.s, rotationY: ph.ry, rotationX: ph.rx, rotation: ph.rz });
    gsap.set(dashEl, { x: da.x, y: da.y, scale: da.s, rotationY: da.ry, rotationX: da.rx, rotation: da.rz });
  }
  gsap.set([phoneEl, dashEl], { xPercent: -50, yPercent: -50, transformPerspective: 1900 });
  layout();
  ScrollTrigger.addEventListener('refreshInit', layout);

  // ---------- the hand-over to the next chapter (scrubbed): the scene sinks into the dark ----------
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  // no black passage: the scene stays lit and only settles back a little; the next chapter slides up over it
  // (the scene used to settle back to 95 % while it was scrolled away; the user asked for no zoom-out)
  tl.set({}, {}, T);

  // ---------- per-frame work: only while the hero is on screen and still showing ----------
  stream.onArrive((side) => { if (side === 'a') dash.pulse(); });
  let visible = false, looping = false;
  const still = () => { stream.draw(3.7, st); dash.tick(3.7, st.flow); };
  // The stream is one cheap WebGL draw and runs every frame. The dashboard rewrites SVG paths: every frame
  // on strong machines, 30 times a second elsewhere (its charts move slowly, so this is not visible).
  const dashStep = () => (q.lite ? 1 / 12 : q.tier === 'high' ? 0 : 1 / 30);
  let dashAt = -1;
  let odd = false;
  function tick(time) {
    // light mode: the stream is drawn every other frame (it moves slowly enough for that)
    if (!q.lite || (odd = !odd)) stream.draw(time, st);
    if (time - dashAt >= dashStep()) { dashAt = time; dash.tick(time, st.flow); }
  }
  function setLoop() {
    const want = visible && st.fade > 0.01 && !q.reduced && !document.hidden;
    stage.classList.toggle('is-idle', !want);          // pauses the CSS float as well
    if (want === looping) return;
    looping = want;
    if (want) gsap.ticker.add(tick); else { gsap.ticker.remove(tick); still(); }
  }
  // driven by the timeline itself (not by the scroll event): the timeline keeps moving after the last scroll event
  function sync() {
    const tone = 'light';
    if (el.dataset.toneNow !== tone) { el.dataset.toneNow = tone; ctx.tone(); }
    setLoop();
    if (!looping) still();
  }
  tl.eventCallback('onUpdate', sync);
  ctx.scrub(el, tl, { onRefresh: sync });
  ctx.visible(el, (on) => { visible = on; setLoop(); });
  document.addEventListener('visibilitychange', setLoop);

  // Three.js arrives while the intro plays
  stream.loadGL().then(() => { if (!looping) still(); });

  // entrance, once the intro has opened the page: the scene fades in and the streams draw themselves.
  // (an inner wrapper would be needed to fade the world apart from the scrubbed hand-over, so the fade is on
  // the stage's own veil instead: opacity of .hero__enter)
  const veil = $('.hero__enter');
  ctx.introDone.then(() => {
    const fast = q.reduced;
    gsap.to(veil, { opacity: 0, duration: fast ? 0.01 : 1.4, ease: 'power2.out', onComplete: () => veil.remove() });
    gsap.fromTo(st, { ra: 0, rb: 0 }, { ra: 1, rb: 1, duration: fast ? 0.01 : 1.8, delay: fast ? 0 : 0.5, ease: 'power1.inOut', onUpdate: () => { if (!looping) still(); } });
    gsap.fromTo([dirA, dirB], { opacity: 0 }, { opacity: 1, duration: fast ? 0.01 : 0.8, delay: fast ? 0 : 1.6, stagger: 0.2 });
  });
}
