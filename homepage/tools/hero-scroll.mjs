// The first screen must move with the very first scroll: node tools/hero-scroll.mjs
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
  const out = [];
  for (const y of [0, 40, 120, 300]) {
    await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(700);
    out.push(`${y}px -> stage at ${await p.evaluate(() => Math.round(document.querySelector('.hero__stage').getBoundingClientRect().top))}`);
  }
  console.log(name, '|', out.join(' | '), '|', errs.length ? errs : 'no errors');
  if (!mob) { await p.evaluate(() => scrollTo(0, 450)); await p.waitForTimeout(900); await p.screenshot({ path: 'shots/hero-scroll.png' }); }
  await b.close();
}
