"""Clean the search index after each build: drop duplicate entries, and list each guide-page video
as a search result of its own.

`mkdocs serve` with --dirtyreload adds every page to the search index again on each rebuild, so
after a few edits every entry is there several times. The duplicates break the highlighting in the
search results (nested <mark> tags shown as text). A normal `mkdocs build` has no duplicates, so
this hook changes nothing there.

It also decides what comes first:
- the words of data/search_words.yml (what readers type, but the article does not say) and the words of the title go in
  the `tags` field of each guide article, the strongest field of the search. theme.css keeps them out of the results;
- blog posts lose their own tags there ("Hiddify" was on all of them, so they came before the guides), and the blog and
  the changelogs weigh less. They are still found by what is in them."""
import json, os, re
from urllib.parse import unquote

import yaml
from mkdocs.plugins import event_priority

log = __import__("logging").getLogger("mkdocs.hooks.search")


WORDS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "search_words.yml")
# the first match wins
BOOST = (
    (re.compile(r"^(blog|instagram|tiktok|about-us|privacy-policy)(/|$)"), 0.2),
    (re.compile(r"(^core/bugfix/|/?changelog/|index-old/|old-index/)"), 0.1),
    (re.compile(r"^manager/client-software-on-"), 0.5),
    (re.compile(r"^core/"), 0.5),
)


def _words():
    with open(WORDS, encoding="utf-8") as f:
        return yaml.safe_load(f) or {}


def _rank(docs):
    """Set the search words and the weight of each entry (once: an entry that has a weight is left alone)."""
    words, used = _words(), set()
    for d in docs:
        loc = d.get("location") or ""
        lang, page = ("fa", loc[3:]) if loc.startswith("fa/") else ("en", loc)
        for pat, boost in BOOST:
            if pat.search(page):
                d["boost"] = boost
                d.pop("tags", None)
                break
        path = unquote(page).rstrip("/")
        if "#" in page or "?" in page or not page.startswith(("manager/", "app/")) or d.get("boost", 1) < 0.5:
            continue
        w = words.get(path) or {}
        used.add(path)
        text = " ".join([d.get("title") or "", w.get("en", ""), w.get("fa", "") if lang == "fa" else ""])
        d["tags"] = sorted({t for t in re.split(r"[\s\-،؛,:;()؟?!«»\"…/]+", text) if len(t) > 1})
    missing = sorted(set(words) - used)
    if missing:
        log.warning("data/search_words.yml: no such page: %s", ", ".join(missing))


def _video_pages(docs):
    """{(is Persian, video id): guide page}: a video that is on both guide pages is one search result, on the page of
    the product it was made for (data/guides/video_meta.yml), else on the app page."""
    with open(os.path.join(os.path.dirname(WORDS), "guides", "video_meta.yml"), encoding="utf-8") as f:
        meta = yaml.safe_load(f) or {}
    out = {}
    for d in docs:
        base, _, vid = (d.get("location") or "").partition("#video-")
        if vid:
            key, want = (base.startswith("fa/"), vid), (meta.get(vid) or {}).get("product") or "app"
            if key not in out or base.rstrip("/").endswith(want):
                out[key] = base
    return out


@event_priority(-1000)  # after the i18n plugin, which writes the index again for each language
def on_post_build(config, **kwargs):
    path = os.path.join(config["site_dir"], "search", "search_index.json")
    if not os.path.exists(path):
        return
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    seen, docs = set(), []
    home = _video_pages(data.get("docs", []))
    for d in data.get("docs", []):
        # a video card on a guide page (<h4 id="video-ID">): make it a result of its own, not one of
        # "N more on this page" under the guide page. guide.js opens ?v=ID at that video.
        loc = d.get("location") or ""
        if "#video-" in loc:
            base, vid = loc.split("#video-", 1)
            if home[(base.startswith("fa/"), vid)] != base:
                continue
            d = dict(d, location=f"{base}?v={vid}")
        key = (d.get("location"), d.get("title"), d.get("text"))
        if key not in seen:
            seen.add(key)
            docs.append(d)
    _rank(docs)
    data["docs"] = docs
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
