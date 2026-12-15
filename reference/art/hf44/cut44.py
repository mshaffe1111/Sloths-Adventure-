"""Cut 4-4's takes (spec-44a) to their world sizes x2. Runs in the HF sandbox: python cut44.py <stills dir> <out dir>.
Cobalt keyed by distance from the border's median colour, de-spilled; bolts keyed from black by brightness; the storm sky opaque.
Sizes from ENG-44A's PLAN.md art list (paint at 2x). Writes <name>.webp per take and sheet44.jpg (every cut on dark and light,
beside Pokey's 89 px box at the same scale)."""
import sys, os, glob
import numpy as np
from PIL import Image, ImageDraw

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

# name -> (fit box at 2x, kind)
SIZE = {
    'rope-taut': ((512, 32), 'tileh'),
    'post': ((400, 400), 'fith'),
    'peg': ((64, 64), 'fit'),
    'pulley': ((96, 128), 'fit'),
    'rope-hang': ((32, 512), 'tilev'),
    'rope-frayed': ((128, 80), 'fit'),
    'deck': ((480, 64), 'deck'),
    'deck2': ((480, 64), 'deck'),
    'rope-knot': ((32, 0), 'knot'),
    'storm-sky': ((2048, 1152), 'opaque'),
    'bolt': ((256, 1024), 'bolt'),
}


def key_cobalt(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    h, w, _ = a.shape
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    # blue-dominance helps: background is strongly blue
    alpha = np.clip((d - 38.0) / (120.0 - 38.0), 0, 1)
    # de-spill: remove the background's share of the colour
    al = np.maximum(alpha, 1e-3)[..., None]
    c = (a - (1 - alpha[..., None]) * bg) / al
    c = np.clip(c, 0, 255)
    # pull any remaining blue cast down at edges
    edge = (alpha > 0) & (alpha < 0.95)
    rg = (c[..., 0] + c[..., 1]) / 2
    c[..., 2] = np.where(edge & (c[..., 2] > rg + 20), rg + 20, c[..., 2])
    # drop specks: keep the largest blobs
    try:
        from scipy import ndimage
        lab, n = ndimage.label(alpha > 0.5)
        if n > 1:
            sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
            keep = [i + 1 for i, s in enumerate(sizes) if s >= max(sizes) * 0.04]
            mask = np.isin(lab, keep)
            mask = ndimage.binary_dilation(mask, iterations=4)
            alpha = alpha * mask
    except Exception as e:  # noqa
        print('no scipy', e)
    out = np.dstack([c, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def key_black(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    m = a.max(-1)
    alpha = np.clip((m - 18.0) / (200.0 - 18.0), 0, 1) ** 0.85
    al = np.maximum(alpha, 1e-3)[..., None]
    c = np.clip(a / al, 0, 255)
    return Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), 'RGBA')


def crop(im, pad=2):
    bb = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    if not bb:
        return im
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))


def fit(im, box):
    bw, bh = box
    s = min(bw / im.width, bh / im.height)
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)


def seamless(arr, axis, frac=0.18):
    """crossfade the far end into the start so the strip tiles along axis"""
    n = arr.shape[axis]
    k = max(4, int(n * frac))
    a = np.moveaxis(arr.astype(np.float32), axis, 0)
    body = a[: n - k].copy()
    tail = a[n - k:]
    wgt = np.linspace(0, 1, k)[:, None, None]
    body[:k] = body[:k] * wgt + tail * (1 - wgt)
    return np.moveaxis(body, 0, axis).astype(np.uint8)


def tile(im, box, horiz):
    # take the middle 70% along the run, cut tight across it, scale across to the box's thickness, then make it tile
    w, h = im.size
    if horiz:
        im = im.crop((int(w * 0.15), 0, int(w * 0.85), h))
    else:
        im = im.crop((0, int(h * 0.08), w, int(h * 0.62)))  # above the loop
    im = crop(im, 1)
    th = box[1] if horiz else box[0]
    if horiz:
        s = th / im.height
        im = im.resize((max(8, round(im.width * s)), th), Image.LANCZOS)
        arr = seamless(np.asarray(im), 1)
    else:
        s = th / im.width
        im = im.resize((th, max(8, round(im.height * s))), Image.LANCZOS)
        arr = seamless(np.asarray(im), 0)
    return Image.fromarray(arr, 'RGBA')


def loop_of(im):
    # the knotted hand-loop at the foot of the hanging rope: bottom 35%, fit 64 x 80
    w, h = im.size
    return fit(crop(im.crop((0, int(h * 0.62), w, h))), (64, 80))


