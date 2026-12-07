// Flat, full-size capture of the hero dashboard window in several scroll states.
//   node tools/dash-shot.mjs <name> <d|m> <heroFraction...> [--q=query]
// d = wide layout (1440x900 viewport), m = compact layout (700x900 viewport, data-layout="v")
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [name, mode, ...fr] = args.filter((a) => !a.startsWith('--'));
const vp = mode === 'm' ? { width: 700, height: 900 } : { width: 1440, height: 900 };
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: vp, deviceScaleFactor: 1 })).newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(PAGE + '?' + (flags.q || 'nointro'), { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(700);
let i = 0;
for (const f of fr) {
  await p.evaluate((f) => {
    for (const s of ['.hero__dash', '.hero__world']) document.querySelector(s).style.removeProperty('transform');
    const el = document.getElementById('hero'); const y = el.offsetTop + Number(f) * (el.offsetHeight - innerHeight);
    if (window.__hd.lenis) window.__hd.lenis.scrollTo(y, { immediate: true, force: true });
    scrollTo(0, y);
  }, f);
  await p.waitForTimeout(1500);
  const info = await p.evaluate(() => {
    const d = document.querySelector('.hero__dash'), w = document.querySelector('.hero__world'), win = d.firstElementChild;
    w.style.setProperty('transform', 'none', 'important');
    d.style.cssText += ';position:fixed!important;left:0!important;top:0!important;transform:none!important;z-index:9999;opacity:1!important';
    document.querySelector('.hero__phone').style.visibility = 'hidden';
    document.querySelectorAll('.top,.rail,.hero__caps,.hero__head,.hero__links,.hero__fx,.hero__tag').forEach((n) => { n.style.display = 'none'; });
    // anything overflowing its box inside the window?
    const bad = [];
    const wr = win.getBoundingClientRect();
    win.querySelectorAll('*').forEach((n) => {
      if (n.closest('svg') && n.tagName !== 'svg') return;
      const r = n.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (r.right > wr.right + 0.5 || r.left < wr.left - 0.5 || r.bottom > wr.bottom + 0.5) bad.push(`${n.className && n.className.baseVal !== undefined ? n.className.baseVal : n.className}: out of window`);
      if (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflow !== 'visible' && n.children.length === 0) bad.push(`${n.className}: text clipped (${n.textContent.trim().slice(0, 24)})`);
    });
    return { w: win.offsetWidth, h: win.offsetHeight, bad: [...new Set(bad)].slice(0, 12) };
  });
  const file = `/home/dev/hiddify.com/.cache/home-cinematic/shots/${name}-${mode}-${i++}.png`;
  await p.screenshot({ path: file, clip: { x: 0, y: 0, width: Math.min(info.w, vp.width), height: Math.min(info.h, vp.height) } });
  console.log(file, f, JSON.stringify(info));
  await p.evaluate(() => { const d = document.querySelector('.hero__dash'); d.style.position = ''; d.style.left = ''; d.style.top = ''; d.style.zIndex = ''; d.style.removeProperty('transform'); d.style.removeProperty('opacity'); });
}
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
