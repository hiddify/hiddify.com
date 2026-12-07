"""Erase the status bar baked into the Android screenshots that sit in phone frames on the page; the frame draws a
status bar of its own (iPhone or Android, aligned with its island / camera hole), as on a real phone.
Originals are kept in .cache/home-cinematic/assets-src/phone-orig/ (copied there on the first run) and the cleaned
pictures are written over src/img/. Run: .cache/hero50/.venv/bin/python homepage/tools/phone-fit.py"""
from pathlib import Path
import shutil
from PIL import Image

HOME = Path(__file__).resolve().parents[1]
IMG = HOME / "src/img"
ORIG = HOME.parent / ".cache/home-cinematic/assets-src/phone-orig"
# picture -> the row just under the baked status bar (in the picture's own pixels): every row above it is replaced
# by that row, so the app's own top colour (or the dim of an open sheet) continues up to the edge
BAND = {"mobile-s1.webp": 46, "mobile-s2.webp": 46, "mobile-s3.webp": 46, "mobile-s4.webp": 46, "cross-android.webp": 40}

for sub in ("", "en/"):
    for name, y in BAND.items():
        src = IMG / sub / name
        if not src.exists():
            continue
        keep = ORIG / sub / name
        if not keep.exists():
            keep.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, keep)
        im = Image.open(keep).convert("RGB")
        w, h = im.size
        row = im.crop((0, y, w, y + 1))
        for yy in range(0, y):
            im.paste(row, (0, yy))
        im.save(src, "WEBP", quality=90, method=6)
        print("cleaned", sub + name, f"rows 0-{y - 1} of {h}")
