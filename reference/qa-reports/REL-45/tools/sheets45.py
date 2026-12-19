#!/usr/bin/env python3
"""REL-45: contact sheets of EVERY 0.3 s still of a page play (pagebot44's m-<tenths>-x<x>-y<y>.png), in order, N per sheet, each
labelled with its time and x, so every frame is looked at. usage: sheets45.py <rundir> <outprefix> [per_sheet=40] [cols=8]"""
import sys, glob, os, re
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
per = int(sys.argv[3]) if len(sys.argv) > 3 else 40
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 8
files = sorted(glob.glob(os.path.join(d, 'm-*.png')))
if not files:
    print('no stills'); sys.exit(1)
w, h = Image.open(files[0]).size
sc = 300 / max(w, h); tw, th = int(w * sc), int(h * sc)
n = 0
for k in range(0, len(files), per):
    chunk = files[k:k + per]
    rows = (len(chunk) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw, rows * (th + 14)), 'white')
    for i, f in enumerate(chunk):
        im = Image.open(f).convert('RGB').resize((tw, th))
        x, y = (i % cols) * tw, (i // cols) * (th + 14)
        sheet.paste(im, (x, y + 14))
        m = re.match(r'm-(\d+)-x(-?\d+)-y(-?\d*)', os.path.basename(f))
        lab = f"{int(m.group(1)) / 10:.1f}s x{m.group(2)} y{m.group(3)}" if m else os.path.basename(f)
        ImageDraw.Draw(sheet).text((x + 3, y + 1), lab, fill='black')
    n += 1
    sheet.save(f'{out}-{n:02d}.jpg', quality=80)
print(f'{out}: {len(files)} stills in {n} sheets')
