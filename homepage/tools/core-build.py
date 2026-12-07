#!/usr/bin/env python3
"""Isolated preview of the core section only (so other sections being edited cannot disturb its tests).
Output: W/build/core-preview/  (serve W/build on 127.0.0.1:8012).  Run: python3 -I tools/core-build.py"""
import pathlib, shutil
W = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = W / "src", W / "build" / "core-preview"
OUT.mkdir(parents=True, exist_ok=True)
lead = '<section class="sec sec--flow" data-theme="dark" style="height:60svh;background:#000"></section>\n'
tail = '\n<section class="sec sec--flow" data-theme="dark" style="height:100svh;background:#05060b"></section>'
html = (SRC / "shell.html").read_text().replace("<!--PARTIALS-->", lead + (SRC / "partials/core.html").read_text() + tail)
(OUT / "index.html").write_text(html)
(OUT / "css").mkdir(exist_ok=True)
(OUT / "css/site.css").write_text("\n".join((SRC / "css" / n).read_text() for n in ("tokens.css", "base.css", "sections/core.css")))
for d in ("js", "vendor", "img", "fonts", "model"):
    shutil.copytree(SRC / d, OUT / d, dirs_exist_ok=True)
print("built", OUT)
