#!/usr/bin/env python3
"""Keeps the app articles (docs/app) in step with the latest stable Hiddify app.

    python3 tools/app_release.py            report: what of each article changed in the app since it was checked
    python3 tools/app_release.py --bump     and after a patch release (6.4.0 -> 6.4.1) move the articles in which
                                            nothing changed to the new version

Each app article names the version it was checked with in its front matter (`checked: "6.4.0"`, in X.md; X.fa.md has the
same). hooks/versions.py shows it in the note at the top of the page. This tool takes the labels the English article
names (**bold** or `code`), finds them in the app's English texts of that version (assets/translations/en.i18n.json) and
looks at the same texts in the new version:
  changed  the label has another text now              -> the article must change
  gone     the label is not in the app any more        -> the article must change
  new      texts that came next to the labels it names  -> maybe something to add
After a patch release an article with nothing changed or gone is right for the new version too: --bump writes it there
(the youtube-sync action runs it). After a new major or minor version every article waits until it was compared with the
code: on the maintainer's computer a daily job does that, and asks before anything is published.

Labels do not tell everything: a limit or a default can change under the same words. So the report ends with the pages
of the app's own guide for developers (docs/*.md in its repository) that changed since the oldest version an article was
checked with: read those before the articles to edit.

Articles with `product: core` in the front matter (OpenWrt) are about Hiddify Core: they are right for a new version when
the files they name are in its release.

Texts come from the app's repository on GitHub, or from a clone: APP_SRC=/path/to/hiddify-app.
"""
import argparse, glob, json, os, re, subprocess, sys, urllib.request
import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, "docs", "app")
SRC = os.environ.get("APP_SRC")
RAW = "https://raw.githubusercontent.com/hiddify/hiddify-app/v{}/assets/translations/en.i18n.json"
_texts = {}


def stable(product="app"):
    return str(yaml.safe_load(open(os.path.join(ROOT, "data", "guides", "versions.yml"), encoding="utf-8"))[product])


def api(path):
    req = urllib.request.Request("https://api.github.com/repos/" + path, headers={"User-Agent": "hiddify-docs"})
    tok = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if tok:
        req.add_header("Authorization", f"Bearer {tok}")
    return json.load(urllib.request.urlopen(req, timeout=60))


def core_missing(f, ver):
    """File names of a core article ({{ core_version }} in them) that the release of Hiddify Core does not have."""
    md = open(f, encoding="utf-8").read()
    want = {m.replace("{{ core_version }}", ver) for m in re.findall(r"`(hiddify-core[^`\s]*\{\{ core_version \}\}[^`\s]*)`", md)}
    rid = api(f"hiddify/hiddify-core/releases/tags/v{ver}")["id"]
    have = {a["name"] for n in range(1, 5) for a in api(f"hiddify/hiddify-core/releases/{rid}/assets?per_page=100&page={n}")}
    return sorted(w for w in want if w not in have)


def guide_changes(old, new):
    """Pages of the app's developer guide that changed between two versions."""
    files = api(f"hiddify/hiddify-app/compare/v{old}...v{new}").get("files", [])
    if len(files) >= 300:     # the API lists 300 files at most: compare the folder itself
        tree = lambda v: {x["name"]: x["sha"] for x in api(f"hiddify/hiddify-app/contents/docs?ref=v{v}")}
        try:
            a = tree(old)
        except Exception:
            a = {}
        b = tree(new)
        return sorted(n for n in b if n.endswith(".md") and a.get(n) != b[n])
    return sorted(x["filename"][5:] for x in files if re.match(r"docs/[^/]+\.md$", x["filename"]))


def texts(ver):
    """{key: text} of the app's English texts in a version."""
    if ver not in _texts:
        if SRC:
            raw = subprocess.check_output(["git", "-C", SRC, "show", f"v{ver}:assets/translations/en.i18n.json"])
        else:
            raw = urllib.request.urlopen(RAW.format(ver), timeout=60).read()
        out = {}

        def walk(d, p=""):
            for k, v in d.items():
                if isinstance(v, dict):
                    walk(v, f"{p}{k}.")
                elif isinstance(v, str):
                    out[p + k] = v
        walk(json.loads(raw))
        _texts[ver] = out
    return _texts[ver]


