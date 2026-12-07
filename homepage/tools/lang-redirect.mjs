// The English homepage sends Persian readers to /fa/ (as the old homepage did). The page from homepage/dist is served
// as https://hiddify.com/ through a route, so the real address, referrer and cookie rules apply. node tools/lang-redirect.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire('/home/dev/.claude/hiddify/pw/')('playwright');
const en = fs.readFileSync(new URL('../dist/index.en.html', import.meta.url), 'utf8');
const cases = [
  ['Persian browser', { locale: 'fa-IR', timezoneId: 'Europe/Berlin' }, '', null, '/fa/'],
  ['Tehran time zone', { locale: 'en-US', timezoneId: 'Asia/Tehran' }, '', null, '/fa/'],
  ['Kabul time zone', { locale: 'en-US', timezoneId: 'Asia/Kabul' }, '', null, '/fa/'],
  ['English visitor', { locale: 'en-US', timezoneId: 'America/New_York' }, '', null, '/'],
  ['from Google', { locale: 'fa-IR', timezoneId: 'Asia/Tehran' }, 'https://www.google.com/', null, '/fa/'],
  ['clicked English inside the site', { locale: 'fa-IR', timezoneId: 'Asia/Tehran' }, 'https://hiddify.com/fa/', null, '/'],
  ['from a docs page', { locale: 'fa-IR', timezoneId: 'Asia/Tehran' }, 'https://hiddify.com/app/', null, '/'],
  ['cookie set', { locale: 'fa-IR', timezoneId: 'Asia/Tehran' }, '', 'english', '/'],
  ['?fo1rce_lang', { locale: 'fa-IR', timezoneId: 'Asia/Tehran' }, '', null, '/', '?fo1rce_lang=1'],
  ['keeps #hash', { locale: 'fa-IR', timezoneId: 'Asia/Tehran' }, '', null, '/fa/#desktop', '#desktop'],
];
const b = await chromium.launch();
let bad = 0;
for (const [name, opt, ref, cookie, want, tail = ''] of cases) {
  const c = await b.newContext(opt);
  if (cookie) await c.addCookies([{ name: 'languagePreference', value: cookie, url: 'https://hiddify.com/' }]);
  await c.route('https://hiddify.com/**', (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: en.replace(/<script[^>]*src=[^>]*><\/script>/g, '') });
    if (u.pathname === '/fa/') return r.fulfill({ contentType: 'text/html', body: '<title>fa</title>' });
    return r.fulfill({ status: 204, body: '' });
  });
  const p = await c.newPage();
  await p.goto('https://hiddify.com/' + tail, { referer: ref || undefined, waitUntil: 'load' });
  await p.waitForTimeout(400);
  const u = new URL(p.url()), got = u.pathname + u.hash;
  const ok = got === want;
  if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', name.padEnd(34), '->', got);
  await c.close();
}
await b.close();
console.log(bad ? bad + ' failed' : 'all good');
process.exit(bad ? 1 : 0);
