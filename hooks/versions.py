"""Version numbers in the articles are not typed by hand.

In any article these are replaced at build time:
  {{ app_version }} {{ core_version }} {{ manager_version }}   the latest stable release (data/guides/versions.yml, which
                                                              tools/versions.py refreshes every day)
  {{ checked }}   the version this article was checked with: `checked: "6.4.0"` in its front matter. For the app,
                  tools/app_release.py moves it on after every stable release
Persian pages get Persian digits, except inside `code` and code blocks.
"""
import os, re

import yaml

FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "guides", "versions.yml")
FA = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
TOKEN = re.compile(r"\{\{ (app_version|core_version|manager_version|checked) \}\}")


def on_page_markdown(markdown, page, config, files, **kwargs):
    if "{{ " not in markdown:
        return markdown
    with open(FILE, encoding="utf-8") as f:
        v = yaml.safe_load(f) or {}
    values = {f"{k}_version": v.get(k) for k in ("app", "core", "manager")}
    values["checked"] = page.meta.get("checked")
    persian = page.file.src_uri.endswith(".fa.md")

    def put(part, digits):
        def one(m):
            if not values.get(m.group(1)):
                raise ValueError(f"{page.file.src_uri}: no value for {m.group(0)}")
            return str(values[m.group(1)]).translate(FA) if digits else str(values[m.group(1)])
        return TOKEN.sub(one, part)
    # odd parts are code
    parts = re.split(r"(?ms)(^[ \t]*```.*?^[ \t]*```|`[^`\n]+`)", markdown)
    return "".join(put(p, persian and i % 2 == 0) for i, p in enumerate(parts))
