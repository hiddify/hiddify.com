#!/usr/bin/env python3
"""One-time migration (2026-12-07): move every Persian string of the page sources behind a key.

For each source file (shell, partials, the two x4 templates) it finds
  - attribute values that contain Persian (alt, aria-label, title, data-title, ...)
  - text runs that contain Persian: the run of inline nodes (text, span, b, em, br, ...) around a Persian text node
    of one element, taken as one unit, so the English can order its words freely
and replaces each with {{key}}. The original HTML of each unit becomes the value in src/i18n/fa.json, so the
built Persian page is byte for byte what it was.
  python3 -I tools/i18n-extract.py            (dry run: prints the keys)
  python3 -I tools/i18n-extract.py --write
"""
import json, pathlib, re, sys
from html.parser import HTMLParser

W = pathlib.Path(__file__).resolve().parent.parent
FA = re.compile(r"[؀-ۿ‌]")
LETTER = re.compile(r"[؀-ۿ]")
INLINE = {"span", "b", "i", "em", "small", "strong", "u", "br", "a", "sup", "sub", "bdi", "code"}
VOID = {"br", "img", "input", "meta", "link", "hr", "source", "wbr", "use", "path", "rect", "circle", "stop", "ellipse"}

FILES = [  # (file, section prefix)
    ("src/shell.html", "top"),
    ("src/partials/hero.html", "hero"),
    ("src/partials/_hero-phone.html", "phone"),
    ("src/partials/_hero-dash.html", "dash"),
    ("src/partials/stats.html", "stats"),
    ("src/partials/desktop.html", "app"),
    ("src/partials/cross.html", "cross"),
    ("src/partials/claims.html", "claims"),
    ("src/partials/manager.html", "manager"),
    ("src/partials/network.html", "network"),
    ("tools/x4/privacy.tpl.html", "privacy"),
    ("src/partials/config.html", "config"),
    ("src/partials/features.html", "features"),
    ("tools/x4/eco.tpl.html", "eco"),
]


class P(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=False)
        self.text = text
        self.lines = [0]
        for m in re.finditer("\n", text):
            self.lines.append(m.end())
        self.stack = [{"tag": "#root", "cls": "", "children": [], "start": 0}]
        self.units = []      # (start, end, hint)
        self.attrs = []      # (start, end, hint)

    def off(self):
        l, c = self.getpos()
        return self.lines[l - 1] + c

    def hint(self, depth=None):
        for el in reversed(self.stack):
            if el["cls"]:
                return el["cls"]
        return self.stack[-1]["tag"]

    def handle_starttag(self, tag, attrs):
        s = self.off()
        raw = self.get_starttag_text()
        cls = dict(attrs).get("class", "") or ""
        c = cls.split()[0] if cls.split() else ""
        c = c.split("__", 1)[1] if "__" in c else c
        for m in re.finditer(r'([\w:-]+)="([^"]*)"', raw):
            if FA.search(m.group(2)) and LETTER.search(m.group(2)):
                self.attrs.append((s + m.start(2), s + m.end(2), (c or self.hint() or tag) + "." + m.group(1).replace("aria-", "").replace("data-", "")))
        el = {"tag": tag, "cls": c, "children": [], "start": s, "inner": s + len(raw)}
        if tag in VOID or raw.endswith("/>"):
            self.stack[-1]["children"].append({"start": s, "end": s + len(raw), "fa": False, "inline": tag == "br", "text": False})
            return
        self.stack.append(el)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        e = self.off()
        end = e + len(f"</{tag}>")
        # pop to the matching element
        while len(self.stack) > 1 and self.stack[-1]["tag"] != tag:
            self.stack.pop()
        if len(self.stack) == 1:
            return
        el = self.stack.pop()
        kids = el["children"]
        if el["tag"] not in ("script", "style") and any(k["text"] and k["fa"] for k in kids):
            # runs of inline children; a run becomes a unit when it holds Persian
            run = []
            def flush():
                if run and any(k["fa"] for k in run):
                    i = next(i for i, k in enumerate(run) if k["fa"] or not (k["text"] and not k["raw"].strip()))
                    j = len(run) - 1 - next(i for i, k in enumerate(reversed(run)) if k["fa"] or not (k["text"] and not k["raw"].strip()))
                    a, b = run[i]["start"], run[j]["end"]
                    seg = self.text[a:b]
                    a += len(seg) - len(seg.lstrip()); b -= len(seg) - len(seg.rstrip())
                    self.units.append((a, b, (el["cls"] or el["tag"]) if el["cls"] else self.hint_of(el)))
                run.clear()
            for k in kids:
                if k["inline"]:
                    run.append(k)
                else:
                    flush()
            flush()
        has_fa = any(k["fa"] for k in kids)
        inline = el["tag"] in INLINE and all(k["inline"] for k in kids)
        self.stack[-1]["children"].append({"start": el["start"], "end": end, "fa": has_fa, "inline": inline, "text": False, "raw": ""})

    def hint_of(self, el):
        for x in reversed(self.stack):
            if x["cls"]:
                return x["cls"] + "." + el["tag"]
        return el["tag"]

    def _text(self, data, s):
        self.stack[-1]["children"].append({"start": s, "end": s + len(data), "fa": bool(FA.search(data) and re.search(r"[؀-ۿ]", data)),
                                           "inline": True, "text": True, "raw": data})

    def handle_data(self, data):
        self._text(data, self.off())

    def handle_entityref(self, name):
        self._text(f"&{name};", self.off())

    def handle_charref(self, name):
        self._text(f"&#{name};", self.off())


def main():
    write = "--write" in sys.argv
    fa = {}
    for rel, sec in FILES:
        path = W / rel
        text = path.read_text()
        p = P(text)
        p.feed(text)
        p.close()
        spans = []
        for a, b, h in p.attrs:
            spans.append((a, b, h, "attr"))
        units = sorted(p.units)
        # keep only the outermost text units
        outer = []
        for u in units:
            if any(o[0] <= u[0] and u[1] <= o[1] for o in outer):
                continue
            outer = [o for o in outer if not (u[0] <= o[0] and o[1] <= u[1])]
            outer.append(u)
        for a, b, h in outer:
            spans.append((a, b, h, "text"))
        spans.sort()
        # no overlaps between attribute values and text units
        for x, y in zip(spans, spans[1:]):
            assert x[1] <= y[0], (rel, x, y, text[x[0]:y[1]])
        bytext = {}
        out, at = [], 0
        for a, b, h, kind in spans:
            val = text[a:b]
            if val in bytext:
                key = bytext[val]
            else:
                base = f"{sec}.{re.sub(r'[^a-z0-9_.-]+', '_', h.lower()).strip('_.')}"
                key, n = base, 2
                while key in fa:
                    key, n = f"{base}_{n}", n + 1
                fa[key] = val
                bytext[val] = key
            out.append(text[at:a]); out.append("{{" + key + "}}"); at = b
        out.append(text[at:])
        new = "".join(out)
        left = [l for l in new.splitlines() if LETTER.search(re.sub(r"<!--.*?-->", "", l))]
        print(f"== {rel}: {len(spans)} strings; lines still with Persian: {len(left)}")
        for l in left:
            print("   LEFT:", l.strip()[:160])
        if write:
            path.write_text(new)
    if not write:
        for k, v in fa.items():
            print(f"{k:42} {v[:110]}")
    print(len(fa), "keys")
    if write:
        d = W / "src/i18n"
        d.mkdir(exist_ok=True)
        (d / "fa.json").write_text(json.dumps(fa, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    main()
