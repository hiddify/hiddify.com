// Chapter: Hiddify on phones. The dark curtain of the 3D core lifts, one device rises into the light,
// real screens page inside it and labels fly out. Transform / opacity only.
export default async function init(ctx, el) {
  const { gsap } = ctx;
  const $ = (s) => el.querySelector(s);
  const $$ = (s) => [...el.querySelectorAll(s)];
  const mm = gsap.matchMedia();

  mm.add({ solo: '(max-width: 640px)', wide: '(min-width: 641px)' }, (c) => {
    const solo = c.conditions.solo;
    const dev = $('.mobile__device');
    const s = (n) => $(`.mobile__s[data-s="${n}"]`);
    const tags = $$('.mobile__tag');
    const rings = $$('.mobile__pulse i');
    const tl = gsap.timeline({ defaults: { ease: 'none' } });

    gsap.set(s(2), { opacity: 0 });
    gsap.set([s(3), s(4)], { xPercent: -101 });
    gsap.set(tags, { opacity: 0, scale: 0.86, x: (i, t) => (solo ? 0 : t.dataset.side === 'r' ? -60 : 60), y: solo ? 18 : 0 });
    gsap.set(rings, { opacity: 0, scale: 0.55 });

    // 0 - .2: the night lifts like a curtain (no grey wash), the phone comes up out of the dark
    // (the curtain is tied to the chapter ENTERING the screen, not to its pinned scroll: it has lifted by the
    // time the stage is in place, so there is never a whole screen of black between the core and this chapter)
    gsap.fromTo('.mobile__night', { yPercent: 0 }, { yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 30%', scrub: true } });
    tl.fromTo('.mobile__head', { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, 0)
      .fromTo('.mobile__rig', { yPercent: 42, scale: 0.84 }, { yPercent: 0, scale: 1, duration: 0.2, ease: 'power2.out' }, 0)
      .fromTo(dev, { rotationY: -26, rotationX: 10 }, { rotationY: -8, rotationX: 0, duration: 0.2, ease: 'power2.out' }, 0)
      .fromTo('.mobile__halo', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'power1.out' }, 0.05)
      // the whole scene: a slow continuous turn so light and shadow travel with the scroll
      .to(dev, { rotationY: 8, duration: 0.8 }, 0.2)
      .fromTo('.mobile__glare', { xPercent: -34 }, { xPercent: 34, duration: 1 }, 0)
      .fromTo('.mobile__shadow', { xPercent: 12 }, { xPercent: -12, duration: 1 }, 0)
      .fromTo('.mobile__halo', { rotation: 0 }, { rotation: 50, duration: 0.8 }, 0.2);

    const show = (i, at) => {
      tl.to(tags[i], { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.07, ease: 'back.out(1.5)' }, at);
      if (solo && i > 0) tl.to(tags[i - 1], { opacity: 0, y: -14, duration: 0.04 }, at - 0.03);
    };

    // .22 - .4: one tap -> connected, and a ring of light leaves the phone
    show(0, 0.2);
    tl.fromTo('.mobile__tap', { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.04 }, 0.27)
      .to('.mobile__tap', { scale: 1.5, opacity: 0, duration: 0.05 }, 0.31)
      .to(s(2), { opacity: 1, duration: 0.05 }, 0.31);
    rings.forEach((r, i) => {
      tl.to(r, { opacity: 0.9, duration: 0.02 }, 0.315 + i * 0.035)
        .to(r, { scale: 1.75, duration: 0.16, ease: 'power2.out' }, 0.315 + i * 0.035)
        .to(r, { opacity: 0, duration: 0.11, ease: 'power1.in' }, 0.365 + i * 0.035);
    });
    show(1, 0.4);
    // .52: free profiles sheet
    tl.to(s(3), { xPercent: 0, duration: 0.08, ease: 'power2.inOut' }, 0.52)
      .to([s(1), s(2)], { xPercent: 28, duration: 0.08, ease: 'power2.inOut' }, 0.52);
    show(2, 0.59);
    // .72: settings / routing
    tl.to(s(4), { xPercent: 0, duration: 0.08, ease: 'power2.inOut' }, 0.72)
      .to(s(3), { xPercent: 28, duration: 0.08, ease: 'power2.inOut' }, 0.72);
    show(3, 0.79);
    tl.set({}, {}, 1);

    // the top bar turns light once the curtain has passed it
    let tone = '';
    const setTone = () => {
      const t = 'light';                       // the curtain has gone when the stage reaches the top
      if (t !== tone) { tone = t; el.dataset.toneNow = t; ctx.tone && ctx.tone(); }
    };
    tl.eventCallback('onUpdate', setTone);
    ctx.scrub(el, tl, { onRefresh: setTone });
  });
}
