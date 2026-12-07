// Which GL does Chromium get with each flag set? node gpu.mjs
import { createRequire } from 'node:module';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const sets = {
  swiftshader: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  egl: ['--use-gl=angle', '--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'],
  vulkan: ['--use-angle=vulkan', '--enable-features=Vulkan', '--enable-gpu', '--ignore-gpu-blocklist'],
  default: ['--enable-gpu', '--ignore-gpu-blocklist'],
};
for (const [k, args] of Object.entries(sets)) {
  try {
    const b = await chromium.launch({ args });
    const p = await b.newPage();
    const r = await p.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); if (!c) return 'no webgl2'; const e = c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'no ext'; });
    console.log(k, '->', r);
    await b.close();
  } catch (e) { console.log(k, 'ERR', e.message.split('\n')[0]); }
}
