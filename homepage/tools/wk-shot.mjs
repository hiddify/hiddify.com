// Screenshots in WebKit (Safari's engine), iPhone-sized. node wk-shot.mjs <name> <pos...> [--q=query] [--land]
//   pos = "<section>@<fraction>" like shot.mjs. Needs: PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 (set below).
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { webkit, chromium } = require('playwright');
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), ''] : [a.slice(2, i), a.slice(i + 1)]; }));
const [name, ...pos] = args.filter((a) => !a.startsWith('--'));
const out = '/home/dev/hiddify.com/.cache/home-cinematic/shots';
const vp = flags.land !== undefined ? { width: 852, height: 393 } : { width: 393, height: 852 };
const b = await (process.env.ENGINE === 'chromium' ? chromium : webkit).launch();
const c = await b.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
const p = await c.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(PAGE + '?' + (flags.q !== undefined ? flags.q : 'nointro&lite=0'), { waitUntil: 'load' });
await p.waitForTimeout(1500);
let i = 0;
for (const s of pos) {
  await p.evaluate((s) => { const [id, f] = s.split('@'); const el = document.getElementById(id); scrollTo(0, el.offsetTop + Number(f) * Math.max(0, el.offsetHeight - innerHeight)); }, s);
  await p.waitForTimeout(Number(flags.wait || 2000));
  await p.screenshot({ path: `${out}/${name}-wk-${i++}.png` });
}
if (flags.eval) console.log(JSON.stringify(await p.evaluate(flags.eval)));
console.log(errs.length ? [...new Set(errs)].join('\n') : 'no errors');
await b.close();
