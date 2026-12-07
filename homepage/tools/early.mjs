// First moments of the hero after the page appears: node early.mjs <d|m>
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const VP = { d: [1440, 900, 1], m: [390, 844, 2] };
const [vpk = 'm'] = process.argv.slice(2);
const [w, h, dsf] = VP[vpk];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const t0 = Date.now();
p.goto(PAGE + '?nointro', { waitUntil: 'commit' }).catch(() => {});
for (const t of [150, 300, 450, 600, 800, 1100, 1600, 2400]) {
  const wait = t - (Date.now() - t0); if (wait > 0) await p.waitForTimeout(wait);
  await p.screenshot({ path: `/home/dev/hiddify.com/.cache/home-cinematic/shots/early-${vpk}-${t}.png` }).catch(() => {});
}
console.log(errs.join('\n') || 'no errors');
await b.close();
