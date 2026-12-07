// iPhone (WebKit) check of the cross chapter in three cases: normal, its module late (slow network), its module never
// arriving. Reports each device's opacity / visibility and the active dot, saves shots.
// usage: node cross-ios.mjs [url]   (default: PAGE from page.mjs; HD_LANG=en for the English page)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { PAGE } from './page.mjs';
const { webkit, devices } = createRequire('/home/dev/.claude/hiddify/pw/')('playwright');
const url = process.argv[2] || PAGE + '?nointro';
const out = '/ai/dev/hiddify.com/.cache/home-cinematic/shots/cross-ios'; fs.mkdirSync(out, { recursive: true });
const b = await webkit.launch();
let bad = 0;
for (const mode of ['normal', 'late', 'late-android', 'fail']) {
  const p = await b.newPage({ ...devices['iPhone 13'] });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let release; const gate = new Promise((r) => (release = r));
  if (mode !== 'normal') await p.route(/sections\/cross\.js/, async (r) => { if (mode === 'fail') return r.abort(); await gate; r.continue(); });
  await p.goto(mode === 'late-android' ? url + (url.includes('?') ? '&' : '?') + 'os=android' : url, { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  const top = await p.evaluate(() => document.getElementById('cross').offsetTop);
  await p.evaluate((y) => scrollTo(0, y), top + 200);
  await p.waitForTimeout(mode === 'fail' ? 7000 : 1500);
  const state = () => p.evaluate(() => {
    const s = document.getElementById('cross');
    const vis = [...s.querySelectorAll('[data-item]')].filter((it) => { const c = getComputedStyle(it); return c.visibility !== 'hidden' && +c.opacity > 0.3; });
    const r = s.querySelector('.cross__track').getBoundingClientRect();
    return { cls: s.className, n: vis.length, shown: vis.map((it) => it.dataset.key + '@' + Math.round(it.getBoundingClientRect().left)).join(','), on: s.querySelectorAll('.cross__dots .is-on').length, trackW: Math.round(r.width) };
  });
  const st = await state();
  console.log(mode, JSON.stringify(st), errs.length ? 'ERR ' + errs.join(';') : '');
  await p.screenshot({ path: `${out}/${mode}${PAGE.includes('/en/') ? '-en' : ''}.png` });
  if (errs.length) bad++;
  if (mode.startsWith('late')) {
    const want = mode === 'late' ? 'ios' : 'android';
    if (st.n !== 1 || !st.shown.startsWith(want + '@')) { bad++; console.log(`  FAIL: before the script, expected only ${want}`); }
    release(); await p.waitForTimeout(2000);
    const s2 = await state(); console.log('late-after', JSON.stringify(s2));
    if (!s2.cls.includes('is-ready') || s2.on !== 1) bad++;
    await p.screenshot({ path: `${out}/late-after.png` });
  }
  if (mode === 'normal' && (st.on !== 1 || st.n < 1 || st.n > 2)) bad++;
  if (mode === 'fail') {
    if (!st.cls.includes('is-failed')) { bad++; console.log('  FAIL: not marked failed'); }
    // swipe the row: it must move and bring the second device into the middle
    const moved = await p.evaluate(async () => {
      const t = document.querySelector('#cross .cross__track'), it = t.querySelectorAll('[data-item]')[1];
      const before = t.scrollLeft; it.scrollIntoView({ inline: 'center', block: 'nearest' });
      await new Promise((r) => setTimeout(r, 600));
      const r = it.getBoundingClientRect();
      return { dx: Math.abs(t.scrollLeft - before), centre: Math.round(r.left + r.width / 2 - innerWidth / 2) };
    });
    console.log('  swipe', JSON.stringify(moved));
    if (moved.dx < 50 || Math.abs(moved.centre) > 40) { bad++; console.log('  FAIL: the row does not scroll'); }
    await p.screenshot({ path: `${out}/fail-swiped.png` });
  }
  await p.close();
}
await b.close();
console.log(bad ? `${bad} problem(s)` : 'all good');
process.exit(bad ? 1 : 0);
