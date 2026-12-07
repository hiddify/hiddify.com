# Build contract: cinematic homepage preview

Root: `/home/dev/hiddify.com/.cache/home-cinematic/` (W). Sources in `W/src`, output
`~/hiddify.com/docs/assets/preview/home-cinematic/` (served at
`http://127.0.0.1:8011/home-cinematic/index.html`). Design source of truth:
`W/STORYBOARD.md`; assets and the ONLY allowed product claims: `W/INVENTORY.md` (section 5).
Never touch the real site (docs/index*.md, mkdocs.yml, overrides) and never commit.

## Page order and themes
intro (overlay) · hero (light -> ends dark) · core (dark) · mobile (starts dark, turns mist) · desktop (mist) ·
manager (paper) · network (dark) · privacy (dark) · cross (mist) · config (paper) · eco (dark, ends the page).

## A section = three files you own (plus your own assets)
- `src/partials/<id>.html`
- `src/css/sections/<id>.css`  (every class prefixed `.<id>__` / `.<id>-`; use the tokens in css/tokens.css)
- `src/js/sections/<id>.js` (extra modules in `src/js/sections/<id>/`)
- assets: `src/img/<id>-*`, `src/media/<id>-*`, `src/model/*`
Do NOT edit shared files (shell.html, build.py, css/tokens.css, css/base.css, js/main.js, js/quality.js).
If you need a shared change, say so in your final report; the main session applies it.

## Markup
```html
<section class="sec" id="mobile" data-sec="mobile" data-title="اپ موبایل" data-theme="mist" style="--len:230">
  <div class="stage"> ... one 100svh scene ... </div>
</section>
```
- `--len` = total section height in svh (scroll distance + 100). Phones get x0.72 automatically (`--lenk`).
- `data-theme`: (none)=paper, `mist`, `dark`. While a section animates between tones set `el.dataset.toneNow = 'dark'|'light'`
  and call `ctx.tone()` so the top bar and rail follow.
- A plain, non-sticky section: `class="sec sec--flow"` and no `--len`.
- NEVER use ScrollTrigger `pin`. The sticky `.stage` is the pin; this keeps lazy init free of layout shifts.

## JS
```js
export default async function init(ctx, el) {
  const { gsap, ScrollTrigger, q } = ctx;
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  // ... one choreographed timeline, positions in 0..1 of the section scroll
  ctx.scrub(el, tl);            // start 'top top' -> end 'bottom bottom', scrub
  ctx.visible(el, (on) => { /* start / stop loops, renderers */ });
}
```
- `q`: `{ reduced, touch, mobile, tablet, webgl, tier: 'high'|'mid'|'low', dpr }`.
- Animate only `transform` / `opacity` (and SVG attributes); measure once and on resize, never inside scroll handlers.
- Autonomous loops (particles, pulses) run only while visible and never when `q.reduced`.
- Everything must reverse cleanly when scrolling up.
- gsap, ScrollTrigger, Lenis are globals (classic scripts). No other dependency without a good reason; no CDN.

## Design rules
- Persian, RTL. Very little text: one kicker, one headline, at most one short line; visuals carry the idea.
  Latin/product names inside `.ltr`. Copy must come from the verified statements (INVENTORY section 5); no invented
  features, numbers or claims. Demo numbers inside a recreated UI are fine.
- App and Manager are equals. Never show other apps / other servers as slower or worse.
- Apple-level restraint: generous whitespace, one idea per chapter, blue `#455FE9` -> violet `#7a3cf0` light as the signature.
  No cyberpunk neon. No repeated card grid between chapters.
- Separate compositions (not scaled-down desktop) for: 1920, 1440, 1280, 1024 (iPad landscape), 768 (tablet portrait),
  390 (iPhone), 360 (Android). On phones: vertical storytelling, lighter effects, no horizontal overflow, touch targets >= 44px.
- Images: real product screenshots, converted to webp/avif at the size used, with `width`/`height` attributes, `loading="lazy"`, `decoding="async"`.

## Build and test (fix what you see; do not just report it)
```sh
cd /home/dev/hiddify.com/.cache/home-cinematic
python3 -I src/build.py
node tools/shot.mjs <name> d  <id>@0 <id>@0.25 <id>@0.5 <id>@0.75 <id>@1     # 1440x900
node tools/shot.mjs <name> m  <id>@0 <id>@0.5 <id>@1                          # iPhone
# viewports: xl d l t tp m a ; flags: --q='nointro&rm=1'  --q='nointro&webgl=0'  --wait=ms
```
Look at every screenshot yourself. Required: "no errors" in the output, `scrollWidth` == viewport width, readable at every
viewport, reverse scroll works (shoot @0.5 after @1), reduced-motion state is sensible.
