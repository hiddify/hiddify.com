// Every visible device of the cross chapter must be clickable: node tools/vis-click.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(PAGE + '?nointro&lite=0&os=windows', { waitUntil: 'load' });
await p.waitForTimeout(1500);
await p.evaluate(() => { const el = document.getElementById('cross'); scrollTo(0, el.offsetTop + 0.05 * (el.offsetHeight - innerHeight)); });
await p.waitForTimeout(2500);
// which buttons does a real pointer hit?
const r = await p.evaluate(() => [...document.querySelectorAll('#cross .cross__get')].map((a) => {
  const it = a.closest('[data-item]'), b = a.getBoundingClientRect();
  const on = b.right > 0 && b.left < innerWidth && Number(getComputedStyle(it).opacity) > 0.05;
  const hit = on && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.closest('.cross__get') === a;
  return `${it.dataset.name}${it.classList.contains('is-cur') ? '(centre)' : ''}: opacity ${Number(getComputedStyle(it).opacity).toFixed(2)} ${on ? (hit ? 'CLICKABLE' : 'not clickable') : 'off screen'}`;
}));
console.log(r.join('\n')); console.log(errs.length ? errs : 'no errors');
await b.close();
