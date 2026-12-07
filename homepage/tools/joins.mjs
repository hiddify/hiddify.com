// One screenshot at every chapter boundary (the boundary in the middle of the screen). node joins.mjs <d|m>
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const VP = { d: [1440, 900, 1, false], m: [390, 844, 2, true] };
const [vpk = 'm'] = process.argv.slice(2);
const [w, h, dsf, touch] = VP[vpk];
const out = '/home/dev/hiddify.com/.cache/home-cinematic/shots';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const ids = await p.evaluate(() => [...document.querySelectorAll('main > [data-sec]')].map((s) => s.id).filter((id) => id && id !== 'intro' && id !== 'hero'));
const files = [];
for (const id of ids) {
  await p.evaluate((id) => { const y = document.getElementById(id).offsetTop - innerHeight * 0.5; if (window.__hd.lenis) window.__hd.lenis.scrollTo(y, { immediate: true, force: true }); scrollTo(0, y); }, id);
  await p.waitForTimeout(2200);
  const f = `${out}/join-${vpk}-${id}.png`; await p.screenshot({ path: f }); files.push(f);
}
await b.close();
execFileSync('montage', [...files, '-tile', vpk === 'd' ? '4x' : `${files.length}x1`, '-geometry', vpk === 'd' ? '640x400+3+3' : '250x541+3+3', '-background', '#f0f', `${out}/joins-${vpk}.jpg`]);
console.log(ids.join(' '), errs.join('|') || 'no errors');
