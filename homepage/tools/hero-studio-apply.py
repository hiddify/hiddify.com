#!/usr/bin/env python3
"""One-off: hero = only two devices, bigger. The panel sits in an Apple Studio Display, the iPhone is a real
3D body (visible side with the side button and Camera Control) turned further towards the display.
Already applied."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def sub(path, pairs):
    p = ROOT / path
    s = p.read_text()
    for a, b in pairs:
        assert a in s, (path, a[:70])
        s = s.replace(a, b, 1)
    p.write_text(s)


# ---- markup: the display round the dashboard, the phone's side, no visible headline / tags
sub('src/partials/hero.html', [
    ('    <header class="hero__head">', '    <header class="hero__head sr">'),
    ('        <!--@include _hero-dash-->\n',
     '        <div class="sd">\n          <div class="sd__body"><div class="sd__screen">\n        <!--@include _hero-dash-->\n'
     '          <i class="sd__glare"></i></div></div>\n          <div class="sd__stand"><i></i></div>\n        </div>\n'),
])
p = ROOT / 'src/partials/hero.html'
s = p.read_text()
s = '\n'.join(l for l in s.splitlines() if 'hero__tag' not in l and 'hero__hint' not in l) + '\n'
p.write_text(s)

sub('src/partials/_hero-phone.html', [
    ('        <div class="ph">\n',
     '        <div class="ph">\n          <!-- the side of the body (seen when the phone is turned): side button and Camera Control -->\n'
     '          <div class="ph__side" aria-hidden="true"><i class="ph__side-btn"></i><i class="ph__side-cam"></i></div>\n'),
])

# ---- css
p = ROOT / 'src/css/sections/hero-dash.css'
t = p.read_text()
a = t.index('/* ---- compact layout (phones, portrait tablets): the real panel')
b = t.index('/* every live chart is its own compositor layer')
t = t[:a] + '''/* ================= Apple Studio Display round the dashboard =================
   27" 16:9 panel, thin even black border, aluminium body, the tilt stand seen from the front.
   Design size: 1508 x 1046 (screen 1468 x 826). The hero only scales it down. */
.hero__dash{width:1508px}
.sd{position:relative}
.sd__body{padding:20px;border-radius:26px;background:#060608;
  box-shadow:0 0 0 2px #c9ccd3,0 0 0 3px #8f939b,0 70px 120px -50px rgba(30,45,150,.5),0 30px 50px -30px rgba(7,11,31,.4)}
.sd__screen{position:relative;border-radius:6px;overflow:hidden;background:#f3f5fb}
.sd__screen .hd-win{border-radius:0;box-shadow:none}
.sd__glare{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(118deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,.04) 26%,transparent 46%)}
.sd__stand{position:relative;width:30%;height:176px;margin:-2px auto 0;
  background:linear-gradient(90deg,#9da1a9 0%,#e3e5ea 14%,#cfd2d8 50%,#e3e5ea 86%,#9da1a9 100%);
  clip-path:polygon(4% 0,96% 0,100% 100%,0 100%)}
.sd__stand::before{content:"";position:absolute;inset:0;background:linear-gradient(#5f636c 0,transparent 26%,transparent 80%,rgba(255,255,255,.5) 92%)}
.sd__stand i{position:absolute;inset:auto -12% 0 -12%;height:13px;border-radius:3px 3px 6px 6px;
  background:linear-gradient(#f2f3f6,#b9bcc4)}
.sd::after{content:"";position:absolute;left:22%;right:22%;bottom:-18px;height:36px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(20,30,90,.34),transparent)}

/* ---- phones and portrait tablets: the same display, a simpler page on it (760 x 428 screen) so it stays
   readable when small: top bar, the four tiles and the two trends ---- */
.hd-real{display:none}
[data-layout="v"] .hero__dash{width:800px}
[data-layout="v"] .hd-win{height:428px;font-size:13px}
[data-layout="v"] .hd-side,[data-layout="v"] .hd-node,[data-layout="v"] .hd-table,[data-layout="v"] .hd-tool,
[data-layout="v"] .hd-card__f,[data-layout="v"] .hd-tile__cap{display:none}
[data-layout="v"] .hd-body{padding:10px}
[data-layout="v"] .sd__stand{height:120px}
''' + t[b:]
p.write_text(t)

p = ROOT / 'src/css/sections/hero-phone.css'
p.write_text(p.read_text() + '''
/* ===== a real body: the phone has a side (8.75 mm = 53 pt), seen when it is turned ===== */
.hero__phone,.ph{transform-style:preserve-3d}
.ph__key--side,.ph__key--camera{display:none}
.ph__side{position:absolute;left:calc(100% - 2px);top:66px;bottom:66px;width:53px;transform-origin:0 50%;transform:rotateY(90deg);
  transform-style:preserve-3d;border-radius:8px 26px 26px 8px;
  background:linear-gradient(90deg,#b0596c 0%,#7c2c40 9%,#5a1b2b 40%,#4a1422 70%,#6c2436 93%,#8f3b4f 100%);
  box-shadow:inset 0 0 0 1px rgba(255,205,215,.2)}
/* antenna lines cross the side too */
.ph__side::before,.ph__side::after{content:"";position:absolute;left:0;right:0;height:3px;background:rgba(255,214,222,.26)}
.ph__side::before{top:38px}.ph__side::after{bottom:38px}
.ph__side-btn,.ph__side-cam{position:absolute;left:30%;width:40%;border-radius:8px;transform:translateZ(3px)}
.ph__side-btn{top:196px;height:108px;background:linear-gradient(90deg,#c0687b,#8a3346 30%,#6a2233 75%,#9a4155);
  box-shadow:0 0 0 1px rgba(40,8,16,.5),inset 0 1px 0 rgba(255,220,228,.5)}
.ph__side-cam{top:528px;height:66px;transform:none;background:linear-gradient(90deg,#3a0f1a,#2a0c14 60%,#4a1422);
  box-shadow:inset 0 0 0 1px rgba(255,205,215,.22)}
''')

p = ROOT / 'src/css/sections/hero.css'
p.write_text(p.read_text() + '''
/* ===== only the two devices on the first screen ===== */
.hero__head.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:auto;padding:0}
.hero__dash>:first-child{animation:none}
''')

# ---- hero.js: bigger poses, no headline to make room for
sub('src/js/sections/hero.js', [
    ("    const head = $('.hero__head').offsetHeight + top + 0.03 * H;", "    const head = top + 0.035 * H;                    // the first screen holds the two devices only"),
    ("""      const room = H * 0.965 - head - 0.1 * H;                      // the tags sit under the devices
      const ps = Math.min(room / PH, 0.2 * W / PW);
      const ds = Math.min(0.5 * W / DW, (room * 0.92) / DH);
      const midY = head + room / 2 - cy;
      ph = { x: 0.29 * W, y: midY, s: ps, ry: -24, rx: 4, rz: -3 };
      da = { x: -0.175 * W, y: midY, s: ds, ry: 9, rx: 2, rz: 0 };
      const x1 = cx + ph.x - (PW * ps) / 2 * 0.86, x2 = cx + da.x + (DW * ds) / 2 - 10;""",
     """      const room = H * 0.965 - head;
      const ps = Math.min((room * 0.9) / PH, 0.21 * W / PW);
      const ds = Math.min(0.62 * W / DW, (room * 0.92) / DH);
      const midY = head + room / 2 - cy;
      // the phone is turned far enough for its side (side button, Camera Control) and its colour to show
      ph = { x: W / 2 - 0.045 * W - (PW * ps) / 2, y: midY, s: ps, ry: -38, rx: 5, rz: -2 };
      da = { x: -(W / 2 - 0.035 * W - (DW * ds) / 2), y: midY + room * 0.02, s: ds, ry: 7, rx: 1, rz: 0 };
      const x1 = cx + ph.x - (PW * ps) / 2 * 0.72, x2 = cx + da.x + (DW * ds) / 2 - 14 * ds;"""),
    ("        a: [x1, ya, x2, cy + da.y - DH * ds * 0.2],\n        b: [x2, cy + da.y + DH * ds * 0.2, x1, yb] });",
     "        a: [x1, ya, x2, cy + da.y - DH * ds * 0.24],\n        b: [x2, cy + da.y + DH * ds * 0.06, x1, yb] });"),
    ("""      const ds = Math.min(0.68 * W / DW, (room * 0.56) / DH);
      const over = 0.5 * 62 * ds;                                   // half the top bar
      const ps = Math.min((room - DH * ds + over) / PH, 0.46 * W / PW);""",
     """      const ds = Math.min(0.92 * W / DW, (room * 0.5) / DH);
      const over = 0.16 * DH * ds;                                  // the phone stands a little in front of the display
      const ps = Math.min((room - DH * ds + over) / PH, 0.56 * W / PW);"""),
    ("      ph = { x: cx - m - (PW * ps) / 2, y: pTop + (PH * ps) / 2 - cy, s: ps, ry: -20, rx: 3, rz: -3 };",
     "      ph = { x: cx - m - (PW * ps) / 2, y: pTop + (PH * ps) / 2 - cy, s: ps, ry: -34, rx: 4, rz: -2 };"),
    ("  tl.to('.hero__hint', { opacity: 0, duration: 6 }, 2)\n    .to('.hero__head', { opacity: 0, y: -30, duration: 22 }, HOLD)\n    .to(",
     "  tl.to("),
    ("    // the children, not the head itself: the head belongs to the scrubbed timeline\n    gsap.from([...$('.hero__head').children], { opacity: 0, y: 18, duration: fast ? 0.01 : 1, delay: fast ? 0 : 0.2, stagger: 0.08, ease: 'power2.out' });\n", ""),
])
print('applied')
