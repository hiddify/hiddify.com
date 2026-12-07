// How much room the top bar has at a few window widths: prints scrollWidth - clientWidth before the compact switch.
//   [HD_LANG=en] node tools/bar-fit.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const b = await chromium.launch();
for (const w of [1181, 1280, 1366, 1440, 1600, 1920]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } });
  await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const t = document.getElementById('top'); const c = document.documentElement.classList.contains('bar-compact');
    document.documentElement.classList.remove('bar-compact'); const o = t.scrollWidth - t.clientWidth; if (c) document.documentElement.classList.add('bar-compact'); return { compact: c, over: o }; });
  console.log(w, JSON.stringify(r));
  await p.close();
}
await b.close();
