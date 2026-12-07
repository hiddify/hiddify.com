#!/usr/bin/env python3
"""Render the hero phone body at a yaw and wire it into the page: crop, webp, matrix3d of the live screen.
   python3 -I tools/phone-apply.py [yaw=-28] [samples=260]"""
import json, pathlib, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
yaw = sys.argv[1] if len(sys.argv) > 1 else '-28'
samples = sys.argv[2] if len(sys.argv) > 2 else '260'
BL = sorted(pathlib.Path.home().glob('.local/opt/blender-*/blender'))[0]
png, meta = ROOT / 'build/phone.png', ROOT / 'build/phone.json'
subprocess.run([str(BL), '-b', '-P', str(ROOT / 'tools/phone-render.py'), '--', str(png), str(meta), yaw, samples], check=True, stdout=subprocess.DEVNULL)
box = subprocess.run(['convert', str(png), '-format', '%@', 'info:'], capture_output=True, text=True, check=True).stdout  # WxH+X+Y
w, h, x, y = map(int, re.match(r'(\d+)x(\d+)\+(\d+)\+(\d+)', box).groups())
pad = 12
x -= pad; y -= pad; w += 2 * pad; h += 2 * pad
w += w % 2; h += h % 2
subprocess.run(['convert', str(png), '-crop', f'{w}x{h}+{x}+{y}', '+repage', '-quality', '92', '-define', 'webp:alpha-quality=95',
                str(ROOT / 'src/img/hero-phone-body.webp')], check=True)
m = json.load(open(meta))
dst = [((cx - x) / 2, (cy - y) / 2) for cx, cy in m['corners']]
src = [(0, 0), (440, 0), (440, 956), (0, 956)]
A = []
for (sx, sy), (u, v) in zip(src, dst):
    A.append([sx, sy, 1, 0, 0, 0, -u * sx, -u * sy, u]); A.append([0, 0, 0, sx, sy, 1, -v * sx, -v * sy, v])
n = 8
for i in range(n):
    p = max(range(i, n), key=lambda r: abs(A[r][i])); A[i], A[p] = A[p], A[i]
    for r in range(n):
        if r != i:
            f = A[r][i] / A[i][i]; A[r] = [a - f * c for a, c in zip(A[r], A[i])]
h11, h12, h13, h21, h22, h23, h31, h32 = [A[i][n] / A[i][i] for i in range(n)]
css = 'matrix3d(' + ','.join(f'{v:.8g}' for v in [h11, h21, 0, h31, h12, h22, 0, h32, 0, 0, 1, 0, h13, h23, 0, 1]) + ')'
W, H = w // 2, h // 2
p = ROOT / 'src/css/sections/hero-phone.css'; s = p.read_text()
s, n1 = re.subn(r'\.ph\{width:\d+px;height:\d+px;padding:0', f'.ph{{width:{W}px;height:{H}px;padding:0', s)
s, n2 = re.subn(r'transform:matrix3d\([^)]*\)', 'transform:' + css, s)
assert n1 == 1 and n2 == 1, (n1, n2); p.write_text(s)
p = ROOT / 'src/partials/_hero-phone.html'; s = p.read_text()
s, n3 = re.subn(r'(class="ph__body" src="img/hero-phone-body.webp") width="\d+" height="\d+"', rf'\1 width="{W}" height="{H}"', s)
assert n3 == 1; p.write_text(s)
print('yaw', yaw, 'size', W, H, 'corners', [tuple(round(c, 1) for c in d) for d in dst])
