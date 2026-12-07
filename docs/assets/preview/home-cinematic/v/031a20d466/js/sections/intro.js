// Intro: the page opens pure white (CSS alone). The Hiddify mark appears softly in the middle of the screen,
// rests a moment, then fades away just as softly, and the homepage shows as it goes.
//   0.2 - 1.6  the mark fades in
//   1.6 - 2.3  it rests
//   2.3 - 3.9  the mark and the white fade out together; the homepage appears under them
// Opacity only (the compositor does it), so it is smooth on every device and needs no WebGL or video.
// Reduced motion: the same, shorter. Skip: Escape, or a tap / click anywhere.
export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  const root = document.documentElement;
  if (root.classList.contains('intro-seen')) { el.remove(); ctx.finishIntro(); return; }
  el.classList.add('is-running');
  ctx.lock(true);
  scrollTo(0, 0);

  const white = el.querySelector('.intro__white');
  const mark = el.querySelector('.intro__logo');
  const size = () => el.style.setProperty('--intro-l', Math.min(Math.max(innerWidth * 0.3, 150), innerHeight * 0.34, 340) + 'px');
  size();
  addEventListener('resize', size);

  let ended = false, handed = false;
  // from the hand-over on the page is the visitor's: the fading layer lets taps through (it used to swallow a tap
  // on the top bar for about two seconds) and the scroll lock is released
  const handOver = () => { if (!handed) { handed = true; el.style.pointerEvents = 'none'; ctx.lock(false); ctx.finishIntro(); } };
  function end() {
    if (ended) return;
    ended = true;
    removeEventListener('resize', size);
    removeEventListener('keydown', onKey);
    el.remove();
    ctx.lock(false);
    handOver();
  }
  const k = q.reduced ? 0.45 : 1;                       // reduced motion: the same fades, much shorter
  const IN = 0.2 * k, REST = IN + 1.4 * k, OUT = REST + 0.7 * k, END = OUT + 1.6 * k;
  const tl = gsap.timeline({ onComplete: end })
    .fromTo(mark, { opacity: 0 }, { opacity: 1, duration: REST - IN, ease: 'sine.inOut' }, IN)
    // the mark and the white leave together, so the page appears exactly as the mark disappears
    .add(handOver, OUT)
    .to(mark, { opacity: 0, duration: END - OUT, ease: 'sine.inOut' }, OUT)
    .to(white, { opacity: 0, duration: END - OUT, ease: 'sine.inOut' }, OUT);

  function finish() {                                   // skip: a quick, clean cross-fade to the page
    if (ended || handed) return;
    tl.kill();
    handOver();
    gsap.to(el, { opacity: 0, duration: 0.4, ease: 'power1.out', onComplete: end });
  }
  const onKey = (e) => { if (e.key === 'Escape') finish(); };
  addEventListener('keydown', onKey);
  el.addEventListener('pointerdown', finish);
  window.__intro = { mode: 'logo', timeline: tl };
}
