// Dump every text the page shows or announces (text nodes, alt, aria-label, title, data-title, the
// SEO head), after every chapter has started. Used to prove the Persian page did not change when the
// strings moved behind keys, and to find any Persian left on the English page.
//   [HD_LANG=en] node tools/i18n-dump.mjs <out.txt> [--q=nointro&lite=0]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const out = args.find((a) => !a.startsWith('--'));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 1440, height: 900 }, userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' });
// the network numbers differ from run to run: block the badge services so both runs see the same page
await c.route(/shields\.io|pepy\.tech|socialcounts|play\.cuzi/, (r) => r.abort());
const p = await c.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
await p.goto(PAGE + '?' + (flags.q || 'nointro&lite=0'), { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
// start every chapter
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 600) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(60); }
await p.waitForTimeout(800);
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(400);
const lines = await p.evaluate(() => {
  const o = [];
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  o.push('lang=' + document.documentElement.lang + ' dir=' + document.documentElement.dir);
  document.head.querySelectorAll('title,meta[name],meta[property],link[rel=canonical],link[rel=alternate]').forEach((m) => {
    o.push('HEAD ' + m.outerHTML.replace(/v\/[0-9a-f]{10}\//g, 'v/HASH/'));
  });
  const walk = (n, path) => {
    for (const ch of n.childNodes) {
      if (ch.nodeType === 3) { const t = norm(ch.textContent); if (t) o.push(path + ' | ' + t); }
      else if (ch.nodeType === 1) {
        const tag = ch.tagName.toLowerCase();
        if (tag === 'script' || tag === 'style' || tag === 'svg' && !ch.querySelector('text')) continue;
        const cls = ch.getAttribute('class') ? '.' + ch.getAttribute('class').split(/\s+/)[0] : '';
        const p2 = path.split(' ').slice(-2).concat(tag + cls).join(' ');
        for (const a of ['alt', 'aria-label', 'title', 'data-title', 'data-name', 'placeholder', 'data-cmd', 'href', 'src', 'lang', 'dir']) {
          if (ch.hasAttribute(a)) o.push(p2 + ' @' + a + '=' + norm(ch.getAttribute(a)).replace(/v\/[0-9a-f]{10}\//g, 'v/HASH/'));
        }
        walk(ch, p2);
      }
    }
  };
  walk(document.body, 'body');
  return o;
});
fs.writeFileSync(out, lines.join('\n') + '\n');
console.log(out, lines.length, 'lines', errs.length ? errs.join('\n') : 'no page errors');
await b.close();
