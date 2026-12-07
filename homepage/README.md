# Homepage (cinematic redesign): sources

The built pages are in `docs/assets/preview/home-cinematic/` (Persian) and `.../en/` (English) and are
published with the rest of the site. This folder holds what they are built from; it is not part of the site.

## Build

    python3 -I homepage/src/build.py

Builds both languages into `docs/assets/preview/home-cinematic/` (shared assets under `v/<hash>/`, a new
hash for every change; the build keeps the previous complete build and removes older ones).

- Texts: `src/i18n/fa.json` and `src/i18n/en.json` (the build fails if a key is missing in one language or
  if Persian is left on the English page). Partials in `src/partials/` use `{{key}}`.
- English pictures: put a file with the same name in `src/img/en/`; otherwise the Persian one is used.
- `src/partials/eco.html` and `privacy.html` are generated: `venv/bin/python -I homepage/tools/x4/eco-build.py`
  (the FAQ comes from the previous homepage, kept in `homepage/old/`).
- The preview pages are `noindex`; `build.py --index` builds an indexable copy.

## Check

Serve `docs/assets/preview/` (for example `python3 -I -m http.server 8011 --bind 127.0.0.1` in that folder),
then the scripts in `tools/` (Playwright): `node tools/get-test.mjs`, `jump-test.mjs`, `menu-test.mjs`,
`dl-test.mjs`, `linux-test.mjs`, `os-order.mjs`, `vis-click.mjs`, `bar-test.mjs`; screenshots with
`tools/shot.mjs`, `wk-shot.mjs` (WebKit, phone) and `short-shot.mjs`. `HD_LANG=en` runs them on the English
page; `HD_BASE` points them at another server. Screenshots and scratch files go to `homepage/shots/` etc.
(git-ignored).

## Publish

Build, then commit only the current `v/<hash>/` folder and the two `index.html` files, and push `main`
(the site workflow deploys every push to `main`).

## The site's homepage

`build.py` also writes `homepage/dist/index.fa.html` and `index.en.html`: the same pages with absolute asset
paths, the language switch between `/` and `/fa/`, and indexable. `hooks/homepage.py` (in `mkdocs.yml`)
writes them over `site/index.html` and `site/fa/index.html` after every site build, so commit `dist/` with the
build. `docs/index.md` and `docs/index.fa.md` are stubs that keep the "Home" tab. The previous homepage is in
`homepage/old/` and is not built.
