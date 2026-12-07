#!/usr/bin/env python3
"""Isolated preview of the intro only (other sections may be mid-rebuild by other forks).
Output: docs/assets/preview/home-cinematic-intro/  ->  http://127.0.0.1:8011/home-cinematic-intro/index.html
Run: python3 -I tools/intro-build.py"""
import pathlib, shutil
W = pathlib.Path(__file__).resolve().parent.parent
SRC = W / "src"
OUT = pathlib.Path(__file__).resolve().parents[2] / "docs/assets/preview/home-cinematic-intro"
OUT.mkdir(parents=True, exist_ok=True)
stub = '''<section class="sec sec--flow" id="hero" data-sec="stub" data-title="آزمایش" data-theme="mist" style="min-height:220svh;padding:22svh 8vw;background:linear-gradient(160deg,#eef1ff,#dfe4ff)">
  <h1 class="display">تمام آنچه برای <span class="grad-text">اینترنت آزاد</span> نیاز دارید</h1>
  <p class="lede" style="margin-top:2rem">صفحهٔ آزمایشی برای دیدن تحویل اینترو به سایت.</p>
  <div style="margin-top:6svh;height:40svh;border-radius:28px;background:linear-gradient(120deg,#12c8ff,#455FE9 45%,#7a2ff7 80%,#e23cf0)"></div>
</section>'''
html = (SRC / "shell.html").read_text().replace("<!--PARTIALS-->", (SRC / "partials/intro.html").read_text() + "\n" + stub)
(OUT / "index.html").write_text(html)
(OUT / "css").mkdir(exist_ok=True)
(OUT / "css/site.css").write_text("\n".join((SRC / "css" / n).read_text() for n in ("tokens.css", "base.css", "sections/intro.css")))
(OUT / "js/sections").mkdir(parents=True, exist_ok=True)
for f in ("main.js", "quality.js"):
    shutil.copy(SRC / "js" / f, OUT / "js" / f)
shutil.copy(SRC / "js/sections/intro.js", OUT / "js/sections/intro.js")
(OUT / "js/sections/stub.js").write_text("export default async function init() {}\n")
shutil.copytree(SRC / "js/sections/intro", OUT / "js/sections/intro", dirs_exist_ok=True)
for d in ("vendor", "media", "fonts"):
    shutil.copytree(SRC / d, OUT / d, dirs_exist_ok=True)
(OUT / "img").mkdir(exist_ok=True)
shutil.copy(SRC / "img/favicon.png", OUT / "img/favicon.png")
print("built", OUT)
