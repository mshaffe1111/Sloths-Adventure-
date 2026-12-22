"""Prototype: paint heavy eyelids over Pokey's own atlas frame (no repaint of the body). python lids.py"""
import numpy as np
from PIL import Image, ImageDraw
W = './'  # needs hero-standard.webp from main: git show c5c433d56:src/assets/hero/hero-standard.webp > hero-standard.webp
hero = Image.open(W + 'hero-standard.webp').convert('RGBA')
F = {'idle': (674, 478, 127, 209), 'walk_0': (1129, 695, 127, 207), 'walk_2': (1260, 695, 151, 207), 'walk_5': (805, 478, 120, 209)}
idle = np.asarray(hero.crop((674, 478, 801, 687))).astype(float)
EC = (82.5, 43.0); R = 7.6
tpl = idle[int(EC[1]) - 10:int(EC[1]) + 10, int(EC[0]) - 10:int(EC[0]) + 10, :3]

def find_eye(a):
    best = None
    for y in range(20, 70):
        for x in range(40, a.shape[1] - 12):
            p = a[y - 10:y + 10, x - 10:x + 10, :3]
            if p.shape != tpl.shape: continue
            d = ((p - tpl) ** 2).mean()
            if best is None or d < best[0]: best = (d, x, y)
    return best[1] + (EC[0] - int(EC[0])), best[2] + (EC[1] - int(EC[1])), best[0]

def lids(im, f, cx, cy, ss=8):
    """cover the top fraction f of the eye with the eye-patch brown and a soft dark lid line; drawn at ss x then reduced (anti-aliased)."""
    a = np.asarray(im).astype(float)
    ring = []
    for y in range(int(cy - R - 4), int(cy + R + 5)):
        for x in range(int(cx - R - 4), int(cx + R + 5)):
            r = ((x - cx) ** 2 + (y - cy) ** 2) ** .5
            if R + 1.5 < r < R + 3.5 and a[y, x, 3] > 250:
                c = a[y, x, :3]
                if 60 < c.mean() < 140 and c[0] > c[2] + 25: ring.append(c)
    patch = tuple(int(v) for v in np.median(ring, 0)) if ring else (110, 70, 45)
    line = tuple(int(v * .55) for v in patch)
    big = Image.new('RGBA', (im.width * ss, im.height * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
    X, Y, RR = cx * ss, cy * ss, (R + .6) * ss
    lidy = Y - RR + f * 2 * RR
    # the lid: the eye circle above a gently curved lower edge
    mask = Image.new('L', big.size, 0); md = ImageDraw.Draw(mask)
    md.ellipse((X - RR, Y - RR, X + RR, Y + RR), fill=255)
    cut = Image.new('L', big.size, 0); cd = ImageDraw.Draw(cut)
    cd.ellipse((X - RR * 1.25, lidy - RR * 2.2, X + RR * 1.25, lidy + RR * .18), fill=255)
    m = np.minimum(np.asarray(mask), np.asarray(cut))
    lid = Image.new('RGBA', big.size, patch + (255,)); lid.putalpha(Image.fromarray(m))
    big.alpha_composite(lid)
    d = ImageDraw.Draw(big)
    d.arc((X - RR * 1.25, lidy - RR * 2.2, X + RR * 1.25, lidy + RR * .18), 35, 145, fill=line + (255,), width=int(1.3 * ss))
    clip = Image.new('L', big.size, 0); ImageDraw.Draw(clip).ellipse((X - RR - ss, Y - RR - ss, X + RR + ss, Y + RR + ss), fill=255)
    al = np.minimum(np.asarray(big)[..., 3], np.asarray(clip)); big.putalpha(Image.fromarray(al))
    sm = big.resize(im.size, Image.LANCZOS)
    out = im.copy(); out.alpha_composite(sm); return out

rows = []
for n, (x, y, w, h) in F.items():
    im = hero.crop((x, y, x + w, y + h))
    cx, cy, err = find_eye(np.asarray(im).astype(float))
    print(n, round(cx, 1), round(cy, 1), round(err, 1))
    rows.append([im] + [lids(im, f, cx, cy) for f in (1 / 3, 2 / 3, .88)])
S = Image.new('RGBA', (4 * 160 * 3, len(rows) * 215 * 3), (150, 150, 150, 255))
for i, r in enumerate(rows):
    for j, im in enumerate(r):
        S.alpha_composite(im.resize((im.width * 3, im.height * 3), Image.LANCZOS), (j * 480, i * 645))
S.crop((0, 0, S.width, S.height)).save('proto.png')
# head close-ups of idle row at 6x
hc = Image.new('RGBA', (4 * 90 * 5, 70 * 5), (150, 150, 150, 255))
for j, im in enumerate(rows[0]):
    hc.alpha_composite(im.crop((40, 5, 130, 75)).resize((450, 350), Image.LANCZOS), (j * 450, 0))
hc.save('proto-head.png')
