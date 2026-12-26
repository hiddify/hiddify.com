// The HiddifyManager dashboard of the hero: a rebuild of the 14.5.0b2 admin panel (admin_v2 DashboardView).
// Owns everything inside `.hero__dash > .hd-win` (partials/_hero-dash.html, css/sections/hero-dash.css).
// The hero moves the window as a whole and drives:
//   wake : paused timeline, progress 0 -> 1 = the calm dashboard comes alive when the app connects
//   busy : paused timeline, progress 0 -> 1 = traffic builds up (users come online, usage grows)
//   tick(time, flow) : every frame while traffic flows (flow 0..1); with a scroll-derived time when loops are off.
//                      Everything drawn is a pure function of (wake, busy, time, flow).
//   pulse() : a packet has just arrived
// Per frame it only rewrites a handful of SVG path strings; texts change a few times per second at most.
import { t, isFa, digits as fa } from '../../i18n.js';
const PCT = t('js.dash.pct'), GB = t('js.dash.gb');
const NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
// a smooth pseudo-random signal in 0..1, a pure function of its argument
const wob = (x, s) => 0.5 + 0.27 * Math.sin(x * 1.7 + s) + 0.15 * Math.sin(x * 4.3 + s * 2.1) + 0.08 * Math.sin(x * 9.1 + s * 0.7);

// ---- demo data, consistent with itself: 30 days, 3 nodes, 27 active users --------------------------------
const DAYS = 30, ACTIVE = 27, PEAK_DAY = 17;         // day 0 = 30 Mehr, day 17 = 17 Aban, day 29 = today (29 Aban)
const data = (() => {
  let s = 20261120;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const raw = [];
  for (let i = 0; i < DAYS; i++) raw.push(430 + 560 * rnd() + 190 * Math.sin(i * 0.9) + i * 9);
  raw[PEAK_DAY] = 0; raw[DAYS - 1] = 0;
  const k = (26500 - 1900 - 310) / raw.reduce((a, b) => a + b, 0);     // 26.5 GB in the period, peak 1.9 GB
  const usage = raw.map((v) => v * k);
  usage[PEAK_DAY] = 1900; usage[DAYS - 1] = 310;                       // today so far: 310 MB
  const split = usage.map(() => { const a = 0.56 + 0.12 * rnd(), b = 0.2 + 0.08 * rnd(); return [a, b, 1 - a - b]; });
  const online = usage.map((v, i) => Math.round(clamp(6 + v / 110 + 3 * rnd(), 3, 22) - (i === DAYS - 1 ? 0 : 0)));
  online[DAYS - 1] = 4;
  return { usage, split, online };
})();
const rolling = (arr, n) => arr.map((_, i) => { let t = 0, c = 0; for (let j = Math.max(0, i - n + 1); j <= i; j++) { t += arr[j]; c++; } return t / c; });

function svgEl(parent, tag, attrs) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent.appendChild(n);
  return n;
}
/** Smooth path through points [[x,y]...] (Catmull-Rom as cubic Béziers). */
function curve(p) {
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
}
/** Straight polyline + the closed area under it, from y values sampled left to right. */
function strip(ys, w, base) {
  const n = ys.length - 1;
  let d = '';
  for (let i = 0; i <= n; i++) d += `${i ? 'L' : 'M'}${((i / n) * w).toFixed(1)} ${ys[i].toFixed(1)}`;
  return [d, `${d}L${w} ${base}L0 ${base}Z`];
}

