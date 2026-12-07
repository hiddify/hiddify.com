#!/usr/bin/env python3
"""One-off: put the real 14.5.0b2 dashboard screenshots into the compact (phone) layout of the hero dashboard.
Run once from the project root: python3 -I tools/dash-real-apply.py"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def sub(path, pairs):
    p = ROOT / path
    s = p.read_text()
    for a, b in pairs:
        assert a in s, (path, a[:60])
        s = s.replace(a, b, 1)
    p.write_text(s)


REAL = '''        <div class="hd-win" dir="rtl" lang="fa">
          <!-- compact layout (phones): REAL screenshots of the 14.5.0b2 admin dashboard (mobile view, Persian), with only the
               moving values drawn live on top: the two tile values, the two speed chips and the network chart -->
          <div class="hd-real" aria-hidden="true">
            <img class="hd-real__top" src="img/hero-dash-real-top.webp" width="390" height="62" alt="" decoding="async">
            <div class="hd-real__tiles">
              <img src="img/hero-dash-real-tiles.webp" width="390" height="167" alt="" decoding="async">
              <b class="hd-real__val" style="right:29px" data-n="r-online">۰ / ۳۱</b>
              <b class="hd-real__val" style="right:215.2px" data-n="r-usage">۲۵.۸ گیگ</b>
              <i class="hd-real__flash" style="left:200px;width:176px"></i><i class="hd-real__flash" style="left:14px;width:176px"></i>
            </div>
            <div class="hd-real__card">
              <div class="hd-real__net">
                <img src="img/hero-dash-real-net.webp" width="350" height="237" alt="" decoding="async">
                <span class="hd-real__chip hd-real__chip--dn" dir="ltr" data-n="r-dn">↓ ۰.۰۰ b/s</span>
                <span class="hd-real__chip hd-real__chip--up" dir="ltr" data-n="r-up">↑ ۰.۰۰ b/s</span>
                <svg class="hd-real__chart" viewBox="0 0 313 152" preserveAspectRatio="none" data-chart="r-net">
                  <path class="g-grid" d="M50 12H313M50 44H313M50 76H313M50 108H313M50 140H313"/>
                </svg>
                <div class="hd-real__axis" dir="ltr"><span>۱۶ Mb/s</span><span>۸ Mb/s</span><span>۰</span><span>۸ Mb/s</span><span>۱۶ Mb/s</span></div>
                <span class="hd-real__side" style="top:83px">آپلود ↑</span><span class="hd-real__side" style="top:218px">دانلود ↓</span>
              </div>
              <img src="img/hero-dash-real-netend.webp" width="350" height="12" alt="" decoding="async">
            </div>
          </div>
'''
sub('src/partials/_hero-dash.html', [('        <div class="hd-win" dir="rtl" lang="fa">\n', REAL)])

CSS = '''/* ---- compact layout (phones, portrait tablets): the real panel, 390 x 500 design px ---- */
.hd-real{display:none}
[data-layout="v"] .hero__dash{width:390px}
[data-layout="v"] .hd-win{height:auto;display:block;border-radius:24px;background:#f1f5f9}
[data-layout="v"] .hd-win>:not(.hd-real){display:none}
[data-layout="v"] .hd-real{display:block;position:relative;padding-bottom:14px;direction:ltr}
.hd-real img{display:block;max-width:none}
.hd-real__tiles{position:relative;margin-top:2px;height:167px}
.hd-real__val{position:absolute;top:58.4px;font:700 18.2px/20.93px 'Vazirmatn',sans-serif;color:#1e293b;direction:rtl;white-space:nowrap}
.hd-real__flash{position:absolute;top:8px;height:151px;border-radius:18px;box-shadow:inset 0 0 0 2px #455FE9,inset 0 0 24px rgba(69,95,233,.35);opacity:0;pointer-events:none}
.hd-real__card{margin:0 14px;padding:0 6px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px #e2e8f0,0 2px 6px rgba(15,23,42,.05)}
.hd-real__net{position:relative;height:237px}
.hd-real__chip{position:absolute;top:18.8px;width:58.5px;height:16.3px;display:grid;place-items:center;font:600 9.4px/1 'Vazirmatn',sans-serif;white-space:nowrap}
.hd-real__chip--dn{left:178.2px;color:#0b93ab}
.hd-real__chip--up{left:241.6px;color:#d2600f}
.hd-real__chart{position:absolute;left:18.4px;top:81px;width:313.2px;height:152px;overflow:visible}
.hd-real__chart .g-grid{stroke:#e2e8f0;stroke-width:1;fill:none;vector-effect:non-scaling-stroke}
.hd-real__chart .ln{fill:none;stroke-width:1.8;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.hd-real__axis{position:absolute;left:18.4px;top:81px;height:152px;width:44px;font:500 7.5px/1 'Vazirmatn',sans-serif;color:#64748b}
.hd-real__axis span{position:absolute;left:0;transform:translateY(-50%);white-space:nowrap}
.hd-real__axis span:nth-child(1){top:12px}.hd-real__axis span:nth-child(2){top:44px}.hd-real__axis span:nth-child(3){top:76px}
.hd-real__axis span:nth-child(4){top:108px}.hd-real__axis span:nth-child(5){top:140px}
.hd-real__side{position:absolute;right:22px;font:500 8.5px/1 'Vazirmatn',sans-serif;color:#64748b;direction:rtl}
'''
p = ROOT / 'src/css/sections/hero-dash.css'
t = p.read_text()
a = t.index('[data-layout="v"] .hero__dash{width:600px}')
b = t.index('/* every live chart is its own compositor layer')
p.write_text(t[:a] + CSS + t[b:])

sub('src/js/sections/hero/dash.js', [
    ("  // pulse overlays (opacity only)\n",
     """  // compact layout: the real panel's network chart (mirror view: upload above the axis, download below)
  const rSvg = $('[data-chart="r-net"]');
  const rNet = rSvg && {
    upA: svgEl(rSvg, 'path', { fill: '#f97316', 'fill-opacity': 0.16, stroke: 'none' }),
    dnA: svgEl(rSvg, 'path', { fill: '#06b6d4', 'fill-opacity': 0.16, stroke: 'none' }),
    up: svgEl(rSvg, 'path', { class: 'ln', stroke: '#f97316' }),
    dn: svgEl(rSvg, 'path', { class: 'ln', stroke: '#06b6d4' }),
    upT: svgEl(rSvg, 'circle', { cx: 313, r: 2.6, fill: '#fff', stroke: '#f97316', 'stroke-width': 1.6, opacity: 0 }),
    dnT: svgEl(rSvg, 'circle', { cx: 313, r: 2.6, fill: '#fff', stroke: '#06b6d4', 'stroke-width': 1.6, opacity: 0 }),
  };
  const rFlash = $$('.hd-real__flash');

  // pulse overlays (opacity only)
