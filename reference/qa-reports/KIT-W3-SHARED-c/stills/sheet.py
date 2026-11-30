# KIT-W3-SHARED-c: one contact sheet of the brick stills (python3 sheet.py <out.png> <dir> [<dir>...]): per brick, sideways then upright,
# each at half size, labelled; the first still found for a brick+setting wins.
import sys, os, re
from PIL import Image, ImageDraw
out, dirs = sys.argv[1], sys.argv[2:]
BR = ['bounce-up', 'bounce-pair', 'rise-climb', 'rise-climb-over', 'fall-climb', 'fall-climb-hollow', 'shelves']
names = [f'w3-{b}{d}' for b in BR for d in ('', '-dark')]
found = {}
for d in dirs:
    for f in sorted(os.listdir(d)):
        m = re.match(r'(w3-[a-z-]+?)-(normal|easy)-(land|port)\.png$', f)
        if m: found.setdefault((m[1], m[2], m[3]), os.path.join(d, f))
sets = sorted({k[1] for k in found}, key=lambda s: s != 'normal')
cells = [(n, s) for s in sets for n in names]
W, H, LH = 422 + 8 + 195, 422, 22
cols = 2
rows = (len(cells) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + 16) + 16, rows * (H + LH + 12) + 12), (24, 24, 28))
dr = ImageDraw.Draw(sheet)
for i, (n, s) in enumerate(cells):
    x, y = 16 + (i % cols) * (W + 16), 12 + (i // cols) * (H + LH + 12)
    dr.text((x, y + 4), f'{n}  ({s})', fill=(240, 240, 240))
    for j, o in enumerate(('land', 'port')):
        p = found.get((n, s, o))
        ox = x + (0 if o == 'land' else 430)
        if not p:
            dr.rectangle([ox, y + LH, ox + (422 if o == 'land' else 195), y + LH + (195 if o == 'land' else 422)], outline=(200, 60, 60))
            dr.text((ox + 6, y + LH + 6), 'NOT SHOT', fill=(230, 90, 90)); continue
        im = Image.open(p).convert('RGB'); im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        sheet.paste(im, (ox, y + LH))
sheet.save(out)
print('sheet', out, sheet.size, 'shot', sum(1 for c in cells for o in ('land', 'port') if (c[0], c[1], o) in found), 'of', len(cells) * 2)
