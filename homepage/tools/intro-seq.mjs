// Deterministic frames of the intro: node intro-seq.mjs <viewport> <name> [query] [t1,t2,...]
// Uses ?introhold and window.__intro.seek(t). Output: shots/intro2/<name>-<vp>-<t>.png + a contact sheet.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const VP = { xl: [1920, 1080, 1], d: [1440, 900, 1], l: [1280, 720, 1], tp: [768, 1024, 2], m: [390, 844, 2], a: [360, 800, 2] };
const [vpk = 'd', name = 'seq', query = '', times = '0,0.4,0.9,1.6,2.3,2.6,2.9,3.2,3.5,3.8,4.1,4.4,4.7,5.2,5.6,5.9,6.2,6.5'] = process.argv.slice(2);
const [w, h, dsf] = VP[vpk];
const out = '/home/dev/hiddify.com/.cache/home-cinematic/shots/intro2';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf })).newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
await p.goto(PAGE + '?introhold' + (query ? '&' + query : ''), { waitUntil: 'load' });
await p.waitForFunction(() => window.__intro, null, { timeout: 30000 });
console.log(JSON.stringify(await p.evaluate(() => ({ mode: window.__intro.mode, duration: window.__intro.duration, particles: window.__intro.particles }))));
const files = [];
for (const t of times.split(',').map(Number)) {
  await p.evaluate((t) => window.__intro.seek(t), t);
  const f = `${out}/${name}-${vpk}-${t.toFixed(2)}.png`;
  await p.screenshot({ path: f, timeout: 120000 });
  files.push(f);
}
const cols = Math.min(6, files.length), tw = w >= h ? 480 : 240, th = Math.round(tw * h / w);
execFileSync('montage', [...files, '-tile', `${cols}x`, '-geometry', `${tw}x${th}+3+3`, '-background', '#777', `${out}/${name}-${vpk}-sheet.jpg`]);
console.log(`${out}/${name}-${vpk}-sheet.jpg`);
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
