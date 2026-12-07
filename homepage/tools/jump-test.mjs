// The hero's two buttons and the top bar's «دریافت» must land on their sections: node tools/jump-test.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium, webkit } = require('playwright');
for (const [name, eng, vp, mob] of [['desktop', chromium, { width: 1440, height: 900 }, false], ['phone', webkit, { width: 393, height: 852 }, true]]) {
  const b = await eng.launch();
  const p = await b.newPage({ viewport: vp, isMobile: mob, hasTouch: mob });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  const scale = await p.evaluate(async () => { scrollTo(0, innerHeight * 0.45); await new Promise((r) => setTimeout(r, 900)); const m = new DOMMatrix(getComputedStyle(document.querySelector('.hero__world')).transform); scrollTo(0, 0); return m.a; });
  console.log(name, 'hero scale while scrolled:', scale);
  for (const [sel, id] of [['.hero__btn--app', 'cross'], ['.hero__btn--mgr', 'manager'], ['.top__cta', 'desktop']]) {
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
    await p.click(sel); await p.waitForTimeout(3200);
    const r = await p.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
    await p.screenshot({ path: `shots/jump-${name}-${id}.png` });
    console.log(' ', sel, '->', '#' + id, 'top of the target is at', r, 'px from the top of the screen');
  }
  console.log(' ', errs.length ? errs : 'no errors');
  await b.close();
}
