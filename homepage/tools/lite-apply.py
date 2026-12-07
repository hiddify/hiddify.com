#!/usr/bin/env python3
"""One-off: the automatic light mode for slow phones (measured, not guessed). Already applied."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def sub(path, pairs):
    p = ROOT / path
    s = p.read_text()
    for a, b in pairs:
        assert a in s, (path, a[:70])
        s = s.replace(a, b, 1)
    p.write_text(s)


sub('src/js/quality.js', [
    ("//   ?tier=high|mid|low  ?webgl=0  ?rm=1 (reduced motion)  ?nointro  ?touch=1",
     "//   ?tier=high|mid|low  ?webgl=0  ?rm=1 (reduced motion)  ?nointro  ?touch=1  ?lite=1|0 (light mode on / never)\n"
     "// Light mode: a device that could not keep up (measured while scrolling, see main.js) is remembered for a\n"
     "// week and gets the cheap version of every heavy effect from the start."),
    ("  if (qs.get('tier')) tier = qs.get('tier');\n",
     "  if (qs.get('tier')) tier = qs.get('tier');\n"
     "  let lite = qs.get('lite') === '1';\n"
     "  try { if (Date.now() - Number(localStorage.getItem('hd-lite') || 0) < 7 * 864e5) lite = true; } catch (e) { /* private mode */ }\n"
     "  if (qs.get('lite') === '0') lite = false;\n"
     "  if (lite) tier = 'low';\n"),
    ("    reduced, touch, mobile, tablet, webgl, tier, saveData,\n    dpr: Math.min(devicePixelRatio || 1, tier === 'high' ? 2 : 1.5),",
     "    reduced, touch, mobile, tablet, webgl, tier, saveData, lite,\n    liteLocked: qs.get('lite') === '0',\n    dpr: Math.min(devicePixelRatio || 1, lite ? 1.25 : tier === 'high' ? 2 : 1.5),"),
])

sub('src/js/main.js', [
    ("root.classList.toggle('rm', q.reduced);",
     "root.classList.toggle('rm', q.reduced);\nroot.classList.toggle('lite', q.lite);"),
    ("const ctx = {\n  gsap, ScrollTrigger, q, lenis,",
     """// ---- light mode: sections register what they can switch to its cheap version at run time
const liteHooks = [];
function goLite() {
  if (q.lite || q.liteLocked) return;
  q.lite = true; q.tier = 'low'; q.dpr = Math.min(q.dpr, 1.25);
  root.classList.add('lite');
  root.classList.replace('tier-high', 'tier-low'); root.classList.replace('tier-mid', 'tier-low');
  try { localStorage.setItem('hd-lite', String(Date.now())); } catch (e) { /* private mode */ }
  liteHooks.forEach((fn) => { try { fn(); } catch (err) { console.warn('[lite]', err); } });
}

const ctx = {
  gsap, ScrollTrigger, q, lenis, goLite,
  /** Run fn when the page switches to light mode (never called if it started in it). */
  onLite(fn) { liteHooks.push(fn); },"""),
    ("window.__hd = ctx; // for tests",
     """window.__hd = ctx; // for tests

// ---- the measurement: frames drawn while the page is being scrolled. If, out of the last 50 of them, 17 took
// longer than 28 ms (under ~36 fps), the device cannot keep up: switch to light mode. Single hitches (a section
// starting, an image decoding) do not add up to that; a tab coming back from the background is ignored.
if (!q.lite && !q.liteLocked && !q.reduced) {
  const win = new Uint8Array(50);
  let n = 0, slow = 0, lastT = 0, lastY = -1, seen = 0;
  const watch = (t) => {
    if (q.lite) return;
    const y = scrollY, dt = t - lastT;
    lastT = t;
    if (y !== lastY && dt > 0 && dt < 250 && root.classList.contains('intro-seen')) {
      const s = dt > 28 ? 1 : 0;
      slow += s - win[n]; win[n] = s; n = (n + 1) % 50; seen++;
      if (seen >= 50 && slow >= 17) { goLite(); return; }
    }
    lastY = y;
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
}"""),
])

# ---- core: pre-rendered stills in light mode (at start, or swapped in at run time)
sub('src/js/sections/core.js', [
    ("  if (q.webgl) {\n    try {\n      const { createScene } = await import('./core/scene.js');",
     "  if (q.webgl && !q.lite) {\n    try {\n      const { createScene } = await import('./core/scene.js');"),
    ("  if (!scene) await useStills();\n",
     """  if (!scene) await useStills();
  // light mode switched on while the live scene exists: free the GPU, show the stills of the same scene
  ctx.onLite(async () => {
    if (!scene) return;
    const old = scene;
    scene = null;
    await useStills();
    el.classList.remove('is-live');
    try { old.dispose(); } catch (e) { /* context already gone */ }
    dirty = true;
  });
"""),
])

# ---- hero: cheaper stream, slower chart updates, button canvas at half rate
sub('src/js/sections/hero/stream.js', [
    ("  return { layout, draw, loadGL, onArrive(fn) { arrive = fn; } };",
     "  // light mode: back to the Canvas 2D stream (no second WebGL context next to the page's other canvases)\n"
     "  ctx.onLite(() => { gl3 = null; el.classList.remove('has-gl'); if (glCanvas) glCanvas.style.display = 'none'; if (lastArgs) draw2d(lastArgs[0], lastArgs[1]); });\n"
     "  return { layout, draw, loadGL, onArrive(fn) { arrive = fn; } };"),
])
sub('src/js/sections/hero.js', [
    ("  const dashStep = q.tier === 'high' ? 0 : 1 / 30;\n  let dashAt = -1;",
     "  const dashStep = () => (q.lite ? 1 / 12 : q.tier === 'high' ? 0 : 1 / 30);\n  let dashAt = -1;"),
    ("    if (time - dashAt >= dashStep) { dashAt = time; dash.tick(time, st.flow); }",
     "    if (time - dashAt >= dashStep()) { dashAt = time; dash.tick(time, st.flow); }"),
])
sub('src/js/sections/hero/phone.js', [
    ("    const dt = Math.min(0.1, delta / 1000);\n    const moving = look !== 'idle' || Math.abs(S.down) + Math.abs(S.up) > 0.01;\n    if (!moving && !dirty) return;\n    S.clock += dt;",
     "    let dt = Math.min(0.1, delta / 1000);\n    const moving = look !== 'idle' || Math.abs(S.down) + Math.abs(S.up) > 0.01;\n    if (!moving && !dirty) return;\n"
     "    // light mode: the button is redrawn every other frame (its own clock keeps the right pace)\n"
     "    if (q.lite && !dirty) { held += dt; if ((skip = !skip)) return; dt = held; held = 0; }\n"
     "    S.clock += dt;"),
    ("  let visible = true, dirty = true;\n  connect.eventCallback('onUpdate', () => { dirty = true; });",
     "  let visible = true, dirty = true, skip = false, held = 0;\n  connect.eventCallback('onUpdate', () => { dirty = true; });"),
])

# ---- css: what light mode drops
p = ROOT / 'src/css/base.css'
p.write_text(p.read_text() + """
/* ---------- light mode (slow devices, see js/main.js) ---------- */
.lite .hero__halo{display:none}
.lite .hd-chart,.lite .hd-spark{will-change:auto}
""")
print('applied')
