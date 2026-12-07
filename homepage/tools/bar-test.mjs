// The compact top bar at phone widths: which tools are outside, does the row fit, and the menu's first row.
// node tools/bar-test.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { webkit } = require('playwright');
const b = await webkit.launch();
for (const w of [320, 345, 360, 375, 390, 430, 820]) {
  const p = await b.newPage({ viewport: { width: w, height: 720 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(PAGE + '?nointro', { waitUntil: 'load' }); await p.waitForTimeout(1300);
  const r = await p.evaluate(() => { const top = document.getElementById('top'); const vis = (s) => { const e = top.querySelector(s); return !!(e && e.offsetParent); };
    const kids = [...top.querySelectorAll('.top__brand,.top__tools>*')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
    let overlap = false; for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) if (kids[i].left < kids[j].right - 0.5 && kids[j].left < kids[i].right - 0.5) overlap = true;
    return { lang: vis('.top__lang'), size: vis('.top__fs1') || vis('.top__fs'), menuRow: !!document.querySelector('.menu__tools') && getComputedStyle(document.querySelector('.menu__tools')).display !== 'none', ai: vis('.top__ai'), fits: top.scrollWidth <= top.clientWidth, overlap, minLeft: Math.round(Math.min(...kids.map((k) => k.left))) }; });
  await p.screenshot({ path: `shots/bar-${w}.png`, clip: { x: 0, y: 0, width: w, height: 64 } });
  if (w === 345 || w === 390) {
    if (r.size && await p.$('.top__fs1')) { await p.tap('.top__fs1'); await p.waitForTimeout(500); r.sizeAfterTap = await p.evaluate(() => getComputedStyle(document.documentElement).fontSize); await p.evaluate(() => localStorage.removeItem('hd-fs')); }
    await p.tap('.top__burger'); await p.waitForTimeout(900); await p.screenshot({ path: `shots/barmenu-${w}.png` });
  }
  console.log(w, JSON.stringify(r), errs.length ? errs : '');
  await p.close();
}
await b.close();
