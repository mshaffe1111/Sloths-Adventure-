"""Cut 4-3's bud PAD takes (spec-43p). In the HF sandbox: python cut43p.py cut <takes dir> <out>; then here:
python cut43p.py sheet <out> <reference/art/hf43/cut> <out> (the sheet beside the kept stalk and closed bud).
The pad is drawn 140-150 world px wide (the spot + 20), its walk line ~12 world px under its top (ENG-43A 12-15 2:12 PM); files are 2x.
Each take is keyed off its cobalt ground, cropped, sized 300 px wide (150 world), and shown on dark and light ground at file scale with
Pokey's box (178 px = 89 world at 2x), the stalk under its middle and the closed bud standing 20 px (10 world) in from its far end."""
import sys, os, glob
import numpy as np
from PIL import Image, ImageDraw

MODE = sys.argv[1]
if MODE == 'cut':
    TAKES, OUT = sys.argv[2], sys.argv[3]
else:
    OUT, CUT = sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)


def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    alpha = np.clip((d - 38.0) / 82.0, 0, 1)
    c = np.clip((a - (1 - alpha[..., None]) * bg) / np.maximum(alpha, 1e-3)[..., None], 0, 255)
    edge = (alpha > 0) & (alpha < 0.95)
    rg = (c[..., 0] + c[..., 1]) / 2
    c[..., 2] = np.where(edge & (c[..., 2] > rg + 20), rg + 20, c[..., 2])
    try:
        from scipy import ndimage
        lab, n = ndimage.label(alpha > 0.5)
        if n > 1:
            sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
            keep = [i + 1 for i, s in enumerate(sizes) if s >= max(sizes) * 0.04]
            alpha = alpha * ndimage.binary_dilation(np.isin(lab, keep), iterations=4)
    except Exception as e:  # noqa
        print('no scipy', e)
    return Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), 'RGBA')


def bbox(im):
    return im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()


if MODE == 'cut':
    for f in sorted(glob.glob(os.path.join(TAKES, 'pad*-s*.png'))):
        name = os.path.basename(f)[:-4]
        c = key(Image.open(f))
        c = c.crop(bbox(c))
        out = c.resize((300, max(1, round(c.height * 300 / c.width))), Image.LANCZOS)
        out.save(os.path.join(OUT, name + '.webp'), quality=90, method=6)
        print(name, 'src', c.size, 'cut', out.size, 'aspect', round(c.width / c.height, 2))
    sys.exit(0)
bud = Image.open(os.path.join(CUT, 'bud-closed.webp')).convert('RGBA')
stalk = Image.open(os.path.join(CUT, 'bud-stalk.webp')).convert('RGBA')
rows = []
for f in sorted(glob.glob(os.path.join(OUT, 'pad*-s*.webp'))):
    name = os.path.basename(f)[:-5]
    out = Image.open(f).convert('RGBA')
    W, H = 300 + 260, 420
    cell = Image.new('RGB', (W * 2, H), (255, 255, 255))
    for i, bg in enumerate(((30, 36, 44), (205, 210, 214))):
        p = Image.new('RGBA', (W, H), bg + (255,))
        d = ImageDraw.Draw(p)
        x0, walk = 120, H - 150                          # walk line (his feet), pad top 24 px above it
        top = walk - 24
        p.alpha_composite(stalk, (x0 + 150 - stalk.width // 2, walk + 24 - 12))
        p.alpha_composite(out, (x0, top))
        p.alpha_composite(bud, (x0 + 300 - 20 - bud.width // 2, walk + 4 - bud.height))
        d.rectangle((x0 + 40, walk - 178, x0 + 40 + 70, walk), outline=(230, 40, 40, 255), width=2)
        d.line((x0 - 10, walk, x0 + 310, walk), fill=(255, 220, 0, 255), width=1)
        d.text((4, 2), name, fill=(255, 255, 255, 255) if i == 0 else (0, 0, 0, 255))
        cell.paste(p.convert('RGB'), (i * W, 0))
    rows.append(cell)
sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height + 4 for r in rows)), (255, 255, 255))
y = 0
for r in rows:
    sheet.paste(r, (0, y)); y += r.height + 4
sheet.save(os.path.join(OUT, 'sheet43p.jpg'), quality=72)
print('sheet', sheet.size)
