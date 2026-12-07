// Screenshot helper for the cinematic homepage preview.
//   node shot.mjs <name> <viewport> <pos> [pos...] [--q=extra-query] [--wait=ms] [--full]
// viewport: xl (1920x1080) d (1440x900) l (1280x720) t (1024x768, iPad landscape) tp (768x1024) m (390x844 iPhone) a (360x800 Android)
// pos: "<section-id>@<fraction>" = scroll to section top + fraction * (section height - viewport)
//      or a plain number of pixels. Example: node shot.mjs hero d hero@0 hero@0.3 hero@0.6
// Output: ../shots/<name>-<viewport>-<n>.png ; prints console errors and the document scrollWidth.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE } from '../page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');

const VP = {
  xl: [1920, 1080, 1, false], d: [1440, 900, 1, false], l: [1280, 720, 1, false],
  t: [1024, 768, 2, true], tp: [768, 1024, 2, true], m: [390, 844, 2, true], a: [360, 800, 2, true],
};
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [name, vpk, ...pos] = args.filter((a) => !a.startsWith('--'));
const [w, h, dsf, touch] = VP[vpk];
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../shots');
const base = PAGE;
const query = flags.q !== undefined ? flags.q : 'nointro';

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch });
const p = await c.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
p.on('requestfailed', (r) => errs.push('failed: ' + r.url()));
await p.goto(base + (query ? '?' + query : ''), { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(600);
let i = 0;
for (const s of pos) {
  await p.evaluate((s) => {
    let y;
    if (s.includes('+')) { const [id, k] = s.split('+'); y = document.getElementById(id).offsetTop + Number(k) * innerHeight; } else if (s.includes('@')) {
      const [id, f] = s.split('@');
      const el = document.getElementById(id);
      y = el.offsetTop + Number(f) * Math.max(0, el.offsetHeight - innerHeight);
    } else y = Number(s);
    if (window.__hd && window.__hd.lenis) window.__hd.lenis.scrollTo(y, { immediate: true, force: true });
    scrollTo(0, y);
  }, s);
  await p.waitForTimeout(Number(flags.wait || 1500));
  const f = `${out}/${name}-${vpk}-${i++}.png`;
  await p.screenshot({ path: f, fullPage: !!flags.full, timeout: 180000 });
  console.log(f, s);
}
console.log('scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth), 'viewport', w);
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
