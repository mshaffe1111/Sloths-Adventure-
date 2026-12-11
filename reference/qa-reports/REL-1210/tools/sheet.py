#!/usr/bin/env python3
"""sheet: a contact sheet of a pagebot run's stills (s*.png every 15 s, then end.png). usage: sheet.py <rundir> <out.jpg> [cols]"""
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
files = sorted(glob.glob(os.path.join(d, 's*.png'))) + ([os.path.join(d, 'end.png')] if os.path.exists(os.path.join(d, 'end.png')) else [])
ims = [Image.open(f).convert('RGB') for f in files]
w, h = ims[0].size; sc = 260 / max(w, h); tw, th = int(w * sc), int(h * sc)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * (th + 16)), 'white')
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * tw, (i // cols) * (th + 16)
    sheet.paste(im.resize((tw, th)), (x, y + 16)); ImageDraw.Draw(sheet).text((x + 4, y + 2), os.path.basename(f), fill='black')
sheet.save(out, quality=82); print(out, len(ims), 'stills')
