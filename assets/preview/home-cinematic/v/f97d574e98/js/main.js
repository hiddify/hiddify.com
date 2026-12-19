// Entry point. One rAF (gsap.ticker) drives Lenis, ScrollTrigger and every section.
import { detect } from './quality.js';
import { t, isFa, digits } from './i18n.js';
import { osOrder } from './os.js';

const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);
// Section heights are svh based and nothing pins, so late fonts / images never move a trigger:
// refresh only on resize (a global refresh resets the scroll position for a moment, which fights Lenis).
ScrollTrigger.config({ autoRefreshEvents: 'DOMContentLoaded,resize' });

const q = detect();
const root = document.documentElement;
root.classList.add('tier-' + q.tier);
root.classList.toggle('rm', q.reduced);
root.classList.toggle('lite', q.lite);
root.classList.toggle('no-webgl', !q.webgl);
root.classList.toggle('is-touch', q.touch);

// ---- smooth scroll: Lenis on pointer devices, native on touch / reduced motion
let lenis = null;
if (Lenis && !q.touch && !q.reduced) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ---- light mode: sections register what they can switch to its cheap version at run time
const liteHooks = [];
function goLite() {
  if (q.lite || q.liteLocked) return;
  q.lite = true; q.tier = 'low'; q.dpr = Math.min(q.dpr, 1.25);
  root.classList.add('lite');
  root.classList.replace('tier-high', 'tier-low'); root.classList.replace('tier-mid', 'tier-low');
  try { localStorage.setItem('hd-lite2', String(Date.now())); } catch (e) { /* private mode */ }
  liteHooks.forEach((fn) => { try { fn(); } catch (err) { console.warn('[lite]', err); } });
}

const ctx = {
  gsap, ScrollTrigger, q, lenis, goLite,
  /** Run fn when the page switches to light mode (never called if it started in it). */
  onLite(fn) { liteHooks.push(fn); },
  /** Scrub a timeline over the whole length of a `.sec` (sticky stage, no pin). */
  scrub(el, tl, opts = {}) {
    return ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      // Lenis already eases the scroll position; a second smoothing on top only adds lag
      scrub: q.reduced || lenis ? true : (opts.smooth ?? 0.35),
      animation: tl, invalidateOnRefresh: true, ...opts,
    });
  },
  /** Run cb(true/false) when el enters / leaves the viewport (pause loops, renderers). */
  visible(el, cb, margin = '10% 0px') {
    const io = new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { rootMargin: margin });
    io.observe(el);
    return io;
  },
  lock(on) {
    root.classList.toggle('is-locked', on);
    if (lenis) on ? lenis.stop() : lenis.start();
  },
  scrollTo(y, opts = {}) {
    if (lenis) lenis.scrollTo(y, { duration: 1.6, ...opts });
    else scrollTo({ top: typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY, behavior: q.reduced ? 'auto' : 'smooth' });
  },
};
// the intro (or its absence) resolves this; the hero waits for it to play its entrance
ctx.introDone = new Promise((res) => {
  ctx.finishIntro = () => {
    root.classList.add('intro-seen');
    try { sessionStorage.setItem('hd-intro', '1'); } catch (e) { /* private mode */ }
    res();
  };
});
if (!document.querySelector('[data-sec="intro"]')) ctx.finishIntro();
window.__hd = ctx; // for tests

