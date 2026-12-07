// Is the core's motion continuous? Scroll at a constant speed through the core and sample the top plate's
// height every frame: the per-frame steps must be even (no stops between stages).
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true })).newPage();
await p.goto(PAGE + '?nointro&lite=0&webgl=0', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const out = await p.evaluate(async () => {
  const el = document.getElementById('core'); const y0 = el.offsetTop, span = el.offsetHeight - innerHeight;
  scrollTo(0, y0); await new Promise((r) => setTimeout(r, 1200));
  const lab = el.querySelector('.core__labels li[data-layer="top"]');
  const vals = []; const N = 300;
  for (let i = 0; i <= N; i++) { scrollTo(0, y0 + span * i / N); await new Promise((r) => requestAnimationFrame(r)); vals.push(window.__coreP ? window.__coreP() : 0); }
  return vals;
});
const d = out.slice(1).map((v, i) => v - out[i]).slice(34, 250);   // the part of the scroll where the top plate travels
const mean = d.reduce((a, c) => a + c, 0) / d.length, max = Math.max(...d), min = Math.min(...d);
console.log('frames', d.length, 'mean step', mean.toFixed(5), 'min', min.toFixed(5), 'max', max.toFixed(5), 'stops (step < 20% of mean):', d.filter((x) => x < mean * 0.2).length);
await b.close();
