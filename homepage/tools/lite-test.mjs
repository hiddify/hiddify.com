// Does a slow device switch to light mode by itself? node lite-test.mjs [cpu throttle rate=6]
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const rate = Number(process.argv[2] || 6);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
const p = await c.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(PAGE + '?nointro', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const cdp = await c.newCDPSession(p);
if (rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate });
const state = () => p.evaluate(() => ({ lite: document.documentElement.classList.contains('lite'), y: Math.round(scrollY), stored: !!localStorage.getItem('hd-lite'), core: document.getElementById('core').className, hasGl: document.getElementById('hero').classList.contains('has-gl') }));
console.log('start', JSON.stringify(await state()));
for (let i = 0; i < 260; i++) {
  await p.evaluate(() => scrollBy(0, 28));
  await p.waitForTimeout(16);
  if (i % 65 === 64) console.log('after', i + 1, 'steps', JSON.stringify(await state()));
}
await p.evaluate(() => scrollTo(0, document.getElementById('core').offsetTop + 1500));
await p.waitForTimeout(3000);
console.log('at core', JSON.stringify(await state()));
await p.screenshot({ path: '/home/dev/hiddify.com/.cache/home-cinematic/shots/lite-core.png' });
console.log(errs.length ? [...new Set(errs)].join('\n') : 'no errors');
await b.close();
