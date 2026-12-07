// Framing audit: for every chapter x scroll position, check mechanically that nothing visible is cut by the
// stage / top bar and that no two texts overlap, and save contact sheets to look at.
//   node frame.mjs <viewport[,viewport]> [section[,section]] [--steps=11] [--wait=650] [--q=nointro] [--noshots]
// viewports: xl d l ls t tp m a s      output: ../../shots/audit/<vp>-<section>.jpg + printed findings
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');

export const VP = {
  xl: [1920, 1080, false], d: [1440, 900, false], l: [1280, 720, false], ls: [1366, 640, false],
  t: [1024, 768, true], tp: [768, 1024, true], m: [390, 844, true], a: [360, 800, true], s: [360, 640, true],
};
const ALL = ['core', 'mobile', 'desktop', 'manager', 'network', 'privacy', 'cross', 'config', 'eco'];
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const pos = args.filter((a) => !a.startsWith('--'));
const vps = (pos[0] || 'd').split(',');
const secs = pos[1] ? pos[1].split(',') : ALL;
const steps = Number(flags.steps || 11);
const out = '/home/dev/hiddify.com/.cache/home-cinematic/shots/audit';
fs.mkdirSync(out, { recursive: true });
const base = 'http://127.0.0.1:8011/' + (process.env.AUDIT_DIR || 'home-cinematic-audit') + '/index.html?' + (flags.q || 'nointro');

