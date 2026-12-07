#!/usr/bin/env python3
"""Assemble the cinematic homepage preview, in Persian and in English, from ONE set of sources.

src/shell.html + src/partials/<name>.html    -> OUT/index.html (Persian, rtl) and OUT/en/index.html (English, ltr)
src/css/tokens.css, base.css, sections/*.css  -> OUT/v/<hash>/css/site.css (one file, shared by both pages)
src/{js,vendor,media,img,fonts,model}         -> OUT/v/<hash>/ (shared by both pages)

Every user-visible string of the sources is a key, {{section.name}}, looked up in
  src/i18n/fa.json, src/i18n/en.json             (hand-written; values may hold inline HTML)
  src/i18n/gen/*.fa.json, src/i18n/gen/*.en.json (generated: the FAQ, by tools/x4/eco-build.py)
Keys "js.*" are the strings the scripts write (read through js/i18n.js); "seo.*" feed seo() below.
The build stops with an error when a key is missing in one language, unknown, or never used, and when the
English page still has Persian in it.
English pictures: a page asset img/<name> becomes img/en/<name> on the English page when that file exists.

Run: python3 -I build.py            (add --index for the copy that search engines may index)
"""
import hashlib
import html as H
import json
import pathlib
import re
import shutil
import sys

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parents[1] / "docs/assets/preview/home-cinematic"     # <repo>/docs/... (this file is <repo>/homepage/src/build.py)

# <!--@include _name--> inside a partial pulls in partials/_name.html
INCLUDE = re.compile(r"<!--@include ([\w-]+)-->")

# order of the page; a partial that does not exist yet is skipped
# ("core", the 3D column chapter, was taken out of the page at the user's request on 2026-12-04; its files stay)
# ("mobile" was merged into "desktop" on 2026-12-04: one app chapter, phone and computer together; mobile.* files stay)
ORDER = ["intro", "hero", "stats", "desktop", "cross", "claims", "manager",
         "network", "privacy", "config", "features", "eco"]

# the two pages: where each is written, and the way from it back to OUT (where v/<hash>/ lives)
LANGS = {"fa": {"dir": OUT, "up": ""}, "en": {"dir": OUT / "en", "up": "../"}}
# The same two pages as the site's homepage (https://hiddify.com/ and /fa/): assets from the preview folder by
# absolute path, the language switch between / and /fa/, indexable. hooks/homepage.py puts them in the built site.
DIST = SRC.parent / "dist"
SITE_ASSETS = "/assets/preview/home-cinematic/"
SITE_SWITCH = {"fa": "/", "en": "/fa/"}
# The English homepage sends a Persian reader to /fa/, as the old homepage did (overrides/partials/alternate.html,
# still on every English docs page): browser language fa*, or the time zone of Iran / Afghanistan / Tajikistan, and
# the visitor came from outside the site (a click on "English" inside the site stays in English). Same switches as
# there: the cookie languagePreference and ?fo1rce_lang keep the English page. Runs first, before anything is drawn.
TO_FA = """<script data-cfasync="false">(function(){try{
var l=navigator.languages||[navigator.language],fa=false;for(var i=0;i<l.length;i++)if(/^fa/i.test(l[i]||''))fa=true;
var z=Intl.DateTimeFormat().resolvedOptions().timeZone;if(['Asia/Tehran','Asia/Kabul','Asia/Dushanbe'].indexOf(z)>=0)fa=true;
var r=document.referrer||'',inside=/^https?:\\/\\/([\\w-]+\\.)*hiddify\\.com(\\/|$)/i.test(r)||r.indexOf('.app.github.dev')>=0;
if(fa&&!inside&&!/(^|; )languagePreference=/.test(document.cookie)&&location.href.indexOf('fo1rce_lang')<0)location.replace('/fa/'+location.search+location.hash);
}catch(e){}})();</script>"""

ASSET_DIRS = ("js", "vendor", "media", "img", "fonts", "model")
# document-relative asset URLs: attributes in the HTML, and string literals in our own scripts
HTML_URL = re.compile(r'((?:src|href|poster)=")((?:css|js|vendor|media|img|fonts|model)/)')
JS_URL = re.compile(r"""(['"`])((?:img|media|model)/)""")
IMG_ATTR = re.compile(r'((?:src|href|poster)=")img/([\w.-]+)"')
KEY = re.compile(r"\{\{([\w.-]+)\}\}")
JS_KEY = re.compile(r"""\bt\(\s*['"]([\w.-]+)['"]""")
PERSIAN = re.compile(r"[؀-ۿ]")