export function createDash(ctx, root) {
  const { gsap, q } = ctx;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const S = { w: 0, b: 0 };           // wake, busy progress
  let lastTime = 0, lastFlow = 0;

  // ---------- texts: written only when the value changes ----------
  const N = {};
  $$('[data-n]').forEach((n) => { (N[n.dataset.n] = N[n.dataset.n] || []).push(n); });
  const shown = {};
  const put = (key, val) => { if (shown[key] === val) return; shown[key] = val; (N[key] || []).forEach((n) => { n.textContent = val; }); };

  // ---------- build the charts once ----------
  const grid = (svg, ys) => svgEl(svg, 'path', { class: 'g-grid', d: ys.map((y) => `M0 ${y}H300`).join('') });
  const grad = (svg, id, color, a0, a1 = 0.02) => {
    const defs = svg.querySelector('defs') || svgEl(svg, 'defs', {});
    const g = svgEl(defs, 'linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 });
    svgEl(g, 'stop', { offset: 0, 'stop-color': color, 'stop-opacity': a0 });
    svgEl(g, 'stop', { offset: 1, 'stop-color': color, 'stop-opacity': a1 });
    return `url(#${id})`;
  };

  // KPI sparklines (200 x 40)
  const sp = {};
  for (const [key, color, type] of [['online', '#10b981', 'area'], ['usage', '#6366f1', 'area'], ['avg', '#06b6d4', 'line'], ['peak', '#f59e0b', 'column']]) {
    const svg = $(`[data-spark="${key}"]`);
    const o = { svg, type, color };
    if (type === 'column') {
      o.base = svgEl(svg, 'path', { class: 'ln ln--dash ln--thin', stroke: color, d: 'M0 38H200', opacity: 0.55 });
      o.bars = data.usage.map((_, i) => svgEl(svg, 'rect', { x: (i * 200 / DAYS + 1.2).toFixed(1), width: (200 / DAYS - 2.4).toFixed(1), rx: 1, fill: color, y: 38, height: 0 }));
    } else {
      if (type === 'area') o.area = svgEl(svg, 'path', { fill: grad(svg, `hd-sp-${key}`, color, 0.3), stroke: 'none' });
      o.line = svgEl(svg, 'path', { class: 'ln ln--thin', stroke: color });
      o.tip = svgEl(svg, 'circle', { r: 2.6, fill: '#fff', stroke: color, 'stroke-width': 1.8, 'vector-effect': 'non-scaling-stroke', opacity: 0 });
    }
    sp[key] = o;
  }

  // usage trend: stacked columns per node + the 7-day average (300 x 100)
  const usageSvg = $('[data-chart="usage"]');
  grid(usageSvg, [8, 38, 68, 98]);
  const NODE = ['#6366f1', '#06b6d4', '#10b981'];
  const bw = 300 / DAYS;
  const cols = data.usage.map((_, i) => NODE.map((c) => svgEl(usageSvg, 'rect', { x: (i * bw + 1.6).toFixed(2), width: (bw - 3.2).toFixed(2), fill: c, y: 98, height: 0 })));
  const avgLine = svgEl(usageSvg, 'path', { class: 'ln ln--dash', stroke: '#f59e0b' });
  const usageTip = svgEl(usageSvg, 'rect', { x: ((DAYS - 1) * bw + 1.6).toFixed(2), width: (bw - 3.2).toFixed(2), fill: '#fff', opacity: 0, y: 0, height: 2.2 });

  // users trend: online users per day (300 x 100)
  const usersSvg = $('[data-chart="users"]');
  grid(usersSvg, [8, 38, 68, 98]);
  const usersArea = svgEl(usersSvg, 'path', { fill: grad(usersSvg, 'hd-users-g', '#8b5cf6', 0.38), stroke: 'none' });
  const usersLine = svgEl(usersSvg, 'path', { class: 'ln', stroke: '#8b5cf6' });
  const usersTip = svgEl(usersSvg, 'circle', { r: 3, fill: '#fff', stroke: '#8b5cf6', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 });

  // node health: stacked CPU, stacked RAM, network (300 x 100 each)
  const HEALTH = ['#6366f1', '#f59e0b', '#10b981'];
  const stackChart = (name) => {
    const svg = $(`[data-chart="${name}"]`);
    grid(svg, [8, 38, 68, 98]);
    // drawn top layer first so the lower layers paint over it
    return [2, 1, 0].map((i) => ({ i, area: svgEl(svg, 'path', { fill: HEALTH[i], 'fill-opacity': 0.34, stroke: 'none' }), line: svgEl(svg, 'path', { class: 'ln ln--thin', stroke: HEALTH[i] }) }));
  };
  const cpu = stackChart('cpu'), ram = stackChart('ram');
  const netSvg = $('[data-chart="net"]');
  grid(netSvg, [8, 38, 68, 98]);
  const net = {
    dnA: svgEl(netSvg, 'path', { fill: grad(netSvg, 'hd-net-dn', '#06b6d4', 0.34), stroke: 'none' }),
    upA: svgEl(netSvg, 'path', { fill: grad(netSvg, 'hd-net-up', '#f97316', 0.3), stroke: 'none' }),
    dn: svgEl(netSvg, 'path', { class: 'ln', stroke: '#06b6d4' }),
    up: svgEl(netSvg, 'path', { class: 'ln', stroke: '#f97316' }),
    dnT: svgEl(netSvg, 'circle', { cx: 300, r: 3, fill: '#fff', stroke: '#06b6d4', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }),
    upT: svgEl(netSvg, 'circle', { cx: 300, r: 3, fill: '#fff', stroke: '#f97316', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }),
  };

  // compact layout: the real panel's network chart (mirror view: upload above the axis, download below)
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
  const flashes = [$('[data-k="online"]'), $('[data-k="usage"]'), $('.hd-box--net'), $('[data-k="avg"]')].map((host) => {
    const f = document.createElement('i');
    f.className = 'hd-flash';
    f.style.setProperty('--c', host.classList.contains('hd-box') ? '#06b6d4' : getComputedStyle(host).getPropertyValue('--c'));
    host.appendChild(f);
    return f;
  });

  // ---------- the model: every number on screen comes from (w, b, time, flow) ----------
  const model = (time, flow) => {
    const live = smooth(S.w * 1.6);                              // the panel is "on"
    const online = S.w < 0.08 ? 0 : 1 + Math.round(8 * smooth(S.b)) ;
    const today = data.usage[DAYS - 1] + 400 * S.b + (flow > 0 ? 6 * flow * wob(time * 0.4, 2) + 0.9 * (time % 240) : 0);   // MB, counting up while data moves
    return { live, online, today, total: 26500 - data.usage[DAYS - 1] + today, time, flow };
  };

  // ---------- slow part: redrawn when wake / busy move ----------
  let slowKey = '';
  function drawSlow(m) {
    // while data moves the history charts are alive too: a soft wave runs through the columns and the lines
    const lv = m.live * clamp(m.flow * 1.5);
    const key = `${S.w.toFixed(4)}|${S.b.toFixed(4)}|${lv > 0.02 ? Math.floor(m.time * (q.tier === 'high' ? 30 : 15)) : 0}`;   // the wave is slow: 15 redraws a second are enough on phones
    const wv = (i, s, amp) => 1 + lv * amp * 2 * (wob(m.time * 1.5 - i * 0.42, s) - 0.5);
    if (key === slowKey) return;
    slowKey = key;
    const usage = data.usage.slice(); usage[DAYS - 1] = m.today;
    const avg = m.total / DAYS;
    const maxU = 2100;
    // history is there but faint until the panel wakes; then it rises into place, oldest day first
    const rise = (i) => 0.42 + 0.58 * smooth(S.w * 2.2 - (i / DAYS) * 1.1);
    const alpha = (0.32 + 0.68 * m.live).toFixed(3);

    // usage trend
    for (let i = 0; i < DAYS; i++) {
      let y = 98;
      const h = Math.min(92, (usage[i] / maxU) * 90 * rise(i) * wv(i, 1, i === DAYS - 1 ? 0.3 : 0.1));
      for (let n = 0; n < 3; n++) {
        const part = h * data.split[i][n];
        y -= part;
        cols[i][n].setAttribute('y', y.toFixed(2)); cols[i][n].setAttribute('height', Math.max(0, part - 0.5).toFixed(2));
      }
    }
    usageSvg.style.opacity = alpha;
    const ra = rolling(usage, 7);
    avgLine.setAttribute('d', curve(ra.map((v, i) => [(i + 0.5) * bw, 98 - (v / maxU) * 90 * rise(i) * wv(i, 3, 0.05)])));

    // users trend
    const on = data.online.slice(); on[DAYS - 1] = Math.max(4, m.online + 3);
    const pts = on.map((v, i) => [i * (300 / (DAYS - 1)), 98 - Math.min(1, (v / ACTIVE) * wv(i, 5, 0.13)) * 90 * rise(i)]);
    const d = curve(pts);
    usersLine.setAttribute('d', d); usersArea.setAttribute('d', `${d}L300 98L0 98Z`);
    usersSvg.style.opacity = alpha;
    usersTip.setAttribute('cx', 300); usersTip.dataset.y = pts[DAYS - 1][1].toFixed(2);

    // KPI sparklines
    const draw = (o, vals, max, seed) => {
      const p = vals.map((v, i) => [i * (200 / (DAYS - 1)), 37 - Math.min(1, (v / max) * wv(i, seed, 0.15)) * 33 * rise(i)]);
      const dd = curve(p);
      o.line.setAttribute('d', dd);
      if (o.area) o.area.setAttribute('d', `${dd}L200 38L0 38Z`);
      o.tip.setAttribute('cx', 199); o.tip.dataset.y = p[DAYS - 1][1].toFixed(2);
      o.svg.style.opacity = alpha;
    };
    draw(sp.online, on, 24, 6);
    draw(sp.usage, usage, maxU, 8);
    draw(sp.avg, ra, 1500, 10);
    for (let i = 0; i < DAYS; i++) {
      const h = Math.min(36, (usage[i] / maxU) * 34 * rise(i) * wv(i, 12, 0.14));
      sp.peak.bars[i].setAttribute('y', (38 - h).toFixed(2)); sp.peak.bars[i].setAttribute('height', h.toFixed(2));
      sp.peak.bars[i].setAttribute('opacity', i === PEAK_DAY ? 1 : 0.4);
    }
    sp.peak.svg.style.opacity = alpha;

    // numbers that follow wake / busy
    put('online', fa(m.online)); put('online2', fa(m.online));
    put('r-online', `${fa(m.online)} / ${fa(31)}`);
    put('r-usage', `${fa((25.8 + (m.today - data.usage[DAYS - 1]) / 1000).toFixed(1))} ${GB}`);
    put('usage', fa((m.total / 1000).toFixed(1))); put('usage2', fa((m.total / 1000).toFixed(1)));
    put('avg', fa(Math.round(avg)));
    put('usagetrend', fa((12.4 + 1.7 * S.b).toFixed(1)) + PCT);
    const last = Math.round((m.today / avg - 1) * 100);
    put('lastday', isFa ? fa(Math.abs(last)) + PCT + (last < 0 ? '−' : '+') : (last < 0 ? '−' : '+') + Math.abs(last) + PCT);
    const chip = $('[data-chip="lastday"]');
    chip.classList.toggle('hd-chip--down', last < 0); chip.classList.toggle('hd-chip--up', last >= 0);
    put('week', fa(((usage.slice(-7).reduce((a, v) => a + v, 0)) / 1000).toFixed(1)));
    put('today', fa(Math.round(m.today)));
    put('todayonline', fa(Math.max(4, m.online + 3)));
    put('tup', fa((13.1 + 0.2 * S.b).toFixed(1))); put('tdn', fa((18.5 + 0.4 * S.b).toFixed(1)));
    root.firstElementChild.style.setProperty('--hd-on', m.live > 0.5 ? 1 : 0);
  }

  // ---------- live part: redrawn every tick ----------
  const NP = 44;
  const ys = new Float32Array(NP + 1), acc = new Float32Array(NP + 1);
  function drawLive(m) {
    const { time, flow, live } = m;
    const load = live * (0.18 + 0.82 * flow);
    const ph = time * 1.15;                                       // the strips scroll to the left, continuously
    // CPU: three nodes stacked (per cent of 100)
    const stack = (set, level) => {
      acc.fill(0);
      let first = 0;
      for (let n = 0; n < 3; n++) {
        // each node is a band between its own line and the one below it
        let under = '';
        for (let i = NP; i >= 0; i--) under += `L${((i / NP) * 300).toFixed(1)} ${(98 - acc[i] * 0.9).toFixed(1)}`;
        for (let i = 0; i <= NP; i++) { acc[i] += level(n, ph + i * 0.19); ys[i] = 98 - acc[i] * 0.9; }
        if (n === 0) first = acc[NP];
        const layer = set[2 - n];                                 // set is [2,1,0]
        const [l] = strip(ys, 300, 98);
        layer.line.setAttribute('d', l); layer.area.setAttribute('d', `${l}${under}Z`);
      }
      return first;                                               // the main server's own value
    };
    const cpuNow = stack(cpu, (n, x) => [2.5, 1.5, 1][n] + load * [38, 15, 9][n] * wob(x, 1 + n * 2.3) + live * [5, 2, 1.5][n] * S.b);
    const ramNow = stack(ram, (n, x) => [34, 19, 12][n] + live * ([4, 2, 1.5][n] * S.b + 1.2 * wob(x * 0.35, 5 + n)));

    // network: download and upload, Mb/s
    const scale = 0.35 + 0.65 * S.b;
    const dnAt = (x) => flow * live * scale * (5 + 11 * wob(x, 1.3));
    const upAt = (x) => flow * live * scale * (1.5 + 4.5 * wob(x * 1.2, 4.1));
    for (let i = 0; i <= NP; i++) ys[i] = 96 - dnAt(ph * 1.5 + i * 0.21) * 5.2;
    let [l, a] = strip(ys, 300, 98);
    net.dn.setAttribute('d', l); net.dnA.setAttribute('d', a);
    const dnY = ys[NP];
    for (let i = 0; i <= NP; i++) ys[i] = 96 - upAt(ph * 1.5 + i * 0.21) * 5.2;
    [l, a] = strip(ys, 300, 98);
    net.up.setAttribute('d', l); net.upA.setAttribute('d', a);
    const beat = 3 + 0.9 * Math.sin(time * 5.2);
    const tips = flow * live > 0.05 ? 1 : 0;
    net.dnT.setAttribute('cy', dnY.toFixed(2)); net.dnT.setAttribute('r', beat.toFixed(2)); net.dnT.setAttribute('opacity', tips);
    net.upT.setAttribute('cy', ys[NP].toFixed(2)); net.upT.setAttribute('r', (6 - beat).toFixed(2)); net.upT.setAttribute('opacity', tips);

    // the right edge of every history chart breathes while data moves
    const bob = live * (0.4 + flow) * Math.sin(time * 3.1);
    const tipR = (2.6 + 0.8 * Math.sin(time * 4.4) * live).toFixed(2);
    for (const o of [sp.online, sp.usage, sp.avg]) {
      o.tip.setAttribute('cy', (parseFloat(o.tip.dataset.y || 37) + bob * 0.8).toFixed(2));
      o.tip.setAttribute('r', tipR); o.tip.setAttribute('opacity', live.toFixed(2));
    }
    usersTip.setAttribute('cy', (parseFloat(usersTip.dataset.y || 98) + bob).toFixed(2));
    usersTip.setAttribute('r', (3 + 0.9 * Math.sin(time * 4.4 + 1) * live).toFixed(2)); usersTip.setAttribute('opacity', live.toFixed(2));
    const top = parseFloat(cols[DAYS - 1][2].getAttribute('y'));
    usageTip.setAttribute('y', (top - 3.4 - Math.abs(bob) * 1.6).toFixed(2)); usageTip.setAttribute('fill', '#6366f1');
    usageTip.setAttribute('opacity', (live * (0.35 + 0.65 * Math.abs(Math.sin(time * 2.6)))).toFixed(2));
    sp.peak.bars[DAYS - 1].setAttribute('opacity', (0.4 + 0.6 * live * Math.abs(Math.sin(time * 2.6))).toFixed(2));

    // texts: quantised in time so they change a few times per second, not every frame
    const tq = Math.floor(time * 3) / 3, pq = tq * 1.15 * 1.5 + NP * 0.21;
    const speed = (v) => (v >= 1 ? `${v.toFixed(1)} Mb/s` : `${(v * 1000).toFixed(0)} Kb/s`);
    const dq = flow * live * scale * (5 + 11 * wob(pq, 1.3)), uq = flow * live * scale * (1.5 + 4.5 * wob(pq * 1.2, 4.1));
    put('dn', dq > 0.0005 ? speed(dq) : '0.0 Kb/s'); put('up', uq > 0.0005 ? speed(uq) : '0.0 Kb/s');
    put('r-dn', '↓ ' + (dq > 0.0005 ? fa(speed(dq)) : fa('0.00') + ' b/s')); put('r-up', '↑ ' + (uq > 0.0005 ? fa(speed(uq)) : fa('0.00') + ' b/s'));
    if (rNet) {
      // the same two signals as the chips; 12 Mb/s = 64 px each side of the axis
      const X0 = 50, W = 263, K = 64 / 12;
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
    }
    put('cpu', fa(Math.round(cpuNow)) + PCT); put('ram', fa(Math.round(ramNow)) + PCT);
    const flut = live * flow * wob(tq * 0.9, 3);
    put('conn', fa(Math.round(m.online * 14 + flut * 9))); put('ips', fa(m.online));
    put('conn1', fa(Math.round(m.online * 5 + flut * 4))); put('ips1', fa(Math.ceil(m.online * 0.45)));
    put('conn2', fa(Math.round(m.online * 3 + flut * 3))); put('ips2', fa(Math.ceil(m.online * 0.25)));
    const sec = 7 * 3600 + 57 * 60 + 29 + Math.floor(live > 0.5 ? time : 0);
    const two = (v) => String(v % 60).padStart(2, '0');
    put('clock', fa(`${String(Math.floor(sec / 3600) % 24).padStart(2, '0')}:${two(Math.floor(sec / 60))}:${two(sec)}`));
  }

  function render(time, flow) {
    lastTime = time; lastFlow = flow;
    const m = model(time, flow);
    drawSlow(m);
    drawLive(m);
  }
  const again = () => render(lastTime, lastFlow);
  const wake = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: again }).to(S, { w: 1, duration: 1 });
  const busy = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: again }).to(S, { b: 1, duration: 1 });
  render(0, 0);

  let n = 0;
  function pulse() {
    if (q.reduced) return;
    const compact = rFlash.length && rFlash[0].offsetParent;      // the real-panel layout is the one on screen
    const f = compact ? rFlash[n++ % rFlash.length] : flashes[n++ % flashes.length];
    if (f.animate) f.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 750, easing: 'ease-out' });
  }

  return { wake, busy, tick: render, pulse };
}
