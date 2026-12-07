// What is on screen before the scripts run? node firstpaint.mjs <d|m>
// 1) all scripts stripped (as a proxy that delays every script would do at first paint) -> must be pure white
// 2) scripts delayed by 1.2 s -> white until they arrive, then the intro; never the raw page
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const { PNG } = (() => { try { return require('pngjs'); } catch (e) { return {}; } })();
const VP = { d: [1440, 900, 1], m: [390, 844, 2] };
const [vpk = 'm'] = process.argv.slice(2);
const [w, h, dsf] = VP[vpk];
const url = PAGE;
const out = '/home/dev/hiddify.com/.cache/home-cinematic/shots';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const white = async (p) => p.evaluate(async () => {
  // the topmost element at a grid of points must belong to the white intro
  let bad = 0;
  for (let x = 0.1; x < 1; x += 0.2) for (let y = 0.1; y < 1; y += 0.2) {
    const e = document.elementFromPoint(innerWidth * x, innerHeight * y);
    if (!e || !e.closest('.intro')) bad++;
  }
  const vis = [...document.querySelectorAll('main > :not(.intro)')].filter((e) => getComputedStyle(e).visibility !== 'hidden').length;
  return { coveredByIntro: bad === 0, visibleSections: vis, topOpacity: getComputedStyle(document.querySelector('.top')).opacity };
});
// 1
{
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  const p = await c.newPage();
  await p.route(url, async (route) => {
    const r = await route.fetch();
    const body = (await r.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
    await route.fulfill({ response: r, body });
  });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/fp-${vpk}-noscripts.png` });
  console.log('no scripts:', JSON.stringify(await white(p)));
  await c.close();
}
// 2
{
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  const p = await c.newPage();
  await p.route(/\.js(\?|$)/, async (route) => { await new Promise((r) => setTimeout(r, 1200)); await route.continue(); });
  const t0 = Date.now();
  p.goto(url, { waitUntil: 'commit' }).catch(() => {});
  for (const t of [150, 400, 800, 1150, 1600, 2400, 3400]) {
    const wait = t - (Date.now() - t0); if (wait > 0) await p.waitForTimeout(wait);
    const s = await white(p).catch((e) => ({ err: String(e).slice(0, 60) }));
    await p.screenshot({ path: `${out}/fp-${vpk}-${t}.png` }).catch(() => {});
    console.log('delayed scripts t=' + t, JSON.stringify(s));
  }
  await c.close();
}
await b.close();