cuts = []
for f in sorted(glob.glob(os.path.join(SRC, '*.png'))):
    name = os.path.basename(f)[:-4]
    base = name.rsplit('-s', 1)[0]
    if base not in SIZE:
        continue
    box, kind = SIZE[base]
    im = Image.open(f)
    if kind == 'opaque':
        out = im.convert('RGB').resize(box, Image.LANCZOS)
        out.save(os.path.join(OUT, name + '.webp'), quality=82, method=6)
        cuts.append((name, out.convert('RGBA')))
        continue
    k = key_black(im) if kind == 'bolt' else key_cobalt(im)
    if kind == 'tileh':
        out = tile(k, box, True)
    elif kind == 'tilev':
        out = tile(k, box, False)
        lp = loop_of(crop(k))
        lp.save(os.path.join(OUT, name.replace('rope-hang', 'rope-loop') + '.webp'), quality=90, method=6, lossless=False)
        cuts.append((name.replace('rope-hang', 'rope-loop'), lp))
    elif kind == 'fith':
        c = crop(k)
        out = c.resize((max(1, round(c.width * box[1] / c.height)), box[1]), Image.LANCZOS)
    elif kind == 'deck':
        # the plank band only: rows where the piece spans most of its width (drops ropes rising from its ends)
        c = crop(k)
        A = np.asarray(c.getchannel('A')) > 128
        cover = A.sum(1) / max(1, c.width)
        rows = np.where(cover > 0.6)[0]
        if len(rows):
            c = crop(c.crop((0, max(0, rows[0] - 6), c.width, min(c.height, rows[-1] + 8))))
        out = c.resize((box[0], max(1, round(c.height * box[0] / c.width))), Image.LANCZOS)
    elif kind == 'knot':
        # the rope's foot: bottom 45%; scaled so the rope above the knot is as wide as the hanging tile (32)
        c = crop(k)
        c = crop(c.crop((0, int(c.height * 0.55), c.width, c.height)))
        A = np.asarray(c.getchannel('A')) > 128
        top = A[: max(3, c.height // 12)].sum(1).mean()
        s2 = box[0] / max(4.0, top)
        out = c.resize((max(1, round(c.width * s2)), max(1, round(c.height * s2))), Image.LANCZOS)
    else:
        out = fit(crop(k), box)
    out.save(os.path.join(OUT, name + '.webp'), quality=90, method=6)
    cuts.append((name, out))
    print(name, out.size)

# sheet: each cut at half its 2x size (= world px) x 1.0, on dark and light, beside Pokey's 89 px box; the sky scaled down
rows = []
for name, im in cuts:
    if im.width > 600:
        im = im.resize((im.width // 4, im.height // 4))
    else:
        im = im.resize((max(1, im.width // 2) * 2, max(1, im.height // 2) * 2))  # 2x world = shown at 2 px per world px
    cell_h = max(im.height, 178) + 26
    cell = Image.new('RGB', (im.width * 2 + 140, cell_h), (255, 255, 255))
    for i, bg in enumerate(((30, 36, 44), (205, 210, 214))):
        panel = Image.new('RGBA', (im.width + 70, cell_h), bg + (255,))
        d = ImageDraw.Draw(panel)
        foot = cell_h - 6
        d.rectangle((6, foot - 178, 6 + 56, foot), outline=(230, 40, 40, 255), width=2)  # Pokey 89 x 28 world at 2x
        panel.alpha_composite(im, (66, foot - im.height))
        d.text((4, 2), name, fill=(255, 255, 255, 255) if i == 0 else (0, 0, 0, 255))
        cell.paste(panel.convert('RGB'), (i * (im.width + 70), 0))
    rows.append(cell)
W = max(r.width for r in rows)
# pack rows into columns of ~2400 px height
cols, cur, hh = [], [], 0
for r in rows:
    if hh + r.height > 2400 and cur:
        cols.append(cur); cur, hh = [], 0
    cur.append(r); hh += r.height + 4
cols.append(cur)
sheet = Image.new('RGB', (sum(max(r.width for r in c) + 8 for c in cols), max(sum(r.height + 4 for r in c) for c in cols)), (255, 255, 255))
x = 0
for c in cols:
    y = 0
    for r in c:
        sheet.paste(r, (x, y)); y += r.height + 4
    x += max(r.width for r in c) + 8
sheet.thumbnail((3000, 3000))
sheet.save(os.path.join(OUT, 'sheet44.jpg'), quality=72)
print('sheet', sheet.size, len(cuts))
