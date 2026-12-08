// Cross-platform: a filmstrip of devices that travels sideways while you scroll down.
// The strip never stops: it only slows a little as each device passes the centre, where it stands
// full size and square to the viewer; its neighbours turn away, smaller and dimmer (cover-flow depth).
import { osOrder } from '../os.js';
import { rtl } from '../i18n.js';

export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  const stage = el.querySelector('.stage');
  const track = el.querySelector('[data-track]');
  let items = [...el.querySelectorAll('[data-item]')];
  let dots = [...el.querySelectorAll('[data-dots] li')];
  // the visitor's own system first (same order as the chips of the app chapter, see ../os.js); TV and router stay last
  {
    const rank = osOrder();
    const pos = (it) => { const k = rank.indexOf(it.dataset.key); return k < 0 ? 99 : k; };
    const order = items.map((it, i) => i).sort((a, b) => pos(items[a]) - pos(items[b]) || a - b);
    items = order.map((i) => items[i]); dots = order.map((i) => dots[i]);
    items.forEach((it) => it.parentNode.appendChild(it)); dots.forEach((d) => d.parentNode.appendChild(d));
  }
  const n = items.length;
  // Windows: the arrow beside the download opens the list of the other files
  const more = el.querySelector('.cross__more'), menu = el.querySelector('.cross__menu');
  const closeMenu = () => { if (menu && !menu.hidden) { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); } };
  if (more) {
    more.addEventListener('click', (e) => { e.stopPropagation(); const open = menu.hidden; menu.hidden = !open; more.setAttribute('aria-expanded', open); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.cross__split')) closeMenu(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }
  // the chapter starts one and a half screens ahead: fetch its pictures now, so no device arrives with an empty screen
  el.querySelectorAll('img[loading="lazy"]').forEach((im) => { im.loading = 'eager'; });

  let W = 0, centres = [], X = [], half = [], narrow = false;
  gsap.set(items, { transformPerspective: 1500 });
  // every device sits in the middle of the stage (CSS grid, one cell) and is moved from there by the script:
  // nothing depends on how a browser lays out or measures a long strip (iPhone Safari put the strip one
  // device off, so iOS stayed outside the frame)
  const setX = items.map((it) => gsap.quickSetter(it, 'x', 'px'));
  const setScale = items.map((it) => gsap.quickSetter(it, 'scale'));
  const setAlpha = items.map((it) => gsap.quickSetter(it, 'opacity'));
  const setTurn = items.map((it) => gsap.quickSetter(it, 'rotationY', 'deg'));
  const st = { u: 0 };
  const seen = items.map(() => false);
  let cur = -1;

  const measure = () => {
    W = stage.offsetWidth;
    half = items.map((it) => it.offsetWidth / 2);
    narrow = W < 700;
    const gap = W <= 820 ? 35 : Math.min(112, Math.max(40, W * 0.07));
    // centres along the strip: the first device at 0, each next one further on in the reading direction
    // (to the left on the Persian page, to the right on the English one)
    centres = [0];
    for (let i = 1; i < n; i++) centres[i] = centres[i - 1] + (rtl ? -1 : 1) * (half[i - 1] + gap + half[i]);
    X = centres;
  };
  // u in 0..n-1 -> strip position: mostly linear, with a soft slow-down at every whole number
  const xAt = (u) => {
    const i = Math.min(n - 2, Math.max(0, Math.floor(u))), f = Math.min(1, Math.max(0, u - i));
    const e = 0.55 * f + 0.45 * (0.5 - 0.5 * Math.cos(Math.PI * f));
    return X[i] + (X[i + 1] - X[i]) * e;
  };
  const turn = q.mobile ? 0 : 26;
  const apply = () => {
    const x = xAt(st.u);
    let best = 0, bd = Infinity;
    const span = Math.max(W * 0.55, 420);
    for (let i = 0; i < n; i++) {
      const off = centres[i] - x, d = Math.abs(off);
      setX[i](off);
      if (d < bd) { bd = d; best = i; }
      const f = Math.max(0, 1 - d / span);
      const e = f * f * (3 - 2 * f);
      const sc = 0.78 + 0.22 * e;
      setScale[i](sc);
      // a device is shown only while it is completely inside the frame: it fades in after its outer edge
      // has cleared the side of the stage, so nothing is ever cut by the viewport
      const room = W / 2 - d - half[i] * sc - 8;
      let alpha = 0;
      if (narrow) {
        // phones: a device is almost as wide as the screen, so "completely inside" would leave the stage empty
        // between two devices. Here it simply fades with its distance from the centre (it may peek in, cut).
        const g = Math.max(0, 1 - d / (W * 0.62));
        alpha = g * g * (3 - 2 * g);
      } else alpha = (0.3 + 0.7 * e) * Math.min(1, Math.max(0, room / 90));
      setAlpha[i](alpha);
      // every device that can be seen can be pressed, not only the one in the middle
      const vis = alpha > 0.2;
      if (vis !== seen[i]) { seen[i] = vis; items[i].classList.toggle('is-vis', vis); }
      if (turn) setTurn[i]((1 - e) * turn * (off > 0 ? -1 : 1));
    }
    if (best !== cur) {
      cur = best;
      dots.forEach((d, i) => d.classList.toggle('is-on', i === cur));
      items.forEach((it, i) => it.classList.toggle('is-cur', i === cur));
      closeMenu();
    }
  };

  measure();
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  // the first device (iOS) stays in the middle for a good part of the scroll: it is the one on screen while
  // the chapter is still arriving, and it must not be gone by the time the reader looks at it
  tl.to({}, { duration: 0.16 }, 0)
    .to(st, { u: n - 1, duration: 0.78, onUpdate: apply }, 0.16)
    .to({}, { duration: 0.06 }, 0.94);
  apply();
  ctx.scrub(el, tl, { onRefresh: () => { measure(); apply(); } });
  // sizes depend on svh / vw: measure again when the layout changes
  let rw = stage.offsetWidth, rh = stage.offsetHeight;
  ctx.ScrollTrigger.addEventListener('refreshInit', () => {
    if (stage.offsetWidth === rw && stage.offsetHeight === rh) return;
    rw = stage.offsetWidth; rh = stage.offsetHeight;
    measure(); apply();
  });
}
