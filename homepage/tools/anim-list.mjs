// What is still animating while the page stands on a section: CSS animations (and which properties), and how many
// requestAnimationFrame-driven style writes happen. node tools/anim-list.mjs <d|m> <section@f>...
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const VP = { d: [1440, 900, 1, false], m: [390, 844, 2, true] };
const [vpk, ...ats] = process.argv.slice(2);
const [w, h, dsf, touch] = VP[vpk];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch });
const p = await c.newPage();
await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
for (const at of ats) {
  await p.evaluate((s) => { const [id, f] = s.split('@'); const el = document.getElementById(id); scrollTo(0, el.offsetTop + Number(f) * Math.max(0, el.offsetHeight - innerHeight)); }, at);
  await p.waitForTimeout(3000);
  const r = await p.evaluate(async () => {
    const out = {};
    for (const a of document.getAnimations()) {
      if (a.playState !== 'running') continue;
      const el = a.effect.target; if (!el) continue;
      const r = el.getBoundingClientRect();
      const on = r.bottom > 0 && r.top < innerHeight && r.width > 0;
      const props = [...new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)))].filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)).join(',');
      const key = `${on ? 'ON ' : 'off'} ${(el.className.baseVal ?? el.className).toString().split(' ')[0] || el.tagName} [${props}] ${Math.round(r.width)}x${Math.round(r.height)}`;
      out[key] = (out[key] || 0) + 1;
    }
    // style mutations per second (scripts writing styles / attributes every frame)
    let n = 0; const who = {};
    const mo = new MutationObserver((ms) => { for (const m of ms) { n++; const t = m.target; const k = (t.className?.baseVal ?? t.className ?? '').toString().split(' ')[0] || t.nodeName; who[k] = (who[k] || 0) + 1; } });
    mo.observe(document.body, { attributes: true, subtree: true, characterData: true, childList: true });
    await new Promise((res) => setTimeout(res, 2000)); mo.disconnect();
    return { anims: out, mut: Math.round(n / 2), who: Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k}:${Math.round(v / 2)}`) };
  });
  console.log(`== ${at}  mutations/s ${r.mut}  ${r.who.join(' ')}`);
  for (const [k, v] of Object.entries(r.anims).sort()) if (k.startsWith('ON') || true) console.log('   ', v, k);
}
await b.close();
