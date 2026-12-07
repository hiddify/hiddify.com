// Chapter 4: the Hiddify 3D core (reference 2.png). One scrubbed timeline drives a plain state object S;
// the Three.js scene (core/scene.js, lazy) or the pre-rendered stills (no WebGL) only read S.

// scroll positions (fraction of the section) of the storyboard stages
// (the plates start to part almost at once and rise at an even pace to the end: no part of the scroll is idle)
export const ST = { a: 0.01, b: 0.07, c: 0.3, d: 0.5, e: 0.68, f: 0.86, g: 0.95 };

// where in the chapter each layer's label fades in: with the rise of its own plate, top to bottom
const LABEL_AT = { top: ST.b + 0.03, net: ST.c + 0.01, core: ST.d + 0.01, base: ST.d + 0.07, pedestal: ST.d + 0.13 };
const LABEL_IN = 0.07;

export function makeState(q) {
  return {
    p: 0, fade: 1, out: 0,      // lit from the start: the structure rises into view with its stage
    yLogo: 0, yTop: 0, yNet: 0, yCore: 0, cylUp: 0, logoFace: 0, logoBlue: 0, spin: 0,
    coreGlow: 0.12, netGlow: 0.1, violet: 0, pulse: 0, orbit: 0, streams: 0, gap: 0, sway: 0,
    az: 0.6, el: 0.56, tgtY: 0.1, viewH: 4.0, viewW: 4.7, labels: 0,
  };
}

/** The choreography. `fit` adapts the framing to the viewport (wide / portrait). */
export function buildTimeline(gsap, S, q, fit) {
  // Linear between the stages: an ease per stage would stop the motion at every stage boundary, which reads
  // as steps while scrolling. The softness comes from the follower in init() instead (one continuous glide).
  const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: true });
  const seg = (from, to, vars, ease) => tl.to(S, { ...vars, duration: to - from, ...(ease ? { ease } : {}) }, from);
  const { a, b, c, d, e, f, g } = ST;
  tl.to(S, { p: 1, duration: 1, ease: 'none' }, 0);
  // 1: the camera settles on the structure; the logo stays on its plate, flat, for the whole chapter
  seg(a, b, { az: 0.66, tgtY: 0.2 * fit.ty, viewH: 4.2 * fit.vh });
  // 2: the top plate rises, light leaks out of the gap
  // as the plates come apart the logo turns Hiddify blue
  seg(b, c, { logoBlue: 1 });
  // the labels are allowed from here on; each one comes in when its own plate starts to rise (LABEL_AT)
  seg(a, b, { labels: 1 });
  seg(b, c, { yTop: 0.75, gap: 0.6, coreGlow: 0.45, netGlow: 0.4, orbit: 0.5, tgtY: 0.75 * fit.ty, viewH: 5.4 * fit.vh, el: 0.6 });
  // 3: the network layer separates and gets brighter (camera orbits ~8 degrees)
  seg(c, d, { yNet: 0.62, yTop: 1.35, netGlow: 1, gap: 1, orbit: 1, az: 0.8, tgtY: 1.05 * fit.ty, viewH: 5.6 * fit.vh });
  // 4: the energy core wakes up, blue + violet
  seg(d, e, { yCore: 0.28, yNet: 1.05, yTop: 1.9, cylUp: 0.07, coreGlow: 1, violet: 1, pulse: q.reduced ? 0 : 1, tgtY: 1.2 * fit.ty, viewH: 5.5 * fit.vh, el: 0.56 });
  // 5: final exploded positions, camera shows the depth
  seg(e, f, { yCore: 0.62, yNet: 1.5, yTop: 2.4, az: 0.68, el: 0.5, tgtY: 1.6 * fit.ty, viewH: 6.5 * fit.vh });
  // 6: data streams and connections between the layers
  seg(f, g, { streams: 1, sway: q.reduced ? 0 : 1, az: 0.72 });
  // exit: everything but the logo goes dark
  // exit: the structure stays lit (the next chapter slides up over it: no empty black screen); the labels go
  seg(g, 1, { labels: 0 }, 'power1.in');
  return tl;
}

