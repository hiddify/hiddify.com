#!/usr/bin/env python3
"""Isolated test page for the hero phone: OUT/_phone.html (not linked from the site).
?p=<connect progress 0..1>&k=<traffic 0..1>&s=<scale>&rm=1 ; window.__ph.set(p, k) drives it."""
import pathlib
W = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(__file__).resolve().parents[2] / "docs/assets/preview/home-cinematic"
part = (W / "src/partials/_hero-phone.html").read_text()
(OUT / "_phone.html").write_text(f"""<!doctype html><html lang="fa" dir="rtl" class="js intro-seen"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="css/site.css">
<style>body{{background:#eef1ff;margin:0;overflow:hidden}}.box{{position:absolute;left:50%;top:50%}}
.hero__phone{{position:absolute;transform-origin:0 0}}</style></head><body>
<div class="box"><div class="hero__phone">{part}</div></div>
<script src="vendor/gsap.min.js"></script>
<script type="module">
import {{ createPhone }} from './js/sections/hero/phone.js';
const qs = new URLSearchParams(location.search);
const root = document.querySelector('.hero__phone');
const s = Number(qs.get('s') || Math.min(innerHeight * .96 / root.offsetHeight, innerWidth * .96 / root.offsetWidth));
root.style.transform = `scale(${{s}}) translate(-50%,-50%)`;
const q = {{ reduced: qs.get('rm') === '1', tier: qs.get('tier') || 'high', dpr: 2 }};
const ctx = {{ gsap, q, visible(el, cb) {{ cb(true); }} }};
const ph = createPhone(ctx, root);
window.__ph = {{ ph, set(p, k = 0) {{ ph.connect.progress(p); ph.sheen.progress(p); ph.flow(k); }} }};
window.__ph.set(Number(qs.get('p') || 0), Number(qs.get('k') || 0));
gsap.ticker.add(() => ph.flow(window.__k ?? Number(qs.get('k') || 0)));
</script></body></html>""")
print("built", OUT / "_phone.html")
