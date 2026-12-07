// Main-thread cost of the page standing still on a section for 5 s: node tools/idle-cost.mjs <d|m> <section@f> [query]
// Prints ms of script / style+layout / total task time per second, and frames drawn per second.
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const VP = { d: [1440, 900, 1, false], m: [390, 844, 2, true] };
const [vpk = 'm', at = 'hero@0', query = 'nointro&lite=0', rate = '1'] = process.argv.slice(2);
const [w, h, dsf, touch] = VP[vpk];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch });
const p = await c.newPage();
await p.goto(`${PAGE}?${query}`, { waitUntil: 'load' });
await p.evaluate((s) => { const [id, f] = s.split('@'); const el = document.getElementById(id); scrollTo(0, el.offsetTop + Number(f) * Math.max(0, el.offsetHeight - innerHeight)); }, at);
await p.waitForTimeout(3500);
const cdp = await c.newCDPSession(p);
await cdp.send('Performance.enable');
if (rate !== '1') await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(rate) });
const get = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
await p.evaluate(() => { window.__f = 0; const t = () => { window.__f++; requestAnimationFrame(t); }; requestAnimationFrame(t); });
const a = await get(); await p.waitForTimeout(5000); const z = await get();
const fr = await p.evaluate(() => window.__f);
const d = (k) => ((z[k] - a[k]) * 1000 / 5).toFixed(0);
console.log(`${vpk} ${at} x${rate}: script ${d('ScriptDuration')} ms/s  style+layout ${((z.RecalcStyleDuration - a.RecalcStyleDuration + z.LayoutDuration - a.LayoutDuration) * 200).toFixed(0)} ms/s  task ${d('TaskDuration')} ms/s  frames ${(fr / 5).toFixed(0)}/s`);
await b.close();
