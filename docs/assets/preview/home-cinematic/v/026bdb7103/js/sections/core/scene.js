// Three.js scene of the Hiddify core (model: model/core.glb, built by tools/core-model.py).
// The scene has no clock of its own: apply(S, time) + render() are called by the section.

const BLUE = 0x2f7bff;
const BLUE_HI = 0x7fc4ff;
const VIOLET = 0x8a4dff;

// final exploded lift of every layer (world units, added to the assembled height)
export const LAYERS = ['pedestal', 'base', 'core', 'net', 'top'];

function canvasTex(T, size, draw, repeat = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  return t;
}

// deterministic noise so stills and live renders match
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export async function createScene({ canvas, q, modelUrl, still = false }) {
  const T = await import('three');
  const high = q.tier === 'high';
  const low = q.tier === 'low';

  const renderer = new T.WebGLRenderer({ canvas, antialias: !low, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: still });
  renderer.setClearColor(0x000000, 1);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(22, 1, 0.5, 80);

  // ---- environment: a small procedural studio (soft boxes) -> PMREM
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new T.RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.03);
  room.dispose && room.dispose();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.5;

  // ---- textures
  const LOGO_METAL = new T.Color(0xe9edf5), LOGO_BLUE = new T.Color(0x0088ff), LOGO_GLOW_METAL = new T.Color(0xbcd0ff);
  const disposables = [envRT, pmrem];
  // brushed titanium: fine, long, straight streaks. One canvas serves as colour, roughness and relief.
  const brushed = canvasTex(T, 512, (g, s) => {
    const r = rng(7);
    g.fillStyle = '#cfd0d3'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 5200; i++) {
      const y = r() * s, l = 50 + r() * 380, x = r() * s;
      const v = r() < 0.5 ? 90 + r() * 70 : 215 + r() * 40;
      g.strokeStyle = `rgba(${v},${v},${v + 2},${0.05 + r() * 0.1})`;
      g.lineWidth = 0.4 + r() * 1.1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke();
      if (x + l > s) { g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + l - s, y); g.stroke(); }
    }
  }, 1.6);
  brushed.colorSpace = T.SRGBColorSpace;
  brushed.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  // granite: a dark grey body, fine salt-and-pepper grain, a few larger crystals and soft clouds
  const granite = (seed, colour) => canvasTex(T, 1024, (g, s) => {
    const r = rng(seed);
    const id = g.createImageData(s, s);          // no read-back from the canvas (slow on some GPUs)
    for (let i = 0; i < id.data.length; i += 4) {
      let v = 122 + (r() - 0.5) * 50;
      const k = r();
      if (k < 0.035) v -= 58; else if (k > 0.972) v += 78;      // dark and light grains
      id.data[i] = v; id.data[i + 1] = v; id.data[i + 2] = v + 3; id.data[i + 3] = 255;
    }
    g.putImageData(id, 0, 0);
    for (let i = 0; i < 2400; i++) {                            // larger crystals
      const dark = r() < 0.6, v = dark ? 28 + r() * 30 : 170 + r() * 60;
      g.fillStyle = `rgba(${v},${v},${v},${dark ? 0.5 : 0.42})`;
      g.beginPath(); g.ellipse(r() * s, r() * s, 0.8 + r() * 2.6, 0.6 + r() * 1.8, r() * 3.14, 0, 6.3); g.fill();
    }
    for (let i = 0; i < 14; i++) {                              // soft clouds, so the stone is not uniform
      const v = r() < 0.5 ? 40 : 150;
      const x = r() * s, y = r() * s, rad = 30 + r() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(${v},${v},${v},.10)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    if (!colour) return;
  }, 1);          // one tile per face: a repeated tile would show as a pattern
  const concrete = granite(11, true);
  concrete.colorSpace = T.SRGBColorSpace;
  concrete.anisotropy = brushed.anisotropy;
  const dot = canvasTex(T, 64, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.75)');
    gr.addColorStop(0.6, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  });
  dot.wrapS = dot.wrapT = T.ClampToEdgeWrapping;
  disposables.push(brushed, concrete, dot);

  // ---- materials
  const M = {
    // titanium: dark, neutral, brushed; the streaks stretch the highlights (anisotropy)
    metal: new T.MeshPhysicalMaterial({ color: 0xb4b6ba, metalness: 1, roughness: 0.36, map: brushed, roughnessMap: brushed, bumpMap: brushed, bumpScale: 0.35, anisotropy: 0.75, anisotropyRotation: 0 }),
    metalDark: new T.MeshPhysicalMaterial({ color: 0xacaeb2, metalness: 1, roughness: 0.38, map: brushed, roughnessMap: brushed, bumpMap: brushed, bumpScale: 0.35, anisotropy: 0.75, anisotropyRotation: 0 }),
    logo: new T.MeshStandardMaterial({ color: 0xe9edf5, metalness: 1, roughness: 0.2, emissive: 0xbcd0ff, emissiveIntensity: 0 }),
    // granite pedestal: matt stone with a visible grain
    pedestal: new T.MeshStandardMaterial({ color: 0x84868a, metalness: 0, roughness: 0.9, map: concrete, bumpMap: concrete, bumpScale: 1.8 }),
    corePlate: new T.MeshStandardMaterial({ color: 0x06122e, metalness: 0.2, roughness: 0.35, emissive: BLUE, emissiveIntensity: 0.2 }),
    coreCyl: new T.MeshStandardMaterial({ color: 0x0a1c44, metalness: 0.1, roughness: 0.22, emissive: 0x4f9fff, emissiveIntensity: 0.2 }),
    netFloor: new T.MeshStandardMaterial({ color: 0x06122e, metalness: 0.2, roughness: 0.4, emissive: BLUE, emissiveIntensity: 0.15 }),
    netPlate: new T.MeshPhysicalMaterial({ color: 0x1447c8, metalness: 0, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.1, emissive: BLUE, emissiveIntensity: 0.25, transparent: true, opacity: 0.92 }),
    glyph: new T.MeshStandardMaterial({ color: 0xdbe8ff, metalness: 0.2, roughness: 0.3, emissive: 0xbfdcff, emissiveIntensity: 0.2 }),
  };
  const matOf = {
    pedestal: 'pedestal', base: 'metalDark', core_frame: 'metal', core_plate: 'corePlate', core_collar: 'metal', core_cyl: 'coreCyl',
    net_frame: 'metal', net_floor: 'netFloor', net_plate: 'netPlate', net_glyph: 'glyph', top_plate: 'metal', logo: 'logo',
  };

  // ---- model
  const gltf = await new T.GLTFLoader().loadAsync(modelUrl);
  const model = gltf.scene;
  const G = {};
  const mesh = {};
  model.traverse((o) => {
    if (o.name.startsWith('G_')) G[o.name.slice(2)] = o;
    if (o.isMesh) { mesh[o.name] = o; o.material = M[matOf[o.name]] || M.metal; }
  });
  const asm = {};
  for (const k in G) asm[k] = G[k].position.y;
  scene.add(model);

  // ---- lights
  const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(-3, 6, 4); scene.add(key);
  const rim = new T.DirectionalLight(0xffffff, 0.7); rim.position.set(5, 3, -4); scene.add(rim);
  const coreLight = new T.PointLight(BLUE, 0, 9, 1.6); scene.add(coreLight);
  const netLight = new T.PointLight(BLUE, 0, 7, 1.7); scene.add(netLight);
  const violetLight = new T.PointLight(VIOLET, 0, 9, 1.6); violetLight.position.set(-2.2, 1.2, 1.4); scene.add(violetLight);

  // ---- additive helpers
  const addMat = (color, opacity = 1, map = null) => new T.MeshBasicMaterial({ color, map, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const glowTex = dot;
  // soft blue pool of light on the pedestal top
  const pool = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), addMat(BLUE, 0, glowTex));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.006; scene.add(pool);
  // halo sprites (cheap bloom) behind the two luminous layers
  const halo = (color, size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false })); s.scale.setScalar(size); scene.add(s); return s; };
  const haloCore = halo(BLUE, 3.6);
  const haloNet = halo(BLUE, 3.0);
  const haloViolet = halo(VIOLET, 4.6);

  // ---- orbit lines (thin rounded loops with running dots) around the two middle layers
  function loopPts(w, r, n = 14) {
    const pts = [];
    const h = w / 2 - r;
    [[h, h, 0], [-h, h, 90], [-h, -h, 180], [h, -h, 270]].forEach(([cx, cz, a0]) => {
      for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * Math.PI / 180; pts.push(new T.Vector3(cx + r * Math.cos(a), 0, cz + r * Math.sin(a))); }
    });
    return pts;
  }
  const orbits = [];
  function orbit(parentKey, w, y, color, nDots, speed) {
    const pts = loopPts(w, 0.5);
    const curve = new T.CatmullRomCurve3(pts, true, 'centripetal');
    const geo = new T.BufferGeometry().setFromPoints(curve.getPoints(160));
    const line = new T.LineLoop(geo, new T.LineBasicMaterial({ color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
    line.position.y = y;
    G[parentKey].add(line);
    const dots = [];
    for (let i = 0; i < nDots; i++) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: dot, color: 0xcfe4ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
      s.scale.setScalar(0.16); line.add(s); dots.push(s);
    }
    orbits.push({ line, curve, dots, speed, phase: orbits.length * 0.37 });
  }
  orbit('core', 2.75, 0.1, BLUE_HI, 2, 0.045);
  orbit('net', 2.55, 0.12, BLUE_HI, 2, -0.035);
  if (!low) orbit('core', 3.15, 0.02, VIOLET, 1, 0.03);

  // ---- stage 6: connections + data streams between the layers
  const linkMat = addMat(BLUE_HI, 0);
  const links = new T.Group(); scene.add(links);
  const linkXZ = [[0.78, 0.78], [-0.78, 0.78], [-0.78, -0.78], [0.78, -0.78]];
  const linkMeshes = linkXZ.map(([x, z]) => { const m = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 1, 6, 1, true), linkMat); m.position.set(x, 0, z); links.add(m); return m; });
  const axisLink = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 8, 1, true), addMat(VIOLET, 0)); links.add(axisLink);

  const N = low ? 28 : high ? 110 : 60;
  const pGeo = new T.BufferGeometry();
  const pPos = new Float32Array(N * 3);
  const pCol = new Float32Array(N * 3);
  const seeds = [];
  const r = rng(23);
  const cA = new T.Color(BLUE_HI), cB = new T.Color(0xb58cff);
  for (let i = 0; i < N; i++) {
    const lane = i % 5; // 4 corner lanes + centre axis
    const [x, z] = lane < 4 ? linkXZ[lane] : [0, 0];
    seeds.push({ x: x + (r() - 0.5) * 0.05, z: z + (r() - 0.5) * 0.05, t: r(), v: 0.10 + r() * 0.14, dir: r() < 0.5 ? 1 : -1 });
    const c = r() < 0.7 ? cA : cB;
    pCol.set([c.r, c.g, c.b], i * 3);
  }
  pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new T.BufferAttribute(pCol, 3));
  const points = new T.Points(pGeo, new T.PointsMaterial({ size: 0.17, map: dot, vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, sizeAttenuation: true }));
  points.frustumCulled = false; scene.add(points);

  // ---- post: bloom on capable devices only
  let composer = null, bloom = null;
  if (high && !still) {
    composer = new T.EffectComposer(renderer);
    composer.addPass(new T.RenderPass(scene, camera));
    bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), 0.2, 0.45, 1.0);
    composer.addPass(bloom);
    composer.addPass(new T.OutputPass());
  }

  // compile shaders up front so the first visible frame does not hitch
  try { await renderer.compileAsync(scene, camera); } catch (e) { /* older drivers: compile on first render */ }

  const tgt = new T.Vector3();
  const v3 = new T.Vector3();
  let W = 1, H = 1;

  function resize(w, h, dpr) {
    W = w; H = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, h); }
  }

  const y = {}; // current world height of every layer origin
  function apply(S, time) {
    // layer positions
    y.base = asm.base; y.core = asm.core + S.yCore; y.net = asm.net + S.yNet; y.top = asm.top + S.yTop; y.logo = asm.logo + S.yTop + S.yLogo;
    G.core.position.y = y.core; G.net.position.y = y.net; G.top.position.y = y.top; G.logo.position.y = y.logo;
    // lifted logo stands up and turns to face the camera (flat and square to the plate while it rests)
    G.logo.rotation.set(S.logoFace * 1.02, S.logoFace * (S.az - S.spin), 0, 'YXZ');
    G.logo.scale.setScalar(1 + S.logoFace * 0.3);
    mesh.core_cyl.position.y = S.cylUp;
    model.rotation.y = S.spin;

    // light
    const dim = 1 - S.out;
    const pulse = 1 + S.pulse * 0.12 * Math.sin(time * 2.2);
    const cg = S.coreGlow * pulse * dim, ng = S.netGlow * dim, vi = S.violet * dim;
    M.corePlate.emissiveIntensity = 0.1 + cg * 0.95;
    M.coreCyl.emissiveIntensity = 0.08 + cg * 1.25;
    M.netFloor.emissiveIntensity = 0.08 + ng * 0.55;
    M.netPlate.emissiveIntensity = 0.12 + ng * 0.7;
    M.glyph.emissiveIntensity = 0.15 + ng * 1.5;
    coreLight.position.set(0, y.core + 0.5, 0); coreLight.intensity = (0.5 + cg * 4.4) * S.fade * (0.1 + 0.9 * S.gap);
    netLight.position.set(0, y.net + 0.55, 0); netLight.intensity = ng * 3.2 * S.fade;
    violetLight.position.y = y.core + 0.4; violetLight.intensity = vi * 4.5;
    key.intensity = 1.9 * S.fade * (1 + S.out * 0.25);
    rim.intensity = 0.9 * S.fade * dim;
    scene.environmentIntensity = 0.7 * S.fade * (1 - S.out * 0.75);
    // the logo: brushed metal while the structure is closed, Hiddify blue (#455FE9) once the plates part
    const lb = S.logoBlue || 0;
    M.logo.color.copy(LOGO_METAL).lerp(LOGO_BLUE, lb);
    M.logo.emissive.copy(LOGO_GLOW_METAL).lerp(LOGO_BLUE, lb);
    M.logo.metalness = 1 - 0.85 * lb; M.logo.roughness = 0.2 + 0.25 * lb;
    M.logo.envMapIntensity = 1 + S.out * 3;
    M.logo.emissiveIntensity = lb * 0.5 + S.out * 0.6;
    pool.material.opacity = Math.min(1, 0.04 + cg * 0.2) * S.fade * S.gap;
    haloCore.position.set(0, y.core + 0.15, 0); haloCore.material.opacity = cg * 0.04 * S.gap * (composer && useBloom ? 0.5 : 1);
    haloNet.position.set(0, y.net + 0.2, 0); haloNet.material.opacity = ng * 0.03 * S.gap * (composer && useBloom ? 0.5 : 1);
    haloViolet.position.set(-0.4, y.core + 0.3, 0.3); haloViolet.material.opacity = vi * 0.014;
    if (bloom) bloom.strength = 0.07 + 0.09 * Math.max(cg, ng);

    // orbit lines
    orbits.forEach((o) => {
      o.line.material.opacity = S.orbit * 0.55 * dim;
      o.dots.forEach((d, i) => {
        const u = (((o.phase + i / o.dots.length + time * o.speed + S.p * 0.6 * Math.sign(o.speed)) % 1) + 1) % 1;
        o.curve.getPointAt(u, d.position);
        d.material.opacity = S.orbit * dim;
      });
    });

    // connections + streams
    const lo = y.base + 0.3, hi = y.top;
    const st = S.streams * dim;
    linkMat.opacity = st * 0.8;
    linkMeshes.forEach((m) => { m.scale.y = Math.max(0.001, (hi - lo) * S.streams); m.position.y = lo + (hi - lo) * S.streams / 2; });
    axisLink.material.opacity = st * 0.55; axisLink.scale.y = Math.max(0.001, y.logo - lo); axisLink.position.y = (y.logo + lo) / 2;
    points.material.opacity = st;
    if (st > 0.001) {
      for (let i = 0; i < N; i++) {
        const s = seeds[i];
        let u = (s.t + (time * s.v + S.p * 3) * s.dir) % 1; if (u < 0) u += 1;
        pPos[i * 3] = s.x; pPos[i * 3 + 1] = lo + (hi - lo) * u; pPos[i * 3 + 2] = s.z;
      }
      pGeo.attributes.position.needsUpdate = true;
    }
    links.rotation.y = points.rotation.y = model.rotation.y;

    // camera: orbit around a target, distance from the world size that must fit
    // S.pad (fraction of the view height) keeps the whole structure below the top bar: the view grows by it
    // and the target moves up by half of it, so nothing is ever cut at the top of the frame
    const pad = (S.pad || 0) * (1 - S.out * 0.5);
    const fitH = Math.max(S.viewH, S.viewW / camera.aspect) * (1 + pad);
    const dist = fitH / 2 / Math.tan(camera.fov * Math.PI / 360);
    const az = S.az + S.sway * 0.035 * Math.sin(time * 0.35), el = S.el + S.sway * 0.012 * Math.sin(time * 0.27 + 1);
    tgt.set(0, S.tgtY + fitH * pad * 0.5, 0);
    camera.position.set(tgt.x + dist * Math.sin(az) * Math.cos(el), tgt.y + dist * Math.sin(el), tgt.z + dist * Math.cos(az) * Math.cos(el));
    camera.lookAt(tgt);
    camera.updateMatrixWorld();
  }

  let useBloom = !!composer;
  function render() {
    if (composer && useBloom) composer.render(); else renderer.render(scene, camera);
  }
  /** adaptive quality: called by the section when frames get slow */
  function setBloom(on) { useBloom = on && !!composer; }

  // anchors for the HTML labels: [layer, side(-1 left / +1 right on screen)] -> projected px
  const ANCH = { pedestal: [1.0, -0.55, -1], base: [1.03, 0.15, 1], core: [1.0, 0.1, -1], net: [1.0, 0.1, 1], top: [1.0, 0.075, -1] };
  function anchor(name, out, narrow) {
    const [rr, dy, side] = ANCH[name];
    if (narrow && name === 'pedestal') { // phones: the side corners are off screen, use the front edge
      v3.set(1.45, -0.42, 1.45).applyAxisAngle(T.Object3D.DEFAULT_UP, model.rotation.y).project(camera);
      out.x = (v3.x * 0.5 + 0.5) * W; out.y = (-v3.y * 0.5 + 0.5) * H; out.side = 0;
      return out;
    }
    const yy = name === 'pedestal' ? dy : y[name] + dy;
    // with the camera at (+x, +z): screen-right corner of the stack is (+1, y, -1), screen-left is (-1, y, +1)
    const k = name === 'pedestal' ? 1.45 : rr;
    v3.set(side * k, yy, -side * k).applyAxisAngle(T.Object3D.DEFAULT_UP, model.rotation.y);
    v3.project(camera);
    out.x = (v3.x * 0.5 + 0.5) * W; out.y = (-v3.y * 0.5 + 0.5) * H; out.side = side;
    return out;
  }
  function project(x, yy, z, out) {
    v3.set(x, yy, z).project(camera);
    out.x = (v3.x * 0.5 + 0.5) * W; out.y = (-v3.y * 0.5 + 0.5) * H;
    return out;
  }

  function dispose() {
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
    disposables.forEach((d) => d.dispose && d.dispose());
    if (composer) { composer.passes.forEach((p) => p.dispose && p.dispose()); composer.dispose && composer.dispose(); }
    renderer.dispose();
    renderer.forceContextLoss && renderer.forceContextLoss();
  }

  return { renderer, resize, apply, render, setBloom, anchor, project, dispose, layerY: y, get logoTop() { return y.logo + 0.05; }, get logoY() { return y.logo; } };
}
