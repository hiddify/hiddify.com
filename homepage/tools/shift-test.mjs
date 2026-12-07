// A section above changes its height after the page has started (late numbers, fonts): the scroll stories below
// must still be in step. Makes the stats section 400 px taller, then reads the privacy lines at 60 % of that chapter.
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
await p.waitForTimeout(1500);
// start every chapter first (as a visitor who scrolled down and came back), then change a height above them
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); });
await p.waitForTimeout(800);
await p.evaluate(() => { document.querySelector('#stats .stats').style.paddingBottom = '460px'; });
await p.waitForTimeout(900);
for (const [id, sel] of [['privacy', '#privacy [data-lines] li .on'], ['desktop', '.desktop__feat']]) {
  await p.evaluate((i) => { const el = document.getElementById(i); scrollTo(0, el.offsetTop + 0.6 * (el.offsetHeight - innerHeight)); }, id);
  await p.waitForTimeout(1500);
  console.log(id, 'at 60 %:', await p.evaluate((s) => [...document.querySelectorAll(s)].map((o) => Number(getComputedStyle(o).opacity).toFixed(1)).join(' '), sel));
}
console.log(errs.length ? errs : 'no errors');
await b.close();
