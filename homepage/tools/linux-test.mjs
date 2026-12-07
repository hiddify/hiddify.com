// Opens the Linux download list from the cross chapter and from the app chapter's chip: node tools/linux-test.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium, webkit } = require('playwright');
for (const [name, eng, vp, mob] of [['d', chromium, { width: 1440, height: 900 }, false], ['m', webkit, { width: 393, height: 852 }, true]]) {
  const b = await eng.launch();
  const p = await b.newPage({ viewport: vp, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(PAGE + '?nointro&lite=0&os=linux', { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const el = document.getElementById('cross'); scrollTo(0, el.offsetTop + 0.05 * (el.offsetHeight - innerHeight)); });
  await p.waitForTimeout(2500);
  await p.click('#cross .is-cur a[data-dl="linux"]'); await p.waitForTimeout(700);
  console.log(name, 'open:', await p.evaluate(() => document.getElementById('linux-dl').open), 'links:', await p.evaluate(() => [...document.querySelectorAll('#linux-dl a')].map((a) => a.href.split('/').pop()).join(' ')));
  await p.screenshot({ path: `shots/linux-${name}.png` });
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  const closed = await p.evaluate(() => !document.getElementById('linux-dl').open && !document.documentElement.classList.contains('is-locked'));
  await p.evaluate(() => scrollTo(0, document.getElementById('desktop').offsetTop + 300)); await p.waitForTimeout(1500);
  await p.click('.desktop__os [data-os="linux"] a'); await p.waitForTimeout(500);
  console.log(' ', 'closed + unlocked:', closed, '| chip opens it:', await p.evaluate(() => document.getElementById('linux-dl').open), errs.length ? errs : 'no errors');
  await b.close();
}