class BuildError(SystemExit):
    def __init__(self, msg):
        super().__init__("\nBUILD FAILED: " + msg + "\n")


def version():
    """Short hash of every source file: a new build gets a new asset folder, so no browser or CDN
    can ever mix files of two builds."""
    h = hashlib.sha1()
    for p in sorted(SRC.rglob("*")):
        if p.is_file() and "__pycache__" not in p.parts:
            h.update(str(p.relative_to(SRC)).encode()); h.update(p.read_bytes())
    return h.hexdigest()[:10]


# ---------- strings ----------
def load_strings():
    """{lang: {key: text}} from src/i18n/<lang>.json + src/i18n/gen/*.<lang>.json; every language must have
    exactly the same keys."""
    out = {}
    for lang in LANGS:
        d, origin = {}, {}
        for p in [SRC / "i18n" / f"{lang}.json", *sorted((SRC / "i18n" / "gen").glob(f"*.{lang}.json"))]:
            for k, v in json.loads(p.read_text()).items():
                if k in d:
                    raise BuildError(f"key {k!r} is in both {origin[k]} and {p.name} ({lang})")
                if not isinstance(v, str):
                    raise BuildError(f"key {k!r} in {p.name} is not a string")
                d[k], origin[k] = v, p.name
        out[lang] = d
    langs = list(out)
    for a in langs:
        for b in langs:
            miss = sorted(set(out[a]) - set(out[b]))
            if miss:
                raise BuildError(f"{len(miss)} key(s) exist in {a} but not in {b}:\n  " + "\n  ".join(miss))
    for lang, d in out.items():
        empty = [k for k, v in d.items() if not v.strip()]
        if empty:
            raise BuildError(f"empty string(s) in {lang}: {', '.join(empty)}")
    return out


def fill(text, strings, lang, used):
    def one(m):
        k = m.group(1)
        if k not in strings:
            raise BuildError(f"unknown key {{{{{k}}}}} in the sources ({lang})")
        used.add(k)
        return strings[k]
    return KEY.sub(one, text)


# ---------- SEO: title, description, canonical, languages, social cards, structured data ----------
# The pages will live at SITE + /fa/ and SITE + /; until they do, the preview copies are kept out of search
# engines (noindex). `python3 -I build.py --index` builds the copies that may be indexed.
SITE = "https://hiddify.com"
PAGES = {"fa": "/fa/", "en": "/"}
ASSETS = "/assets/preview/home-cinematic/"          # where OUT is served from
SOCIAL = ["https://github.com/hiddify", "https://t.me/hiddify", "https://youtube.com/@hiddify",
          "https://instagram.com/hiddify_com", "https://x.com/hiddify_com"]
TAG = re.compile(r"<[^>]+>")


def plain(html):
    return H.unescape(re.sub(r"\s+", " ", TAG.sub(" ", html)).replace(" ،", "،").replace(" .", ".").replace(" ,", ",").strip())


