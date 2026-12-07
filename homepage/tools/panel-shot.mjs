// English HiddifyManager dashboard shots for the homepage (manager-panel.webp 1280x800, manager-phone.webp 390x844),
// with demo numbers (tools/panel-demo.js) because the test servers have no traffic.
//   U=<admin link> node tools/panel-shot.mjs <out-dir>        (the link comes from ~/.claude/hiddify/hm.sh url main;
//   it holds the admin secret: pass it in the environment only, never write it anywhere)
// The demo numbers are put in where the page parses JSON (the dashboard comes over the live channel or over HTTP),
// so every way the data arrives gets them. IPs, the host name and UUIDs on the page are replaced before the shot.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const U = process.env.U, OUT = process.argv[2];
if (!U || !OUT) { console.error('usage: U=<admin link> node tools/panel-shot.mjs <out-dir>'); process.exit(1); }
const demo = fs.readFileSync(new URL('./panel-demo.js', import.meta.url), 'utf8');
const init = `(() => {
  const fn = new Function('d', ${JSON.stringify(demo)});
  const isSnap = (o) => o && typeof o === 'object' && 'range_days' in o && 'generated_at' in o;
  let walk = (o, depth) => { if (!o || typeof o !== 'object' || depth > 4) return o; if (isSnap(o)) return fn(o);
    for (const k of Object.keys(o)) o[k] = walk(o[k], depth + 1); return o; };
  const P = JSON.parse;
  JSON.parse = function (t, r) { const v = P.call(this, t, r); try { return walk(v, 0); } catch (e) { return v; } };
  const J = Response.prototype.json;
  Response.prototype.json = async function () { const v = await J.call(this); try { return walk(v, 0); } catch (e) { return v; } };
  const D = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'response');
  Object.defineProperty(XMLHttpRequest.prototype, 'response', { configurable: true, get() {
    const v = D.get.call(this); if (this.__hd) return this.__hd; try { this.__hd = walk(v, 0); return this.__hd; } catch (e) { return v; } } });
  const T = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'responseText');
  Object.defineProperty(XMLHttpRequest.prototype, 'responseText', { configurable: true, get() {
    const t = T.get.call(this); if (!/"range_days"/.test(t)) return t; try { return JSON.stringify(walk(P.call(JSON, t), 0)); } catch (e) { return t; } } });
  window.__snaps = 0; const W = walk; walk = (o, d) => { if (isSnap(o)) window.__snaps++; return W(o, d); };
  try { localStorage.setItem('hiddify.pwaInstall.dismissed', '1'); } catch (e) {}
})();`;
const host = new URL(U).hostname;
const b = await chromium.launch();
for (const [name, vp, mobile] of [['manager-panel', { width: 1280, height: 800 }, false], ['manager-phone', { width: 390, height: 844 }, true]]) {
  const ctx = await b.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 2, ignoreHTTPSErrors: true, serviceWorkers: 'block', locale: 'en-US' });
  // the test servers do not answer the dashboard now: it is answered here, with demo numbers only
  const fn = new Function('d', demo);
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (!u.pathname.endsWith('/admin/dashboard/')) return r.continue();
    const days = Number(u.searchParams.get('days')) || 30;
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fn({ range_days: days, generated_at: '', series: [], nodes: [] })) });
  });
  await ctx.addInitScript(init);
  const p = await ctx.newPage();
  await p.goto(U, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await p.waitForTimeout(9000);
  // redact anything private that is on the page as text
  await p.evaluate((host) => {
    const re = [/\b(\d{1,3}\.){3}\d{1,3}\b/g, /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, new RegExp(host.replace(/\./g, '\\.'), 'g')];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) { let t = n.textContent; re.forEach((r) => { t = t.replace(r, '•••'); }); if (t !== n.textContent) n.textContent = t; }
  }, host);
  await p.screenshot({ path: path.join(OUT, name + '.png') });
  const lang = await p.evaluate(() => document.documentElement.lang);
  console.log(name, 'lang', lang, 'snaps', await p.evaluate(() => window.__snaps), 'kpi', (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').match(/ONLINE USERS.{0,60}/)?.[0]);
  await ctx.close();
}
await b.close();
