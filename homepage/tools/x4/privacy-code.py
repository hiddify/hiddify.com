#!/usr/bin/env python3
"""Turn a real excerpt of hiddify-app (public repo, main branch) into highlighted HTML lines
for the privacy chapter. Prints the <ol> body; paste target: src/partials/privacy.html ({{code}})."""
import html, pathlib, re
H = pathlib.Path(__file__).parent
src = (H / "connection_notifier.dart").read_text().splitlines()
A, B = 84, 200          # 1-based line range shown
KW = r"\b(await|final|if|else|switch|case|default|return|async|Future|void|when|for|var|try|finally|bool|null|true|false)\b"
out = []
for n in range(A, B + 1):
    raw = src[n - 1]
    code, com = raw, ""
    m = re.search(r"//.*$", raw)
    if m:
        code, com = raw[:m.start()], raw[m.start():]
    parts = re.split(r'("(?:[^"\\]|\\.)*")', code)
    buf = ""
    for i, p in enumerate(parts):
        e = html.escape(p, quote=False)
        buf += f'<i class="s">{e}</i>' if i % 2 else re.sub(KW, r'<i class="k">\1</i>', e)
    if com:
        buf += f'<i class="c">{html.escape(com, quote=False)}</i>'
    out.append(f'<li value="{n}">{buf or " "}</li>')
tpl = (H / "privacy.tpl.html").read_text()
(H.parent.parent / "src/partials/privacy.html").write_text(tpl.replace("{{code}}", "\n".join(out)))
print("privacy.html written,", len(out), "lines")
