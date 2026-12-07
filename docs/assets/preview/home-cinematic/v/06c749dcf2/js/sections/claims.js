// Slogans: every row is laid out twice over (so it never runs out) and glides sideways with the scroll,
// neighbouring rows in opposite directions. Transform only, scrubbed; still under reduced motion.
export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  el.querySelectorAll('.claims__row').forEach((row) => {
    row.innerHTML += row.innerHTML + row.innerHTML;          // three copies: enough for the widest screen
    row.querySelectorAll('li').forEach((li, i) => { if (i >= row.children.length / 3) li.setAttribute('aria-hidden', 'true'); });
    const dir = Number(row.dataset.dir);
    // start in the middle copy; travel a third of a copy over the section's pass through the screen
    const from = dir > 0 ? -38 : -28, to = dir > 0 ? -28 : -38;
    gsap.set(row, { xPercent: (from + to) / 2 });
    if (q.reduced) return;
    gsap.fromTo(row, { xPercent: from }, { xPercent: to, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: ctx.lenis ? true : 0.3 } });
  });
}
