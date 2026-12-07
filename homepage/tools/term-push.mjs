// Scrolling into the manager chapter before the terminal has finished must push the session forward:
// node tools/term-push.mjs  (reads typed length, download percent and visible lines at several scroll positions)
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { webkit } = require('playwright');
const b = await webkit.launch();
const p = await b.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const read = () => p.evaluate(() => ({ typed: document.querySelector('.manager__cmd').textContent.length, pct: document.querySelector('[data-pct]').textContent,
  lines: [...document.querySelectorAll('#manager [data-l]')].filter((l) => getComputedStyle(l).opacity > 0.5).length,
  frame: getComputedStyle(document.querySelector('.manager__term')).opacity }));
const at = (f) => p.evaluate((v) => { const el = document.getElementById('manager'); scrollTo(0, el.offsetTop + v * (el.offsetHeight - innerHeight)); }, f);
await at(0.005); await p.waitForTimeout(450); console.log('arrived, 0.45 s  ', JSON.stringify(await read()));
for (const f of [0.1, 0.2, 0.3, 0.36]) { await at(f); await p.waitForTimeout(350); console.log(`scrolled to ${f}`.padEnd(18), JSON.stringify(await read())); }
await at(0.6); await p.waitForTimeout(900); console.log('scrolled to 0.6   ', JSON.stringify(await read()), errs.length ? errs : 'no errors');
await b.close();