def seo(lang, s, page_html, img_url, index, used):
    t = lambda k: (used.add(k), s[k])[1]
    url = SITE + PAGES[lang]
    logo = SITE + ASSETS + img_url("favicon.png")
    img = SITE + ASSETS + img_url("og-home.jpg")
    title, desc = t("seo.title"), t("seo.desc")
    faq = [{"@type": "Question", "name": plain(q), "acceptedAnswer": {"@type": "Answer", "text": plain(a)}}
           for q, a in re.findall(r'<details class="eco__q"><summary><span>(.*?)</span>.*?<div class="eco__a">(.*?)</div></details>', page_html, re.S)]
    free = {"@type": "Offer", "price": "0", "priceCurrency": "USD"}
    alt = {"alternateName": "هیدیفای"}
    org = {"@type": "Organization", "@id": SITE + "/#org", "name": "Hiddify", **alt, "url": SITE + "/", "logo": logo, "sameAs": SOCIAL}
    graph = [
        org,
        {"@type": "WebSite", "@id": SITE + "/#site", "url": SITE + "/", "name": "Hiddify", **alt, "inLanguage": ["en", "fa"], "publisher": {"@id": SITE + "/#org"}}
        if lang == "en" else
        {"@type": "WebSite", "@id": SITE + "/#site", "url": SITE + "/", "name": "Hiddify", **alt, "inLanguage": ["en", "fa"], "publisher": {"@id": SITE + "/#org"}},
        {"@type": "WebPage", "@id": url + "#page", "url": url, "name": title, "description": desc, "inLanguage": lang,
         "isPartOf": {"@id": SITE + "/#site"}, "primaryImageOfPage": img},
        {"@type": "SoftwareApplication", "name": "Hiddify", **alt, "applicationCategory": "UtilitiesApplication",
         "operatingSystem": "Android, iOS, Windows, macOS, Linux", "offers": free, "isAccessibleForFree": True,
         "url": url, "downloadUrl": "https://github.com/hiddify/hiddify-app/releases/latest", "publisher": {"@id": SITE + "/#org"},
         "description": t("seo.ld.app")},
        {"@type": "SoftwareApplication", "name": "Hiddify Manager", "alternateName": t("seo.ld.mgr_name"), "applicationCategory": "DeveloperApplication",
         "operatingSystem": "Linux", "offers": free, "isAccessibleForFree": True, "url": SITE + PAGES[lang] + "manager/",
         "publisher": {"@id": SITE + "/#org"}, "description": t("seo.ld.mgr")},
    ]
    if faq:
        graph.append({"@type": "FAQPage", "@id": url + "#faq", "mainEntity": faq})
    e = lambda v: H.escape(v, quote=True)
    ld = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    robots = "index, follow, max-image-preview:large" if index else "noindex"
    return "\n".join([
        f"<title>{e(title)}</title>",
        f'<meta name="description" content="{e(desc)}">',
        f'<meta name="robots" content="{robots}">',
        f'<link rel="canonical" href="{url}">',
        f'<link rel="alternate" hreflang="fa" href="{SITE}{PAGES["fa"]}">',
        f'<link rel="alternate" hreflang="en" href="{SITE}{PAGES["en"]}">',
        f'<link rel="alternate" hreflang="x-default" href="{SITE}/">',
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="Hiddify">',
        f'<meta property="og:locale" content="{t("seo.og_locale")}">',
        f'<meta property="og:locale:alternate" content="{t("seo.og_locale_alt")}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">',
        f'<meta property="og:image" content="{img}">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        f'<meta property="og:image:alt" content="{e(t("seo.og_alt"))}">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="twitter:site" content="@hiddify_com">',
        f'<meta name="twitter:title" content="{e(title)}">',
        f'<meta name="twitter:description" content="{e(desc)}">',
        f'<meta name="twitter:image" content="{img}">',
        f'<script type="application/ld+json">{ld}</script>',
    ])


