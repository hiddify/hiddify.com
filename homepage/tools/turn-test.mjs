// Rotation + old-phone detection. node turn-test.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const AND = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36';
const url = PAGE + '?nointro';
const state = (p) => p.evaluate(() => ({ inner: [innerWidth, innerHeight], wide: document.documentElement.classList.contains('vp-wide'), lite: window.__hd && window.__hd.q.lite, tier: window.__hd && window.__hd.q.tier, layout: document.getElementById('hero').dataset.layout, sw: document.documentElement.scrollWidth }));
for (const [name, w, h, ua] of [['iPhone XS', 375, 812, IOS], ['iPhone 15', 393, 852, IOS], ['Android 360', 360, 800, AND]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: ua });
  const p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(1500);
  console.log(name, 'portrait ', JSON.stringify(await state(p)));
  await p.setViewportSize({ width: h, height: w });           // turn the phone
  await p.waitForTimeout(3500);
  console.log(name, 'landscape', JSON.stringify(await state(p)), errs.join('|') || 'no errors');
  await p.screenshot({ path: `/home/dev/hiddify.com/.cache/home-cinematic/shots/turn-${w}.png` });
  await p.setViewportSize({ width: w, height: h });
  await p.waitForTimeout(3500);
  console.log(name, 'back     ', JSON.stringify(await state(p)));
  await c.close();
}
await b.close();
