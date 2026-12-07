// Scroll-cost profile per chapter.
//   node perf.mjs [viewport=d] [section[,section]] [--label=before] [--gl=egl|swiftshader] [--step=60]
// For each chapter: real wheel events (so Lenis and the scrubbed timelines run as for a visitor) from the
// chapter's top to its end at a constant speed, one event per frame, while CDP tracing + Performance metrics
// record what the main thread did. Reports, per rendered frame: script / style / layout / paint (main thread)
// and raster (worker threads, software GL on this machine, so only comparable with itself), plus forced
// layouts, long tasks (> 50 ms) and frames slower than 1.5x the median interval.
// Results are appended to ../../shots/audit/perf.jsonl
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');

const VP = { xl: [1920, 1080, false], d: [1440, 900, false], l: [1280, 720, false], t: [1024, 768, true], m: [390, 844, true], a: [360, 800, true] };
const ALL = ['core', 'mobile', 'desktop', 'manager', 'network', 'privacy', 'cross', 'config', 'eco'];
const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const pos = args.filter((a) => !a.startsWith('--'));
const vpk = pos[0] || 'd';
const secs = pos[1] ? pos[1].split(',') : ALL;
const [w, h, touch] = VP[vpk];
const step = Number(flags.step || 60);
const GL = flags.gl === 'swiftshader'
  ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  : ['--use-gl=angle', '--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'];

const b = await chromium.launch({ args: GL });
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: touch ? 2 : 1, hasTouch: touch, isMobile: touch });
const p = await c.newPage();
const cdp = await c.newCDPSession(p);
await cdp.send('Performance.enable');
await p.goto((process.env.AUDIT_URL || 'http://127.0.0.1:8011/' + (process.env.AUDIT_DIR || 'home-cinematic-audit') + '/index.html') + '?nointro' + (flags.q ? '&' + flags.q : ''), { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
const renderer = await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'none'; });
console.log(`viewport ${vpk} ${w}x${h}  GL: ${renderer}`);
const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
const out = [];

for (const id of secs) {
  // warm up: visit the chapter once so lazy init, image decode and shader compile are not measured
  const geo = await p.evaluate((id) => {
    const el = document.getElementById(id);
    const st = el.querySelector('.stage');
    const box = st && st.parentNode !== el ? st.parentNode : el;
    const top = box.getBoundingClientRect().top + scrollY;
    return { top, span: box.offsetHeight - innerHeight };
  }, id);
  const jump = (y) => p.evaluate((y) => { if (window.__hd.lenis) window.__hd.lenis.scrollTo(y, { immediate: true, force: true }); scrollTo(0, y); }, y);
  await jump(geo.top + geo.span * 0.5); await p.waitForTimeout(id === 'core' ? 6000 : 1500);
  await jump(geo.top + geo.span); await p.waitForTimeout(700);
  await jump(geo.top - h * 0.6); await p.waitForTimeout(900);

  await p.evaluate(() => {
    window.__pf = { t: [], long: 0, run: true };
    const f = (now) => { if (!window.__pf.run) return; window.__pf.t.push(now); requestAnimationFrame(f); };
    requestAnimationFrame(f);
    try { new PerformanceObserver((l) => { window.__pf.long += l.getEntries().length; }).observe({ entryTypes: ['longtask'] }); } catch (e) { /* none */ }
  });
  const events = [];
  cdp.on('Tracing.dataCollected', (d) => events.push(...d.value));
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline', transferMode: 'ReportEvents' });
  const m0 = await metrics();
  const total = geo.span + h * 0.6;
  const n = Math.ceil(total / step);
  if (touch) {
    // touch devices scroll natively: drive the scroll position one step per frame
    await p.evaluate(([y0, n, step]) => new Promise((res) => { let i = 0; const f = () => { scrollTo(0, y0 + ++i * step); i < n ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }), [geo.top - h * 0.6, n, step]);
  } else {
    await p.mouse.move(w / 2, h / 2);
    for (let i = 0; i < n; i++) { await cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: w / 2, y: h / 2, deltaX: 0, deltaY: step }); await p.waitForTimeout(16); }
  }
  await p.waitForTimeout(1200); // Lenis settles
  const m1 = await metrics();
  const done = new Promise((res) => cdp.once('Tracing.tracingComplete', res));
  await cdp.send('Tracing.end'); await done;
  cdp.removeAllListeners('Tracing.dataCollected');
  const pf = await p.evaluate(() => { window.__pf.run = false; return window.__pf; });

  const sum = (names) => events.filter((e) => e.ph === 'X' && names.includes(e.name)).reduce((a, e) => a + (e.dur || 0), 0) / 1000;
  const count = (name) => events.filter((e) => e.name === name).length;
  const frames = pf.t.length;
  const dts = pf.t.slice(1).map((t, i) => t - pf.t[i]).sort((a, b) => a - b);
  const med = dts[Math.floor(dts.length / 2)] || 16.7;
  const slow = dts.filter((d) => d > med * 1.5).length;
  const forced = events.filter((e) => e.name === 'Layout' && e.args && e.args.beginData && e.args.beginData.stackTrace).length;
  const r = {
    label: flags.label || '', vp: vpk, id, gl: renderer.includes('llvmpipe') ? 'llvmpipe (software)' : renderer.includes('SwiftShader') ? 'swiftshader (software)' : renderer,
    frames, medFrameMs: +med.toFixed(1), slowFrames: slow, longTasks: pf.long,
    perFrame: {
      script: +(((m1.ScriptDuration - m0.ScriptDuration) * 1000) / frames).toFixed(2),
      style: +(((m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000) / frames).toFixed(2),
      layout: +(((m1.LayoutDuration - m0.LayoutDuration) * 1000) / frames).toFixed(2),
      paint: +(sum(['Paint', 'PrePaint', 'Layerize', 'UpdateLayer', 'PaintImage']) / frames).toFixed(2),
      raster: +(sum(['RasterTask', 'GPUTask']) / frames).toFixed(2),
      mainTask: +(((m1.TaskDuration - m0.TaskDuration) * 1000) / frames).toFixed(2),
    },
    layouts: m1.LayoutCount - m0.LayoutCount, forcedLayouts: forced, styleRecalcs: m1.RecalcStyleCount - m0.RecalcStyleCount, paints: count('Paint'),
  };
  out.push(r);
  const f = r.perFrame;
  console.log(`${id.padEnd(8)} frames ${String(frames).padStart(4)} med ${r.medFrameMs}ms slow ${String(slow).padStart(3)} long ${String(pf.long).padStart(2)} | per frame: script ${f.script} style ${f.style} layout ${f.layout} paint ${f.paint} raster ${f.raster} task ${f.mainTask} | layouts ${r.layouts} (forced ${forced}) recalcs ${r.styleRecalcs} paints ${r.paints}`);
}
fs.mkdirSync('/home/dev/hiddify.com/.cache/home-cinematic/shots/audit', { recursive: true });
fs.appendFileSync('/home/dev/hiddify.com/.cache/home-cinematic/shots/audit/perf.jsonl', out.map((r) => JSON.stringify(r)).join('\n') + '\n');
await b.close();
