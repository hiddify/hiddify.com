// Privacy: statements light up one by one while a clear "lens" travels down real source code
// that is otherwise seen through frosted glass.
import { rtl } from '../i18n.js';
export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  const stage = el.querySelector('.stage');
  const lens = el.querySelector('[data-lens]');
  const lensIn = el.querySelector('[data-lensin]');
  const codes = el.querySelectorAll('[data-code]');
  const lines = [...el.querySelectorAll('[data-lines] li')];
  const foot = el.querySelector('[data-foot]');

  let H = 0, LH = 0, travel = 0, codeShift = 0;
  const measure = () => {
    H = stage.offsetHeight;
    LH = lens.offsetHeight;
    const narrow = stage.offsetWidth <= 820;
    // the lens starts below the top bar (CSS --lens-top), so it has that much less to travel
    const top = lens.offsetTop;
    travel = Math.max(0, (narrow ? H * 0.46 : H * 0.9) - LH - top);
    codeShift = Math.max(0, codes[0].scrollHeight - H * 0.9);
  };
  measure();

  // one proxy value drives lens + both code copies, so they can never drift apart
  const st = { p: 0 };
  const setLens = gsap.quickSetter(lens, 'y', 'px');
  const setIn = gsap.quickSetter(lensIn, 'y', 'px');
  const setCode = [...codes].map((c) => gsap.quickSetter(c, 'y', 'px'));
  const apply = () => {
    const y = st.p * travel;
    setLens(y);
    setIn(-y - lens.offsetTop);
    const c = -st.p * codeShift;
    setCode.forEach((s) => s(c));
  };

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.to(st, { p: 1, duration: 1, onUpdate: apply }, 0);
  const n = lines.length;
  lines.forEach((li, i) => {
    const at = 0.1 + (i * 0.66) / n;
    tl.fromTo(li.querySelector('.on'), { opacity: 0 }, { opacity: 1, duration: 0.09, ease: 'power1.out' }, at);
    tl.fromTo(li, { x: q.mobile ? 0 : (rtl ? -16 : 16) }, { x: 0, duration: 0.12, ease: 'power2.out' }, at);
  });
  tl.fromTo(foot, { opacity: 0.25, y: 14 }, { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.8);
  tl.to({}, { duration: 0.02 }, 0.98);

  ctx.scrub(el, tl, { onRefresh: () => { measure(); apply(); } });
  apply();
}
