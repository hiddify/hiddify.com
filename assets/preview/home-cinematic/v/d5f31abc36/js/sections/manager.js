// Chapter: HiddifyManager. A terminal types the real install command, then opens up into the panel.
import { t } from '../i18n.js';
export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  const $ = (s) => el.querySelector(s);
  const cmdEl = $('.manager__cmd');
  const cmd = cmdEl.dataset.cmd;
  const mm = gsap.matchMedia();

  mm.add({ stack: '(max-width: 860px)', wide: '(min-width: 861px)' }, (c) => {
    const stack = c.conditions.stack;
    const typed = { n: 0 };
    let last = -1;
    const type = () => {
      const n = Math.round(typed.n);
      if (n !== last) { last = n; cmdEl.textContent = cmd.slice(0, n); }
    };
    cmdEl.textContent = '';
    gsap.set('.manager__panel', { opacity: 0 });
    gsap.set('.manager__frame', { scale: stack ? 0.96 : 0.84, transformOrigin: '50% 50%' });

    // entrance: plays while the chapter slides into view, so its first pinned frame is never empty
    const enter = gsap.timeline({ defaults: { ease: 'power2.out' } });
    enter.fromTo('.manager__head', { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.55 }, 0.1)
      .fromTo('.manager__lift', { opacity: 0, yPercent: 16 }, { opacity: 1, yPercent: 0, duration: 0.6 }, 0.3)
      .set({}, {}, 1);
    ctx.scrub(el, enter, { start: 'top 85%', end: 'top top' });

    // The install session plays by itself, on its own clock (not with the scroll), and repeats while the terminal
    // is on screen: the command is typed key by key (people do not type evenly), Enter, the download runs with
    // its percentage, the steps tick off one after another, the panel is ready; a pause, the screen clears, again.
    const lines = [...el.querySelectorAll('[data-l]')];
    const pct = $('[data-pct]'), bar = $('.manager__out .manager__prog i');
    const caret1 = $('.manager__caret'), caret2 = $('.manager__caret--2');
    const dl = { v: 0 };
    let lastPct = -1;
    const auto = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: 'none' } });
    auto.set(lines, { opacity: 0 }, 0).set(bar, { scaleX: 0 }, 0).set(typed, { n: 0, onComplete: type }, 0)
      .call(() => { type(); caret1.classList.remove('is-off'); caret2.classList.remove('is-on'); pct.textContent = '0%'; lastPct = -1; }, null, 0);
    // typing: a small, uneven step per key; a breath at the spaces and before the address
    let at = 0.5, h = 7;
    for (let n = 1; n <= cmd.length; n++) {
      h = (h * 73 + 11) % 97;
      const ch = cmd[n - 1];
      at += 0.034 + (h / 97) * 0.05 + (ch === ' ' ? 0.11 : 0) + (cmd.slice(n - 1, n + 4) === 'https' ? 0.16 : 0);
      auto.set(typed, { n }, at).call(type, null, at);
    }
    at += 0.45;                                                     // Enter
    auto.call(() => { caret1.classList.add('is-off'); }, null, at)
      .set(lines[0], { opacity: 1 }, at + 0.12).set(lines[1], { opacity: 1 }, at + 0.12)
      .fromTo(dl, { v: 0 }, { v: 1, duration: 1.5, ease: 'power1.inOut', onUpdate() {
        const p = Math.round(dl.v * 100);
        gsap.set(bar, { scaleX: dl.v });
        if (p !== lastPct) { lastPct = p; pct.textContent = p + '%'; }
      } }, at + 0.2);
    at += 1.85;
    [2, 3, 4].forEach((i, n) => auto.fromTo(lines[i], { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.18, ease: 'power2.out' }, at + n * 0.42));
    at += 3 * 0.42 + 0.15;
    auto.fromTo(lines[5], { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, at)
      .set(lines[6], { opacity: 1 }, at + 0.45).call(() => caret2.classList.add('is-on'), null, at + 0.45)
      .addLabel('done', at + 0.5)
      .to('.manager__tbody', { opacity: 0, duration: 0.35, ease: 'power1.in' }, at + 3.6)       // hold, then clear
      .set('.manager__tbody', { opacity: 1 }, at + 4.05);
    // runs only while the terminal is what the reader sees; past that point it rests on the finished session
    let seen = false, inView = false, frozen = false;
    const rest = () => { auto.pause(); auto.seek('done'); type(); caret1.classList.add('is-off'); caret2.classList.add('is-on'); pct.textContent = '100%'; gsap.set(bar, { scaleX: 1 }); gsap.set('.manager__tbody', { opacity: 1 }); };
    const sync = () => {
      if (!seen) return;
      if (q.reduced || frozen) { rest(); return; }
      if (inView) auto.play(); else auto.pause();
    };
    const io = new IntersectionObserver((es) => {
      inView = es.some((e) => e.isIntersecting);
      if (inView) seen = true;
      sync();
    }, { rootMargin: '-30% 0px -30% 0px' });
    io.observe(el.querySelector('.stage'));

    const tl = gsap.timeline({ defaults: { ease: 'none' },
      // the reader scrolled on before the typing ended: the terminal must not open on half a command
      onUpdate() {
        const p = tl.progress(), f = p > 0.38;
        if (f !== frozen) { frozen = f; if (f) seen = true; sync(); }
        // Scrolling on before the session has finished pushes it forward: the further the scroll, the further
        // the typing / install must already be, so it is complete just before the terminal opens into the panel.
        // (it never pulls the session back, and it leaves a session that is already ahead alone)
        if (!f && seen && !q.reduced && p > 0.02) {
          const need = Math.min(1, (p - 0.02) / 0.3) * auto.labels.done;
          const cycle = auto.duration(), total = auto.totalTime(), base = Math.floor(total / cycle) * cycle;
          if (total - base < need) auto.totalTime(base + need, false);
        }
      } });
    // the terminal opens up into the panel; a light sweeps over it
    tl.to('.manager__frame', { scale: 1, duration: 0.16, ease: 'power2.inOut' }, 0.43)
      .to('.manager__term', { opacity: 0, duration: 0.08 }, 0.49)
      .to('.manager__panel', { opacity: 1, duration: 0.08 }, 0.47)
      .fromTo('.manager__glow', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.16 }, 0.43)
      .fromTo('.manager__sweep', { xPercent: -130, opacity: 1 }, { xPercent: 230, duration: 0.2, ease: 'power1.inOut' }, 0.5);

    // fragments fly in around the panel
    ['server', 'users', 'tg', 'backup'].forEach((b, i) => {
      tl.fromTo(`.manager__bit[data-b="${b}"]`, { opacity: 0, scale: 0.8, y: 26 },
        { opacity: 1, scale: 1, y: 0, duration: 0.06, ease: 'back.out(1.7)' }, 0.62 + i * 0.055);
    });
    tl.fromTo('.manager__phone', { opacity: 0, yPercent: 40, rotation: -10 }, { opacity: 1, yPercent: 0, rotation: -4, duration: 0.1, ease: 'power2.out' }, 0.82)
      .fromTo('.manager__bit[data-b="phone"]', { opacity: 0, scale: 0.8, y: 26 }, { opacity: 1, scale: 1, y: 0, duration: 0.06, ease: 'back.out(1.7)' }, 0.9)
      .set({}, {}, 1);
    ctx.scrub(el, tl);
    return () => { io.disconnect(); auto.kill(); cmdEl.textContent = cmd; gsap.set(lines, { clearProps: 'all' }); };
  });

  // copy the real command
  const copy = $('[data-copy]'), copyT = $('[data-copy-t]');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(cmd); } catch (e) { return; }
    copy.classList.add('is-done'); copyT.textContent = t('js.copied');
    setTimeout(() => { copy.classList.remove('is-done'); copyT.textContent = t('js.copy'); }, 1800);
  });

  const caret = $('.manager__caret');
  if (q.reduced) caret.style.animation = 'none';
  ctx.visible(el, (on) => { if (!q.reduced) caret.style.animationPlayState = on ? 'running' : 'paused'; });
}
