// Walk the whole page with real scrolling (wheel on desktop, touch-like scrollBy on phones), down then up,
// and take a screenshot every <step> viewport heights. node walk.mjs <d|m> [step=0.5]
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const VP = { d: [1440, 900, 1, false], m: [390, 844, 2, true] };
const [vpk = 'd', stepArg = '0.5'] = process.argv.slice(2);
const [w, h, dsf, touch] = VP[vpk];
const out = '/home/dev/hiddify.com/.cache/home-cinematic/shots/walk';
execFileSync('mkdir', ['-p', out]);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch });
const p = await c.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(PAGE + '?nointro', { waitUntil: 'load' });
await p.waitForTimeout(2500);
const step = Math.round(Number(stepArg) * h);
const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const move = async (dy) => {
  // many small moves, like a hand: 60 px per frame
  const n = Math.ceil(Math.abs(dy) / 60);
  for (let i = 0; i < n; i++) {
    if (touch) await p.evaluate((d) => scrollBy(0, d), dy / n); else await p.mouse.wheel(0, dy / n);
    await p.waitForTimeout(16);
  }
};
await p.mouse.move(w / 2, h / 2);
let y = 0, i = 0;
const files = { down: [], up: [] };
const snap = async (dir) => {
  await p.waitForTimeout(900);          // let Lenis and the scrub settle
  const at = await p.evaluate(() => Math.round(scrollY));
  const f = `${out}/${vpk}-${dir}-${String(i++).padStart(3, '0')}.jpg`;
  await p.screenshot({ path: f, type: 'jpeg', quality: 70, timeout: 120000 });
  files[dir].push(f);
  return at;
};
const seen = [];
while (y < max) { seen.push(await snap('down')); await move(step); y += step; }
seen.push(await snap('down'));
i = 0;
while (y > 0) { await move(-step); y -= step; await snap('up'); }
console.log('max', max, 'shots', files.down.length, files.up.length, 'last scrollY', seen[seen.length - 1]);
console.log(errs.length ? [...new Set(errs)].join('\n') : 'no errors');
await b.close();
const cols = vpk === 'd' ? 6 : 12, per = cols * (vpk === 'd' ? 4 : 2), geo = vpk === 'd' ? '480x300+2+2' : '234x506+2+2';
for (const dir of ['down', 'up']) {
  for (let s = 0; s * per < files[dir].length; s++) {
    execFileSync('montage', [...files[dir].slice(s * per, (s + 1) * per), '-tile', `${cols}x`, '-geometry', geo, '-background', '#777', `${out}/${vpk}-${dir}-sheet${s}.jpg`]);
  }
}
