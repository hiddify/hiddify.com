import { createRequire } from 'node:module';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
for (const args of [['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'], ['--use-gl=egl', '--ignore-gpu-blocklist'], ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist']]) {
  try {
    const b = await chromium.launch({ args });
    const p = await b.newPage();
    const r = await p.evaluate(() => { const c = document.createElement('canvas'); const gl = c.getContext('webgl2'); if (!gl) return 'no webgl2'; const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'no ext'; });
    console.log(args.join(' '), '=>', r);
    await b.close();
  } catch (e) { console.log(args.join(' '), 'ERR', e.message.slice(0, 80)); }
}
