// Time-lapse of the intro: node intro-shot.mjs <viewport d|m|...> [query]
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const VP = { xl: [1920, 1080, 1], d: [1440, 900, 1], l: [1280, 720, 1], tp: [768, 1024, 2], m: [390, 844, 2] };
const [vpk = 'd', query = ''] = process.argv.slice(2);
const [w, h, dsf] = VP[vpk];
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf })).newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
const t0 = Date.now();
await p.goto(PAGE + (query ? '?' + query : ''), { waitUntil: 'domcontentloaded' });
const shots = [];
for (const t of [150, 700, 1300, 2000, 2700, 3100, 3500, 3900, 4800]) {
  const wait = t - (Date.now() - t0);
  if (wait > 0) await p.waitForTimeout(wait);
  const f = `/home/dev/hiddify.com/.cache/home-cinematic/shots/intro-${vpk}-${t}.png`;
  await p.screenshot({ path: f });
  shots.push(f);
}
console.log(shots.join('\n'));
console.log('video', await p.evaluate(() => { const v = document.querySelector('.intro__video'); return v ? [v.currentSrc, v.currentTime, v.readyState] : 'removed'; }));
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
