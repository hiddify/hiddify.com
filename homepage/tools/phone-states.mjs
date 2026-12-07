// Sheet of the phone in the isolated test page: node tools/phone-states.mjs <name> "<p,k,waitMs> ..." [w h dsf] [query]
import { createRequire } from 'node:module';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const [name, list, w = '520', h = '1060', dsf = '2', query = ''] = process.argv.slice(2);
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dsf })).newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto('http://127.0.0.1:8011/home-cinematic/_phone.html?' + query, { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(500);
let i = 0;
for (const item of list.split(' ')) {
  const [pp, k = 0, wait = 900] = item.split(',').map(Number);
  await p.evaluate(([pp, k]) => { window.__k = k; window.__ph.set(pp, k); }, [pp, k]);
  await p.waitForTimeout(wait);
  const f = `/home/dev/hiddify.com/.cache/home-cinematic/shots/${name}-${i++}.png`;
  await p.screenshot({ path: f });
  console.log(f, item);
}
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