// runs in the page: returns a list of findings for the section's stage as it is on screen now
function check(id) {
  const sec = document.getElementById(id);
  const stage = sec.querySelector('.stage');
  if (!stage) return [];
  const S = stage.getBoundingClientRect();
  const top = document.getElementById('top').getBoundingClientRect().bottom;
  const DECOR = /(halo|glow|floor|night|veil|shadow|sheen|glare|ribbon|bg|grid|aura|blur|code|stills|thread|leaders|map|orbit|ring|wire|beam|dust|noise)/;
  const out = [];
  const vis = (n) => {
    let o = 1;
    for (let e = n; e && e !== stage.parentNode; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      o *= parseFloat(cs.opacity);
      if (o < 0.25) return 0;
    }
    return o;
  };
  // clip rect of the nearest overflow-clipping ancestor inside the stage (device screens, windows, strips)
  const clipOf = (n) => {
    let r = { left: S.left, top: S.top, right: S.right, bottom: S.bottom };
    for (let e = n.parentElement; e && e !== stage; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.overflow !== 'visible' || cs.clipPath !== 'none') {
        const b = e.getBoundingClientRect();
        r = { left: Math.max(r.left, b.left), top: Math.max(r.top, b.top), right: Math.min(r.right, b.right), bottom: Math.min(r.bottom, b.bottom) };
      }
    }
    return r;
  };
  const name = (n) => (n.className && n.className.baseVal !== undefined ? n.className.baseVal : n.className || n.tagName).toString().split(' ')[0] || n.tagName;
  const texts = [];
  const walk = document.createTreeWalker(stage, NodeFilter.SHOW_ELEMENT);
  for (let n = walk.currentNode; n; n = walk.nextNode()) {
    if (n.closest('[aria-hidden="true"]') && !/IMG|CANVAS/.test(n.tagName)) continue;
    const cls = name(n);
    if (DECOR.test(cls)) continue;
    const hasText = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim().length > 1);
    const isMedia = /^(IMG|VIDEO)$/.test(n.tagName);
    if (!hasText && !isMedia) continue;
    if (!vis(n)) continue;
    const r = n.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const c = clipOf(n);
    // an element fully clipped away by its own frame is simply off (a paged screen, a strip neighbour)
    const ix = Math.min(r.right, c.right) - Math.max(r.left, c.left), iy = Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top);
    if (ix <= 1 || iy <= 1) continue;
    const insideFrame = c.left > S.left + 1 || c.top > S.top + 1 || c.right < S.right - 1 || c.bottom < S.bottom - 1;
    const tag = `${cls}${hasText ? ' "' + n.textContent.trim().slice(0, 22) + '"' : ''}`;
    if (hasText) {
      const cut = [];
      if (r.left < c.left - 1.5) cut.push('L' + Math.round(c.left - r.left));
      if (r.right > c.right + 1.5) cut.push('R' + Math.round(r.right - c.right));
      if (r.top < c.top - 1.5) cut.push('T' + Math.round(c.top - r.top));
      if (r.bottom > c.bottom + 1.5) cut.push('B' + Math.round(r.bottom - c.bottom));
      if (cut.length) out.push(`CUT ${tag} ${cut.join(' ')}${insideFrame ? ' (by its frame)' : ''}`);
      if (!insideFrame && r.top < top - 2 && r.bottom > S.top + 4) out.push(`UNDER-TOPBAR ${tag} by ${Math.round(top - r.top)}`);
      const fs = parseFloat(getComputedStyle(n).fontSize) * (n.offsetWidth ? r.width / n.offsetWidth : 1);
      if (fs < 9.5 && !n.closest('img,figure,[class*="screen"],[class*="term"],[class*="chrome"],[class*="bar"]')) out.push(`TINY ${tag} ${fs.toFixed(1)}px`);
      texts.push({ n, r, tag });
    } else if (!insideFrame) {
      const offX = Math.max(0, S.left - r.left) + Math.max(0, r.right - S.right), offY = Math.max(0, S.top - r.top) + Math.max(0, r.bottom - S.bottom);
      if (offX > r.width * 0.06 || offY > r.height * 0.06) out.push(`MEDIA-CUT ${tag} x${Math.round(offX)} y${Math.round(offY)}`);
    }
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (a.n.contains(b.n) || b.n.contains(a.n)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 3 && h > 3 && w * h > 0.3 * Math.min(a.r.width * a.r.height, b.r.width * b.r.height)) out.push(`OVERLAP ${a.tag} <> ${b.tag}`);
  }
  // rail over content
  const rail = document.getElementById('rail');
  if (rail && getComputedStyle(rail).display !== 'none') {
    const R = rail.getBoundingClientRect();
    for (const t of texts) if (t.r.right > R.left && t.r.left < R.right && t.r.bottom > R.top && t.r.top < R.bottom) out.push(`RAIL-OVER ${t.tag}`);
  }
  return [...new Set(out)];
}

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let total = 0;
for (const vpk of vps) {
  const [w, h, touch] = VP[vpk];
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(base, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  for (const id of secs) {
    const files = [];
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1);
      await p.evaluate(([id, f]) => {
        const el = document.getElementById(id);
        const st = el.querySelector('.stage');
        const span = st && st.parentNode !== el ? st.parentNode.offsetHeight - innerHeight : el.offsetHeight - innerHeight;
        const topY = st && st.parentNode !== el ? st.parentNode.getBoundingClientRect().top + scrollY : el.offsetTop;
        const y = topY + f * Math.max(0, span);
        if (window.__hd && window.__hd.lenis) window.__hd.lenis.scrollTo(y, { immediate: true, force: true });
        scrollTo(0, y);
      }, [id, f]);
      await p.waitForTimeout(Number(flags.wait || 650) + (id === 'core' && i === 0 ? 5000 : id === 'core' ? 900 : 0));
      const found = await p.evaluate(check, id);
      for (const x of found) { console.log(`${vpk} ${id}@${f.toFixed(1)} ${x}`); total++; }
      if (!flags.noshots) {
        const file = `${out}/_${vpk}-${id}-${i}.jpg`;
        try { await p.screenshot({ path: file, type: 'jpeg', quality: 70, timeout: 240000 }); files.push(file); }
        catch (e) { console.log(`${vpk} ${id}@${f.toFixed(1)} SHOT-TIMEOUT (machine too slow for this frame)`); }
      }
    }
    if (files.length) {
      const cols = w > h ? 4 : 6, gw = w > h ? 480 : 240;
      execFileSync('montage', [...files, '-tile', `${cols}x`, '-geometry', `${gw}x+3+3`, '-background', '#777', `${out}/${vpk}-${id}.jpg`]);
      files.forEach((f) => fs.unlinkSync(f));
    }
  }
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(`${vpk}: scrollWidth ${sw} / ${w}${sw > w ? '  <-- OVERFLOW' : ''}; ${errs.length ? errs.join(' | ') : 'no console errors'}`);
  await c.close();
}
console.log('findings:', total);
await b.close();
