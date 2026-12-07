// The cross chapter's device order for different visitors: node tools/os-order.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const UA = {
  iphone: ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', true],
  android: ['Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36', true],
  mac: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15', false],
  windows: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36', false],
  linux: ['Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36', false],
};
const b = await chromium.launch();
for (const [k, [ua, touch]] of Object.entries(UA)) {
  const c = await b.newContext({ userAgent: ua, viewport: touch ? { width: 393, height: 852 } : { width: 1440, height: 900 }, hasTouch: touch, isMobile: touch });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
  await p.evaluate(() => { const el = document.getElementById('cross'); scrollTo(0, el.offsetTop + 0.05 * (el.offsetHeight - innerHeight)); });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => ({ order: [...document.querySelectorAll('#cross [data-item]')].map((i) => i.dataset.name).join(' > '),
    centred: document.querySelector('#cross .is-cur')?.dataset.name, chips: [...document.querySelectorAll('.desktop__os li')].map((l) => l.dataset.os + (l.classList.contains('is-cur') ? '*' : '')).join(' ') }));
  if (k === 'android' || k === 'windows') await p.screenshot({ path: `shots/os-${k}.png` });
  console.log(k.padEnd(8), '| centred:', r.centred, '|', r.order, '| chips:', r.chips, errs.length ? errs : '');
  await c.close();
}
await b.close();