def page(lang, strings, pre, index, js_keys, site=False):
    """The HTML of one language (site=True: the copy that is the site's homepage)."""
    s, up, used = strings[lang], LANGS[lang]["up"], set()
    if site:
        s, up = {**s, "switch.href": SITE_SWITCH[lang]}, SITE_ASSETS
    parts = []
    for name in ORDER:
        p = SRC / "partials" / f"{name}.html"
        if p.exists():
            text = INCLUDE.sub(lambda m: (SRC / "partials" / f"{m.group(1)}.html").read_text().rstrip(), p.read_text())
            parts.append(f"<!-- {name} -->\n" + text.strip())
    html = (SRC / "shell.html").read_text().replace("<!--PARTIALS-->", "\n\n".join(parts))
    html = fill(html, s, lang, used)
    if site and lang == "en":
        html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + TO_FA, 1)
    left = KEY.findall(html) or re.findall(r"\{\{[^}]*\}\}", html)
    if left:
        raise BuildError(f"unresolved placeholder(s) in the {lang} page: {left[:5]}")

    # English pictures: img/<name> -> img/en/<name> where an English copy exists
    def img_name(n):
        return f"en/{n}" if lang != "fa" and (SRC / "img" / "en" / n).is_file() else n
    html = IMG_ATTR.sub(lambda m: f'{m.group(1)}img/{img_name(m.group(2))}"', html)
    html = HTML_URL.sub(lambda m: m.group(1) + up + pre + m.group(2), html)
    html = html.replace("<!--SEO-->", seo(lang, s, html, lambda n: pre + "img/" + img_name(n), index, used))
    used.update(js_keys)
    js = {k: s[k] for k in sorted(js_keys)}
    html = html.replace("<!--I18N-->", '<script type="application/json" id="hd-i18n">'
                        + json.dumps(js, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>")
    lead = "" if up.startswith("/") else "./"           # (an absolute path must not get "./": ".//x" is another host)
    html = html.replace('"./vendor/three.bundle.js"', f'"{lead}{up}{pre}vendor/three.bundle.js"')
    return html, used


def check_english(html):
    """No Persian may be left on the English page, except the switch back to Persian and the brand's Persian
    name in the structured data."""
    t = re.sub(r"<!--.*?-->", "", html, flags=re.S)
    t = re.sub(r'<script type="application/ld\+json">.*?</script>', "", t, flags=re.S)
    t = re.sub(r'<a class="top__lang".*?</a>', "", t, flags=re.S)
    t = re.sub(r"/\*.*?\*/", "", t, flags=re.S)
    bad = [ln.strip()[:140] for ln in t.splitlines() if PERSIAN.search(ln)]
    if bad:
        raise BuildError(f"{len(bad)} line(s) of the English page still have Persian:\n  " + "\n  ".join(bad[:20]))


def main():
    index = "--index" in sys.argv
    strings = load_strings()
    ver = version()
    pre = f"v/{ver}/"
    VOUT = OUT / "v" / ver

    # the strings our scripts ask for: every one must exist, and they are the only "js.*" keys
    js_keys = set()
    for p in (SRC / "js").rglob("*.js"):
        js_keys.update(JS_KEY.findall(p.read_text()))
    declared = {k for k in strings["fa"] if k.startswith("js.")}
    if js_keys - declared:
        raise BuildError("the scripts ask for unknown key(s): " + ", ".join(sorted(js_keys - declared)))
    if declared - js_keys:
        raise BuildError("js.* key(s) no script asks for: " + ", ".join(sorted(declared - js_keys)))

    # every page is made and checked before anything is written: a failed build leaves the last good one in place
    pages = {}
    for lang in LANGS:
        html, used = page(lang, strings, pre, index, js_keys)
        unused = sorted(set(strings[lang]) - used)
        if unused:
            raise BuildError(f"{len(unused)} key(s) are never used ({lang}):\n  " + "\n  ".join(unused))
        if lang == "en":
            check_english(html)
        pages[lang] = html
        site_html, _ = page(lang, strings, pre, True, js_keys, site=True)
        if lang == "en":
            check_english(site_html)
        pages["site-" + lang] = site_html

    VOUT.mkdir(parents=True, exist_ok=True)
    css = [(SRC / "css" / n).read_text() for n in ("tokens.css", "base.css")]
    for name in ORDER:
        p = SRC / "css" / "sections" / f"{name}.css"
        if p.exists():
            css.append(f"/* ===== {name} ===== */\n" + p.read_text())
        for extra in sorted((SRC / "css" / "sections").glob(f"{name}-*.css")):
            css.append(f"/* ===== {extra.stem} ===== */\n" + extra.read_text())
    css.append("/* ===== English page (ltr) ===== */\n" + (SRC / "css" / "ltr.css").read_text())
    (VOUT / "css").mkdir(exist_ok=True)
    (VOUT / "css" / "site.css").write_text("\n".join(css))

    for d in ASSET_DIRS:
        if (SRC / d).exists():
            shutil.copytree(SRC / d, VOUT / d, dirs_exist_ok=True)
    for p in (VOUT / "js").rglob("*.js"):
        s = p.read_text()
        t = JS_URL.sub(lambda m: m.group(1) + pre + m.group(2), s)
        if t != s:
            p.write_text(t)

    # the pages last, once their assets are in place
    for lang, cfg in LANGS.items():
        cfg["dir"].mkdir(parents=True, exist_ok=True)
        (cfg["dir"] / "index.html").write_text(pages[lang])
        DIST.mkdir(parents=True, exist_ok=True)
        (DIST / f"index.{lang}.html").write_text(pages["site-" + lang])

    # keep this build and the previous one (a page loaded a moment ago may still ask for it)
    # (only a COMPLETE build counts as "the previous one": a build that failed half way leaves a folder without
    # its stylesheet, and that must not push a good build out)
    olds = sorted((d for d in (OUT / "v").iterdir() if d.is_dir() and d.name != ver), key=lambda d: d.stat().st_mtime)
    good = [d for d in olds if (d / "css" / "site.css").is_file() and (d / "js" / "main.js").is_file()]
    for d in olds:
        if not good or d != good[-1]:
            shutil.rmtree(d)
    for d in ASSET_DIRS + ("css",):          # layout of the builds before versioning
        if (OUT / d).is_dir():
            shutil.rmtree(OUT / d)
    en_imgs = sorted(p.name for p in (SRC / "img" / "en").glob("*")) if (SRC / "img" / "en").is_dir() else []
    print("built", OUT, "(fa) and", OUT / "en", "(en), version", ver, "|", len(strings["fa"]), "strings per language |",
          "English pictures:", ", ".join(en_imgs) or "none")
    print("sections:", ", ".join(n for n in ORDER if (SRC / "partials" / f"{n}.html").exists()))


if __name__ == "__main__":
    main()