export function fitFor(w, h) {
  const portrait = w / h < 0.8;
  return { vh: 1, ty: 1, viewW: portrait ? 3.95 : 4.7, narrow: w < 700 };
}

export default async function init(ctx, el) {
  const { gsap, q } = ctx;
  const stage = el.querySelector('.stage');
  const canvas = el.querySelector('.core__gl');
  const stillBox = el.querySelector('.core__stills');
  const thread = el.querySelector('.core__thread');
  const copy = el.querySelector('.core__copy');
  const veil = el.querySelector('.core__veil');
  const labels = [...el.querySelectorAll('.core__labels li')];
  const svg = el.querySelector('.core__leaders');
  svg.innerHTML = labels.map(() => '<g><line/><circle r="2.5"/></g>').join('');
  const leaders = [...svg.children];

  const S = makeState(q);
  let W = stage.clientWidth, H = stage.clientHeight;
  let fit = fitFor(W, H);
  // room the top bar takes, as a fraction of the stage height (plus a little air)
  const topH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 56;
  const padFor = () => Math.min(0.2, topH() / Math.max(1, H) + 0.035);
  S.viewW = fit.viewW; S.pad = padFor();
  let tl = buildTimeline(gsap, S, q, fit);

  // DOM part of the choreography (same clock as S)
  const dom = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' } });
  dom.fromTo(thread, { scaleY: 1, opacity: 1 }, { scaleY: 0, opacity: 0.6, duration: 0.075, ease: 'power2.in' }, 0)
    // the headline is there from the first moment the stage shows (nothing to wait for on a black screen)
    .to(copy, { opacity: 0, y: -24, duration: 0.07 }, 0.1)
    .set({}, {}, 1);

  let scene = null, stills = null, dirty = true, visible = false, time = 0;
  const A = { x: 0, y: 0, side: 1 };
  const lw = labels.map(() => 0);
  const measure = () => labels.forEach((l, i) => { lw[i] = l.offsetWidth; });

  function placeLabels(get) {
    const o = S.labels;
    const narrow = W < 700;
    labels.forEach((l, i) => {
      const k = o * Math.min(1, Math.max(0, (S.p - LABEL_AT[l.dataset.layer]) / LABEL_IN));   // comes in with its plate
      l.style.opacity = k; leaders[i].style.opacity = k;
      if (k <= 0) return;
      get(l.dataset.layer, A, narrow);
      const gap = narrow ? 14 : Math.min(110, W * 0.07);
      let x = A.side < 0 ? A.x - gap - lw[i] : A.x + gap;
      let y = A.y - (narrow ? 34 : 15);
      x = Math.max(8, Math.min(W - lw[i] - 8, x));
      if (narrow) x = A.side < 0 ? 8 : W - lw[i] - 8;
      if (A.side === 0) { x = Math.max(8, Math.min(W - lw[i] - 8, A.x - lw[i] / 2)); y = A.y + 14; }
      l.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      const [line, c] = leaders[i].children;
      const ex = narrow ? Math.max(x + 14, Math.min(x + lw[i] - 14, A.x)) : (A.side < 0 ? x + lw[i] : x);
      const ey = A.side === 0 ? y : narrow ? y + 30 : y + 15;
      line.setAttribute('x1', A.x); line.setAttribute('y1', A.y); line.setAttribute('x2', ex); line.setAttribute('y2', ey);
      c.setAttribute('cx', A.x); c.setAttribute('cy', A.y);
    });
  }

  function setProgress(p) {
    tl.progress(p); dom.progress(p);
    dirty = true;
    if (stills) drawStills();
  }

  // ---------- fallback: pre-rendered stills crossfading through the same stages
  async function useStills() {
    const data = (await import('./core/stills.js')).default;
    el.classList.add('is-stills');
    // a flip-book of the same scene: only the two frames around the scroll position are in the page
    const imgs = [0, 1].map(() => { const im = new Image(); im.alt = ''; im.width = im.height = data.size; im.decoding = 'sync'; stillBox.appendChild(im); return im; });
    const url = (i) => `v/06c749dcf2/img/core-still-${i}.webp`;
    stills = { data, imgs, url, shown: [-1, -1] };
    // fetch them all in the background, in order, so scrolling never waits for a frame
    let k = 0;
    const next = () => { if (k >= data.frames.length) return; const im = new Image(); im.onload = im.onerror = next; im.src = url(data.frames[k++].i); };
    next(); next();
    drawStills();
  }
  function drawStills() {
    const { data, imgs } = stills;
    const bar = topH();
    const side = Math.min(H - bar, W * 1.18);
    stillBox.style.setProperty('--core-still', side + 'px');
    stillBox.style.setProperty('--core-still-y', (bar + (H - bar) / 2) + 'px');
    const fr = data.frames;
    let j = 0;
    while (j < fr.length - 1 && S.p >= fr[j + 1].p) j++;
    const n = Math.min(fr.length - 1, j + 1);
    const t = n === j ? 0 : (S.p - fr[j].p) / (fr[n].p - fr[j].p);
    // slot 0 holds the frame at or before the position, slot 1 the next one, blended in on top
    const put = (slot, f) => { if (stills.shown[slot] !== f) { stills.shown[slot] = f; imgs[slot].src = stills.url(fr[f].i); } };
    put(0, j); put(1, n);
    imgs[0].style.opacity = S.fade; imgs[1].style.opacity = t * S.fade;
    const ox = (W - side) / 2, oy = bar + (H - bar - side) / 2;
    placeLabels((name, out) => {
      const a = data.anchors[name], a0 = fr[j].a ? fr[j].a[name] : a, a1 = fr[n].a ? fr[n].a[name] : a;   // the label travels with its plate
      out.x = ox + (a0[0] + (a1[0] - a0[0]) * t) * side; out.y = oy + (a0[1] + (a1[1] - a0[1]) * t) * side; out.side = a[2];
      return out;
    });
  }

  // ---------- live WebGL
  function threadHeight() {
    if (!scene) return;
    const keep = tl.progress();
    tl.progress(0); scene.apply(S, 0);
    scene.project(0, scene.logoTop, 0, A);
    thread.style.setProperty('--core-thread', Math.max(40, A.y).toFixed(0) + 'px');
    tl.progress(keep);
  }
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight;
    const nf = fitFor(W, H);
    if (nf.viewW !== fit.viewW) {
      const keep = tl.progress();
      fit = nf; tl.kill(); Object.assign(S, makeState(q)); S.viewW = fit.viewW;
      tl = buildTimeline(gsap, S, q, fit); tl.progress(keep);
    }
    S.pad = padFor();
    measure();
    if (scene) { scene.resize(W, H, q.dpr * qScale); threadHeight(); }
    dirty = true;
    if (stills) drawStills();
  }

  // adaptive quality: if animated frames stay slow, first drop bloom, then resolution (never below 0.6 css px)
  let qScale = 1, slow = 0, fast = 0, last = 0, step = 0;
  function adapt(now, animating) {
    const dt = now - last; last = now;
    if (!animating || dt > 0.25) { slow = 0; return; }
    if (dt > 0.03) slow++; else { fast++; if (fast > 30) { slow = 0; fast = 0; } }
    if (slow < 24) return;
    slow = 0; fast = 0; step++;
    if (step === 1) scene.setBloom(false);
    else if (q.dpr * qScale > 0.6) { qScale *= 0.75; scene.resize(W, H, Math.max(0.6, q.dpr * qScale)); }
  }

  function tick(t) {
    if (!scene || !visible || document.hidden) return;
    const animating = !q.reduced && (S.orbit > 0.01 || S.streams > 0.01 || S.pulse > 0.01) && S.fade > 0;
    if (!dirty && !animating) return;
    adapt(t, animating);
    time = q.reduced ? 0 : t;
    scene.apply(S, time);
    scene.render();
    if (S.labels > 0 || dirty) placeLabels((name, out, narrow) => scene.anchor(name, out, narrow));
    dirty = false;
  }

  measure();
  const drv = { v: 0 };
  const drive = gsap.to(drv, { v: 1, ease: 'none', duration: 1, paused: true });
  const st = ctx.scrub(el, drive, { scrub: true });      // raw scroll position; the follower below does the easing
  // Polled instead of onUpdate: when the page opens mid-scroll ScrollTrigger moves the driver
  // without firing callbacks, and the scene would stay at its first frame until the next scroll.
  // The follower: the scene glides after the scroll position (critically damped, frame-rate independent), so
  // the layers never jerk with the finger and never stop between stages. It runs at the display's own rate.
  let applied = -1;
  const poll = (time, delta) => {
    const target = drv.v;
    if (target === applied) return;
    if (applied < 0 || q.reduced) applied = target;
    else {
      const k = 1 - Math.exp(-Math.min(delta || 16.7, 100) / 1000 * 7.5);
      applied += (target - applied) * k;
      if (Math.abs(target - applied) < 0.0004) applied = target;
    }
    setProgress(applied);
  };
  poll(0, 16.7);
  gsap.ticker.add(poll);
  window.__coreP = () => S.yTop;        // read by tools/glide-test.mjs

  if (q.webgl && !q.lite) {
    try {
      const { createScene } = await import('./core/scene.js');
      scene = await createScene({ canvas, q, modelUrl: 'v/06c749dcf2/model/core.glb' });
      scene.resize(W, H, q.dpr * qScale);
      threadHeight();
      el.classList.add('is-live');
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); visible = false; });
      canvas.addEventListener('webglcontextrestored', () => { visible = true; dirty = true; });
    } catch (err) {
      console.warn('[core] WebGL scene failed, using stills', err);
      scene = null;
    }
  }
  if (!scene) await useStills();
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

  gsap.ticker.add(tick);
  const io = ctx.visible(el, (on) => { visible = on; dirty = true; });
  const onVis = () => { dirty = true; };
  document.addEventListener('visibilitychange', onVis);
  let rz = 0;
  const onResize = () => { clearTimeout(rz); rz = setTimeout(resize, 120); };
  addEventListener('resize', onResize);

  // capture hook for tools/core-stills.mjs (only with ?corecap)
  if (new URLSearchParams(location.search).has('corecap')) {
    window.__coreSnap = async (ps, size, labelP) => {
      const { createScene } = await import('./core/scene.js');
      const c = document.createElement('canvas');
      const q2 = { ...q, tier: 'mid', reduced: true };
      const sc = await createScene({ canvas: c, q: q2, modelUrl: 'v/06c749dcf2/model/core.glb', still: true });
      sc.resize(size, size, 1);
      const S2 = makeState(q2); const f2 = fitFor(size, size); S2.viewW = 4.1;
      const t2 = buildTimeline(gsap, S2, q2, f2);
      const out = { frames: [], anchors: {} };
      const NAMES = ['top', 'net', 'core', 'base', 'pedestal'];
      for (const p of ps) {
        t2.progress(p); sc.apply(S2, 0); sc.render();
        const a = {};
        for (const n of NAMES) { const o = sc.anchor(n, {}); a[n] = [+(o.x / size).toFixed(4), +(o.y / size).toFixed(4)]; }
        out.frames.push({ p, a, url: c.toDataURL('image/png') });
      }
      t2.progress(labelP); sc.apply(S2, 0);
      for (const n of ['top', 'net', 'core', 'base', 'pedestal']) { const o = sc.anchor(n, {}); out.anchors[n] = [+(o.x / size).toFixed(4), +(o.y / size).toFixed(4), o.side]; }
      sc.dispose();
      return out;
    };
  }

  return {
    destroy() {
      gsap.ticker.remove(tick); gsap.ticker.remove(poll); io.disconnect(); st.kill(); drive.kill(); tl.kill(); dom.kill();
      document.removeEventListener('visibilitychange', onVis); removeEventListener('resize', onResize);
      if (scene) scene.dispose();
    },
  };
}
