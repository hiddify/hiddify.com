// Advanced configuration: protocol names orbit the Hiddify mark, then sort themselves into groups;
// a second beat lights the tools row. The grouped places are laid out by CSS (hidden ghost list)
// and measured here, so every breakpoint gets its own composition for free.
export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  const stage = el.querySelector('.stage');
  const sky = el.querySelector('[data-sky]');
  const layer = el.querySelector('[data-chips]');
  const orbits = el.querySelector('[data-orbits]');
  const core = el.querySelector('[data-core]');
  const ghosts = [...el.querySelectorAll('[data-groups] li')];
  const titles = [...el.querySelectorAll('[data-groups] h3')];
  const tools = [...el.querySelectorAll('[data-tools] li')];
  const groupsOf = [...el.querySelectorAll('[data-groups] .config__group')];

  // real chips
  const chips = ghosts.map((g, i) => {
    const c = document.createElement('span');
    c.className = 'config__chip';
    c.textContent = g.textContent;
    c.dataset.g = groupsOf.indexOf(g.closest('.config__group'));
    layer.appendChild(c);
    return { el: c, set: gsap.quickSetter(c, 'css'), i, ring: 0, w: 0, h: 0, gx: 0, gy: 0, a0: 0 };
  });
  stage.classList.add('is-live');

  // ring geometry mirrors the SVG ellipses (viewBox 1000x620)
  const RX = [0.23, 0.36, 0.485], RY = [0.19, 0.3225, 0.471];
  const SPEED = [0.9, -0.6, 0.42];
  // 4 names on the inner ring, 7 in the middle, the rest outside; shuffled so groups are mixed in orbit
  const order = chips.map((c, i) => (i * 7) % chips.length);
  order.forEach((ci, k) => { chips[ci].ring = k < 4 ? 0 : k < 11 ? 1 : 2; });
  const perRing = [0, 1, 2].map((r) => chips.filter((c) => c.ring === r));
  perRing.forEach((list, r) => list.forEach((c, k) => { c.a0 = (k / list.length) * Math.PI * 2 + r * 0.7; }));

  let W = 0, H = 0;
  const measure = () => {
    const sr = sky.getBoundingClientRect();
    W = sr.width; H = sr.height;
    chips.forEach((c, i) => {
      const r = ghosts[i].getBoundingClientRect();
      c.w = r.width; c.h = r.height;
      c.gx = r.left - sr.left; c.gy = r.top - sr.top;
    });
  };

  const st = { m: 0, rot: 0, spin: 0 };
  const ease = (t) => t * t * (3 - 2 * t);
  const apply = () => {
    const m = ease(st.m);
    const rot = st.rot + st.spin;
    for (const c of chips) {
      const a = c.a0 + rot * SPEED[c.ring];
      // keep the outer ring inside the sky on narrow layouts
      const rx = Math.min(RX[c.ring] * W, W / 2 - c.w / 2 - 2);
      const ox = W / 2 + Math.cos(a) * rx - c.w / 2;
      const oy = H / 2 + Math.sin(a) * RY[c.ring] * H - c.h / 2;
      const x = ox + (c.gx - ox) * m;
      const y = oy + (c.gy - oy) * m;
      c.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    }
  };

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.to(st, { rot: 1.1, duration: 0.3 }, 0)                 // beat 1: the constellation turns
    .to(st, { m: 1, duration: 0.3 }, 0.24)                  // beat 2: names find their group
    .to(orbits, { opacity: 0, duration: 0.2 }, 0.26)
    .to(core, { scale: 0.4, opacity: 0, duration: 0.22 }, 0.26)
    .fromTo(titles, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.1, stagger: 0.03 }, 0.44)
    .to(tools, { opacity: 1, y: 0, duration: 0.1, stagger: 0.055, ease: 'power2.out' }, 0.6) // beat 3
    .to({}, { duration: 0.04 }, 0.96);
  tl.eventCallback('onUpdate', apply);

  gsap.set(tools, { opacity: 0.45, y: 16 });
  measure();
  apply();
  ctx.scrub(el, tl, { onRefresh: () => { measure(); apply(); } });

  // slow idle drift while in view (never with reduced motion)
  if (!q.reduced) {
    let on = false;
    const tick = (t, dt) => {
      if (!on || st.m >= 1) return;
      st.spin += (dt / 1000) * 0.07;
      apply();
    };
    gsap.ticker.add(tick);
    ctx.visible(el, (v) => { on = v; });
  }
}