def norm(s):
    return re.sub(r"\s+", " ", re.sub(r"[“”\"'’….:]", "", s)).strip().lower()


def labels(md):
    """What the article writes as a label of the app: **bold** and `code`, without code blocks."""
    md = re.sub(r"(?ms)^\s*```.*?^\s*```", "", md)
    found = re.findall(r"\*\*([^*\n]{2,60})\*\*", md) + re.findall(r"`([^`\n]{2,60})`", md) + re.findall(r"<b>([^<\n]{2,60})</b>", md)
    out = set()
    for f in found:
        for part in re.split(r"\s*(?:›|→|>|/|·)\s*", f):
            if re.search("[A-Za-z]{2}", part):
                out.add(norm(part))
    return out


def checked(f):
    m = re.search(r'^checked:\s*["\']?([\d.]+)', open(f, encoding="utf-8").read().split("\n---", 1)[0], re.M)
    return m and m.group(1)


def product(f):
    m = re.search(r"^product:\s*(\w+)", open(f, encoding="utf-8").read().split("\n---", 1)[0], re.M)
    return m.group(1) if m else "app"


def articles():
    for f in sorted(glob.glob(os.path.join(APP, "*.md"))):
        if not f.endswith(".fa.md") and checked(f):
            yield f


def compare(f, old, new):
    a, b = texts(old), texts(new)
    named, still = labels(open(f, encoding="utf-8").read()), {norm(v) for v in b.values()}
    keys = {}
    for k, v in a.items():
        if norm(v) in named:
            keys.setdefault(norm(v), []).append(k)
    changed, gone, near = [], [], set()
    for lab, ks in keys.items():
        near |= {k.rsplit(".", 1)[0] for k in ks if k.count(".") >= 3}
        if lab in still:
            continue                       # the same words are still in the app
        alive = [k for k in ks if k in b]
        (changed if alive else gone).append(f"{a[ks[0]]}" + (f"  ->  {b[alive[0]]}" if alive else f"  ({ks[0]})"))
    added = [f"{b[k][:90]}  ({k})" for k in b if k not in a and k.rsplit(".", 1)[0] in near and norm(b[k]) not in named]
    return changed, gone, added


def bump(f, ver):
    for p in (f, f[:-3] + ".fa.md"):
        if os.path.exists(p):
            s = open(p, encoding="utf-8").read()
            open(p, "w", encoding="utf-8").write(re.sub(r'^checked:.*$', f'checked: "{ver}"', s, count=1, flags=re.M))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--bump", action="store_true")
    ap.add_argument("--full", action="store_true", help="list every new text, not only the first 40 of an article")
    ap.add_argument("--to", help="compare with this version instead of the latest stable one")
    a = ap.parse_args()
    new = a.to or stable()
    todo, oldest = 0, None
    for f in articles():
        old, name, app = checked(f), os.path.relpath(f, ROOT), new
        if product(f) == "core":
            new = stable("core")
            changed, gone, added = ([], core_missing(f, new), []) if old != new else ([], [], [])
        elif old != new:
            changed, gone, added = compare(f, old, new)
            oldest = min(oldest or old, old, key=lambda v: [int(x) for x in v.split(".")])
        ver, new = new, app
        if old == ver:
            continue
        if not changed and not gone and a.bump and old.split('.')[:2] == ver.split('.')[:2]:
            bump(f, ver)
            print(f"ok    {name}: {old} -> {ver}" + (f" ({len(added)} new texts near it)" if added else ""))
        else:
            todo += bool(changed or gone)
            print(f"{'EDIT' if changed or gone else 'ok  '}  {name}: checked with {old}, the stable version is {ver}")
            for kind, items in (("changed", changed), ("gone", gone)):
                for i in items:
                    print(f"        {kind}: {i}")
        for i in added if a.full else added[:40]:
            print(f"        new: {i}")
    if oldest:
        print("the app's developer guide, changed pages: " + ", ".join(guide_changes(oldest, new)))
    print(f"{todo} articles to edit for {new}")


if __name__ == "__main__":
    main()
