import { createRequire } from 'node:module';
import { PAGE } from '../page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
p.on('console', (m) => console.log('console:', m.text()));
await p.goto(PAGE + '?nointro', { waitUntil: 'load' });
await p.waitForTimeout(800);
for (const k of [0.3, 1.0]) {
  console.log(await p.evaluate(async (k) => {
    const el = document.getElementById('eco');
    const y = el.offsetTop + k * innerHeight;
    if (window.__hd.lenis) window.__hd.lenis.scrollTo(y, { immediate: true, force: true });
    scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 2500));
    const sc = el.querySelector('[data-scene]');
    const st = window.ScrollTrigger.getAll().filter((t) => t.trigger === sc)[0];
    return JSON.stringify({ ready: el.className, prog: st && st.progress, start: st && st.start, end: st && st.end, y: scrollY,
      solo: el.querySelector('[data-solo]').getAttribute('style'), link: el.querySelector('[data-link]').getAttribute('style') });
  }, k));
}
await b.close();
