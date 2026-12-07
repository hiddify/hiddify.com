#!/usr/bin/env python3
"""One-off: the intro ribbon is born from a point in the middle of the screen, dances for about 4 s, then
flows into the mark. Already applied; kept for the record."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def sub(path, pairs):
    p = ROOT / path
    s = p.read_text()
    for a, b in pairs:
        assert a in s, (path, a[:70])
        s = s.replace(a, b, 1)
    p.write_text(s)


sub('src/js/sections/intro/gl.js', [
    ("uniform float uDpr, uLogo, uM, uTime, uAlpha, uSettle, uStill, uSpan, uRange;",
     "uniform float uDpr, uLogo, uM, uTime, uAlpha, uSettle, uStill, uSpan, uRange, uBirth, uDance;"),
    ("  float ang = bump * (1.1 + 4.6 * exp(-r * 1.15)) + uStill * 0.07 * sin(uTime * 0.9);",
     """  float ang = bump * (1.1 + 4.6 * exp(-r * 1.15)) + uStill * 0.07 * sin(uTime * 0.9);
  // birth: the sheet unwinds out of a point (a tight spiral that opens as it grows)
  ang += uBirth * (3.6 + 7.0 * exp(-r * 2.2));
  // the dance: it sways as a whole, and its arms swing against its heart
  ang += uDance * (0.26 * sin(uTime * 1.25) + 0.2 * sin(uTime * 2.05 + r * 4.0) * (1.0 - exp(-r * 2.5)));"""),
    ("  q *= mix(vec2(1.0), uK, me);",
     """  q *= mix(vec2(1.0), uK, me);
  // it breathes, and leans from side to side
  q *= 1.0 - uDance * (0.05 * sin(uTime * 1.7) + 0.035 * sin(uTime * 2.9 + 1.3));
  q.x += uDance * 0.05 * q.y * sin(uTime * 1.45 + 0.6);"""),
    ("  float fold = 0.0035 + 0.012 * bump + 0.006 * uStill;",
     "  float fold = 0.0035 + 0.012 * bump + 0.006 * uStill + 0.011 * uDance + 0.03 * uBirth;"),
    ("      const fw = G.fw * u.scale * 1.06, fh = Math.max(G.fh * u.scale * 1.3, G.logo * 1.5);",
     "      // (a turning sheet sweeps a circle: its diagonal, not its frame)\n      const reach = Math.hypot(G.fw, G.fh) * u.scale * 1.12;\n      const fw = Math.max(reach, G.logo * 1.5), fh = fw;"),
    ("      gl.uniform2f(U.uFrame, G.fw * u.scale, G.fh * u.scale);",
     "      const sc = Math.max(u.scale, 0.004);\n      gl.uniform2f(U.uFrame, G.fw * sc, G.fh * sc);\n      gl.uniform1f(U.uBirth, u.birth || 0); gl.uniform1f(U.uDance, u.dance || 0);"),
])

sub('src/js/sections/intro.js', [
    ("//   0.0 - 2.2  the fluid ribbon artwork fades in softly and turns\n//   2.2 - 4.6  the ribbon itself winds into a vortex and flows into the Hiddify mark\n//   4.4 - 4.9  the exact vector mark takes over, perfectly sharp\n//   4.9 - 5.3  the mark rests\n",
     "//   0.0 - 1.9  the fluid ribbon is born from a point in the middle of the screen: it unwinds and grows\n//   0.6 - 4.0  it dances: sways, breathes, its arms swing (on top of the clip's own motion)\n//   4.0 - 6.3  the ribbon winds into a vortex and its streaks flow into the Hiddify mark\n//   6.1 - 6.6  the exact vector mark takes over, perfectly sharp\n//   6.6 - 7.0  the mark rests\n"),
    ("//   5.3 - 6.8  the mark fades slowly, then the white clears and the homepage fades in",
     "//   7.0 - 8.5  the mark fades slowly, then the white clears and the homepage fades in"),
    ("const MORPH = [2.2, 4.6], HANDOVER = 5.3, END = 6.8;", "const MORPH = [4.0, 6.3], HANDOVER = 7.0, END = 8.5;"),
    ("  const u = { video: 0, scale: 0.94, p: 0, settle: 0, time: 0 };",
     "  const u = { video: 0, scale: 0.01, p: 0, settle: 0, time: 0, birth: 1, dance: 0 };"),
    ("    clock += Math.min(dt, 1 / 30);\n    tl.time(Math.min(clock, END));",
     "    clock += Math.min(dt, 1 / 30);\n    // the clip stops as the morph begins (it would loop in the middle of it); the shader keeps the sheet moving\n    if (clock > MORPH[0] + 0.25 && !video.paused) { try { video.pause(); } catch (e) { /* no clip */ } }\n    tl.time(Math.min(clock, END));"),
    ("      tl.to(u, { video: 1, duration: 0.9, ease: 'power1.out' }, 0)\n        .to(u, { scale: 1.03, duration: MORPH[1], ease: 'sine.inOut' }, 0)",
     "      tl.to(u, { video: 1, duration: 0.45, ease: 'power1.out' }, 0)\n        // born from a point: it grows while the tight spiral opens\n        .to(u, { scale: 1, duration: 1.9, ease: 'power3.out' }, 0)\n        .to(u, { birth: 0, duration: 1.9, ease: 'power2.out' }, 0)\n        // the dance, easing in as it opens and out as the morph takes over\n        .to(u, { dance: 1, duration: 1.2, ease: 'sine.inOut' }, 0.6)\n        .to(u, { dance: 0, duration: 1.1, ease: 'sine.inOut' }, MORPH[0] - 0.2)\n        .to(u, { scale: 1.04, duration: MORPH[1] - 1.9, ease: 'sine.inOut' }, 1.9)"),
    ("      if (stillOk) tl.fromTo(still, { opacity: 0, scale: 0.94, rotation: 0 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power1.out' }, 0)\n        .to(still, { rotation: 24, scale: 0.5, opacity: 0, duration: 1.7, ease: 'power2.in' }, 2.0);\n      const t0 = stillOk ? 2.5 : 0.4;",
     "      if (stillOk) tl.fromTo(still, { opacity: 0, scale: 0.02, rotation: -200 }, { opacity: 1, scale: 1, rotation: 0, duration: 1.9, ease: 'power3.out' }, 0)\n        .to(still, { rotation: 7, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 1.9)\n        .to(still, { rotation: 30, scale: 0.5, opacity: 0, duration: 1.7, ease: 'power2.in' }, 3.8);\n      const t0 = stillOk ? 4.3 : 0.4;"),
])
print('applied')
