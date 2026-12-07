// The install command of the manager chapter must type itself without scrolling: stop at the chapter's start and
// read the typed text over time. node tools/type-test.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { webkit } = require('playwright');
const b = await webkit.launch();
const p = await b.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const read = () => p.evaluate(() => [document.querySelector('.manager__cmd').textContent.length, getComputedStyle(document.querySelector('.manager__prog i')).transform]);
await p.evaluate(() => scrollTo(0, document.getElementById('manager').offsetTop - innerHeight * 1.2));
await p.waitForTimeout(800); console.log('before the chapter', await read());
await p.evaluate(() => scrollTo(0, document.getElementById('manager').offsetTop + 4));
for (const ms of [300, 700, 1000, 1500]) { await p.waitForTimeout(ms); console.log('standing still +' + ms, await read()); }
await p.screenshot({ path: 'shots/type-end.png' });
// a fresh page that jumps far into the chapter: the command must be complete at once
await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(1200);
await p.evaluate(() => { const el = document.getElementById('manager'); scrollTo(0, el.offsetTop + 0.7 * (el.offsetHeight - innerHeight)); });
await p.waitForTimeout(700); console.log('jumped to 70 %', await read(), errs.length ? errs : 'no errors');
await b.close();
