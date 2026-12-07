// Reverse-scroll check: every chapter must look the same at a scroll position whether it was reached
// going down or coming back up. Runs with reduced motion (rm=1) so ambient loops stand still and
// two screenshots of the same position can be compared pixel by pixel; this also exercises rm=1.
//   node reverse.mjs [viewport=d] [section[,section]]
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');

const VP = { xl: [1920, 1080, false], d: [1440, 900, false], l: [1280, 720, false], t: [1024, 768, true], tp: [768, 1024, true], m: [390, 844, true], a: [360, 800, true] };
const ALL = ['core', 'mobile', 'desktop', 'manager', 'network', 'privacy', 'cross', 'config', 'eco'];
const [vpk = 'd', list] = process.argv.slice(2);
const secs = list ? list.split(',') : ALL;
const [w, h, touch] = VP[vpk];
const out = '/home/dev/hiddify.com/.cache/home-cinematic/shots/audit';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
const p = await c.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto('http://127.0.0.1:8011/' + (process.env.AUDIT_DIR || 'home-cinematic-audit') + '/index.html?nointro&rm=1', { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
const go = async (id, f) => {
  await p.evaluate(([id, f]) => {
    const el = document.getElementById(id);
    const st = el.querySelector('.stage');
    const box = st && st.parentNode !== el ? st.parentNode : el;
    const y = box.getBoundingClientRect().top + scrollY + f * Math.max(0, box.offsetHeight - innerHeight);
    if (window.__hd && window.__hd.lenis) window.__hd.lenis.scrollTo(y, { immediate: true, force: true });
    scrollTo(0, y);
  }, [id, f]);
  await p.waitForTimeout(id === 'core' ? 2500 : 900);
};
let bad = 0;
for (const id of secs) {
  await go(id, 0.5); await p.waitForTimeout(id === 'core' ? 5000 : 600);
  for (const f of [0.15, 0.45, 0.75]) {
    await go(id, f);
    const A = `${out}/_rev-${vpk}-${id}-${f}-down.png`, B = `${out}/_rev-${vpk}-${id}-${f}-up.png`;
    await p.screenshot({ path: A });
    await go(id, 1); await go(id, f);
    await p.screenshot({ path: B });
    let diff = '0';
    try { execFileSync('compare', ['-metric', 'AE', '-fuzz', '4%', A, B, 'null:'], { stdio: ['ignore', 'pipe', 'pipe'] }); }
    catch (e) { diff = String(e.stderr || '').trim().split(/\s/)[0] || '?'; }
    const share = Number(diff) / (w * h);
    const ok = share < 0.002;
    if (!ok) bad++;
    console.log(`${vpk} ${id}@${f} differing pixels ${diff} (${(share * 100).toFixed(3)}%) ${ok ? 'ok' : '<-- NOT THE SAME'}`);
  }
}
console.log(`${vpk}: ${bad} mismatches; ${errs.length ? errs.join(' | ') : 'no console errors'}`);
await b.close();
