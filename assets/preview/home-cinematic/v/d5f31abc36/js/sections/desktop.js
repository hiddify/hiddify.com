// Chapter: the Hiddify app, phone and computer together (the two former chapters "mobile" and "desktop" in one).
// The real desktop window stands up from the floor, the phone rises in front of it; one tap connects, real
// screens page inside the phone and the four points light up one after another. Transform / opacity only.
import { currentOS, osOrder } from '../os.js';
import { rtl } from '../i18n.js';

export default async function init(ctx, el) {
  const { gsap } = ctx;
  const $ = (s) => el.querySelector(s);
  const $$ = (s) => [...el.querySelectorAll(s)];
  // the system chips: the visitor's own first and marked, the rest in the same order as the download list
  {
    const cur = currentOS(), list = $('.desktop__os');
    const gh = list.querySelector('[data-os="github"]');          // the releases page stays last
    osOrder().forEach((k) => { const li = list.querySelector(`[data-os="${k}"]`); if (li) { list.insertBefore(li, gh); li.classList.toggle('is-cur', k === cur); } });
  }
  const mm = gsap.matchMedia();
  // the English page is mirrored (css/ltr.css): turns and slides go the other way
  const m = rtl ? 1 : -1;

  mm.add({ stack: '(max-width: 860px)', wide: '(min-width: 861px)' }, (c) => {
    const stack = c.conditions.stack;
    const s = (n) => $(`.mobile__s[data-s="${n}"]`);
    const feats = $$('.desktop__feat');
    const dev = $('.desktop__phone .mobile__device');

    // entrance: plays while the chapter slides into view, so its first pinned frame is already complete
    const enter = gsap.timeline({ defaults: { ease: 'power2.out' } });
    enter.fromTo(['.desktop__copy > .kicker', '.desktop__copy > .h1', '.desktop__os'],
      { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12 }, 0.15)
      .fromTo('.desktop__floor', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0)
      .set({}, {}, 1);
    ctx.scrub(el, enter, { start: 'top 85%', end: 'top top' });

    gsap.set(s(2), { opacity: 0 });
    gsap.set([s(3), s(4)], { xPercent: -101 * m });
    gsap.set(feats, { opacity: 0, x: stack ? 0 : 40 * m, y: stack ? 16 : 0, scale: 0.94 });

    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    // 0 - .28: the window stands up from the floor, then keeps turning slowly with the scroll
    tl.fromTo('.desktop__win', { rotationX: 70, yPercent: 26, scale: 0.84, opacity: 0.35 },
      { rotationX: 3, yPercent: 0, scale: 1, opacity: 1, duration: 0.24, ease: 'power3.out' }, 0)
      .fromTo('.desktop__win', { rotationY: stack ? 0 : 15 * m }, { rotationY: stack ? 0 : 4 * m, duration: 1 }, 0)
      .fromTo('.desktop__sheen', { xPercent: -45 * m }, { xPercent: 65 * m, duration: 1 }, 0)
      .fromTo('.desktop__glow', { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power1.out' }, 0.04)
      // the phone comes up in front of the window and turns a little with the scroll
      .fromTo('.desktop__phone', { yPercent: 46, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.04)
      .fromTo(dev, { rotationY: -24 * m, rotationX: 8 }, { rotationY: -9 * m, rotationX: 0, duration: 0.2, ease: 'power2.out' }, 0.04)
      .to(dev, { rotationY: 7 * m, duration: 0.76 }, 0.24)
      .fromTo('.desktop__phone .mobile__glare', { xPercent: -34 * m }, { xPercent: 34 * m, duration: 1 }, 0)
      .fromTo('.desktop__chip[data-c="tray"]', { opacity: 0, y: 16, scale: 0.86 }, { opacity: 1, y: 0, scale: 1, duration: 0.06, ease: 'back.out(1.6)' }, 0.3)
      .fromTo('.desktop__chip[data-c="login"]', { opacity: 0, y: 16, scale: 0.86 }, { opacity: 1, y: 0, scale: 1, duration: 0.06, ease: 'back.out(1.6)' }, 0.88);

    // the four points: a list that fills up on wide screens, one caption at a time on phones
    const show = (i, at) => {
      tl.to(feats[i], { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.07, ease: 'back.out(1.5)' }, at);
      if (stack && i > 0) tl.to(feats[i - 1], { opacity: 0, y: -14, duration: 0.04 }, at - 0.03);
    };
    show(0, 0.2);
    // one tap -> connected
    tl.fromTo('.mobile__tap', { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.04 }, 0.28)
      .to('.mobile__tap', { scale: 1.5, opacity: 0, duration: 0.05 }, 0.32)
      .to(s(2), { opacity: 1, duration: 0.05 }, 0.32);
    show(1, 0.4);
    // free profiles
    tl.to(s(3), { xPercent: 0, duration: 0.08, ease: 'power2.inOut' }, 0.52)
      .to([s(1), s(2)], { xPercent: 28 * m, duration: 0.08, ease: 'power2.inOut' }, 0.52);
    show(2, 0.59);
    // settings / routing
    tl.to(s(4), { xPercent: 0, duration: 0.08, ease: 'power2.inOut' }, 0.72)
      .to(s(3), { xPercent: 28 * m, duration: 0.08, ease: 'power2.inOut' }, 0.72);
    show(3, 0.79);
    show(4, 0.9);
    tl.set({}, {}, 1);
    ctx.scrub(el, tl);
  });
}
