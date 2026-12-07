// A short desktop window (default 1280 x 590, the size of the user's screenshots): node tools/short-shot.mjs <name> <section@f>... [--vp=WxH] [--q=query]
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const args = process.argv.slice(2), flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const [name, ...ats] = args.filter((a) => !a.startsWith('--'));
const [w, h] = (flags.vp || '1280x590').split('x').map(Number);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: w, height: h } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`${PAGE}?${flags.q || 'nointro&lite=0'}`, { waitUntil: 'load' });
await p.waitForTimeout(1500);
for (const [i, at] of ats.entries()) {
  await p.evaluate((s) => { const [id, f] = s.split('@'); const el = document.getElementById(id); scrollTo(0, el.offsetTop + Number(f) * Math.max(0, el.offsetHeight - innerHeight)); }, at);
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `shots/${name}-${i}.png` });
}
console.log(errs.length ? errs : 'no errors');
await b.close();
