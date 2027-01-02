// Special features of the mobile app as stacking cards.
// The stacking is CSS (position: sticky). This script only gives depth: while the next card slides up over
// a card, that card moves back a little and a soft shade falls on it. Transform and opacity only, scrubbed.
export default async function init(ctx, el) {
  const { gsap, ScrollTrigger, q } = ctx;
  const cards = [...el.querySelectorAll('.features__card')];
  cards.forEach((card, i) => {
    const inner = card.querySelector('.features__in');
    const shade = document.createElement('i');
    shade.className = 'features__shade';
    inner.appendChild(shade);
    const next = cards[i + 1];
    if (!next) return;
    const tl = gsap.timeline({ defaults: { ease: 'none' } })
      .to(inner, { scale: 0.93, yPercent: -2.5 }, 0)
      .to(shade, { opacity: 0.09 }, 0);
    ScrollTrigger.create({
      trigger: next,
      // from the moment the next card enters at the bottom until it has landed on this one
      start: 'top bottom',
      end: () => `top ${Math.round(parseFloat(getComputedStyle(next).top)) || 0}px`,
      scrub: q.reduced || ctx.lenis ? true : 0.25,
      animation: tl,
      invalidateOnRefresh: true,
    });
  });
}