// ---- the measurement: frames drawn while the page is being scrolled, compared with the rate THIS browser
// draws at when nothing is hard (its base interval). A phone in Low Power Mode draws at a steady 30 fps:
// that is a rate cap, not a slow device, and must not switch the page to light mode. So a frame counts as
// slow only when it takes much longer than the base, and a run of slow frames that all sit on exactly twice
// the base (the cap coming on mid-visit) raises the base instead.
// Light mode when 12 of the last 40 scroll frames were slow. A tab coming back from the background is ignored.
if (!q.lite && !q.liteLocked && !q.reduced) {
  const RATES = [8.33, 11.11, 16.67, 33.33];           // 120, 90, 60, 30 Hz
  const ring = new Int8Array(120).fill(-1), hits = [0, 0, 0, 0];
  let ri = 0, base = 0;
  const win = new Uint8Array(40), cap = new Uint8Array(40);
  let n = 0, slow = 0, capped = 0, lastT = 0, lastY = -1, seen = 0;
  const reset = () => { win.fill(0); cap.fill(0); n = slow = capped = seen = 0; };
  const watch = (t) => {
    if (q.lite) return;
    const y = scrollY, dt = t - lastT;
    lastT = t;
    if (dt > 4 && dt < 250) {
      // the base: the fastest rate that makes up at least 30 % of the last 120 frames (2 to 4 seconds)
      const i = RATES.findIndex((r) => Math.abs(dt - r) < r * 0.2);
      if (ring[ri] >= 0) hits[ring[ri]]--;
      ring[ri] = i; if (i >= 0) hits[i]++;
      ri = (ri + 1) % 120;
      const b = hits.findIndex((h) => h >= 36);
      if (b >= 0 && RATES[b] !== base) { base = RATES[b]; reset(); }
      if (base && y !== lastY && root.classList.contains('intro-seen')) {
        const s = dt > Math.max(28, base * 1.7 + 4) ? 1 : 0;
        const c = s && Math.abs(dt - base * 2) < base * 0.5 ? 1 : 0;      // on (about) twice the base: a cap
        slow += s - win[n]; capped += c - cap[n]; win[n] = s; cap[n] = c; n = (n + 1) % 40; seen++;
        if (seen >= 40 && slow >= 12) {
          if (capped >= slow * 0.6) reset();     // sitting on twice the base: a rate cap coming on, not the device's fault
          else { goLite(); return; }
        }
      }
    }
    lastY = y;
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
}

// ---- sections: each is js/sections/<id>.js exporting default init(ctx, el)
const secs = [...document.querySelectorAll('main > [data-sec]')];
const started = new Set();
const tries = {};
async function start(el) {
  const id = el.dataset.sec;
  if (started.has(id)) return;
  started.add(id);
  tries[id] = (tries[id] || 0) + 1;
  try {
    // a retry asks for a fresh copy of the chapter's own file (a browser keeps a failed module import and fails
    // again on the same address); the files it imports keep their addresses
    const m = await import(`./sections/${id}.js${tries[id] > 1 ? '?r=' + tries[id] : ''}`);
    await m.default(ctx, el);
    el.classList.add('is-ready');
    // a section that starts when the page is already scrolled must show its current progress at once
    ScrollTrigger.getAll().forEach((t) => {
      if (!t.trigger || !el.contains(t.trigger)) return;
      t.refresh();
    });
    ScrollTrigger.update();
    // no global ScrollTrigger.refresh() here: sections never pin, so nothing above or below moves,
    // and a refresh while Lenis is animating makes the page jump
  } catch (err) {
    console.error('[section ' + id + ']', err);
    // a module that did not arrive (a flaky network) gets another chance when the chapter comes near again
    if (tries[id] < 3) { started.delete(id); setTimeout(() => lazy.observe(el), 1500); } else el.classList.add('is-failed');
  }
}
const eager = new Set(['intro', 'hero']);
const lazy = new IntersectionObserver((es) => {
  es.forEach((e) => { if (e.isIntersecting) { lazy.unobserve(e.target); start(e.target); } });
}, { rootMargin: '150% 0px' });
secs.forEach((el) => (eager.has(el.dataset.sec) ? start(el) : lazy.observe(el)));
// fetch the code of every chapter once the page has loaded and is idle, so a chapter is ready when the reader gets
// there, even on a slow network where a late fetch left it unarranged. A plain fetch only warms the HTTP cache: a
// failed one is not remembered by the module loader (a modulepreload would be, and cost the chapter a try).
// Not with Save-Data / the light mode.
const preloadChapters = () => {
  if (q.lite || (navigator.connection && navigator.connection.saveData)) return;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
  idle(() => secs.forEach((el) => {
    if (eager.has(el.dataset.sec) || started.has(el.dataset.sec)) return;
    fetch(new URL(`./sections/${el.dataset.sec}.js`, import.meta.url)).catch(() => {});
  }), { timeout: 4000 });
};
// the cross chapter shows the visitor's own system first; mark it now, so the device on screen before the chapter's
// script arrives is the same one the script will start with
{
  const lead = document.querySelector(`#cross [data-item][data-key="${osOrder()[0]}"]`);
  if (lead) lead.classList.add('is-lead');
}
if (document.readyState === 'complete') preloadChapters(); else addEventListener('load', preloadChapters, { once: true });

// ---- sections whose height follows their content (stats, the ending): when one of them grows or shrinks after
// the page has started (late numbers, a font arriving, an answer opened), every chapter below it moves, and the
// scroll stories of those chapters would run early or late. Measure each trigger again, one by one (a global
// ScrollTrigger.refresh() resets the scroll position for a moment and fights Lenis; this does not).
{
  let pageH = document.documentElement.scrollHeight, timer = 0;
  const remeasure = () => {
    const h = document.documentElement.scrollHeight;
    if (h === pageH) return;
    pageH = h;
    ScrollTrigger.getAll().forEach((t) => t.refresh());
    ScrollTrigger.update();
  };
  const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(remeasure, 120); });
  secs.filter((s) => s.classList.contains('sec--flow')).forEach((s) => ro.observe(s));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(remeasure, 60));
}

