// Close-up of the hero phone at given hero scroll fractions.
//   node tools/phone-shot.mjs <name> <viewport d|m|...> <fraction...> [--q=query] [--wait=ms] [--full]
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const VP = { xl: [1920, 1080, 1, false], d: [1440, 900, 2, false], l: [1280, 720, 2, false], t: [1024, 768, 2, true], tp: [768, 1024, 2, true], m: [390, 844, 3, true], a: [360, 800, 3, true] };
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [name, vpk, ...fr] = args.filter((a) => !a.startsWith('--'));
const [w, h, dsf, touch] = VP[vpk];
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch })).newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(PAGE + '?' + (flags.q || 'nointro'), { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(700);
let i = 0;
for (const f of fr) {
  await p.evaluate((f) => {
    const el = document.getElementById('hero');
    const y = el.offsetTop + Number(f) * (el.offsetHeight - innerHeight);
    if (window.__hd && window.__hd.lenis) window.__hd.lenis.scrollTo(y, { immediate: true, force: true });
    scrollTo(0, y);
  }, f);
  await p.waitForTimeout(Number(flags.wait || 1300));
  const file = `/home/dev/hiddify.com/.cache/home-cinematic/shots/${name}-${vpk}-${i++}.png`;
  if (flags.full) await p.screenshot({ path: file });
  else {
    const r = await p.evaluate(() => { const b = document.querySelector('.hero__phone .ph').getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
    const pad = 14;
    await p.screenshot({ path: file, clip: { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: Math.min(w, r.width + pad * 2), height: Math.min(h - Math.max(0, r.y - pad), r.height + pad * 2) } });
    console.log(file, f, JSON.stringify({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vw: w, vh: h }));
  }
}
console.log('scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth), 'viewport', w);
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
