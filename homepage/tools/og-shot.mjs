// The social card (og-home.jpg, 1200x630): the hero at 1200x630 with the bar's menu and tools, the two buttons,
// the notes under the devices and the chapter rail hidden.
//   [HD_LANG=en] node tools/og-shot.mjs <out.png>      (then: convert out.png -quality 86 og-home.jpg)
import { createRequire } from 'node:module';
import { PAGE } from './page.mjs';
const require = createRequire('/home/dev/.claude/hiddify/pw/');
const { chromium } = require('playwright');
const out = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })).newPage();
await p.goto(PAGE + '?nointro&lite=0', { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.addStyleTag({ content: '.top__nav,.top__tools,.hero__btn,.hero__note,.rail{visibility:hidden!important}' });
await p.waitForTimeout(3500);
await p.screenshot({ path: out });
await b.close();
console.log(out);