"""),
    ("    put('online', fa(m.online)); put('online2', fa(m.online));",
     "    put('online', fa(m.online)); put('online2', fa(m.online));\n    put('r-online', `${fa(m.online)} / ۳۱`);\n    put('r-usage', `${fa((25.8 + (m.today - data.usage[DAYS - 1]) / 1000).toFixed(1))} گیگ`);"),
    ("    put('dn', dq > 0.0005 ? speed(dq) : '0.0 Kb/s'); put('up', uq > 0.0005 ? speed(uq) : '0.0 Kb/s');",
     """    put('dn', dq > 0.0005 ? speed(dq) : '0.0 Kb/s'); put('up', uq > 0.0005 ? speed(uq) : '0.0 Kb/s');
    put('r-dn', '↓ ' + (dq > 0.0005 ? fa(speed(dq)) : '۰.۰۰ b/s')); put('r-up', '↑ ' + (uq > 0.0005 ? fa(speed(uq)) : '۰.۰۰ b/s'));
    if (rNet) {
      // the same two signals as the chips; 16 Mb/s = 64 px each side of the axis
      const X0 = 50, W = 263, K = 4;
      let u = '', d = '', uy = 76, dy = 76;
      for (let i = 0; i <= NP; i++) {
        const x = (X0 + (i / NP) * W).toFixed(1), k = ph * 1.5 + i * 0.21;
        uy = 76 - Math.min(64, upAt(k) * K); dy = 76 + Math.min(64, dnAt(k) * K);
        u += `${i ? 'L' : 'M'}${x} ${uy.toFixed(1)}`; d += `${i ? 'L' : 'M'}${x} ${dy.toFixed(1)}`;
      }
      rNet.up.setAttribute('d', u); rNet.upA.setAttribute('d', `${u}L313 76L${X0} 76Z`);
      rNet.dn.setAttribute('d', d); rNet.dnA.setAttribute('d', `${d}L313 76L${X0} 76Z`);
      rNet.upT.setAttribute('cy', uy.toFixed(1)); rNet.dnT.setAttribute('cy', dy.toFixed(1));
      rNet.upT.setAttribute('opacity', tips); rNet.dnT.setAttribute('opacity', tips);
    }"""),
    ("    const f = flashes[n++ % flashes.length];",
     "    const compact = rFlash.length && rFlash[0].offsetParent;      // the real-panel layout is the one on screen\n    const f = compact ? rFlash[n++ % rFlash.length] : flashes[n++ % flashes.length];"),
])
print('applied')