// ---- top bar tone + chapter rail
const top = document.getElementById('top');
const rail = document.getElementById('rail');
const chapters = secs.filter((s) => s.dataset.title);
rail.innerHTML = chapters.map((s) => `<a href="#${s.id}"><span>${s.dataset.title}</span><i class="sr">${s.dataset.title}</i></a>`).join('');
const dots = [...rail.children];
function tone() {
  const y = scrollY;
  const probe = y + innerHeight * 0.5;
  let cur = chapters[0];
  for (const s of chapters) if (s.offsetTop <= probe) cur = s;
  dots.forEach((d, i) => d.setAttribute('aria-current', chapters[i] === cur));
  // a section may override its tone while it animates (data-tone-now)
  let head = secs[0];
  for (let i = secs.length - 1; i >= 0; i--) if (secs[i].offsetTop <= y + 32) { head = secs[i]; break; }
  const t = (el) => el.dataset.toneNow || (el.dataset.theme === 'dark' ? 'dark' : 'light');
  top.dataset.tone = t(head);
  rail.dataset.tone = t(cur);
  top.classList.toggle('is-solid', y > 40);
}
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: tone, onRefresh: tone });
ctx.tone = tone;
tone();

// ---- site menu sheet (small screens)
let fitBar = () => {};
const burger = top.querySelector('.top__burger');
const menu = document.getElementById('menu');
function setMenu(on) {
  root.classList.toggle('menu-open', on);
  burger.setAttribute('aria-expanded', on);
  burger.setAttribute('aria-label', on ? t('js.menu.close') : t('js.menu.open'));
  menu.setAttribute('aria-hidden', !on);
  ctx.lock(on);
  if (!on) fitBar();
}
burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false); });
matchMedia('(min-width:1181px)').addEventListener('change', (e) => { if (e.matches && root.classList.contains('menu-open') && !root.classList.contains('bar-compact')) setMenu(false); });

