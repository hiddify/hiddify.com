import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const qs of ['nointro&lite=1', 'nointro&lite=0']) {
  const p = await (await b.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36' })).newPage();
  await p.goto(PAGE + '?' + qs, { waitUntil: 'load' });
  await p.waitForTimeout(4000);
  console.log(qs, JSON.stringify(await p.evaluate(() => ({ tier: window.__hd.q.tier, lite: window.__hd.q.lite, hasGl: document.getElementById('hero').classList.contains('has-gl'), idle: document.querySelector('.hero__stage').classList.contains('is-idle'), float: getComputedStyle(document.querySelector('.hero__phone .ph')).animationName, phase: document.querySelector('.hero__phone').dataset.phase }))));
}
await b.close();
