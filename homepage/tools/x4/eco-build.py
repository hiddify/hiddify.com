#!/usr/bin/env python3
"""Build src/partials/eco.html from eco.tpl.html.
The FAQ is taken verbatim from homepage/old/index.fa.md and homepage/old/index.md (into src/i18n/gen/faq.<lang>.json);
only decorative emoji are dropped. Run with the site venv (needs `markdown`):
  ~/hiddify.com/venv/bin/python -I tools/x4/eco-build.py
"""
import html, json, pathlib, re, textwrap
import markdown

H = pathlib.Path(__file__).parent
SITE = pathlib.Path(__file__).resolve().parents[3]     # the repository root (<repo>/homepage/tools/x4/eco-build.py)
src = (SITE / "homepage/old/index.fa.md").read_text()   # (the stats below; the FAQ reads both languages)

EMOJI = re.compile("[\U0001F000-\U0001FAFF☀-➿⬀-⯿️‍←-⇿]+")

def clean(s):
    s = EMOJI.sub("", s)
    s = re.sub(r"[ \t]+([:.،,])", r"\1", s)
    return re.sub(r"[ \t]{2,}$", "  ", s, flags=re.M)

# ---- FAQ: `??? kind "question"` blocks, from the Persian and the English homepage (homepage/old/index.fa.md, homepage/old/index.md).
# The partial gets keys ({{eco.faq.N.q}}, {{eco.faq.N.a}}); the texts go to src/i18n/gen/faq.<lang>.json, read by build.py.
FAQ_HEAD = {"fa": ("homepage/old/index.fa.md", "## پرسش‌های پرتکرار"), "en": ("homepage/old/index.md", "## Frequently Asked Questions")}

def faq(lang):
    md, head = FAQ_HEAD[lang]
    faq_src = (SITE / md).read_text().split(head, 1)[1].split("</section>", 1)[0]
    blocks = re.split(r'^\?\?\? \w+ "(.*?)"\s*$', faq_src, flags=re.M)[1:]
    out = {}
    for n, (q, body) in enumerate(zip(blocks[0::2], blocks[1::2]), 1):
        body = textwrap.dedent("\n".join(l[4:] if l.startswith("    ") else l.lstrip() for l in body.splitlines()))
        body = "\n".join(l.strip() if not l.strip().startswith("-") else "    " + l.strip() for l in body.splitlines())
        a = markdown.markdown(clean(body), extensions=["sane_lists"])
        a = a.replace('<a href="http', '<a target="_blank" rel="noopener" href="http')
        out[f"eco.faq.{n}.q"] = html.escape(clean(q).strip())
        out[f"eco.faq.{n}.a"] = a
    return out

texts = {lang: faq(lang) for lang in FAQ_HEAD}
assert texts["fa"].keys() == texts["en"].keys(), "the Persian and the English homepage do not have the same number of questions"
items = [f'<details class="eco__q"><summary><span>{{{{eco.faq.{n}.q}}}}</span><i aria-hidden="true"></i></summary><div class="eco__a">{{{{eco.faq.{n}.a}}}}</div></details>'
         for n in range(1, len(texts["fa"]) // 2 + 1)]
gen = H.parent.parent / "src/i18n/gen"
gen.mkdir(parents=True, exist_ok=True)
for lang, d in texts.items():
    (gen / f"faq.{lang}.json").write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n")

# ---- stats: label + badge url + link, in page order
st_src = src.split("## سنجش میزان اثرگذاری", 1)[1].split("</section>", 1)[0]
stats = []
for m in re.finditer(r'<a href="([^"]+)">\s*<h3[^>]*>\s*<img class="badge-value-only"(?: data-format="(\w+)")? src="([^"]+)"[^>]*>\s*</h3>\s*<p>\s*(.*?)\s*</p>', st_src, flags=re.S):
    href, fmt, badge, label = m.groups()
    stats.append(f'<a class="eco__stat" href="{html.escape(href)}" target="_blank" rel="noopener"><b class="ltr" data-badge="{html.escape(badge)}" data-format="{fmt or ""}">&nbsp;</b><span>{html.escape(label)}</span></a>')
lede = st_src.strip().splitlines()[0].strip()

tpl = (H / "eco.tpl.html").read_text()
tpl = tpl.replace("{{faq}}", "\n".join(items)).replace("{{stats}}", "\n".join(stats)).replace("{{stats_lede}}", html.escape(lede))
(H.parent.parent / "src/partials/eco.html").write_text(tpl)
print("eco.html written:", len(items), "faq (fa + en),", len(stats), "stats; lede:", lede)
