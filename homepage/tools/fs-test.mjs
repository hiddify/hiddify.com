// Text size buttons: node tools/fs-test.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium, webkit } = require('playwright');
{
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [w, h] of [[1440, 900], [1280, 720]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' }); await p.waitForTimeout(2500);
    await p.screenshot({ path: `shots/fs-${w}-0.png` });
    await p.click('.top__fs [data-fs="1"]'); await p.click('.top__fs [data-fs="1"]'); await p.waitForTimeout(1500);
    const info = await p.evaluate(() => [getComputedStyle(document.documentElement).fontSize, localStorage.getItem('hd-fs'), document.documentElement.scrollWidth <= innerWidth]);
    await p.screenshot({ path: `shots/fs-${w}-1.png` });
    for (const [i, s] of ['desktop@0.9', 'cross@0.05', 'manager@0.2', 'stats@0'].entries()) {
      await p.evaluate((x) => { const [id, f] = x.split('@'); const el = document.getElementById(id); scrollTo(0, el.offsetTop + Number(f) * Math.max(0, el.offsetHeight - innerHeight)); }, s);
      await p.waitForTimeout(1500); await p.screenshot({ path: `shots/fs-${w}-s${i}.png` });
    }
    await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(800);
    console.log(w, 'after two +:', info, '| after reload:', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize), errs.length ? errs : 'no errors');
    await p.evaluate(() => localStorage.removeItem('hd-fs')); await p.close();
  }
  await b.close();
}
{
  const b = await webkit.launch(); const p = await b.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' }); await p.waitForTimeout(2000);
  await p.tap('.top__burger'); await p.waitForTimeout(800); await p.tap('.menu__fs [data-fs="1"]'); await p.waitForTimeout(900);
  await p.screenshot({ path: 'shots/fs-m-menu.png' });
  await p.tap('.top__burger'); await p.waitForTimeout(900); await p.screenshot({ path: 'shots/fs-m-hero.png' });
  console.log('phone:', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize), errs.length ? errs : 'no errors');
  await b.close();
}
