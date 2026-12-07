// Real-time run of the intro: node intro-live.mjs <viewport> <name> [query]
// Screenshots at wall-clock times (first paint included), rAF pacing of the whole run, final state.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const VP = { xl: [1920, 1080, 1], d: [1440, 900, 1], l: [1280, 720, 1], tp: [768, 1024, 2], m: [390, 844, 2], a: [360, 800, 2] };
const [vpk = 'd', name = 'live', query = ''] = process.argv.slice(2);
const [w, h, dsf] = VP[vpk];
const out = '/home/dev/hiddify.com/.cache/home-cinematic/shots/intro2';
fs.mkdirSync(out, { recursive: true });
const base = process.env.INTRO_URL || 'http://127.0.0.1:8011/home-cinematic-intro/index.html';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, reducedMotion: query.includes('rm=1') ? 'reduce' : 'no-preference' });
const p = await c.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
await p.addInitScript(() => {
  window.__raf = []; let last = 0;
  const loop = (t) => { if (last) window.__raf.push(t - last); last = t; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
const times = (process.env.TIMES || '0,60,150,300,600,1000,1600,2300,2700,3100,3500,3900,4300,4700,5100,5500,5900,6300,7000,8200').split(',').map(Number);
if (process.env.THROTTLE) { const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.THROTTLE) }); }
const skipAt = Number(process.env.SKIP_AT || 0); let skipped = false;
const t0 = Date.now();
p.goto(base + (query ? '?' + query : ''), { waitUntil: 'commit' }).catch(() => {});
const files = [];
for (const t of times) {
  const wait = t - (Date.now() - t0);
  if (wait > 0) await p.waitForTimeout(wait);
  if (skipAt && !skipped && t >= skipAt) { skipped = true; await (process.env.SKIP_KEY ? p.keyboard.press('Escape') : p.click('.intro__skip', { timeout: 5000 }).catch((e) => errs.push('skip: ' + e.message.split('\n')[0]))); }
  const f = `${out}/${name}-${vpk}-${String(t).padStart(4, '0')}.png`;
  try { await p.screenshot({ path: f, timeout: 20000 }); files.push(f); } catch (e) { errs.push('shot ' + t + ': ' + e.message.split('\n')[0]); }
}
const info = await p.evaluate(() => {
  const r = window.__raf.slice().sort((a, b) => a - b), n = r.length;
  const q = (x) => +(r[Math.floor(n * x)] || 0).toFixed(1);
  return { marks: window.__intro && Object.fromEntries(Object.entries(window.__intro.marks).map(([k, v]) => [k, Math.round(v)])), mode: window.__intro && window.__intro.mode, particles: window.__intro && window.__intro.particles, introGone: !document.getElementById('intro'),
    seen: document.documentElement.classList.contains('intro-seen'), locked: document.documentElement.classList.contains('is-locked'),
    raf: { frames: n, median: q(0.5), p95: q(0.95), max: +(r[n - 1] || 0).toFixed(1) },
    pace: (() => { const a = (window.__intro && window.__intro.pace || []).slice().sort((x, y) => x - y); return a.length ? { frames: a.length, median: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * 0.95)].toFixed(1), max: +a[a.length - 1].toFixed(1), load: window.__intro.load } : null; })() };
});
console.log(JSON.stringify(info));
const cols = Math.min(7, files.length), tw = w >= h ? 400 : 200, th = Math.round(tw * h / w);
execFileSync('montage', [...files, '-tile', `${cols}x`, '-geometry', `${tw}x${th}+3+3`, '-background', '#777', `${out}/${name}-${vpk}-sheet.jpg`]);
console.log(`${out}/${name}-${vpk}-sheet.jpg`);
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
