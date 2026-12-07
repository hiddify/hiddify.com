// Films the manager chapter's terminal standing still: frames over one loop, desktop and phone. node tools/term-film.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium, webkit } = require('playwright');
for (const [name, eng, vp, mob] of [['d', chromium, { width: 1440, height: 900 }, false], ['m', webkit, { width: 393, height: 852 }, true]]) {
  const b = await eng.launch();
  const p = await b.newPage({ viewport: vp, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
  await p.waitForTimeout(1200);
  await p.evaluate(() => scrollTo(0, document.getElementById('manager').offsetTop + 4));
  const t0 = Date.now();
  for (const [i, at] of [1500, 3200, 4600, 6000, 7600, 10800, 12500].entries()) {
    await p.waitForTimeout(Math.max(0, at - (Date.now() - t0)));
    await p.screenshot({ path: `shots/term-${name}-${i}.png` });
  }
  // scroll on: the terminal must rest on the finished session, then open into the panel
  await p.evaluate(() => { const el = document.getElementById('manager'); scrollTo(0, el.offsetTop + 0.42 * (el.offsetHeight - innerHeight)); });
  await p.waitForTimeout(900); await p.screenshot({ path: `shots/term-${name}-7.png` });
  console.log(name, errs.length ? errs : 'no errors');
  await b.close();
}
