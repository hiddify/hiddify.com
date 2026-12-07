// macOS download dialog and the Windows split button of the cross chapter: node tools/dl-test.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium, webkit } = require('playwright');
for (const [name, eng, vp, mob] of [['d', chromium, { width: 1440, height: 900 }, false], ['m', webkit, { width: 393, height: 852 }, true]]) {
  const b = await eng.launch();
  const p = await b.newPage({ viewport: vp, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  for (const os of ['macos', 'windows']) {
    await p.goto(`${PAGE}?nointro&lite=0&os=${os}`, { waitUntil: 'load' });
    await p.waitForTimeout(1500);
    await p.evaluate(() => { const el = document.getElementById('cross'); scrollTo(0, el.offsetTop + 0.05 * (el.offsetHeight - innerHeight)); });
    await p.waitForTimeout(2500);
    if (os === 'macos') {
      await p.click('#cross .is-cur a[data-dl="mac"]'); await p.waitForTimeout(700);
      console.log(name, 'mac dialog open:', await p.evaluate(() => document.getElementById('mac-dl').open), '| files:', await p.evaluate(() => [...document.querySelectorAll('#mac-dl a')].map((a) => a.href.split('/').pop()).join(' ')));
    } else {
      const main = await p.evaluate(() => document.querySelector('#cross .is-cur .cross__split > a').href.split('/').pop());
      await p.click('#cross .is-cur .cross__more'); await p.waitForTimeout(500);
      console.log(name, 'windows main:', main, '| menu open:', await p.evaluate(() => !document.querySelector('.cross__menu').hidden), '| menu:', await p.evaluate(() => [...document.querySelectorAll('.cross__menu a')].map((a) => a.href.split('/').pop()).join(' ')));
    }
    await p.screenshot({ path: `shots/dl-${name}-${os}.png` });
  }
  console.log(' ', errs.length ? errs : 'no errors');
  await b.close();
}