// ---- text size: the آ− / آ+ buttons change the root font size in steps (kept for the next visit).
// Everything sized in rem follows; the page is then measured again as after a window resize.
{
  // when the bar's row overflows, it switches to the compact (menu button) form
  fitBar = () => {
    root.classList.remove('bar-compact');
    if (top.scrollWidth > top.clientWidth + 1) root.classList.add('bar-compact');
    else if (root.classList.contains('menu-open') && matchMedia('(min-width:1181px)').matches) setMenu(false);
  };
  fitBar();
  addEventListener('resize', () => { if (!root.classList.contains('menu-open')) fitBar(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBar);
  const STEPS = [90, 100, 110, 120, 130];
  const btns = [...document.querySelectorAll('[data-fs]')];
  let at = STEPS.indexOf(Math.round(parseFloat(root.style.fontSize) || 100));
  if (at < 0) at = 1;
  const paint = () => btns.forEach((b) => { b.disabled = Number(b.dataset.fs) < 0 ? at === 0 : at === STEPS.length - 1; });
  paint();
  const setSize = (to) => {
    at = to;
    root.style.fontSize = STEPS[at] === 100 ? '' : STEPS[at] + '%';
    try { localStorage.setItem('hd-fs', String(STEPS[at])); } catch (e) { /* private mode */ }
    paint();
    if (!root.classList.contains('menu-open')) fitBar();
    dispatchEvent(new Event('resize'));
  };
  btns.forEach((b) => b.addEventListener('click', () => setSize(Math.min(STEPS.length - 1, Math.max(0, at + Number(b.dataset.fs))))));
  // the single button of the compact bar walks through the sizes: bigger, bigger, ..., then back to the smallest
  document.querySelectorAll('[data-fs-cycle]').forEach((b) => b.addEventListener('click', () => setSize((at + 1) % STEPS.length)));
}

// ---- GitHub stars of the whole organisation (the same badge the docs pages show), in the bar and the menu sheet.
// Read once per visit; if the badge cannot be read the pill simply shows the GitHub mark.
{
  const show = (v) => {
    const m = String(v).toUpperCase().replace(/,/g, '').match(/^([\d.]+)\s*([KM])?$/);
    if (!m) return;
    const txt = isFa ? digits(m[1]).replace('.', '٫') + (m[2] ? ' ' + { K: t('js.unit.K'), M: t('js.unit.M') }[m[2]] : '') : m[1] + (m[2] || '');
    document.querySelectorAll('[data-stars]').forEach((b) => { b.textContent = txt; b.parentNode.hidden = false; });
    fitBar();
  };
  let saved = '';
  try { saved = sessionStorage.getItem('hd-stars') || ''; } catch (e) { /* private mode */ }
  if (saved) show(saved);
  else fetch('https://img.shields.io/github/stars/hiddify?style=flat-square&label=', { mode: 'cors' })
    .then((r) => (r.ok ? r.text() : Promise.reject()))
    .then((svg) => {
      const tx = [...new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('text')].pop();
      const v = tx && tx.textContent.trim();
      if (!v) return;
      try { sessionStorage.setItem('hd-stars', v); } catch (e) { /* private mode */ }
      show(v);
    }).catch(() => {});
}

// ---- download lists (Linux, macOS): a download button marked data-dl="linux|mac" opens its dialog
// (without the script the button stays a plain link to one file)
document.querySelectorAll('dialog.ldl').forEach((dlg) => {
  if (!dlg.showModal) return;
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });   // backdrop / close
  dlg.addEventListener('close', () => ctx.lock(false));
  const btn = dlg.querySelector('[data-copy-btn]'), txt = dlg.querySelector('[data-copy-t]');
  if (btn) btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(dlg.querySelector('[data-copy-cmd]').textContent); } catch (e) { return; }
    btn.classList.add('is-done'); txt.textContent = t('js.copied');
    setTimeout(() => { btn.classList.remove('is-done'); txt.textContent = t('js.copy'); }, 1800);
  });
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-dl]');
  if (!a || e.metaKey || e.ctrlKey) return;
  const dlg = document.getElementById(a.dataset.dl + '-dl');
  if (!dlg || !dlg.showModal) return;
  e.preventDefault();
  dlg.showModal(); ctx.lock(true);
});

