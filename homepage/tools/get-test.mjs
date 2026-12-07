// The top bar's «دریافت» on a phone, WITH the intro (as a real visitor): tapped early (while the intro still fades),
// tapped later, tapped with the menu open, and a link that arrives with #download. node tools/get-test.mjs
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { webkit } = require('playwright');
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const b = await webkit.launch();
const state = (p, id = 'desktop') => p.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); const os = document.querySelector('.desktop__os').getBoundingClientRect(); const s = document.getElementById(id), at = Number(s.dataset.at) || 0; const st = { progress: -r.top / Math.max(1, s.offsetHeight - innerHeight) }; const f0 = document.querySelector('.desktop__feat'); return { top: Math.round(r.top), at, prog: st ? +st.progress.toFixed(3) : null, feat: f0 ? +(+getComputedStyle(f0).opacity).toFixed(2) : null, onScreen: id !== 'desktop' ? Math.abs(r.top) <= 120 : at ? !!st && Math.abs(st.progress - at) < 0.012 && +getComputedStyle(f0).opacity > 0.95 : Math.abs(r.top) <= 6,  chipsVisible: id !== 'desktop' || (os.height > 0 && os.top >= 0 && os.bottom <= innerHeight), menu: document.documentElement.classList.contains('menu-open'), locked: document.documentElement.classList.contains('is-locked') }; }, id);
async function page(url) {
  const c = await b.newContext({ viewport: { width: 390, height: 664 }, userAgent: UA, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' });
  return p;
}
const URL = PAGE;
for (const wait of [250, 1200, 5000]) {
  const p = await page(URL);
  await p.waitForFunction(() => document.documentElement.classList.contains('intro-seen'), null, { timeout: 15000 });
  await p.waitForTimeout(wait);
  const box = await p.locator('.top__cta').boundingBox();
  await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await p.waitForTimeout(4500);
  console.log(`tap ${wait} ms after the page shows:`, JSON.stringify(await state(p)), p.errs.length ? p.errs : '');
  if (wait === 250) await p.screenshot({ path: 'shots/get-early.png' });
  await p.context().close();
}
{
  const p = await page(URL + '?nointro'); await p.waitForTimeout(1500);
  await p.tap('.top__burger'); await p.waitForTimeout(700);
  const box = await p.locator('.top__cta').boundingBox();
  await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await p.waitForTimeout(4500);
  console.log('tap with the menu open:', JSON.stringify(await state(p)), p.errs.length ? p.errs : '');
  await p.context().close();
}
{
  const p = await page(URL + '#download');
  await p.waitForFunction(() => document.documentElement.classList.contains('intro-seen'), null, { timeout: 15000 });
  await p.waitForTimeout(6000);
  console.log('opened with #download:', JSON.stringify(await state(p, 'download')), p.errs.length ? p.errs : '');
  await p.context().close();
}
await b.close();
