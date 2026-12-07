// A steady 30 fps (Low Power Mode) must NOT switch to light mode; an irregular slow device must.
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [name, init] of [
  // a real cap: whole frames are skipped (every callback of a skipped frame is put off to the next one)
  ['steady 30 fps from the start', `(() => { const r = requestAnimationFrame.bind(window); let last = -1, idx = 0; window.requestAnimationFrame = (f) => r((t) => { if (t !== last) { last = t; idx++; } if (idx % 2) f(t); else window.requestAnimationFrame(f); }); })()`],
  ['30 fps cap coming on after 4 s', `(() => { const r = requestAnimationFrame.bind(window); let last = -1, idx = 0; const t0 = Date.now(); window.requestAnimationFrame = (f) => r((t) => { if (t !== last) { last = t; idx++; } if (Date.now() - t0 < 4000 || idx % 2) f(t); else window.requestAnimationFrame(f); }); })()`],
  ['irregular slow frames', `(() => { const r = requestAnimationFrame.bind(window); let last = -1; window.requestAnimationFrame = (f) => r((t) => { if (window.__busy && t !== last) { last = t; const e = performance.now() + 22 + Math.random() * 40; while (performance.now() < e); } f(t); }); })()`],
]) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const p = await c.newPage();
  await p.addInitScript(init);
  await p.goto(PAGE + '?nointro&webgl=0', { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { window.__busy = true; });
  for (let i = 0; i < 220; i++) { await p.evaluate(() => scrollBy(0, 22)); await p.waitForTimeout(34); }
  console.log(name.padEnd(34), '-> lite:', await p.evaluate(() => window.__hd.q.lite), JSON.stringify(await p.evaluate(() => window.__fp || null)));
  await c.close();
}
await b.close();