// ---- the download box: the visitor's own platform first and marked. Done at page start (not when the ending
// chapter starts), so the page's height is final before anyone jumps there.
{
  const ua = navigator.userAgent;
  const p = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) ? 'ios' : /Windows/i.test(ua) ? 'windows'
    : /Mac/i.test(ua) ? 'macos' : /Linux/i.test(ua) ? 'linux' : '';
  const mainBtn = document.querySelector(`[data-os] [data-p="${p}"]`);
  if (mainBtn) { mainBtn.classList.add('is-main'); mainBtn.parentNode.prepend(mainBtn); }
}

// ---- links to a place in this page (#id)
// The target's chapter is started first, the place is measured, and after the scroll has come to rest it is
// measured again: chapters that start on the way, or a late change of height, must not leave the page short of it.
let going = 0;
// A chapter with data-at (0..1) is entered that far into its scroll story: the app chapter (0.28) opens where its
// devices and its first point are shown, not on its empty first frame (the top bar's «دریافت», the rail, #desktop).
async function goTo(t) {
  const my = ++going;
  if (root.classList.contains('menu-open')) setMenu(false);
  const sec = t.closest('main > [data-sec]');
  if (sec && !started.has(sec.dataset.sec)) { lazy.unobserve(sec); await start(sec); }
  if (my !== going) return;
  // (a block inside a chapter stops a little below the top bar; a chapter itself goes right to the top)
  const want = () => {
    const at = Math.min(1, Math.max(0, Number(t.dataset.at) || 0));
    if (at) {
      // the chapter's own scroll story (start 'top top'): its measured range, the one its animation follows
      const st = ScrollTrigger.getAll().find((s) => s.trigger === t && s.vars.start === 'top top');
      if (st) return Math.round(st.start + at * (st.end - st.start));
    }
    const gap = t.classList.contains('sec') ? 0 : top.offsetHeight + 16;
    return Math.max(0, Math.round(t.getBoundingClientRect().top + scrollY) - gap) + Number(t.dataset.anchor || 0) * innerHeight;
  };
  const y = want();
  if (lenis) ctx.scrollTo(y);
  else {
    // touch devices scroll natively: a very long smooth scroll can be cut short (iOS), so the page jumps to
    // within a screen of the place and glides only the last part
    const far = y - scrollY;
    if (Math.abs(far) > innerHeight * 1.5) scrollTo(0, y - Math.sign(far) * innerHeight * 0.7);
    scrollTo({ top: y, behavior: q.reduced ? 'auto' : 'smooth' });
  }
  // the visitor takes over -> no correction
  let mine = true;
  const stop = () => { mine = false; };
  addEventListener('touchstart', stop, { once: true, passive: true });
  addEventListener('wheel', stop, { once: true, passive: true });
  let last = -1, still = 0, n = 0;
  const iv = setInterval(() => {
    n++;
    still = scrollY === last ? still + 1 : 0;
    last = scrollY;
    if (my !== going || !mine) { clearInterval(iv); return; }
    if (still < 3 && n < 60) return;
    clearInterval(iv);
    removeEventListener('touchstart', stop); removeEventListener('wheel', stop);
    const y2 = want();
    if (Math.abs(y2 - scrollY) > (t.dataset.at ? 1 : 6)) { if (lenis) lenis.scrollTo(y2, { immediate: true, force: true }); else scrollTo(0, y2); }
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  }, 100);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const t = document.getElementById(a.getAttribute('href').slice(1));
  if (!t) return;
  e.preventDefault();
  goTo(t);
});
// a link that arrives with a place (…#download) goes there once the intro has handed the page over
ctx.introDone.then(() => {
  const t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (t) setTimeout(() => goTo(t), 300);
});
