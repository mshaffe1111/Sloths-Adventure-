"""Cut 4-3's open-bud re-takes (spec-43e, image edits of the kept closed buds) at the SAME scale as their closed cuts, so the closed
and open pictures line up on the pad (a cross-fade). Runs in the HF sandbox: python cut43e.py <edits dir> <closed src dir> <out dir>.
Closed cuts: bud-closed 178 px tall from bud-closed-s11-src.png, great-closed 356 px tall from great-closed-s37-src.png (sizes.json).
Writes <take>.webp for each edit and sheet43e.jpg (closed beside each open take, on dark and light, Pokey's 89 px box at 2x)."""
import sys, os, glob
import numpy as np
from PIL import Image, ImageDraw

EDITS, SRC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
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


REF = {'bud-open': ('bud-closed-s11-src.png', 178), 'great-open': ('great-closed-s37-src.png', 356)}
scale, closed = {}, {}
for k, (src, h) in REF.items():
    c = key(Image.open(os.path.join(SRC, src)))
    bb = bbox(c)
    scale[k] = h / (bb[3] - bb[1])
    cc = c.crop(bb)
    closed[k] = cc.resize((round(cc.width * scale[k]), h), Image.LANCZOS)
    print(k, 'scale', round(scale[k], 4), 'closed', closed[k].size)

rows = []
for f in sorted(glob.glob(os.path.join(EDITS, '*-open-s*.png'))):
    name = os.path.basename(f)[:-4]
    k = name.rsplit('-s', 1)[0]
    c = key(Image.open(f))
    c = c.crop(bbox(c))
    out = c.resize((round(c.width * scale[k]), round(c.height * scale[k])), Image.LANCZOS)
    out.save(os.path.join(OUT, name + '.webp'), quality=90, method=6)
    print(name, out.size)
    pair = [closed[k], out]
    W = sum(p.width for p in pair) + 90
    H = max(max(p.height for p in pair), 178) + 26
    cell = Image.new('RGB', (W * 2, H), (255, 255, 255))
    for i, bg in enumerate(((30, 36, 44), (205, 210, 214))):
        p = Image.new('RGBA', (W, H), bg + (255,))
        d = ImageDraw.Draw(p)
        foot = H - 6
        d.rectangle((6, foot - 178, 62, foot), outline=(230, 40, 40, 255), width=2)
        x = 70
        for q in pair:
            p.alpha_composite(q, (x, foot - q.height)); x += q.width + 10
        d.text((4, 2), name, fill=(255, 255, 255, 255) if i == 0 else (0, 0, 0, 255))
        cell.paste(p.convert('RGB'), (i * W, 0))
    rows.append(cell)
sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height + 4 for r in rows)), (255, 255, 255))
y = 0
for r in rows:
    sheet.paste(r, (0, y)); y += r.height + 4
sheet.save(os.path.join(OUT, 'sheet43e.jpg'), quality=76)
print('sheet', sheet.size)
