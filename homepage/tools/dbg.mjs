import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
p.on('console', (m) => console.log('console:', m.text()));
await p.goto(PAGE + '?nointro', { waitUntil: 'load' });
await p.waitForTimeout(600);
await p.evaluate(() => { const el = document.getElementById('core'); const y = el.offsetTop + 0.6 * (el.offsetHeight - innerHeight); window.__hd.lenis.scrollTo(y, { immediate: true, force: true }); scrollTo(0, y); });
for (const w of [300, 2000, 5000]) {
  await p.waitForTimeout(w);
  console.log(w, JSON.stringify(await p.evaluate(() => ({ y: scrollY, lenis: window.__hd.lenis.scroll, max: document.documentElement.scrollHeight, core: document.getElementById('core').offsetTop, ready: document.getElementById('core').className,
    st: window.ScrollTrigger.getAll().filter((t) => t.trigger && t.trigger.id).map((t) => [t.trigger.id, +t.progress.toFixed(3), t.start, t.end, t.animation && +t.animation.progress().toFixed(3)]) }))));
}
await b.close();
