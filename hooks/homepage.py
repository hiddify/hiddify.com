"""The site's homepage is the cinematic page built in homepage/ (homepage/src/build.py), not a Markdown page.

docs/index.md and docs/index.fa.md only keep the "Home" tab and the addresses; after the build this hook
writes homepage/dist/index.en.html over site/index.html and homepage/dist/index.fa.html over
site/fa/index.html. The pages load their assets from /assets/preview/home-cinematic/v/<hash>/ (in docs/).
The previous homepage is kept, not built, in homepage/old/.
"""
import os
import shutil

_DIST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "homepage", "dist")
_PAGES = {"index.en.html": "index.html", "index.fa.html": os.path.join("fa", "index.html")}


def on_post_build(config, **kwargs):
    # (mkdocs-static-i18n runs one build per language in the same process: writing both every time is harmless)
    for src, dst in _PAGES.items():
        s = os.path.join(_DIST, src)
        if not os.path.isfile(s):
            raise FileNotFoundError(f"homepage: {s} is missing; run python3 -I homepage/src/build.py")
        d = os.path.join(config["site_dir"], dst)
        os.makedirs(os.path.dirname(d), exist_ok=True)
        shutil.copyfile(s, d)
